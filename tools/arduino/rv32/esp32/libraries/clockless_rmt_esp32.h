// How FastLED sends colours to lights with a chip in them (WS2812) on an ESP32. Its own file of this name works
// the chip's RMT by its registers, which isn't there: it's left out of the library (../../../libraries.json),
// so its fastled_esp32.h gets this one.
#pragma once
#include "esp32-hal-rgb-led.h"

FASTLED_NAMESPACE_BEGIN

#define FASTLED_HAS_CLOCKLESS 1

// T1, T2 and T3 are in cycles of the processor: high for a 0, how much longer for a 1, and low for a 1.
template <int DATA_PIN, int T1, int T2, int T3, EOrder RGB_ORDER = RGB, int XTRA0 = 0, bool FLIP = false, int WAIT_TIME = 5>
class ClocklessController : public CPixelLEDController<RGB_ORDER> {
  static_assert(FastPin<DATA_PIN>::validpin(), "Invalid pin specified");
  static constexpr uint32_t inNs(uint32_t cycles) { return cycles * 1000 / (F_CPU / 1000000); }
  uint8_t *data = nullptr;
  int room = 0;

public:
  virtual void init() { pinMode(DATA_PIN, OUTPUT); }
  virtual uint16_t getMaxRefreshRate() const { return 400; }

protected:
  virtual void showPixels(PixelController<RGB_ORDER> &pixels) {
    const int length = pixels.size() * 3;
    if (room < length) {
      free(data);
      data = (uint8_t *)malloc(length);
      room = data ? length : 0;
    }
    if (!data) return;
    for (uint8_t *to = data; pixels.has(1); pixels.stepDithering()) {
      *to++ = pixels.loadAndScale0();
      *to++ = pixels.loadAndScale1();
      *to++ = pixels.loadAndScale2();
      pixels.advanceData();
    }
    lightsShow(DATA_PIN, data, length, inNs(T1), inNs(T1 + T2), inNs(T1 + T2 + T3));
  }
};

FASTLED_NAMESPACE_END
