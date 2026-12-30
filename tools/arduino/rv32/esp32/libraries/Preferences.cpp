#include "Preferences.h"
#include "nvs.h"

Preferences::Preferences() : _handle(0), _started(false), _readOnly(false) {}
Preferences::~Preferences() { end(); }

bool Preferences::begin(const char *name, bool readOnly, const char *) {
  if (_started) return false;
  _readOnly = readOnly;
  const esp_err_t error = nvs_open(name, readOnly ? NVS_READONLY : NVS_READWRITE, &_handle);
  if (error) {
    log_e("nvs_open failed: %s", error == ESP_ERR_NVS_NOT_FOUND ? "NOT_FOUND" : "NOT_ENOUGH_SPACE");
    return false;
  }
  return _started = true;
}
void Preferences::end() {
  if (_started) nvs_close(_handle);
  _started = false;
}
bool Preferences::clear() { return _started && !_readOnly && nvs_erase_all(_handle) == ESP_OK; }
bool Preferences::remove(const char *key) { return _started && key && !_readOnly && nvs_erase_key(_handle, key) == ESP_OK; }

#define PREFERENCE(name, type, kind) \
  size_t Preferences::put##name(const char *key, type value) { return _started && key && !_readOnly && nvs_set_##kind(_handle, key, value) == ESP_OK ? sizeof value : 0; } \
  type Preferences::get##name(const char *key, const type otherwise) { type value = otherwise; if (_started && key) nvs_get_##kind(_handle, key, &value); return value; }
PREFERENCE(Char, int8_t, i8) PREFERENCE(UChar, uint8_t, u8) PREFERENCE(Short, int16_t, i16) PREFERENCE(UShort, uint16_t, u16)
PREFERENCE(Int, int32_t, i32) PREFERENCE(UInt, uint32_t, u32) PREFERENCE(Long64, int64_t, i64) PREFERENCE(ULong64, uint64_t, u64)
size_t Preferences::putLong(const char *key, int32_t value) { return putInt(key, value); }
int32_t Preferences::getLong(const char *key, int32_t otherwise) { return getInt(key, otherwise); }
size_t Preferences::putULong(const char *key, uint32_t value) { return putUInt(key, value); }
uint32_t Preferences::getULong(const char *key, uint32_t otherwise) { return getUInt(key, otherwise); }
size_t Preferences::putBool(const char *key, bool value) { return putUChar(key, value); }
bool Preferences::getBool(const char *key, bool otherwise) { return getUChar(key, otherwise) == 1; }
size_t Preferences::putFloat(const char *key, float_t value) { return putBytes(key, &value, sizeof value); }
float_t Preferences::getFloat(const char *key, float_t otherwise) {
  getBytes(key, &otherwise, sizeof otherwise);
  return otherwise;
}
size_t Preferences::putDouble(const char *key, double_t value) { return putBytes(key, &value, sizeof value); }
double_t Preferences::getDouble(const char *key, double_t otherwise) {
  getBytes(key, &otherwise, sizeof otherwise);
  return otherwise;
}

size_t Preferences::putString(const char *key, const char *value) { return _started && key && value && !_readOnly && nvs_set_str(_handle, key, value) == ESP_OK ? strlen(value) : 0; }
size_t Preferences::putString(const char *key, String value) { return putString(key, value.c_str()); }
size_t Preferences::getString(const char *key, char *value, size_t most) {
  size_t length = most;
  return _started && key && value && most && nvs_get_str(_handle, key, value, &length) == ESP_OK ? length : 0;
}
String Preferences::getString(const char *key, String otherwise) {
  size_t length = 0;
  if (!_started || !key || nvs_get_str(_handle, key, NULL, &length) || !length) return otherwise;
  char text[length];
  return nvs_get_str(_handle, key, text, &length) ? otherwise : String(text);
}
size_t Preferences::putBytes(const char *key, const void *value, size_t length) { return _started && key && value && length && !_readOnly && nvs_set_blob(_handle, key, value, length) == ESP_OK ? length : 0; }
size_t Preferences::getBytesLength(const char *key) {
  size_t length = 0;
  return _started && key && nvs_get_blob(_handle, key, NULL, &length) == ESP_OK ? length : 0;
}
size_t Preferences::getBytes(const char *key, void *value, size_t most) {
  const size_t length = getBytesLength(key);
  if (!length || !value || !most) return length;
  if (length > most) return 0;
  size_t room = most;
  return nvs_get_blob(_handle, key, value, &room) == ESP_OK ? length : 0;
}

PreferenceType Preferences::getType(const char *key) {
  static const char LETTERS[] = "cCsSiIlL\"b";
  char type = 0;
  if (!_started || !key || nvsLength(_handle, key, &type) < 0) return PT_INVALID;
  const char *at = strchr(LETTERS, type);
  return at ? (PreferenceType)(at - LETTERS) : PT_INVALID;
}
bool Preferences::isKey(const char *key) { return getType(key) != PT_INVALID; }
size_t Preferences::freeEntries() { return _started ? nvsRoom() : 0; }
