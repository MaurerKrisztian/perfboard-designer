// The pins: written and read, watched for an interrupt, measured, dimmed, touched, and what goes by them.
#include "Arduino.h"
#include "core.h"
#include "esp_timer.h"
#include "driver/rtc_io.h"
#include "FunctionalInterrupt.h"

static const int PINS = SOC_GPIO_PIN_COUNT;

// --- What a pin is ---

// What pinMode() made each.
static uint8_t modes[PINS];
static void ledcLost(uint8_t pin);

static void apply(uint8_t pin) {
  const uint8_t mode = modes[pin];
  int made = mode & PULLUP ? CHIP_PULL_UP : mode & PULLDOWN ? CHIP_PULL_DOWN : CHIP_INPUT;
  if ((mode & OUTPUT) == OUTPUT) made = !(mode & OPEN_DRAIN) ? CHIP_OUTPUT : mode & PULLUP ? CHIP_OPEN_DRAIN_UP : CHIP_OPEN_DRAIN;
  chipSay(CHIP_PIN_MODE, pin, made);
}

extern "C" void pinMode(uint8_t pin, uint8_t mode) {
  if (pin >= PINS) return;
  // Some can only be read.
  if ((mode & OUTPUT) == OUTPUT && !GPIO_IS_VALID_OUTPUT_GPIO((int)pin)) return;
#if CONFIG_IDF_TARGET_ESP32
  // Those have no resistors of their own to be pulled by either.
  if (pin >= 34) mode &= ~(PULLUP | PULLDOWN);
#endif
  ledcLost(pin);
  modes[pin] = mode;
  apply(pin);
}

extern "C" void digitalWrite(uint8_t pin, uint8_t value) {
  // LED_BUILTIN of a board whose light has a chip in it: that many past the last pin.
  if (pin >= PINS) {
    if (pin - PINS < PINS) neopixelWrite(pin, value ? RGB_BRIGHTNESS : 0, value ? RGB_BRIGHTNESS : 0, value ? RGB_BRIGHTNESS : 0);
    return;
  }
  chipSay(CHIP_PIN_WRITE, pin, value != 0);
}
extern "C" int digitalRead(uint8_t pin) { return pin < PINS ? chipAsk(CHIP_PIN_READ, pin) : 0; }

// --- Interrupts ---

struct Handler {
  void (*call)(void);
  void (*with)(void *);
  void *arg;
  std::function<void(void)> *function;
  int8_t mode;
};
static Handler handlers[PINS];

void gpioInterrupt(int pin) {
  if (pin >= PINS) return;
  const Handler &handler = handlers[pin];
  if (handler.call) handler.call();
  else if (handler.with) handler.with(handler.arg);
  else if (handler.function) (*handler.function)();
}

static void watch(uint8_t pin, int mode) {
  // By level is by the change to it here.
  chipSay(CHIP_PIN_WATCH, pin, mode == ONLOW || mode == ONLOW_WE ? FALLING : mode == ONHIGH || mode == ONHIGH_WE ? RISING : mode & 3);
}
static void attach(uint8_t pin, void (*call)(void), void (*with)(void *), void *arg, std::function<void(void)> *function, int mode) {
  if (pin >= PINS) return;
  Handler &handler = handlers[pin];
  delete handler.function;
  handler = {call, with, arg, function, (int8_t)mode};
  watch(pin, mode);
}
extern "C" {
void attachInterrupt(uint8_t pin, void (*call)(void), int mode) { attach(pin, call, nullptr, nullptr, nullptr, mode); }
void attachInterruptArg(uint8_t pin, void (*call)(void *), void *arg, int mode) { attach(pin, nullptr, call, arg, nullptr, mode); }
void detachInterrupt(uint8_t pin) { attach(pin, nullptr, nullptr, nullptr, nullptr, 0); }
void enableInterrupt(uint8_t pin) { if (pin < PINS) watch(pin, handlers[pin].mode); }
void disableInterrupt(uint8_t pin) { if (pin < PINS) watch(pin, 0); }
}
void attachInterrupt(uint8_t pin, std::function<void(void)> function, int mode) { attach(pin, nullptr, nullptr, nullptr, new std::function<void(void)>(function), mode); }

// --- Espressif's own functions for all that ---

extern "C" {
esp_err_t gpio_set_direction(gpio_num_t pin, gpio_mode_t mode) {
  if (pin < 0 || pin >= PINS) return ESP_ERR_INVALID_ARG;
  modes[pin] = (modes[pin] & (PULLUP | PULLDOWN)) | (mode & GPIO_MODE_OUTPUT ? OUTPUT : INPUT) | (mode & 4 ? OPEN_DRAIN : 0);
  apply(pin);
  return ESP_OK;
}
esp_err_t gpio_set_level(gpio_num_t pin, uint32_t level) { digitalWrite(pin, level != 0); return ESP_OK; }
int gpio_get_level(gpio_num_t pin) { return digitalRead(pin); }
static esp_err_t pulled(gpio_num_t pin, uint8_t off, uint8_t on) {
  if (pin < 0 || pin >= PINS) return ESP_ERR_INVALID_ARG;
  modes[pin] = (modes[pin] & ~off) | on;
  apply(pin);
  return ESP_OK;
}
esp_err_t gpio_set_pull_mode(gpio_num_t pin, gpio_pull_mode_t pull) {
  return pulled(pin, PULLUP | PULLDOWN, pull == GPIO_PULLUP_ONLY ? PULLUP : pull == GPIO_PULLDOWN_ONLY ? PULLDOWN : pull == GPIO_PULLUP_PULLDOWN ? PULLUP | PULLDOWN : 0);
}
esp_err_t gpio_pullup_en(gpio_num_t pin) { return pulled(pin, 0, PULLUP); }
esp_err_t gpio_pullup_dis(gpio_num_t pin) { return pulled(pin, PULLUP, 0); }
esp_err_t gpio_pulldown_en(gpio_num_t pin) { return pulled(pin, 0, PULLDOWN); }
esp_err_t gpio_pulldown_dis(gpio_num_t pin) { return pulled(pin, PULLDOWN, 0); }
esp_err_t gpio_reset_pin(gpio_num_t pin) { if (pin >= 0) pinMode(pin, INPUT_PULLUP); return ESP_OK; }
static int modeOf(gpio_int_type_t type) {
  switch (type) {
  case GPIO_INTR_POSEDGE: case GPIO_INTR_HIGH_LEVEL: return RISING;
  case GPIO_INTR_NEGEDGE: case GPIO_INTR_LOW_LEVEL: return FALLING;
  case GPIO_INTR_ANYEDGE: return CHANGE;
  default: return 0;
  }
}
esp_err_t gpio_set_intr_type(gpio_num_t pin, gpio_int_type_t type) {
  if (pin < 0 || pin >= PINS) return ESP_ERR_INVALID_ARG;
  handlers[pin].mode = modeOf(type);
  watch(pin, handlers[pin].mode);
  return ESP_OK;
}
esp_err_t gpio_config(const gpio_config_t *config) {
  for (int pin = 0; pin < PINS; pin++) {
    if (!(config->pin_bit_mask >> pin & 1)) continue;
    modes[pin] = (config->pull_up_en ? PULLUP : 0) | (config->pull_down_en ? PULLDOWN : 0);
    gpio_set_direction((gpio_num_t)pin, config->mode);
    gpio_set_intr_type((gpio_num_t)pin, config->intr_type);
  }
  return ESP_OK;
}
esp_err_t gpio_intr_enable(gpio_num_t pin) { enableInterrupt(pin); return ESP_OK; }
esp_err_t gpio_intr_disable(gpio_num_t pin) { disableInterrupt(pin); return ESP_OK; }
esp_err_t gpio_install_isr_service(int) { return ESP_OK; }
void gpio_uninstall_isr_service(void) {}
esp_err_t gpio_isr_handler_add(gpio_num_t pin, gpio_isr_t handler, void *arg) {
  if (pin < 0 || pin >= PINS) return ESP_ERR_INVALID_ARG;
  attachInterruptArg(pin, handler, arg, handlers[pin].mode);
  return ESP_OK;
}
esp_err_t gpio_isr_handler_remove(gpio_num_t pin) { detachInterrupt(pin); return ESP_OK; }
esp_err_t gpio_set_drive_capability(gpio_num_t, gpio_drive_cap_t) { return ESP_OK; }
esp_err_t gpio_hold_en(gpio_num_t) { return ESP_OK; }
esp_err_t gpio_hold_dis(gpio_num_t) { return ESP_OK; }
void gpio_deep_sleep_hold_en(void) {}
void gpio_deep_sleep_hold_dis(void) {}
}

// Its registers are where they are.
#define PLACE(at) PLACE_(at)
#define PLACE_(at) #at
__asm__(".globl GPIO\n.set GPIO, " PLACE(DR_REG_GPIO_BASE));
extern const rtc_gpio_desc_t rtc_gpio_desc[SOC_GPIO_PIN_COUNT] = {};

// --- Measuring ---

#if CONFIG_IDF_TARGET_ESP32
static const int8_t CHANNELS[] = {36, 37, 38, 39, 32, 33, 34, 35, -1, -1, 4, 0, 2, 15, 13, 12, 14, 27, 25, 26};
static const int FIRST_OF_SECOND = 10;
#elif CONFIG_IDF_TARGET_ESP32S3
static const int8_t CHANNELS[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20};
static const int FIRST_OF_SECOND = 10;
#else
static const int8_t CHANNELS[] = {0, 1, 2, 3, 4, 5};
static const int FIRST_OF_SECOND = 5;
#endif
static uint8_t bits = 12;
static uint8_t attenuations[PINS];
static uint8_t usual = ADC_11db;
static bool own[PINS];

extern "C" {
int8_t digitalPinToAnalogChannel(uint8_t pin) {
  for (size_t i = 0; i < sizeof CHANNELS; i++) if (CHANNELS[i] == (int8_t)pin) return i;
  return -1;
}
int8_t analogChannelToDigitalPin(uint8_t channel) { return channel < sizeof CHANNELS ? CHANNELS[channel] : -1; }

// In millivolts: -1 for a pin that can't.
static int32_t measured(uint8_t pin) {
  const int channel = digitalPinToAnalogChannel(pin);
  if (channel < 0) return -1;
#if CONFIG_IDF_TARGET_ESP32
  // The second of its converters is WiFi's while that's on.
  if (wifiIsOn && channel >= FIRST_OF_SECOND) return -1;
#endif
  return (int32_t)(chipCount(CHIP_ANALOG, pin) >> 32);
}
uint32_t analogReadMilliVolts(uint8_t pin) {
  const int32_t volts = measured(pin);
  return volts < 0 ? 0 : volts;
}
uint16_t analogRead(uint8_t pin) {
  static const uint16_t most[] = {1100, 1500, 2200, 3300};
  const int channel = digitalPinToAnalogChannel(pin);
  if (channel < 0) return 0;
#if CONFIG_IDF_TARGET_ESP32
  if (wifiIsOn && channel >= FIRST_OF_SECOND) return 0;
#endif
  const uint64_t answer = chipCount(CHIP_ANALOG, pin);
  const uint8_t attenuation = own[pin] ? attenuations[pin] : usual;
  if (attenuation == ADC_11db) return (uint32_t)answer >> (16 - bits);
  const uint32_t top = (1UL << bits) - 1, value = (uint32_t)(answer >> 32) * top / most[attenuation];
  return value > top ? top : value;
}
void analogReadResolution(uint8_t to) { if (to >= 1 && to <= 16) bits = to; }
void analogSetWidth(uint8_t to) { analogReadResolution(to); }
void analogSetClockDiv(uint8_t) {}
void analogSetAttenuation(adc_attenuation_t attenuation) { usual = attenuation & 3; }
void analogSetPinAttenuation(uint8_t pin, adc_attenuation_t attenuation) {
  if (pin >= PINS) return;
  own[pin] = true;
  attenuations[pin] = attenuation & 3;
}
bool adcAttachPin(uint8_t pin) { return digitalPinToAnalogChannel(pin) >= 0; }
void analogSetVRefPin(uint8_t) {}
int hallRead() { return (int)(esp_random() % 21) + 10; }
esp_err_t adc1_config_width(adc_bits_width_t width) { analogReadResolution(width); return ESP_OK; }
esp_err_t adc1_config_channel_atten(adc1_channel_t channel, adc_atten_t atten) {
  analogSetPinAttenuation(analogChannelToDigitalPin(channel), (adc_attenuation_t)atten);
  return ESP_OK;
}
int adc1_get_raw(adc1_channel_t channel) { return analogRead(analogChannelToDigitalPin(channel)); }

bool dacWrite(uint8_t pin, uint8_t value) {
#if SOC_DAC_SUPPORTED
  if (pin != 25 && pin != 26) return false;
  chipCall(CHIP_DAC, pin, value, 255, 0, 0, 0);
  return true;
#else
  return false;
#endif
}
bool dacDisable(uint8_t pin) {
  if (pin >= PINS) return false;
  apply(pin);
  return true;
}

// --- Touch ---

int8_t digitalPinToTouchChannel(uint8_t pin) {
#if CONFIG_IDF_TARGET_ESP32
  static const int8_t pins[] = {4, 0, 2, 15, 13, 12, 14, 27, 33, 32};
  for (int i = 0; i < 10; i++) if (pins[i] == pin) return i;
  return -1;
#elif CONFIG_IDF_TARGET_ESP32S3
  return pin >= 1 && pin <= 14 ? pin : -1;
#else
  return -1;
#endif
}
}
// A finger takes the pin's charge away, and so does a wire to ground: a button there is the finger here.
static bool touched(uint8_t pin) {
  chipSay(CHIP_PIN_MODE, pin, CHIP_PULL_UP);
  delayMicroseconds(5);
  const bool low = !chipAsk(CHIP_PIN_READ, pin);
  apply(pin);
  return low;
}
extern "C" touch_value_t touchRead(uint8_t pin) {
  if (digitalPinToTouchChannel(pin) < 0) return 0;
  delayMicroseconds(500);
  const bool finger = touched(pin);
#if CONFIG_IDF_TARGET_ESP32
  return finger ? 8 + esp_random() % 5 : 70 + esp_random() % 8;
#else
  // The S3's counts go up with a finger.
  return finger ? 92000 + esp_random() % 3000 : 29000 + esp_random() % 400;
#endif
}
struct TouchWatch { void (*call)(void); void (*with)(void *); void *arg; touch_value_t threshold; bool was; };
static TouchWatch *touches[PINS];
static void lookForTouches(void *) {
  for (int pin = 0; pin < PINS; pin++) {
    TouchWatch *watch = touches[pin];
    if (!watch) continue;
    const touch_value_t value = touchRead(pin);
#if CONFIG_IDF_TARGET_ESP32
    const bool is = value < watch->threshold;
#else
    const bool is = value > 29500 + watch->threshold;
#endif
    const bool first = is && !watch->was;
    watch->was = is;
    // The ESP32's asks again and again for as long as it's touched, the S3's at each change.
#if CONFIG_IDF_TARGET_ESP32
    if (!is && !first) continue;
#else
    if (!first) continue;
#endif
    if (watch->call) watch->call();
    else if (watch->with) watch->with(watch->arg);
  }
}
static void watchTouch(uint8_t pin, void (*call)(void), void (*with)(void *), void *arg, touch_value_t threshold) {
  static esp_timer_handle_t timer;
  if (digitalPinToTouchChannel(pin) < 0) return;
  if (!touches[pin]) touches[pin] = new TouchWatch();
  *touches[pin] = {call, with, arg, threshold, false};
  if (timer) return;
  esp_timer_create_args_t args = {};
  args.callback = lookForTouches;
  esp_timer_create(&args, &timer);
  esp_timer_start_periodic(timer, 20000);
}
extern "C" {
void touchSetCycles(uint16_t, uint16_t) {}
void touchAttachInterrupt(uint8_t pin, void (*call)(void), touch_value_t threshold) { watchTouch(pin, call, nullptr, nullptr, threshold); }
void touchAttachInterruptArg(uint8_t pin, void (*call)(void *), void *arg, touch_value_t threshold) { watchTouch(pin, nullptr, call, arg, threshold); }
void touchDetachInterrupt(uint8_t pin) {
  if (pin >= PINS) return;
  delete touches[pin];
  touches[pin] = nullptr;
}
bool touchInterruptGetLastStatus(uint8_t pin) { return pin < PINS && touches[pin] && touches[pin]->was; }
}

// --- Dimming: LEDC ---

static const int CHANNELS_OF_LEDC = LEDC_CHANNELS;
struct Channel { uint32_t duty; bool set; };
struct Beat { uint32_t hertz; uint8_t bits; };
static Channel ledc[16];
// Two channels go by one timer: what one is set to, the other is too.
static Beat beats[8];
// The channel of each pin, one more than it: 0 for none.
static uint8_t channelOf[PINS];
static bool inverted[PINS];
// Written to by its channel, as version 2's sketches do.
static bool byChannel;

static Beat &beatOf(int channel) { return beats[channel / 8 * 4 + channel / 2 % 4]; }
static void show(uint8_t pin) {
  const int channel = channelOf[pin] - 1;
  if (channel < 0) return;
  const Beat &beat = beatOf(channel);
  if (!beat.hertz) return;
  const uint32_t most = 1UL << beat.bits;
  uint32_t duty = ledc[channel].duty > most ? most : ledc[channel].duty;
  if (inverted[pin]) duty = most - duty;
  chipRates(CHIP_PWM, pin, duty, most, beat.hertz, 0.0);
}
static void showChannel(int channel) {
  for (int pin = 0; pin < PINS; pin++) if (channelOf[pin] == channel + 1) show(pin);
}
static void ledcLost(uint8_t pin) { channelOf[pin] = 0; }

// Whether it goes that fast with that many steps.
static bool possible(uint32_t hertz, uint8_t steps) {
#if CONFIG_IDF_TARGET_ESP32
  const uint8_t most = 20;
#else
  const uint8_t most = 14;
#endif
  return hertz && steps >= 1 && steps <= most && ((uint64_t)hertz << steps) <= 80000000ULL;
}
static bool setBeat(int channel, uint32_t hertz, uint8_t steps) {
  if (channel < 0 || channel >= CHANNELS_OF_LEDC || !possible(hertz, steps)) return false;
  beatOf(channel) = {hertz, steps};
  ledc[channel].set = true;
  const int other = channel ^ 1;
  showChannel(channel);
  if (other < CHANNELS_OF_LEDC) showChannel(other);
  return true;
}
static int channelFor(uint8_t which) {
  if (byChannel) return which < CHANNELS_OF_LEDC ? which : -1;
  return which < PINS ? channelOf[which] - 1 : -1;
}

extern "C" {
uint32_t ledcSetup(uint8_t channel, uint32_t hertz, uint8_t steps) {
  byChannel = true;
  return setBeat(channel, hertz, steps) ? hertz : 0;
}
void ledcAttachPin(uint8_t pin, uint8_t channel) {
  if (pin >= PINS || channel >= CHANNELS_OF_LEDC || !GPIO_IS_VALID_OUTPUT_GPIO((int)pin)) return;
  byChannel = true;
  channelOf[pin] = channel + 1;
  show(pin);
}
void ledcDetachPin(uint8_t pin) {
  if (pin >= PINS || !channelOf[pin]) return;
  channelOf[pin] = 0;
  chipAsk(CHIP_PWM_STOP, pin);
}
bool ledcAttachChannel(uint8_t pin, uint32_t hertz, uint8_t steps, uint8_t channel) {
  if (pin >= PINS || channel >= CHANNELS_OF_LEDC || !GPIO_IS_VALID_OUTPUT_GPIO((int)pin) || !possible(hertz, steps)) return false;
  ledc[channel].duty = 0;
  channelOf[pin] = channel + 1;
  return setBeat(channel, hertz, steps);
}
bool ledcAttach(uint8_t pin, uint32_t hertz, uint8_t steps) {
  if (pin >= PINS) return false;
  // One whose timer is free, or goes the same way.
  if (channelOf[pin]) return ledcAttachChannel(pin, hertz, steps, channelOf[pin] - 1);
  for (int channel = 0; channel < CHANNELS_OF_LEDC; channel++) {
    if (ledc[channel].set) continue;
    const bool shared = ledc[channel ^ 1].set;
    const Beat &beat = beatOf(channel);
    if (!shared || (beat.hertz == hertz && beat.bits == steps)) return ledcAttachChannel(pin, hertz, steps, channel);
  }
  return false;
}
bool ledcDetach(uint8_t pin) {
  if (pin >= PINS || !channelOf[pin]) return false;
  ledc[channelOf[pin] - 1].set = false;
  ledcDetachPin(pin);
  return true;
}
bool ledcOutputInvert(uint8_t pin, bool invert) {
  if (pin >= PINS) return false;
  inverted[pin] = invert;
  show(pin);
  return true;
}
bool ledcWriteChannel(uint8_t channel, uint32_t duty) {
  if (channel >= CHANNELS_OF_LEDC) return false;
  // All of its steps but one is all of them, as Espressif's makes it.
  const uint32_t most = 1UL << beatOf(channel).bits;
  ledc[channel].duty = duty == most - 1 && duty != 1 ? most : duty;
  showChannel(channel);
  return true;
}
bool ledcWrite(uint8_t which, uint32_t duty) {
  const int channel = channelFor(which);
  return channel >= 0 && ledcWriteChannel(channel, duty);
}
uint32_t ledcRead(uint8_t which) {
  const int channel = channelFor(which);
  return channel < 0 ? 0 : ledc[channel].duty;
}
uint32_t ledcReadFreq(uint8_t which) {
  const int channel = channelFor(which);
  return channel < 0 || !ledc[channel].duty ? 0 : beatOf(channel).hertz;
}
uint32_t ledcChangeFrequency(uint8_t which, uint32_t hertz, uint8_t steps) {
  const int channel = channelFor(which);
  return setBeat(channel, hertz, steps) ? hertz : 0;
}
uint32_t ledcWriteTone(uint8_t which, uint32_t hertz) {
  const int channel = channelFor(which);
  if (channel < 0) return 0;
  if (!hertz) {
    ledcWriteChannel(channel, 0);
    return 0;
  }
  setBeat(channel, hertz, 10);
  ledcWriteChannel(channel, 0x1ff);
  return hertz;
}
uint32_t ledcWriteNote(uint8_t which, note_t note, uint8_t octave) {
  static const uint16_t notes[12] = {4186, 4435, 4699, 4978, 5274, 5588, 5920, 6272, 6645, 7040, 7459, 7902};
  return octave > 8 || note >= NOTE_MAX ? 0 : ledcWriteTone(which, notes[note] / (1 << (8 - octave)));
}

struct Fade { uint8_t pin; uint32_t from, to; uint64_t start, length; void (*done)(void); esp_timer_handle_t timer; };
static void fadeOn(void *arg) {
  Fade *fade = (Fade *)arg;
  const uint64_t gone = chipMicros() - fade->start;
  if (gone < fade->length) {
    ledcWrite(fade->pin, fade->from + (int32_t)(((int64_t)fade->to - fade->from) * (int64_t)gone / (int64_t)fade->length));
    return;
  }
  ledcWrite(fade->pin, fade->to);
  esp_timer_stop(fade->timer);
  void (*done)(void) = fade->done;
  esp_timer_delete(fade->timer);
  delete fade;
  if (done) done();
}
bool ledcFadeWithInterrupt(uint8_t pin, uint32_t from, uint32_t to, int ms, void (*done)(void)) {
  if (channelFor(pin) < 0 || ms <= 0) return false;
  Fade *fade = new Fade {pin, from, to, chipMicros(), ms * 1000ULL, done, nullptr};
  esp_timer_create_args_t args = {};
  args.callback = fadeOn;
  args.arg = fade;
  esp_timer_create(&args, &fade->timer);
  esp_timer_start_periodic(fade->timer, 5000);
  return true;
}
bool ledcFade(uint8_t pin, uint32_t from, uint32_t to, int ms) { return ledcFadeWithInterrupt(pin, from, to, ms, nullptr); }

static uint32_t usualHertz = 1000;
static uint8_t usualBits = 8;
// analogWrite()'s pins have channels from the last down, so they don't meet a sketch's own.
void analogWrite(uint8_t pin, int value) {
  if (pin >= PINS || !GPIO_IS_VALID_OUTPUT_GPIO((int)pin)) return;
  if (!channelOf[pin]) {
    int found = -1;
    for (int channel = CHANNELS_OF_LEDC - 1; channel >= 0 && found < 0; channel--) if (!ledc[channel].set) found = channel;
    if (found < 0) return;
    channelOf[pin] = found + 1;
    setBeat(found, usualHertz, usualBits);
  }
  ledcWriteChannel(channelOf[pin] - 1, value < 0 ? 0 : value);
}
int8_t analogGetChannel(uint8_t pin) { return pin < PINS ? channelOf[pin] - 1 : -1; }
}
void analogWriteResolution(uint8_t steps) { if (steps >= 1 && steps <= 16) usualBits = steps; }
void analogWriteFrequency(uint32_t hertz) { if (hertz) usualHertz = hertz; }
void analogWriteResolution(uint8_t pin, uint8_t steps) {
  if (pin < PINS && channelOf[pin]) setBeat(channelOf[pin] - 1, beatOf(channelOf[pin] - 1).hertz, steps);
  else analogWriteResolution(steps);
}
void analogWriteFrequency(uint8_t pin, uint32_t hertz) {
  if (pin < PINS && channelOf[pin]) setBeat(channelOf[pin] - 1, hertz, beatOf(channelOf[pin] - 1).bits);
  else analogWriteFrequency(hertz);
}

// --- Tones and pulses ---

void setToneChannel(uint8_t) {}
void tone(uint8_t pin, unsigned int frequency, unsigned long duration) {
  if (pin >= PINS) return;
  if (!frequency) return noTone(pin);
  // Low once it's over.
  pinMode(pin, OUTPUT);
  digitalWrite(pin, LOW);
  chipRates(CHIP_PWM, pin, 1, 2, frequency, duration / 1000.0);
}
void noTone(uint8_t pin) {
  if (pin < PINS) chipAsk(CHIP_PWM_STOP, pin);
}

extern "C" {
unsigned long pulseIn(uint8_t pin, uint8_t state, unsigned long timeout) {
  if (pin >= PINS) return 0;
  chipCall(CHIP_PULSE, pin, state != 0, timeout, 0, 0, 0);
  chipFinish(CHIP_JOB_PULSE);
  return (unsigned long)chipCount(CHIP_PULSE_LENGTH, 0);
}
unsigned long pulseInLong(uint8_t pin, uint8_t state, unsigned long timeout) { return pulseIn(pin, state, timeout); }

uint8_t shiftIn(uint8_t dataPin, uint8_t clockPin, uint8_t bitOrder) {
  uint8_t value = 0;
  for (uint8_t i = 0; i < 8; ++i) {
    digitalWrite(clockPin, HIGH);
    value |= digitalRead(dataPin) << (bitOrder == LSBFIRST ? i : 7 - i);
    digitalWrite(clockPin, LOW);
  }
  return value;
}
void shiftOut(uint8_t dataPin, uint8_t clockPin, uint8_t bitOrder, uint8_t val) {
  for (uint8_t i = 0; i < 8; i++) {
    digitalWrite(dataPin, bitOrder == LSBFIRST ? val >> i & 1 : val >> (7 - i) & 1);
    digitalWrite(clockPin, HIGH);
    digitalWrite(clockPin, LOW);
  }
}

// --- Lights with a chip in them ---

void lightsShow(uint8_t pin, const uint8_t *bytes, size_t length, uint32_t zero, uint32_t one, uint32_t bit) {
  if (pin >= PINS || !length) return;
  chipCall(CHIP_WAVE, pin, (int32_t)bytes, length, zero, one, bit);
  chipFinish(CHIP_JOB_WAVE);
  // They show it after a while of nothing.
  delayMicroseconds(300);
}
// What Adafruit's library sends its colours with, which says itself what it's given.
void espInit(void) {}
void espShow(uint16_t pin, uint8_t *pixels, uint32_t length, uint8_t fast) {
  lightsShow(pin, pixels, length, fast ? 400 : 500, fast ? 800 : 1200, fast ? 1250 : 2500);
}
void rgbLedWrite(uint8_t pin, uint8_t red, uint8_t green, uint8_t blue) {
  uint8_t colour[3] = {green, red, blue};
  const uint8_t at = pin >= PINS ? pin - PINS : pin;
  if (at < PINS && (modes[at] & OUTPUT) != OUTPUT) pinMode(at, OUTPUT);
  lightsShow(at, colour, 3, 400, 800, 1250);
}
void neopixelWrite(uint8_t pin, uint8_t red, uint8_t green, uint8_t blue) { rgbLedWrite(pin, red, green, blue); }
}
