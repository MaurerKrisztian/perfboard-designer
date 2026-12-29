#include "SPIFFS.h"
#include "FSImpl.h"
#include "core.h"

// Files in 32 KB of what the chip remembers without a supply: a table of which block comes after which, a
// list of the files, and the blocks. Memory that was never written to is all 0xff, which is a free block and
// no file, so it's ready as it is.
using namespace fs;

static const uint32_t BLOCK = 256, BLOCKS = STORE_FILES_SIZE / BLOCK, LIST = STORE_FILES + BLOCK, FIRST = 9;
static const uint8_t FREE = 0xff, LAST = 0xfe, HOLDS = 0xa5;
struct Entry { uint8_t holds, folder, first, spare; uint32_t size, written; char name[52]; };
static const int ENTRIES = (FIRST - 1) * BLOCK / sizeof(Entry);
static bool mounted;

static void load(uint32_t at, void *to, size_t size) { if (size) chipCall(CHIP_STORE_READ, at, (int32_t)to, size, 0, 0, 0); }
static void save(uint32_t at, const void *from, size_t size) { if (size) chipCall(CHIP_STORE_WRITE, at, (int32_t)from, size, 0, 0, 0); }
static uint8_t after(uint8_t block) {
  uint8_t next;
  load(STORE_FILES + block, &next, 1);
  return next;
}
static void follow(uint8_t block, uint8_t next) { save(STORE_FILES + block, &next, 1); }
static uint32_t placeOf(int index) { return LIST + index * sizeof(Entry); }
static bool entryAt(int index, Entry &entry) {
  load(placeOf(index), &entry, sizeof entry);
  return entry.holds == HOLDS;
}
static int find(const char *path, Entry &entry) {
  for (int i = 0; i < ENTRIES; i++) if (entryAt(i, entry) && !strcmp(entry.name, path)) return i;
  return -1;
}
static void release(uint8_t block) {
  while (block < BLOCKS) {
    const uint8_t next = after(block);
    follow(block, FREE);
    block = next;
  }
}
// With one / before it and none after.
static bool tidy(const char *path, char *out) {
  if (!path || path[0] != '/') return false;
  size_t length = strlen(path);
  while (length > 1 && path[length - 1] == '/') length--;
  if (length >= sizeof(Entry::name)) return false;
  memcpy(out, path, length);
  out[length] = 0;
  return true;
}
static bool inside(const char *folder, const char *path) {
  const size_t length = strlen(folder);
  return length == 1 ? path[1] != 0 : !strncmp(folder, path, length) && path[length] == '/';
}
// Whether anything is in there: folders need no making.
static bool isFolder(const char *path) {
  Entry entry;
  if (!path[1]) return true;
  for (int i = 0; i < ENTRIES; i++) if (entryAt(i, entry) && ((entry.folder && !strcmp(entry.name, path)) || inside(path, entry.name))) return true;
  return false;
}

class FlashFile : public FileImpl {
public:
  FlashFile(int index, const char *path, bool writes, bool folder) : index(index), writes(writes), folder(folder) { strcpy(way, path); }
  ~FlashFile() override { close(); }

  size_t write(const uint8_t *from, size_t count) override {
    Entry entry;
    if (!open || !writes || folder || !entryAt(index, entry)) return 0;
    if (appends) at = entry.size;
    size_t done = 0;
    while (done < count) {
      const uint8_t block = blockFor(entry, at / BLOCK, true);
      if (block == LAST) break;
      const size_t from0 = at % BLOCK, now = min((size_t)(BLOCK - from0), count - done);
      save(STORE_FILES + block * BLOCK + from0, from + done, now);
      done += now;
      at += now;
      if (at > entry.size) entry.size = at;
    }
    entry.written = time(NULL);
    save(placeOf(index), &entry, sizeof entry);
    return done;
  }
  size_t read(uint8_t *to, size_t count) override {
    Entry entry;
    if (!open || folder || !entryAt(index, entry) || at >= entry.size) return 0;
    count = min(count, (size_t)(entry.size - at));
    for (size_t done = 0; done < count;) {
      const uint8_t block = blockFor(entry, at / BLOCK, false);
      if (block == LAST) return done;
      const size_t from = at % BLOCK, now = min((size_t)(BLOCK - from), count - done);
      load(STORE_FILES + block * BLOCK + from, to + done, now);
      done += now;
      at += now;
    }
    return count;
  }
  void flush() override {}
  bool seek(uint32_t to, SeekMode mode) override {
    const uint32_t end = size(), place = mode == SeekSet ? to : mode == SeekCur ? at + to : end + to;
    if (!open || place > end) return false;
    at = place;
    return true;
  }
  size_t position() const override { return at; }
  size_t size() const override {
    Entry entry;
    return !folder && entryAt(index, entry) ? entry.size : 0;
  }
  bool setBufferSize(size_t) override { return true; }
  void close() override { open = false; }
  time_t getLastWrite() override {
    Entry entry;
    return !folder && entryAt(index, entry) ? entry.written : 0;
  }
  const char *path() const override { return way; }
  const char *name() const override { return way[1] ? strrchr(way, '/') + 1 : way; }
  boolean isDirectory(void) override { return folder; }
  FileImplPtr openNextFile(const char *mode) override;
  boolean seekDir(long to) override {
    next = to;
    return folder;
  }
  String getNextFileName(void) override { return getNextFileName(NULL); }
  String getNextFileName(bool *isDir) override {
    char found[sizeof(Entry::name)];
    bool isFolder;
    if (!nextIn(found, isFolder)) return String();
    if (isDir) *isDir = isFolder;
    return String(found);
  }
  void rewindDirectory(void) override { next = 0; }
  operator bool() override { return open; }
  bool appends = false;

private:
  const int index;
  const bool writes, folder;
  bool open = true;
  char way[sizeof(Entry::name)];
  uint32_t at = 0;
  int next = 0;

  // The block that piece of it is in, a new one at its end if it's to be written.
  uint8_t blockFor(Entry &entry, uint32_t which, bool make) {
    uint8_t block = entry.first, before = LAST;
    for (uint32_t i = 0;; i++) {
      if (block >= BLOCKS) {
        if (!make) return LAST;
        block = FIRST;
        while (block < BLOCKS && after(block) != FREE) block++;
        if (block >= BLOCKS) return LAST;
        follow(block, LAST);
        if (before == LAST) entry.first = block;
        else follow(before, block);
      }
      if (i == which) return block;
      before = block;
      block = after(block);
    }
  }
  // The next file or folder right in this one: a folder is there by the first thing in it.
  bool nextIn(char *found, bool &isFolder) {
    Entry entry, other;
    if (!folder) return false;
    const size_t mine = way[1] ? strlen(way) + 1 : 1;
    while (next < ENTRIES) {
      const int here = next++;
      if (!entryAt(here, entry) || !inside(way, entry.name)) continue;
      char *deeper = strchr(entry.name + mine, '/');
      isFolder = deeper || entry.folder;
      if (deeper) *deeper = 0;
      bool told = false;
      if (isFolder) for (int i = 0; i < here && !told; i++) told = entryAt(i, other) && (!strcmp(other.name, entry.name) || inside(entry.name, other.name));
      if (told) continue;
      strcpy(found, entry.name);
      return true;
    }
    return false;
  }
};

class Flash : public FSImpl {
public:
  FileImplPtr open(const char *path, const char *mode, const bool) override {
    char way[sizeof(Entry::name)];
    if (!mounted || !tidy(path, way)) return FileImplPtr();
    Entry entry;
    int index = find(way, entry);
    const bool writes = mode[0] != 'r' || mode[1] == '+';
    if ((index < 0 || entry.folder) && isFolder(way)) return writes ? FileImplPtr() : std::make_shared<FlashFile>(-1, way, false, true);
    if (index < 0 && mode[0] == 'r') {
      log_e("%s does not exist", way);
      return FileImplPtr();
    }
    if (index < 0) {
      for (index = 0; index < ENTRIES && entryAt(index, entry); index++) { }
      if (index == ENTRIES) return FileImplPtr();
      memset(&entry, 0, sizeof entry);
      entry.holds = HOLDS;
      entry.first = LAST;
      strcpy(entry.name, way);
      save(placeOf(index), &entry, sizeof entry);
    } else if (mode[0] == 'w') {
      release(entry.first);
      entry.first = LAST;
      entry.size = 0;
      save(placeOf(index), &entry, sizeof entry);
    }
    auto file = std::make_shared<FlashFile>(index, way, writes, false);
    file->appends = mode[0] == 'a';
    if (file->appends) file->seek(0, SeekEnd);
    return file;
  }
  bool exists(const char *path) override {
    char way[sizeof(Entry::name)];
    Entry entry;
    return mounted && tidy(path, way) && (find(way, entry) >= 0 || isFolder(way));
  }
  bool rename(const char *from, const char *to) override {
    char before[sizeof(Entry::name)], now[sizeof(Entry::name)];
    Entry entry;
    if (!mounted || !tidy(from, before) || !tidy(to, now)) return false;
    const int index = find(before, entry);
    if (index < 0) return false;
    remove(to);
    strcpy(entry.name, now);
    save(placeOf(index), &entry, sizeof entry);
    return true;
  }
  bool remove(const char *path) override { return drop(path, false); }
  bool rmdir(const char *path) override { return drop(path, true); }
  bool mkdir(const char *path) override {
    char way[sizeof(Entry::name)];
    Entry entry;
    if (!mounted || !tidy(path, way) || find(way, entry) >= 0) return false;
    for (int i = 0; i < ENTRIES; i++) {
      if (entryAt(i, entry)) continue;
      memset(&entry, 0, sizeof entry);
      entry.holds = HOLDS;
      entry.folder = 1;
      entry.first = LAST;
      strcpy(entry.name, way);
      save(placeOf(i), &entry, sizeof entry);
      return true;
    }
    return false;
  }

private:
  bool drop(const char *path, bool folder) {
    char way[sizeof(Entry::name)];
    Entry entry;
    if (!mounted || !tidy(path, way)) return false;
    const int index = find(way, entry);
    if (index < 0 || (entry.folder != 0) != folder) return false;
    release(entry.first);
    entry.holds = 0;
    save(placeOf(index), &entry, sizeof entry);
    return true;
  }
};

FileImplPtr FlashFile::openNextFile(const char *mode) {
  char found[sizeof(Entry::name)];
  bool isFolder;
  return nextIn(found, isFolder) ? Flash().open(found, mode, false) : FileImplPtr();
}

LittleFSFS::LittleFSFS() : FS(FSImplPtr(new Flash())) {}
bool LittleFSFS::begin(bool, const char *, uint8_t, const char *) { return mounted = true; }
void LittleFSFS::end() { mounted = false; }
bool LittleFSFS::format() {
  uint8_t blank[BLOCK];
  memset(blank, 0xff, sizeof blank);
  for (uint32_t i = 0; i < FIRST; i++) save(STORE_FILES + i * BLOCK, blank, sizeof blank);
  return true;
}
size_t LittleFSFS::totalBytes() { return (BLOCKS - FIRST) * BLOCK; }
size_t LittleFSFS::usedBytes() {
  size_t used = 0;
  for (uint32_t i = FIRST; i < BLOCKS; i++) used += after(i) != FREE ? BLOCK : 0;
  return used;
}

LittleFSFS LittleFS;
SPIFFSFS SPIFFS;
