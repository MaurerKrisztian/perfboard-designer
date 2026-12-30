#pragma once
#include <stdint.h>
#include "esp_err.h"
typedef enum {ADC1_CHANNEL_0, ADC1_CHANNEL_1, ADC1_CHANNEL_2, ADC1_CHANNEL_3, ADC1_CHANNEL_4, ADC1_CHANNEL_5, ADC1_CHANNEL_6, ADC1_CHANNEL_7, ADC1_CHANNEL_8, ADC1_CHANNEL_9, ADC1_CHANNEL_MAX} adc1_channel_t;
typedef enum {ADC_ATTEN_DB_0, ADC_ATTEN_DB_2_5, ADC_ATTEN_DB_6, ADC_ATTEN_DB_11, ADC_ATTEN_DB_12 = 3} adc_atten_t;
typedef enum {ADC_WIDTH_BIT_9 = 9, ADC_WIDTH_BIT_10, ADC_WIDTH_BIT_11, ADC_WIDTH_BIT_12} adc_bits_width_t;
#ifdef __cplusplus
extern "C" {
#endif
esp_err_t adc1_config_width(adc_bits_width_t width);
esp_err_t adc1_config_channel_atten(adc1_channel_t channel, adc_atten_t atten);
int adc1_get_raw(adc1_channel_t channel);
#ifdef __cplusplus
}
#endif
