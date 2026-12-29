// What sketches ask Espressif's own software about WiFi beside the WiFi library: it's as they'd like it.
#pragma once
#include "esp_err.h"
#include "esp_wifi_types.h"
static inline esp_err_t esp_wifi_set_ps(wifi_ps_type_t) { return ESP_OK; }
static inline esp_err_t esp_wifi_set_max_tx_power(int8_t) { return ESP_OK; }
static inline esp_err_t esp_wifi_set_protocol(wifi_interface_t, uint8_t) { return ESP_OK; }
static inline esp_err_t esp_wifi_set_mac(wifi_interface_t, const uint8_t *) { return ESP_OK; }
static inline esp_err_t esp_wifi_start(void) { return ESP_OK; }
static inline esp_err_t esp_wifi_stop(void) { return ESP_OK; }
static inline esp_err_t esp_wifi_deinit(void) { return ESP_OK; }
