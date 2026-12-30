#pragma once
#include <stdint.h>
#include <stdbool.h>
#if CONFIG_IDF_TARGET_ESP32
typedef uint16_t touch_value_t;
#else
typedef uint32_t touch_value_t;
#endif
#ifdef __cplusplus
extern "C" {
#endif
touch_value_t touchRead(uint8_t pin);
void touchSetCycles(uint16_t measure, uint16_t sleep);
void touchAttachInterrupt(uint8_t pin, void (*userFunc)(void), touch_value_t threshold);
void touchAttachInterruptArg(uint8_t pin, void (*userFunc)(void *), void *arg, touch_value_t threshold);
void touchDetachInterrupt(uint8_t pin);
bool touchInterruptGetLastStatus(uint8_t pin);
void touchSleepWakeUpEnable(uint8_t pin, touch_value_t threshold);
int8_t digitalPinToTouchChannel(uint8_t pin);
#ifdef __cplusplus
}
#endif
