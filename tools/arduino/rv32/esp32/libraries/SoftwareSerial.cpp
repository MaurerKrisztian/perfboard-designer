#include "SoftwareSerial.h"

// The chip's ports 4 to 6 are nobody else's.
static uint8_t next() {
  static uint8_t made;
  return 4 + made++ % 3;
}
SoftwareSerial::SoftwareSerial() : port(next()) {}
SoftwareSerial::SoftwareSerial(int8_t rxPin, int8_t txPin, bool) : port(next()), rx(rxPin), tx(txPin) {}
void SoftwareSerial::begin(uint32_t baud, uint32_t config, int8_t rxPin, int8_t txPin, bool, int, int) {
  rx = rxPin;
  tx = txPin;
  port.begin(baud, config, rx, tx);
}
