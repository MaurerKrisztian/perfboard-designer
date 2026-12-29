#pragma once
#include "driver/gpio.h"
#include "esp_system.h"
#ifdef __cplusplus
extern "C" {
#endif
void ets_delay_us(uint32_t us);
#define esp_rom_delay_us ets_delay_us
#define ets_printf printf
#ifdef __cplusplus
}
#endif
