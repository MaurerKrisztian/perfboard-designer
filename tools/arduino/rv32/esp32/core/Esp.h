#ifndef ESP_H
#define ESP_H
#include <Arduino.h>
#include "hal/cpu_hal.h"
#include "esp_sleep.h"

typedef enum {FM_QIO, FM_QOUT, FM_DIO, FM_DOUT, FM_FAST_READ, FM_SLOW_READ, FM_UNKNOWN = 0xff} FlashMode_t;

class EspClass {
public:
  void restart();
  uint32_t getHeapSize();
  uint32_t getFreeHeap();
  uint32_t getMinFreeHeap();
  uint32_t getMaxAllocHeap();
  uint32_t getPsramSize() { return 0; }
  uint32_t getFreePsram() { return 0; }
  uint32_t getMinFreePsram() { return 0; }
  uint32_t getMaxAllocPsram() { return 0; }
  uint16_t getChipRevision();
  const char *getChipModel();
  uint8_t getChipCores();
  uint32_t getCpuFreqMHz() { return getCpuFrequencyMhz(); }
  uint32_t getCycleCount() { return cpu_hal_get_cycle_count(); }
  const char *getSdkVersion() { return esp_get_idf_version(); }
  const char *getCoreVersion() { return ESP_ARDUINO_VERSION_STR; }
  void deepSleep(uint64_t time_us) { esp_deep_sleep(time_us); }
  uint32_t getFlashChipSize() { return 4 * 1024 * 1024; }
  uint32_t getFlashChipSpeed() { return 80000000; }
  FlashMode_t getFlashChipMode() { return FM_DIO; }
  uint32_t getSketchSize();
  String getSketchMD5() { return String("d41d8cd98f00b204e9800998ecf8427e"); }
  uint32_t getFreeSketchSpace() { return 1310720; }
  uint64_t getEfuseMac();
};
extern EspClass ESP;
#endif
