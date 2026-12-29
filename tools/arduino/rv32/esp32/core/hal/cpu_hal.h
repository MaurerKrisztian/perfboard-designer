#pragma once
#include <stdint.h>
static inline uint32_t cpu_hal_get_cycle_count(void) { uint32_t cycles; __asm__ volatile("rdcycle %0" : "=r"(cycles)); return cycles; }
#define esp_cpu_get_cycle_count cpu_hal_get_cycle_count
#define esp_cpu_get_ccount cpu_hal_get_cycle_count
#define xthal_get_ccount cpu_hal_get_cycle_count
