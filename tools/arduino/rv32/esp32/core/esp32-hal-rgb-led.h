#pragma once
#include <stddef.h>
#include <stdint.h>
#ifndef RGB_BRIGHTNESS
#define RGB_BRIGHTNESS 64
#endif
#ifdef __cplusplus
extern "C" {
#endif
void neopixelWrite(uint8_t pin, uint8_t red_val, uint8_t green_val, uint8_t blue_val);
void rgbLedWrite(uint8_t pin, uint8_t red_val, uint8_t green_val, uint8_t blue_val);
// Sends bytes to lights with a chip in them, and waits for that: how long the pin is high for a 0 and for a 1,
// and how long each bit is, in ns.
void lightsShow(uint8_t pin, const uint8_t *bytes, size_t length, uint32_t zero, uint32_t one, uint32_t bit);
#ifdef __cplusplus
}
#endif
