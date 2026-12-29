#include "SD.h"
#include "FSImpl.h"

// The card, block by block over SPI, and the FAT32 volume on it: long names too.

static const uint32_t SIZE = 512;

// --- The card ---

static struct {
  SPIClass *spi;
  uint32_t frequency, sectors;
  uint8_t select;
  // Whether it counts in blocks rather than bytes, as those over 2 GB do.
  bool blocks, there;
} card;

static uint8_t swap(uint8_t byte = 0xff) { return card.spi->transfer(byte); }
static void letGo() {
  digitalWrite(card.select, HIGH);
  swap();
  card.spi->endTransaction();
}
static bool ready() {
  for (const uint32_t start = millis(); swap() != 0xff;) if (millis() - start > 500) return false;
  return true;
}
// The card stays selected after it: letGo() ends it.
static uint8_t ask(uint8_t which, uint32_t about = 0, uint32_t frequency = 0) {
  card.spi->beginTransaction(SPISettings(frequency ? frequency : card.frequency, MSBFIRST, SPI_MODE0));
  digitalWrite(card.select, LOW);
  if (which && !ready()) return 0xff;
  uint8_t told[6] = {(uint8_t)(0x40 | which), (uint8_t)(about >> 24), (uint8_t)(about >> 16), (uint8_t)(about >> 8), (uint8_t)about, 0};
  for (int i = 0; i < 5; i++) {
    for (int bit = 7; bit >= 0; bit--) told[5] = (told[5] << 1) ^ ((told[5] >> 6 ^ told[i] >> bit) & 1 ? 0x09 : 0);
  }
  told[5] = told[5] << 1 | 1;
  card.spi->writeBytes(told, sizeof told);
  uint8_t answer = 0xff;
  for (int i = 0; i < 10 && answer & 0x80; i++) answer = swap();
  return answer;
}
static bool takeBlock(uint8_t *to, uint32_t size) {
  uint8_t begins = 0xff;
  for (const uint32_t start = millis(); begins == 0xff && millis() - start < 500;) begins = swap();
  if (begins != 0xfe) return false;
  memset(to, 0xff, size);
  card.spi->transferBytes(to, to, size);
  swap();
  swap();
  return true;
}
static bool readBlock(uint32_t sector, uint8_t *to) {
  const bool fine = ask(17, card.blocks ? sector : sector * SIZE) == 0 && takeBlock(to, SIZE);
  letGo();
  return fine;
}
static bool writeBlock(uint32_t sector, const uint8_t *from) {
  bool fine = ask(24, card.blocks ? sector : sector * SIZE) == 0;
  if (fine) {
    swap(0xfe);
    card.spi->writeBytes(from, SIZE);
    swap();
    swap();
    fine = (swap() & 31) == 5 && ready();
  }
  letGo();
  return fine;
}
static bool startCard() {
  static const uint32_t SLOW = 400000;
  card.there = false;
  digitalWrite(card.select, HIGH);
  pinMode(card.select, OUTPUT);
  card.spi->beginTransaction(SPISettings(SLOW, MSBFIRST, SPI_MODE0));
  for (int i = 0; i < 10; i++) swap();
  card.spi->endTransaction();
  uint8_t answer = 0xff;
  for (int i = 0; i < 10 && answer != 1; i++) {
    answer = ask(0, 0, SLOW);
    letGo();
  }
  if (answer != 1) return false;
  const bool newer = ask(8, 0x1aa, SLOW) == 1;
  if (newer) for (int i = 0; i < 4; i++) swap();
  letGo();
  for (const uint32_t start = millis(); answer != 0;) {
    if (millis() - start > 1000) return false;
    ask(55, 0, SLOW);
    letGo();
    answer = ask(41, newer ? 0x40000000 : 0, SLOW);
    letGo();
  }
  uint8_t about[16] = {0};
  if (ask(58, 0, SLOW) == 0) for (int i = 0; i < 4; i++) about[i] = swap();
  letGo();
  card.blocks = about[0] & 0x40;
  if (ask(9, 0, SLOW) || !takeBlock(about, 16)) {
    letGo();
    return false;
  }
  letGo();
  if (about[0] >> 6 == 1) card.sectors = (((about[7] & 63) << 16 | about[8] << 8 | about[9]) + 1) * 1024;
  else card.sectors = (((about[6] & 3) << 10 | about[7] << 2 | about[8] >> 6) + 1) << (((about[9] & 3) << 1 | about[10] >> 7) + 2 + (about[5] & 15) - 9);
  return card.there = true;
}

// --- The volume ---

static struct {
  uint32_t table, tableSize, tables, data, root, clusters, perCluster, hint;
  bool mounted;
  // The block at hand, and whether it's still to be written.
  uint8_t block[512];
  uint32_t at;
  bool changed;
} volume;

static uint16_t word(const uint8_t *at) { return at[0] | at[1] << 8; }
static uint32_t whole(const uint8_t *at) { return word(at) | (uint32_t)word(at + 2) << 16; }
static void setWord(uint8_t *at, uint16_t value) { at[0] = value, at[1] = value >> 8; }
static void setWhole(uint8_t *at, uint32_t value) { setWord(at, value), setWord(at + 2, value >> 16); }

static bool store() {
  if (!volume.changed) return true;
  volume.changed = false;
  if (!writeBlock(volume.at, volume.block)) return false;
  // Its other table says the same.
  return volume.tables < 2 || volume.at < volume.table || volume.at >= volume.table + volume.tableSize || writeBlock(volume.at + volume.tableSize, volume.block);
}
static uint8_t *block(uint32_t sector) {
  if (volume.at == sector) return volume.block;
  if (!store()) return NULL;
  volume.at = 0;
  if (!readBlock(sector, volume.block)) return NULL;
  volume.at = sector;
  return volume.block;
}
static uint32_t sectorOf(uint32_t cluster) { return volume.data + (cluster - 2) * volume.perCluster; }
static bool isCluster(uint32_t cluster) { return cluster >= 2 && cluster < volume.clusters + 2; }
static uint32_t after(uint32_t cluster) {
  const uint8_t *at = block(volume.table + cluster / 128);
  return at ? whole(at + cluster % 128 * 4) & 0x0fffffff : 0;
}
static bool follow(uint32_t cluster, uint32_t next) {
  uint8_t *at = block(volume.table + cluster / 128);
  if (!at) return false;
  setWhole(at + cluster % 128 * 4, (whole(at + cluster % 128 * 4) & 0xf0000000) | next);
  return volume.changed = true;
}
static uint32_t take(uint32_t before) {
  for (uint32_t i = 0; i < volume.clusters; i++) {
    const uint32_t cluster = 2 + (volume.hint - 2 + i) % volume.clusters;
    if (after(cluster)) continue;
    if (!follow(cluster, 0x0fffffff) || (before && !follow(before, cluster))) return 0;
    volume.hint = cluster + 1;
    return cluster;
  }
  return 0;
}
static void release(uint32_t cluster) {
  while (isCluster(cluster)) {
    const uint32_t next = after(cluster);
    follow(cluster, 0);
    if (cluster < volume.hint) volume.hint = cluster;
    cluster = next;
  }
}
static bool mount() {
  volume.mounted = volume.changed = false;
  volume.at = 0xffffffff;
  uint32_t start = 0;
  uint8_t *at = block(0);
  if (!at || word(at + 510) != 0xaa55) return false;
  // A card's volumes are listed in its first block, unless it's all one.
  if (memcmp(at + 82, "FAT32", 5)) {
    start = whole(at + 454);
    at = block(start);
  }
  if (!at || word(at + 510) != 0xaa55 || memcmp(at + 82, "FAT32", 5) || word(at + 11) != SIZE) return false;
  volume.perCluster = at[13];
  volume.tables = at[16];
  volume.tableSize = whole(at + 36);
  volume.table = start + word(at + 14);
  volume.data = volume.table + volume.tables * volume.tableSize;
  volume.root = whole(at + 44);
  volume.clusters = (whole(at + 32) - (volume.data - start)) / volume.perCluster;
  volume.hint = 2;
  return volume.mounted = true;
}

// --- Its folders ---

static const uint8_t FOLDER = 0x10, LONG = 0x0f, GONE = 0xe5;
static const size_t MOST = 127;

// Where one of a folder's entries of 32 bytes is: going past its end makes it longer if `grow` says so.
struct Place {
  uint32_t cluster, index;
  uint32_t sector() const { return sectorOf(cluster) + index / 16; }
  uint8_t *entry() const {
    uint8_t *at = block(sector());
    return at ? at + index % 16 * 32 : NULL;
  }
  bool step(bool grow = false) {
    if (++index < volume.perCluster * 16) return true;
    uint32_t next = after(cluster);
    if (!isCluster(next)) {
      if (!grow || !(next = take(cluster))) return false;
      for (uint32_t i = 0; i < volume.perCluster; i++) {
        store();
        memset(volume.block, 0, SIZE);
        volume.at = sectorOf(next) + i;
        volume.changed = true;
      }
    }
    cluster = next;
    index = 0;
    return true;
  }
};
struct Found {
  char name[MOST + 1];
  uint8_t kind;
  uint32_t cluster, size, written;
  // Its own entry, and the first of the ones with its long name before it.
  Place at, from;
};

static void shortName(const uint8_t *entry, char *out) {
  for (int i = 0; i < 11; i++) {
    if (entry[i] == ' ') continue;
    if (i == 8) *out++ = '.';
    *out++ = entry[12] & (i < 8 ? 8 : 16) ? tolower(entry[i]) : entry[i];
  }
  *out = 0;
}
// The next thing in a folder from that place on.
static bool next(Place &at, Found &found) {
  static const uint8_t LETTERS[13] = {1, 3, 5, 7, 9, 14, 16, 18, 20, 22, 24, 28, 30};
  bool named = false;
  for (bool more = true; more; more = at.step()) {
    const uint8_t *entry = at.entry();
    if (!entry || !entry[0]) return false;
    if (entry[0] == GONE || entry[0] == '.') {
      named = false;
      continue;
    }
    if (entry[11] == LONG) {
      const int part = (entry[0] & 63) - 1;
      if (entry[0] & 64) {
        memset(found.name, 0, sizeof found.name);
        found.from = at;
        named = true;
      }
      for (int i = 0; i < 13 && part * 13 + i < (int)MOST; i++) {
        const uint16_t letter = word(entry + LETTERS[i]);
        if (!letter || letter == 0xffff) break;
        found.name[part * 13 + i] = letter < 128 ? letter : '_';
      }
      continue;
    }
    if (entry[11] & 8) {
      named = false;
      continue;
    }
    if (!named) {
      found.from = at;
      shortName(entry, found.name);
    }
    found.kind = entry[11];
    found.cluster = (uint32_t)word(entry + 20) << 16 | word(entry + 26);
    found.size = whole(entry + 28);
    found.written = whole(entry + 22);
    found.at = at;
    at.step();
    return true;
  }
  return false;
}
// Finds what's at the end of a path: true if it's there, `folder` the one it is or would be in and `name` what
// it's called in there.
static bool find(const char *path, Found &found, uint32_t &folder, char *name) {
  folder = 0;
  uint32_t in = volume.root;
  found.kind = FOLDER;
  found.cluster = in;
  found.size = 0;
  found.name[0] = 0;
  while (*path == '/') path++;
  while (*path) {
    const size_t length = strcspn(path, "/");
    if (length > MOST) return false;
    memcpy(name, path, length);
    name[length] = 0;
    path += length;
    while (*path == '/') path++;
    folder = in;
    Place at = {in, 0};
    bool there = false;
    while (!there && next(at, found)) there = !strcasecmp(found.name, name);
    if (!there) {
      if (*path) folder = 0;
      return false;
    }
    if (!*path) return true;
    if (!(found.kind & FOLDER)) {
      folder = 0;
      return false;
    }
    in = found.cluster;
  }
  return true;
}

static uint32_t now() {
  const time_t seconds = time(NULL);
  struct tm at;
  localtime_r(&seconds, &at);
  const int year = at.tm_year < 80 ? 0 : at.tm_year - 80;
  return (uint32_t)(year << 9 | (at.tm_mon + 1) << 5 | at.tm_mday) << 16 | at.tm_hour << 11 | at.tm_min << 5 | at.tm_sec / 2;
}
static uint8_t caseOf(const char *from, size_t length) {
  uint8_t kinds = 0;
  for (size_t i = 0; i < length; i++) {
    const char letter = from[i];
    if (isalpha(letter)) kinds |= islower(letter) ? 1 : 2;
    else if (!isdigit(letter) && !strchr("_-~!#$%&'()@^`{}", letter)) return 4;
  }
  return kinds;
}
// Puts a new thing in a folder.
static bool add(uint32_t folder, const char *name, uint8_t kind, uint32_t cluster, uint32_t size, Found &found) {
  uint8_t entry[32] = {0};
  memset(entry, ' ', 11);
  const char *dot = strrchr(name, '.');
  const size_t length = strlen(name), base = dot ? dot - name : length, ending = dot ? length - base - 1 : 0;
  const uint8_t first = caseOf(name, base), last = caseOf(dot ? dot + 1 : "", ending);
  const bool fits = base && base <= 8 && ending <= 3 && first < 3 && last < 3;
  if (fits) entry[12] = (first == 1 ? 8 : 0) | (last == 1 ? 16 : 0);
  // A short name nobody else has: SENSOR~1.CSV.
  for (int number = 0; ; number++) {
    memset(entry, ' ', 11);
    size_t at = 0;
    for (size_t i = 0; i < base && at < 8; i++) if (isalnum(name[i]) || name[i] == '_' || name[i] == '-') entry[at++] = toupper(name[i]);
    for (size_t i = 0, to = 8; i < ending && to < 11; i++) if (isalnum(dot[1 + i])) entry[to++] = toupper(dot[1 + i]);
    if (fits) {
      for (size_t i = 0; i < base; i++) entry[i] = toupper(name[i]);
      break;
    }
    char tail[8];
    const int tailLength = snprintf(tail, sizeof tail, "~%d", number + 1);
    memcpy(entry + min(at, (size_t)(8 - tailLength)), tail, tailLength);
    bool taken = false;
    Place place = {folder, 0};
    do {
      const uint8_t *other = place.entry();
      if (!other || !other[0]) break;
      taken = other[11] != LONG && !memcmp(other, entry, 11);
    } while (!taken && place.step());
    if (!taken) break;
  }
  entry[11] = kind;
  setWord(entry + 20, cluster >> 16);
  setWord(entry + 26, cluster);
  setWhole(entry + 22, now());
  setWhole(entry + 28, size);
  // Room for it and its long name, one after another.
  const int parts = fits ? 0 : (length + 12) / 13;
  Place at = {folder, 0}, from = at;
  for (int free = 0; ; ) {
    const uint8_t *here = at.entry();
    if (!here) return false;
    if (here[0] && here[0] != GONE) free = 0;
    else if (!free++) from = at;
    if (free == parts + 1) break;
    if (!at.step(true)) return false;
  }
  uint8_t sum = 0;
  for (int i = 0; i < 11; i++) sum = (sum >> 1 | sum << 7) + entry[i];
  at = from;
  for (int part = parts; part > 0; part--) {
    static const uint8_t LETTERS[13] = {1, 3, 5, 7, 9, 14, 16, 18, 20, 22, 24, 28, 30};
    uint8_t *to = at.entry();
    if (!to) return false;
    memset(to, 0, 32);
    to[0] = part | (part == parts ? 64 : 0);
    to[11] = LONG;
    to[13] = sum;
    for (int i = 0; i < 13; i++) {
      const size_t which = (part - 1) * 13 + i;
      setWord(to + LETTERS[i], which < length ? name[which] : which == length ? 0 : 0xffff);
    }
    volume.changed = true;
    if (!at.step(true)) return false;
  }
  uint8_t *to = at.entry();
  if (!to) return false;
  memcpy(to, entry, 32);
  volume.changed = true;
  strcpy(found.name, name);
  found.kind = kind;
  found.cluster = cluster;
  found.size = size;
  found.at = at;
  found.from = from;
  return store();
}
static bool drop(const Found &found) {
  Place at = found.from;
  for (;;) {
    uint8_t *entry = at.entry();
    if (!entry) return false;
    entry[0] = GONE;
    volume.changed = true;
    if (at.cluster == found.at.cluster && at.index == found.at.index) return store();
    if (!at.step()) return false;
  }
}

// --- Files ---

class CardFile : public FileImpl {
public:
  CardFile(const char *path, const Found &found, const char *mode) : own(found.at), first(found.cluster), length(found.size), folder(found.kind & FOLDER), writes(mode[0] != 'r' || mode[1] == '+'), appends(mode[0] == 'a'), list({found.cluster, 0}) {
    way = strdup(path);
    if (appends) at = length;
  }
  ~CardFile() override {
    close();
    free(way);
  }
  size_t write(const uint8_t *from, size_t count) override {
    if (!open || !writes || folder) return 0;
    if (appends) at = length;
    size_t done = 0;
    while (done < count) {
      const uint32_t cluster = clusterFor(true);
      if (!cluster) break;
      const uint32_t sector = sectorOf(cluster) + at / SIZE % volume.perCluster, from0 = at % SIZE, now = min((size_t)(SIZE - from0), count - done);
      uint8_t *to;
      if (!from0 && at >= length) {
        // Nothing of it was there before.
        if (!store()) break;
        memset(volume.block, 0, SIZE);
        volume.at = sector;
        to = volume.block;
      } else to = block(sector);
      if (!to) break;
      memcpy(to + from0, from + done, now);
      volume.changed = true;
      done += now;
      at += now;
      if (at > length) length = at;
      unsaved = true;
    }
    return done;
  }
  size_t read(uint8_t *to, size_t count) override {
    if (!open || folder || at >= length) return 0;
    count = min(count, (size_t)(length - at));
    size_t done = 0;
    while (done < count) {
      const uint32_t cluster = clusterFor(false);
      if (!cluster) break;
      const uint32_t from0 = at % SIZE, now = min((size_t)(SIZE - from0), count - done);
      const uint8_t *from = block(sectorOf(cluster) + at / SIZE % volume.perCluster);
      if (!from) break;
      memcpy(to + done, from + from0, now);
      done += now;
      at += now;
    }
    return done;
  }
  void flush() override {
    if (!open || !unsaved) return;
    unsaved = false;
    uint8_t *entry = own.entry();
    if (!entry) return;
    setWord(entry + 20, first >> 16);
    setWord(entry + 26, first);
    setWhole(entry + 22, now());
    setWhole(entry + 28, length);
    volume.changed = true;
    store();
  }
  bool seek(uint32_t to, SeekMode mode) override {
    const uint32_t place = mode == SeekSet ? to : mode == SeekCur ? at + to : length + to;
    if (!open || place > length) return false;
    at = place;
    return true;
  }
  size_t position() const override { return at; }
  size_t size() const override { return folder ? 0 : length; }
  bool setBufferSize(size_t) override { return true; }
  void close() override {
    flush();
    open = false;
  }
  time_t getLastWrite() override {
    const uint8_t *entry = folder ? NULL : own.entry();
    if (!entry) return 0;
    const uint32_t when = whole(entry + 22);
    struct tm at = {};
    at.tm_year = (when >> 25) + 80, at.tm_mon = (when >> 21 & 15) - 1, at.tm_mday = when >> 16 & 31;
    at.tm_hour = when >> 11 & 31, at.tm_min = when >> 5 & 63, at.tm_sec = (when & 31) * 2;
    return mktime(&at);
  }
  const char *path() const override { return way; }
  const char *name() const override { return way[1] ? strrchr(way, '/') + 1 : way; }
  boolean isDirectory(void) override { return folder; }
  FileImplPtr openNextFile(const char *mode) override {
    Found found;
    if (!open || !folder || !next(list, found)) return FileImplPtr();
    return std::make_shared<CardFile>(pathOf(found).c_str(), found, mode);
  }
  boolean seekDir(long to) override {
    if (!folder) return false;
    Found found;
    rewindDirectory();
    while (to-- > 0) if (!next(list, found)) return false;
    return true;
  }
  String getNextFileName(void) override { return getNextFileName(NULL); }
  String getNextFileName(bool *isDir) override {
    Found found;
    if (!open || !folder || !next(list, found)) return String();
    if (isDir) *isDir = found.kind & FOLDER;
    return pathOf(found);
  }
  void rewindDirectory(void) override { list = {first, 0}; }
  operator bool() override { return open; }

private:
  const Place own;
  uint32_t first, length, at = 0;
  // The cluster it was at last, and which of the file's that is.
  uint32_t last = 0, lastIndex = 0;
  const bool folder, writes, appends;
  bool open = true, unsaved = false;
  Place list;
  char *way;

  String pathOf(const Found &found) const { return (way[1] ? String(way) + "/" : String("/")) + found.name; }
  uint32_t clusterFor(bool make) {
    const uint32_t wanted = at / SIZE / volume.perCluster;
    if (!first) {
      if (!make || !(first = take(0))) return 0;
      last = 0;
    }
    if (!last || wanted < lastIndex) last = first, lastIndex = 0;
    while (lastIndex < wanted) {
      uint32_t next = after(last);
      if (!isCluster(next) && (!make || !(next = take(last)))) return 0;
      last = next;
      lastIndex++;
    }
    return last;
  }
};

class Card : public FSImpl {
public:
  FileImplPtr open(const char *path, const char *mode, const bool create) override {
    Found found;
    uint32_t folder;
    char name[MOST + 1];
    if (!volume.mounted || !path || path[0] != '/') return FileImplPtr();
    const bool there = find(path, found, folder, name);
    if (!there && mode[0] == 'r') {
      log_e("%s does not exist", path);
      return FileImplPtr();
    }
    if (!there && !folder) {
      if (!create) return FileImplPtr();
      // The folders on the way too.
      String way = path;
      for (int at = way.indexOf('/', 1); at > 0; at = way.indexOf('/', at + 1)) mkdir(way.substring(0, at).c_str());
      if (find(path, found, folder, name) || !folder) return FileImplPtr();
    }
    if (!there && !add(folder, name, 0x20, 0, 0, found)) return FileImplPtr();
    if (there && found.kind & FOLDER && mode[0] != 'r') return FileImplPtr();
    if (there && mode[0] == 'w') {
      release(found.cluster);
      found.cluster = found.size = 0;
      uint8_t *entry = found.at.entry();
      if (!entry) return FileImplPtr();
      setWord(entry + 20, 0);
      setWord(entry + 26, 0);
      setWhole(entry + 28, 0);
      volume.changed = true;
      store();
    }
    String way = path;
    while (way.length() > 1 && way.endsWith("/")) way.remove(way.length() - 1);
    return std::make_shared<CardFile>(way.c_str(), found, mode);
  }
  bool exists(const char *path) override {
    Found found;
    return look(path, found);
  }
  bool rename(const char *from, const char *to) override {
    Found found, made, other;
    uint32_t folder;
    char name[MOST + 1];
    if (!look(from, found) || look(to, other)) return false;
    find(to, other, folder, name);
    return folder && add(folder, name, found.kind, found.cluster, found.size, made) && drop(found);
  }
  bool remove(const char *path) override {
    Found found;
    if (!look(path, found) || found.kind & FOLDER) return false;
    release(found.cluster);
    return drop(found);
  }
  bool rmdir(const char *path) override {
    Found found, inside;
    if (!look(path, found) || !(found.kind & FOLDER) || !found.name[0]) return false;
    Place at = {found.cluster, 0};
    if (next(at, inside)) return false;
    release(found.cluster);
    return drop(found);
  }
  bool mkdir(const char *path) override {
    Found found;
    uint32_t folder;
    char name[MOST + 1];
    if (!volume.mounted || find(path, found, folder, name) || !folder) return false;
    const uint32_t cluster = take(0);
    if (!cluster) return false;
    for (uint32_t i = volume.perCluster; i-- > 0;) {
      store();
      memset(volume.block, 0, SIZE);
      volume.at = sectorOf(cluster) + i;
      volume.changed = true;
    }
    // Itself, and the one it's in: none for the topmost.
    for (int i = 0; i < 2; i++) {
      uint8_t *entry = volume.block + i * 32;
      const uint32_t which = !i ? cluster : folder == volume.root ? 0 : folder;
      memset(entry, ' ', 11);
      memset(entry, '.', i + 1);
      entry[11] = FOLDER;
      setWord(entry + 20, which >> 16);
      setWord(entry + 26, which);
      setWhole(entry + 22, now());
    }
    return add(folder, name, FOLDER, cluster, 0, found);
  }

private:
  static bool look(const char *path, Found &found) {
    uint32_t folder;
    char name[MOST + 1];
    return volume.mounted && path && path[0] == '/' && find(path, found, folder, name);
  }
};

SDFS::SDFS() : FS(FSImplPtr(new Card())) {}
bool SDFS::begin(uint8_t ssPin, SPIClass &spi, uint32_t frequency, const char *, uint8_t, bool) {
  if (volume.mounted) return true;
  spi.begin();
  card.spi = &spi;
  card.select = ssPin;
  card.frequency = frequency;
  if (!startCard()) {
    log_e("Card Failed! cmd: 0x00");
    return false;
  }
  if (mount()) return true;
  log_e("there's no FAT32 volume on the card");
  card.there = false;
  return false;
}
void SDFS::end() {
  if (volume.mounted) store();
  volume.mounted = card.there = false;
}
sdcard_type_t SDFS::cardType() { return !card.there ? CARD_NONE : card.blocks ? CARD_SDHC : CARD_SD; }
uint64_t SDFS::cardSize() { return (uint64_t)numSectors() * SIZE; }
size_t SDFS::numSectors() { return card.there ? card.sectors : 0; }
size_t SDFS::sectorSize() { return card.there ? SIZE : 0; }
uint64_t SDFS::totalBytes() { return volume.mounted ? (uint64_t)volume.clusters * volume.perCluster * SIZE : 0; }
// Counted by the clusters that are taken up to the first free one: looking at all would take minutes.
uint64_t SDFS::usedBytes() { return volume.mounted ? (uint64_t)(volume.hint - 1) * volume.perCluster * SIZE : 0; }
bool SDFS::readRAW(uint8_t *buffer, uint32_t sector) { return card.there && store() && readBlock(sector, buffer); }
bool SDFS::writeRAW(uint8_t *buffer, uint32_t sector) {
  if (sector == volume.at) volume.at = 0xffffffff;
  return card.there && store() && writeBlock(sector, buffer);
}

SDFS SD;
