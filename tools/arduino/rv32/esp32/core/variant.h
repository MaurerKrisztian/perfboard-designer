// What of a board's pins the core has to know: compiled once for each (variant.cpp), the rest of it once for
// each chip.
#pragma once
#include <stdint.h>
// The pins of each serial port if a sketch doesn't say others, in and out: -1 for none.
extern const int8_t variantSerialPins[4][2];
// Those of its I2C, data and clock, and of its SPI: clock, in, out and select.
extern const int8_t variantWirePins[2][2];
extern const int8_t variantSpiPins[4];
