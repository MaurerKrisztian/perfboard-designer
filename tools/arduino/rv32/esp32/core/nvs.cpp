// What a board remembers without a supply, by a name in a namespace: Preferences and nvs_…() keep it here.
// One record after another in the chip's store, each {its length, whether it holds, its type, the namespace,
// the lengths of its name and its value, its name, its value}. A changed one is added at the end and the old
// one let go of; the room they leave is taken back once the end is reached.
#include "Arduino.h"
#include "core.h"
#include "nvs_flash.h"

struct Record { uint16_t size; uint8_t holds, type, space, name; uint16_t length; };
static const uint16_t BLANK = 0xffff;
static const uint8_t HOLDS = 0xa5, SPACE = 0;
static const uint32_t END = STORE_NVS + STORE_NVS_SIZE;

static void load(uint32_t at, void *to, size_t length) { if (length) chipCall(CHIP_STORE_READ, at, (int32_t)to, length, 0, 0, 0); }
static void save(uint32_t at, const void *from, size_t length) { if (length) chipCall(CHIP_STORE_WRITE, at, (int32_t)from, length, 0, 0, 0); }

// Where the records end.
static uint32_t endOf(void) {
  uint32_t at = STORE_NVS;
  for (Record record; at + sizeof record <= END; at += record.size) {
    load(at, &record, sizeof record);
    if (record.size == BLANK || record.size < sizeof record || at + record.size > END) break;
  }
  return at;
}

static uint32_t find(uint8_t space, const char *key, Record *out) {
  const size_t length = strlen(key);
  char name[16];
  if (length >= sizeof name) return 0;
  const uint32_t end = endOf();
  for (uint32_t at = STORE_NVS; at < end; at += out->size) {
    load(at, out, sizeof *out);
    if (out->holds != HOLDS || out->space != space || out->name != length) continue;
    load(at + sizeof *out, name, length);
    if (!memcmp(name, key, length)) return at;
  }
  return 0;
}

static void drop(uint32_t at) {
  const uint8_t none = 0;
  save(at + offsetof(Record, holds), &none, 1);
}

// Those that hold, one after another from the start again.
static uint32_t tidy(void) {
  uint8_t *all = (uint8_t *)malloc(STORE_NVS_SIZE);
  if (!all) return endOf();
  const uint32_t end = endOf();
  uint32_t kept = 0;
  Record record;
  for (uint32_t at = STORE_NVS; at < end; at += record.size) {
    load(at, &record, sizeof record);
    if (record.holds != HOLDS) continue;
    load(at, all + kept, record.size);
    kept += record.size;
  }
  save(STORE_NVS, all, kept);
  memset(all, 0xff, STORE_NVS_SIZE);
  save(STORE_NVS + kept, all, STORE_NVS_SIZE - kept);
  free(all);
  return STORE_NVS + kept;
}

static esp_err_t put(uint8_t space, const char *key, uint8_t type, const void *value, size_t length) {
  const size_t name = strlen(key);
  if (!name || name > 15) return ESP_ERR_INVALID_ARG;
  Record record;
  const uint32_t old = find(space, key, &record);
  if (old && record.type == type && record.length == length) {
    save(old + sizeof record + name, value, length);
    return ESP_OK;
  }
  const uint32_t size = (sizeof record + name + length + 3) & ~3U;
  uint32_t at = endOf();
  if (at + size > END) {
    if (old) drop(old);
    at = tidy();
    if (at + size > END) return ESP_ERR_NVS_NOT_ENOUGH_SPACE;
  } else if (old) drop(old);
  record = {(uint16_t)size, HOLDS, type, space, (uint8_t)name, (uint16_t)length};
  save(at + sizeof record, key, name);
  save(at + sizeof record + name, value, length);
  save(at, &record, sizeof record);
  return ESP_OK;
}

static esp_err_t get(uint8_t space, const char *key, uint8_t type, void *out, size_t *length) {
  Record record;
  const uint32_t at = find(space, key, &record);
  if (!at || (type && record.type != type)) return ESP_ERR_NVS_NOT_FOUND;
  if (out && *length < record.length) return ESP_ERR_NVS_INVALID_LENGTH;
  *length = record.length;
  if (out) load(at + sizeof record + record.name, out, record.length);
  return ESP_OK;
}

extern "C" {
esp_err_t nvs_flash_init(void) { return ESP_OK; }
esp_err_t nvs_flash_erase(void) {
  uint8_t blank[256];
  memset(blank, 0xff, sizeof blank);
  for (uint32_t at = STORE_NVS; at < END; at += sizeof blank) save(at, blank, sizeof blank);
  return ESP_OK;
}
// A namespace is a number: what's kept under its name in the first.
esp_err_t nvs_open(const char *name, nvs_open_mode_t mode, nvs_handle_t *out) {
  uint8_t number = 0;
  size_t length = 1;
  if (get(SPACE, name, 'n', &number, &length) != ESP_OK) {
    if (mode == NVS_READONLY) return ESP_ERR_NVS_NOT_FOUND;
    const uint32_t end = endOf();
    Record record;
    for (uint32_t at = STORE_NVS; at < end; at += record.size) {
      load(at, &record, sizeof record);
      if (record.holds != HOLDS || record.space != SPACE) continue;
      uint8_t other;
      load(at + sizeof record + record.name, &other, 1);
      if (other > number) number = other;
    }
    number++;
    const esp_err_t error = put(SPACE, name, 'n', &number, 1);
    if (error) return error;
  }
  *out = number | (mode == NVS_READONLY ? 0x100 : 0);
  return ESP_OK;
}
void nvs_close(nvs_handle_t) {}
esp_err_t nvs_commit(nvs_handle_t) { return ESP_OK; }
esp_err_t nvs_erase_key(nvs_handle_t handle, const char *key) {
  Record record;
  const uint32_t at = find(handle & 255, key, &record);
  if (!at) return ESP_ERR_NVS_NOT_FOUND;
  drop(at);
  return ESP_OK;
}
esp_err_t nvs_erase_all(nvs_handle_t handle) {
  const uint32_t end = endOf();
  Record record;
  for (uint32_t at = STORE_NVS; at < end; at += record.size) {
    load(at, &record, sizeof record);
    if (record.holds == HOLDS && record.space == (handle & 255)) drop(at);
  }
  return ESP_OK;
}
#define NVS_NUMBER(name, type, letter) \
  esp_err_t nvs_set_##name(nvs_handle_t handle, const char *key, type value) { return handle & 0x100 ? ESP_ERR_INVALID_STATE : put(handle & 255, key, letter, &value, sizeof value); } \
  esp_err_t nvs_get_##name(nvs_handle_t handle, const char *key, type *out) { size_t length = sizeof *out; return get(handle & 255, key, letter, out, &length); }
NVS_NUMBER(i8, int8_t, 'c') NVS_NUMBER(u8, uint8_t, 'C') NVS_NUMBER(i16, int16_t, 's') NVS_NUMBER(u16, uint16_t, 'S')
NVS_NUMBER(i32, int32_t, 'i') NVS_NUMBER(u32, uint32_t, 'I') NVS_NUMBER(i64, int64_t, 'l') NVS_NUMBER(u64, uint64_t, 'L')
esp_err_t nvs_set_str(nvs_handle_t handle, const char *key, const char *value) { return handle & 0x100 ? ESP_ERR_INVALID_STATE : put(handle & 255, key, '"', value, strlen(value) + 1); }
esp_err_t nvs_get_str(nvs_handle_t handle, const char *key, char *out, size_t *length) { return get(handle & 255, key, '"', out, length); }
esp_err_t nvs_set_blob(nvs_handle_t handle, const char *key, const void *value, size_t length) { return handle & 0x100 ? ESP_ERR_INVALID_STATE : put(handle & 255, key, 'b', value, length); }
esp_err_t nvs_get_blob(nvs_handle_t handle, const char *key, void *out, size_t *length) { return get(handle & 255, key, 'b', out, length); }
int nvsLength(nvs_handle_t handle, const char *key, char *type) {
  Record record;
  if (!find(handle & 255, key, &record)) return -1;
  if (type) *type = record.type;
  return record.length;
}
size_t nvsRoom(void) { return (END - endOf()) / 32; }
}
