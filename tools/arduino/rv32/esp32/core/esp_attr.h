// Where a function or a variable is kept. All of it is one memory here; only what outlasts a sleep is apart.
#pragma once
#define IRAM_ATTR
#define DRAM_ATTR
#define ICACHE_RAM_ATTR
#define ICACHE_FLASH_ATTR
#define ARDUINO_ISR_ATTR
#define EXT_RAM_ATTR
#define EXT_RAM_BSS_ATTR
#define WORD_ALIGNED_ATTR __attribute__((aligned(4)))
#define DMA_ATTR WORD_ALIGNED_ATTR
#define FORCE_INLINE_ATTR static inline __attribute__((always_inline))
#define NOINLINE_ATTR __attribute__((noinline))
#define RTC_DATA_ATTR __attribute__((section(".rtc.data")))
#define RTC_RODATA_ATTR RTC_DATA_ATTR
#define RTC_SLOW_ATTR RTC_DATA_ATTR
#define RTC_FAST_ATTR RTC_DATA_ATTR
#define RTC_IRAM_ATTR
#define RTC_NOINIT_ATTR __attribute__((section(".rtc_noinit")))
#define __NOINIT_ATTR RTC_NOINIT_ATTR
