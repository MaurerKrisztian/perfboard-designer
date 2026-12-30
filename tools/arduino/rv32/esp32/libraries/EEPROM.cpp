#include "EEPROM.h"
#include "core.h"

// 4 KB of what the chip remembers without a supply. As on the board, what's written is only kept once
// commit() is called.
static const size_t MOST = 4096;

EEPROMClass::EEPROMClass(void) : _handle(0), _data(0), _size(0), _dirty(false), _name("eeprom") {}
EEPROMClass::EEPROMClass(uint32_t) : EEPROMClass() {}
EEPROMClass::EEPROMClass(const char *name) : EEPROMClass() { _name = name; }
EEPROMClass::~EEPROMClass(void) { end(); }

bool EEPROMClass::begin(size_t size) {
  if (!size || size > MOST) return false;
  free(_data);
  _data = (uint8_t *)malloc(size);
  if (!_data) return false;
  chipCall(CHIP_STORE_READ, STORE_EEPROM, (int32_t)_data, size, 0, 0, 0);
  _size = size;
  _dirty = false;
  return true;
}
void EEPROMClass::end() {
  if (!_size) return;
  commit();
  free(_data);
  _data = 0;
  _size = 0;
}
bool EEPROMClass::commit() {
  if (!_size || !_data) return false;
  if (_dirty) chipCall(CHIP_STORE_WRITE, STORE_EEPROM, (int32_t)_data, _size, 0, 0, 0);
  _dirty = false;
  return true;
}
uint8_t EEPROMClass::read(int address) { return address < 0 || (size_t)address >= _size ? 0 : _data[address]; }
void EEPROMClass::write(int address, uint8_t value) {
  if (address < 0 || (size_t)address >= _size || _data[address] == value) return;
  _data[address] = value;
  _dirty = true;
}
uint8_t *EEPROMClass::getDataPtr() {
  _dirty = true;
  return _data;
}
uint16_t EEPROMClass::length() { return _size; }
uint16_t EEPROMClass::convert(bool, const char *, const char *) { return _size; }

template <class T> T EEPROMClass::readAll(int address, T &value) {
  if (address >= 0 && address + sizeof(T) <= _size) memcpy((void *)&value, _data + address, sizeof(T));
  return value;
}
template <class T> T EEPROMClass::writeAll(int address, const T &value) {
  if (address < 0 || address + sizeof(T) > _size) return 0;
  memcpy(_data + address, (const void *)&value, sizeof(T));
  _dirty = true;
  return sizeof(T);
}
#define EEPROM_OF(name, type) \
  type EEPROMClass::read##name(int address) { type value = 0; return readAll(address, value); } \
  size_t EEPROMClass::write##name(int address, type value) { if (address < 0 || address + sizeof value > _size) return 0; writeAll(address, value); return sizeof value; }
EEPROM_OF(Byte, uint8_t) EEPROM_OF(Char, int8_t) EEPROM_OF(UChar, uint8_t) EEPROM_OF(Short, int16_t) EEPROM_OF(UShort, uint16_t)
EEPROM_OF(Int, int32_t) EEPROM_OF(UInt, uint32_t) EEPROM_OF(Long, int32_t) EEPROM_OF(ULong, uint32_t) EEPROM_OF(Long64, int64_t)
EEPROM_OF(ULong64, uint64_t) EEPROM_OF(Float, float_t) EEPROM_OF(Double, double_t)
bool EEPROMClass::readBool(int address) { return readByte(address) == 1; }
size_t EEPROMClass::writeBool(int address, bool value) { return writeByte(address, value); }

size_t EEPROMClass::readString(int address, char *value, size_t most) {
  if (!value || address < 0 || (size_t)address >= _size) return 0;
  const size_t length = strnlen((const char *)_data + address, _size - address);
  if (address + length >= _size || length >= most) return 0;
  memcpy(value, _data + address, length + 1);
  return length;
}
String EEPROMClass::readString(int address) {
  if (address < 0 || (size_t)address >= _size) return String();
  const size_t length = strnlen((const char *)_data + address, _size - address);
  return address + length >= _size ? String() : String((const char *)_data + address);
}
size_t EEPROMClass::readBytes(int address, void *value, size_t most) {
  if (!value || !most || address < 0 || address + most > _size) return 0;
  memcpy(value, _data + address, most);
  return most;
}
size_t EEPROMClass::writeString(int address, const char *value) {
  if (!value || address < 0 || address + strlen(value) + 1 > _size) return 0;
  strcpy((char *)_data + address, value);
  _dirty = true;
  return strlen(value);
}
size_t EEPROMClass::writeString(int address, String value) { return writeString(address, value.c_str()); }
size_t EEPROMClass::writeBytes(int address, const void *value, size_t size) {
  if (!value || !size || address < 0 || address + size > _size) return 0;
  memcpy(_data + address, value, size);
  _dirty = true;
  return size;
}

EEPROMClass EEPROM;
