#pragma once
#include "driver/gpio.h"
#ifdef __cplusplus
extern "C" {
#endif
static inline bool rtc_gpio_is_valid_gpio(gpio_num_t pin) { (void)pin; return true; }
static inline esp_err_t rtc_gpio_init(gpio_num_t pin) { (void)pin; return ESP_OK; }
static inline esp_err_t rtc_gpio_deinit(gpio_num_t pin) { (void)pin; return ESP_OK; }
static inline esp_err_t rtc_gpio_pullup_en(gpio_num_t pin) { return gpio_pullup_en(pin); }
static inline esp_err_t rtc_gpio_pullup_dis(gpio_num_t pin) { return gpio_pullup_dis(pin); }
static inline esp_err_t rtc_gpio_pulldown_en(gpio_num_t pin) { return gpio_pulldown_en(pin); }
static inline esp_err_t rtc_gpio_pulldown_dis(gpio_num_t pin) { return gpio_pulldown_dis(pin); }
static inline esp_err_t rtc_gpio_hold_en(gpio_num_t pin) { return gpio_hold_en(pin); }
static inline esp_err_t rtc_gpio_hold_dis(gpio_num_t pin) { return gpio_hold_dis(pin); }
static inline int rtc_gpio_get_level(gpio_num_t pin) { return gpio_get_level(pin); }
#ifdef __cplusplus
}
#endif
// Libraries switch a pin over from its use while asleep: none has any here.
typedef struct { uint32_t reg, mux, pullup, pulldown; } rtc_gpio_desc_t;
extern const rtc_gpio_desc_t rtc_gpio_desc[SOC_GPIO_PIN_COUNT];
#define ESP_REG(addr) (*((volatile uint32_t *)(addr)))
