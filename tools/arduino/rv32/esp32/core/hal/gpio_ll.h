#pragma once
#include "soc/gpio_struct.h"
#include "driver/gpio.h"
#define gpio_ll_set_level(device, pin, level) gpio_set_level((gpio_num_t)(pin), level)
#define gpio_ll_get_level(device, pin) gpio_get_level((gpio_num_t)(pin))
