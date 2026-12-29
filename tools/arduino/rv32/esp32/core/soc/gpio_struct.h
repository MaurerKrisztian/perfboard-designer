// The registers of the pins, for sketches and libraries that go by them for speed: GPIO.out_w1ts = 1 << 4 sets
// pin 4 high, as digitalWrite() does.
#pragma once
#include <stdint.h>
#include "soc/gpio_reg.h"
#ifdef __cplusplus
extern "C" {
#endif

typedef union {
  struct {
    uint32_t data : 26;
    uint32_t reserved : 6;
  };
  uint32_t val;
} gpio_dev_word_t;

typedef volatile struct gpio_dev_s {
  uint32_t bt_select;
#if SOC_GPIO_PIN_COUNT > 32
  uint32_t out, out_w1ts, out_w1tc;
  gpio_dev_word_t out1, out1_w1ts, out1_w1tc;
  uint32_t sdio_select;
  uint32_t enable, enable_w1ts, enable_w1tc;
  gpio_dev_word_t enable1, enable1_w1ts, enable1_w1tc;
  uint32_t strap;
  uint32_t in;
  gpio_dev_word_t in1;
#else
  gpio_dev_word_t out, out_w1ts, out_w1tc;
  uint32_t reserved_10[3];
  uint32_t sdio_select;
  gpio_dev_word_t enable, enable_w1ts, enable_w1tc;
  uint32_t reserved_2c[3];
  uint32_t strap;
  gpio_dev_word_t in;
  uint32_t reserved_40;
#endif
} gpio_dev_t;
extern gpio_dev_t GPIO;

#ifdef __cplusplus
}
#endif
