#pragma once
#include <stdint.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <stdarg.h>
#include <inttypes.h>
#include <string.h>
#include <math.h>
#include "sdkconfig.h"
// FastLED goes by this for whether an int32_t is another type than an int, as it is here on each of the chips.
#define FASTLED_RISCV
#include "soc/soc_caps.h"
#include "esp_system.h"
#include "esp_sleep.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/queue.h"
#include "freertos/semphr.h"
#include "freertos/timers.h"
#include "freertos/event_groups.h"
#include "esp32-hal-log.h"
#include "esp32-hal-gpio.h"
#include "esp32-hal-adc.h"
#include "esp32-hal-dac.h"
#include "esp32-hal-ledc.h"
#include "esp32-hal-timer.h"
#include "esp32-hal-touch.h"
#include "esp32-hal-rgb-led.h"
#include "esp32-hal-cpu.h"

#ifndef F_CPU
#define F_CPU 240000000L
#endif
#define ARDUINO_EVENT_RUNNING_CORE ARDUINO_RUNNING_CORE

#ifdef __cplusplus
extern "C" {
#endif
void yield(void);
unsigned long micros();
unsigned long millis();
void delay(uint32_t);
void delayMicroseconds(uint32_t us);
#define optimistic_yield(u)
float temperatureRead();
void enableCore0WDT();
void disableCore0WDT();
void enableCore1WDT();
void disableCore1WDT();
void enableLoopWDT();
void disableLoopWDT();
void feedLoopWDT();
BaseType_t xTaskCreateUniversal(TaskFunction_t pxTaskCode, const char *const pcName, const uint32_t usStackDepth, void *const pvParameters, UBaseType_t uxPriority, TaskHandle_t *const pxCreatedTask, const BaseType_t xCoreID);
bool psramInit();
bool psramFound();
void *ps_malloc(size_t size);
void *ps_calloc(size_t n, size_t size);
void *ps_realloc(void *ptr, size_t size);
bool btStart();
bool btStop();
bool btStarted();
#ifdef __cplusplus
}
#endif
