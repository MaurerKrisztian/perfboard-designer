#pragma once
#include "esp_system.h"
typedef enum {
  NO_MEAN = 0, POWERON_RESET = 1, RTC_SW_SYS_RESET = 3, SW_RESET = 3, OWDT_RESET = 4, DEEPSLEEP_RESET = 5, TG0WDT_SYS_RESET = 7, TG1WDT_SYS_RESET = 8, RTCWDT_SYS_RESET = 9,
  SW_CPU_RESET = 12, RTCWDT_CPU_RESET = 13, EXT_CPU_RESET = 14, RTCWDT_BROWN_OUT_RESET = 15, RTCWDT_RTC_RESET = 16,
} RESET_REASON;
#ifdef __cplusplus
extern "C"
#endif
RESET_REASON rtc_get_reset_reason(int core);
