#pragma once
#include <stdint.h>
#include <stdbool.h>
#include "driver/adc.h"
typedef enum {ADC_0db, ADC_2_5db, ADC_6db, ADC_11db, ADC_ATTENDB_MAX} adc_attenuation_t;
#ifdef __cplusplus
extern "C" {
#endif
uint16_t analogRead(uint8_t pin);
uint32_t analogReadMilliVolts(uint8_t pin);
void analogReadResolution(uint8_t bits);
void analogSetWidth(uint8_t bits);
void analogSetClockDiv(uint8_t clockDiv);
void analogSetAttenuation(adc_attenuation_t attenuation);
void analogSetPinAttenuation(uint8_t pin, adc_attenuation_t attenuation);
bool adcAttachPin(uint8_t pin);
void analogSetVRefPin(uint8_t pin);
int hallRead();
int8_t digitalPinToAnalogChannel(uint8_t pin);
int8_t analogChannelToDigitalPin(uint8_t channel);
#ifdef __cplusplus
}
#endif
#define analogInputToDigitalPin(p) analogChannelToDigitalPin(p)
#define NUM_ANALOG_INPUTS SOC_ADC_PINS
