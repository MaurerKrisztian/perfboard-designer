#pragma once
#include "esp_err.h"
#include "esp32-hal-dac.h"
typedef enum {DAC_CHANNEL_1, DAC_CHANNEL_2, DAC_CHANNEL_MAX} dac_channel_t;
static inline esp_err_t dac_output_enable(dac_channel_t channel) { (void)channel; return ESP_OK; }
static inline esp_err_t dac_output_disable(dac_channel_t channel) { dacDisable(channel == DAC_CHANNEL_1 ? 25 : 26); return ESP_OK; }
static inline esp_err_t dac_output_voltage(dac_channel_t channel, uint8_t value) { dacWrite(channel == DAC_CHANNEL_1 ? 25 : 26, value); return ESP_OK; }
