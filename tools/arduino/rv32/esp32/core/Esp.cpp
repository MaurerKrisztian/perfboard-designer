#include "Arduino.h"
#include "core.h"

EspClass ESP;
extern "C" uint32_t __data_from[], __data_start[], __data_end[];

void EspClass::restart() { esp_restart(); }
uint32_t EspClass::getHeapSize() { return getFreeHeap() + (heapTop() - (uint32_t)__data_end); }
uint32_t EspClass::getFreeHeap() { return esp_get_free_heap_size(); }
uint32_t EspClass::getMinFreeHeap() { return esp_get_minimum_free_heap_size(); }
uint32_t EspClass::getMaxAllocHeap() { return heap_caps_get_largest_free_block(MALLOC_CAP_INTERNAL); }
uint16_t EspClass::getChipRevision() {
  esp_chip_info_t info;
  esp_chip_info(&info);
  return info.revision;
}
const char *EspClass::getChipModel() {
#if CONFIG_IDF_TARGET_ESP32S3
  return "ESP32-S3";
#elif CONFIG_IDF_TARGET_ESP32C3
  return "ESP32-C3";
#else
  return "ESP32-D0WD-V3";
#endif
}
uint8_t EspClass::getChipCores() { return SOC_CPU_CORES_NUM; }
uint32_t EspClass::getSketchSize() { return (uint32_t)__data_from + ((uint32_t)__data_end - (uint32_t)__data_start) - 0x1000; }
uint64_t EspClass::getEfuseMac() {
  uint64_t mac = 0;
  esp_efuse_mac_get_default((uint8_t *)&mac);
  return mac;
}
