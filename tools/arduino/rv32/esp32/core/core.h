// What the core's own files have in common. Not for sketches.
#pragma once
#include <stdint.h>
#include <stddef.h>
#include "chip.h"
#include "sdkconfig.h"

#ifdef __cplusplus
// --- rtos.cpp ---
// Starts the task that runs a sketch, on the stack it's called on, which goes down to `bottom`.
void rtosBegin(uint32_t bottom);
// The number of an interrupt, and what it interrupted: which to go on with.
extern "C" uint32_t *rtosInterrupt(int number, uint32_t *frame);
// Waits until that time, in microseconds, while others go on.
void rtosDelayUntil(uint64_t micros);
// Lowest and highest place of the memory the heap may have, and how much of it is taken.
extern "C" uint32_t heapTop(void);

// --- Who sees to an interrupt ---
void gpioInterrupt(int pin);
void timerInterrupt(int index);
void wireInterrupt(int number);
// The Wire library, once a board is a slave.
extern void (*wireListener)(int number);

// --- What the chip's own timers are used for: the first four are the sketch's (timer.cpp) ---
enum {TIMER_TICK = 31, TIMER_SERVICE = 30, TIMER_TOUCH = 29};

// --- What's kept without a supply: 64 KB, in pieces ---
enum {STORE_EEPROM = 0x0000, STORE_NVS = 0x1000, STORE_NVS_SIZE = 0x5000, STORE_FILES = 0x6000, STORE_FILES_SIZE = 0x8000, STORE_RTC = 0xE000, STORE_RTC_SIZE = 0x2000};

// --- Others ---
extern bool wifiIsOn;
void rtcKeep(void);
#endif
