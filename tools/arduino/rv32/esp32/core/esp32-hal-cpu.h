#pragma once
#include <stdint.h>
#include <stdbool.h>
#ifdef __cplusplus
extern "C" {
#endif
bool setCpuFrequencyMhz(uint32_t cpu_freq_mhz);
uint32_t getCpuFrequencyMhz();
uint32_t getXtalFrequencyMhz();
uint32_t getApbFrequency();
#ifdef __cplusplus
}
#endif
