#include "SPI.h"
#include "core.h"
#include "variant.h"

SPIClass::SPIClass(uint8_t bus) : _port(bus == HSPI ? 1 : 0) {}
SPIClass::~SPIClass() { end(); }

bool SPIClass::begin(int8_t sck, int8_t miso, int8_t mosi, int8_t ss) {
  if (_begun) return true;
  if (sck < 0 && miso < 0 && mosi < 0 && ss < 0) {
#if CONFIG_IDF_TARGET_ESP32
    // The second one's own pins.
    if (_port) sck = 14, miso = 12, mosi = 13, ss = 15;
    else
#endif
    sck = variantSpiPins[0], miso = variantSpiPins[1], mosi = variantSpiPins[2], ss = variantSpiPins[3];
  }
  _sck = sck, _miso = miso, _mosi = mosi, _ss = ss;
  if (!_lock) _lock = xSemaphoreCreateRecursiveMutex();
  chipCall(CHIP_SPI_BEGIN, _port, _sck, _miso, _mosi, 0, 0);
  _begun = true;
  _set();
  if (_use_hw_ss) setHwCs(true);
  return true;
}
void SPIClass::end() {
  if (!_begun) return;
  chipAsk(CHIP_SPI_END, _port);
  _begun = false;
}
void SPIClass::_set() {
  if (_begun) chipCall(CHIP_SPI_MODE, _port, _freq, _mode, _order == SPI_LSBFIRST, 0, 0);
}
void SPIClass::setHwCs(bool use) {
  _use_hw_ss = use;
  if (!use || _ss < 0 || !_begun) return;
  digitalWrite(_ss, HIGH);
  pinMode(_ss, OUTPUT);
}
void SPIClass::setFrequency(uint32_t freq) { _freq = freq ? freq : 1; _set(); }
void SPIClass::setBitOrder(uint8_t order) { _order = order; _set(); }
void SPIClass::setDataMode(uint8_t mode) { _mode = mode & 3; _set(); }
// As the chip keeps it: its 80 MHz are divided by bits 18 to 30 and bits 12 to 17, each less one.
void SPIClass::setClockDivider(uint32_t divider) {
  setFrequency(divider & 0x80000000 ? 80000000 : 80000000 / ((divider >> 18 & 0x1fff) + 1) / ((divider >> 12 & 63) + 1));
}
uint32_t SPIClass::getClockDivider() {
  if (_freq >= 80000000) return 0x80000000;
  const uint32_t by = 80000000 / _freq, before = by / 64 + 1, beats = by / before > 1 ? by / before : 2;
  return (before - 1) << 18 | (beats - 1) << 12 | (beats / 2 - 1) << 6 | (beats - 1);
}

void SPIClass::beginTransaction(SPISettings settings) {
  if (_lock) xSemaphoreTakeRecursive(_lock, portMAX_DELAY);
  if (settings._clock == _freq && settings._bitOrder == _order && settings._dataMode == _mode) return;
  _freq = settings._clock ? settings._clock : 1;
  _order = settings._bitOrder;
  _mode = settings._dataMode & 3;
  _set();
}
void SPIClass::endTransaction() {
  if (_lock) xSemaphoreGiveRecursive(_lock);
}

void SPIClass::_go(const void *from, void *to, uint32_t size) {
  if (!size) return;
  if (!_begun) {
    if (to) memset(to, 0, size);
    return;
  }
  if (_use_hw_ss) digitalWrite(_ss, LOW);
  chipCall(CHIP_SPI_GO, _port, (int32_t)from, (int32_t)to, size, 0, 0);
  chipFinish(CHIP_JOB_SPI + _port);
  if (_use_hw_ss) digitalWrite(_ss, HIGH);
}
// A number goes with its highest byte first, or its lowest if the lowest bit does.
uint8_t SPIClass::transfer(uint8_t data) {
  _go(&data, &data, 1);
  return data;
}
uint16_t SPIClass::transfer16(uint16_t data) {
  if (_order != SPI_LSBFIRST) data = __builtin_bswap16(data);
  _go(&data, &data, 2);
  return _order != SPI_LSBFIRST ? __builtin_bswap16(data) : data;
}
uint32_t SPIClass::transfer32(uint32_t data) {
  if (_order != SPI_LSBFIRST) data = __builtin_bswap32(data);
  _go(&data, &data, 4);
  return _order != SPI_LSBFIRST ? __builtin_bswap32(data) : data;
}
void SPIClass::transfer(void *data, uint32_t size) { _go(data, data, size); }
void SPIClass::transferBytes(const uint8_t *data, uint8_t *out, uint32_t size) { _go(data, out, size); }
// Whole bytes of it, as the chip's bits go by bytes here.
void SPIClass::transferBits(uint32_t data, uint32_t *out, uint8_t bits) {
  const uint8_t bytes = (bits + 7) / 8;
  uint8_t all[4];
  for (uint8_t i = 0; i < bytes; i++) all[i] = data << (bytes * 8 - bits) >> 8 * (bytes - 1 - i);
  _go(all, all, bytes);
  if (!out) return;
  *out = 0;
  for (uint8_t i = 0; i < bytes; i++) *out = *out << 8 | all[i];
  *out >>= bytes * 8 - bits;
}
void SPIClass::write(uint8_t data) { _go(&data, NULL, 1); }
void SPIClass::write16(uint16_t data) { transfer16(data); }
void SPIClass::write32(uint32_t data) { transfer32(data); }
void SPIClass::writeBytes(const uint8_t *data, uint32_t size) { _go(data, NULL, size); }
void SPIClass::writePixels(const void *data, uint32_t size) {
  const uint8_t *from = (const uint8_t *)data;
  uint8_t some[64];
  while (size) {
    const uint32_t now = size > sizeof some ? sizeof some : size;
    for (uint32_t i = 0; i < now; i++) some[i] = from[i ^ 1];
    _go(some, NULL, now);
    from += now, size -= now;
  }
}
void SPIClass::writePattern(const uint8_t *data, uint8_t size, uint32_t repeat) {
  if (!size || size > 64) return;
  uint8_t some[64];
  const uint32_t each = sizeof some / size;
  for (uint32_t i = 0; i < each * size; i++) some[i] = data[i % size];
  for (; repeat; repeat -= repeat < each ? repeat : each) _go(some, NULL, (repeat < each ? repeat : each) * size);
}

#if CONFIG_IDF_TARGET_ESP32
SPIClass SPI(VSPI);
#else
SPIClass SPI(FSPI);
#endif
