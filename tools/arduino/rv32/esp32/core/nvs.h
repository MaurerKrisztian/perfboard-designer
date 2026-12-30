// What a board remembers without a supply, by a name in a namespace.
#pragma once
#include <stdint.h>
#include <stddef.h>
#include "esp_err.h"
#define ESP_ERR_NVS_BASE 0x1100
#define ESP_ERR_NVS_NOT_FOUND 0x1102
#define ESP_ERR_NVS_NO_FREE_PAGES 0x110d
#define ESP_ERR_NVS_NEW_VERSION_FOUND 0x1110
#define ESP_ERR_NVS_NOT_ENOUGH_SPACE 0x1105
#define ESP_ERR_NVS_INVALID_LENGTH 0x110c
typedef uint32_t nvs_handle_t;
typedef nvs_handle_t nvs_handle;
typedef enum {NVS_READONLY, NVS_READWRITE} nvs_open_mode_t;
#ifdef __cplusplus
extern "C" {
#endif
esp_err_t nvs_flash_init(void);
esp_err_t nvs_flash_erase(void);
esp_err_t nvs_open(const char *name, nvs_open_mode_t mode, nvs_handle_t *out);
void nvs_close(nvs_handle_t handle);
esp_err_t nvs_commit(nvs_handle_t handle);
esp_err_t nvs_erase_key(nvs_handle_t handle, const char *key);
esp_err_t nvs_erase_all(nvs_handle_t handle);
#define NVS_NUMBER(name, type) \
  esp_err_t nvs_set_##name(nvs_handle_t handle, const char *key, type value); \
  esp_err_t nvs_get_##name(nvs_handle_t handle, const char *key, type *out);
NVS_NUMBER(i8, int8_t) NVS_NUMBER(u8, uint8_t) NVS_NUMBER(i16, int16_t) NVS_NUMBER(u16, uint16_t)
NVS_NUMBER(i32, int32_t) NVS_NUMBER(u32, uint32_t) NVS_NUMBER(i64, int64_t) NVS_NUMBER(u64, uint64_t)
#undef NVS_NUMBER
esp_err_t nvs_set_str(nvs_handle_t handle, const char *key, const char *value);
esp_err_t nvs_get_str(nvs_handle_t handle, const char *key, char *out, size_t *length);
esp_err_t nvs_set_blob(nvs_handle_t handle, const char *key, const void *value, size_t length);
esp_err_t nvs_get_blob(nvs_handle_t handle, const char *key, void *out, size_t *length);
// How long what's kept under a name is, in bytes: -1 for nothing; and its type, a letter.
int nvsLength(nvs_handle_t handle, const char *key, char *type);
size_t nvsRoom(void);
#ifdef __cplusplus
}
#endif
