#pragma once
#include "rom/ets_sys.h"
#define gpio_pad_select_gpio(pin) gpio_reset_pin((gpio_num_t)(pin))
#define esp_rom_gpio_pad_select_gpio(pin) gpio_reset_pin((gpio_num_t)(pin))
