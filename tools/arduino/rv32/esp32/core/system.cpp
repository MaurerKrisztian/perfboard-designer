// What's under a sketch: how it starts, its memory, what C and C++ ask of a system, and what Espressif's
// software says of the chip itself.
#include <errno.h>
#include <new>
#include <reent.h>
#include <sys/stat.h>
#include <sys/time.h>
#include <sys/types.h>
#include <unistd.h>
#include <malloc.h>
#include "Arduino.h"
#include "core.h"
#include "nvs_flash.h"
#include "rom/rtc.h"

extern "C" {
extern char _end[];
extern uint32_t __rtc_start[], __rtc_noinit[], __rtc_end[], __data_from[], __data_end[];
extern void (*__init_array_start[])(void);
extern void (*__init_array_end[])(void);
extern void __libc_init_array(void);
extern void serialEventRun(void) __attribute__((weak));
}

static const uint32_t MEMORY_END = 0x200000 + 320 * 1024;
// The stack of loop(): 8 KB, and what an interrupt leaves there besides.
static const uint32_t LOOP_STACK = 8192 + 1536;
static uint32_t stackBottom = MEMORY_END - LOOP_STACK;

// --- Its memory ---

static char *top = _end;
static uint32_t least = ~0U;

extern "C" {
void *_sbrk(ptrdiff_t by) {
  if (by > 0 && (uint32_t)top + by > stackBottom) {
    errno = ENOMEM;
    return (void *)-1;
  }
  char *was = top;
  top += by;
  return was;
}
uint32_t heapTop(void) { return (uint32_t)top; }
// malloc() can't be interrupted by a task that calls it too.
void __malloc_lock(struct _reent *) { rtosEnter(); }
void __malloc_unlock(struct _reent *) { rtosLeave(); }

static uint32_t freeHeap(void) {
  const uint32_t left = stackBottom - (uint32_t)top + mallinfo().fordblks;
  if (left < least) least = left;
  return left;
}
size_t xPortGetFreeHeapSize(void) { return freeHeap(); }
size_t xPortGetMinimumEverFreeHeapSize(void) {
  freeHeap();
  return least;
}
uint32_t esp_get_free_heap_size(void) { return freeHeap(); }
uint32_t esp_get_free_internal_heap_size(void) { return freeHeap(); }
uint32_t esp_get_minimum_free_heap_size(void) { return xPortGetMinimumEverFreeHeapSize(); }
size_t heap_caps_get_free_size(uint32_t caps) { return caps & MALLOC_CAP_SPIRAM ? 0 : freeHeap(); }
size_t heap_caps_get_largest_free_block(uint32_t caps) { return caps & MALLOC_CAP_SPIRAM ? 0 : stackBottom - (uint32_t)top; }
size_t heap_caps_get_minimum_free_size(uint32_t caps) { return caps & MALLOC_CAP_SPIRAM ? 0 : xPortGetMinimumEverFreeHeapSize(); }
bool psramInit() { return false; }
bool psramFound() { return false; }
void *ps_malloc(size_t) { return nullptr; }
void *ps_calloc(size_t, size_t) { return nullptr; }
void *ps_realloc(void *, size_t) { return nullptr; }

// --- What C asks of a system ---

int _write(int, const char *text, int length) {
  for (int at = 0; at < length;) {
    const int count = chipCall(CHIP_SERIAL_WRITE, 0, (int32_t)(text + at), length - at, 0, 0, 0);
    // Not begun: it goes nowhere.
    if (!count && !chipAsk(CHIP_SERIAL_ROOM, 0)) {
      if (!Serial) return length;
      chipFinish(CHIP_JOB_ROOM);
    }
    at += count;
  }
  return length;
}
int _read(int, char *, int) { return 0; }
int _close(int) { return -1; }
int _lseek(int, int, int) { return 0; }
int _open(const char *, int, ...) { errno = ENOENT; return -1; }
int _unlink(const char *) { errno = ENOENT; return -1; }
int _link(const char *, const char *) { errno = EMLINK; return -1; }
int _fstat(int, struct stat *about) { about->st_mode = S_IFCHR; return 0; }
int _stat(const char *, struct stat *about) { about->st_mode = S_IFCHR; return 0; }
int _isatty(int) { return 1; }
int _kill(int, int) { return -1; }
int _getpid(void) { return 1; }
void _exit(int) { chipDo(CHIP_STOP); for (;;) { } }
void abort(void) { fflush(stdout); chipFinish(CHIP_JOB_SENT); chipDo(CHIP_STOP); for (;;) { } }
__attribute__((weak)) int atexit(void (*)(void)) { return 0; }
void __cxa_pure_virtual(void) { abort(); }
int __cxa_atexit(void (*)(void *), void *, void *) { return 0; }
void *__dso_handle = nullptr;
void __assert_func(const char *file, int line, const char *function, const char *expression) {
  printf("\nassert failed: %s %s:%d (%s)\n", function ? function : "", file, line, expression);
  abort();
}

// --- The time of day: what a sketch set it to, or a time server did ---

static int64_t dayOffset;
int _gettimeofday(struct timeval *now, void *) {
  const int64_t time = (int64_t)chipMicros() + dayOffset;
  now->tv_sec = time / 1000000;
  now->tv_usec = time % 1000000;
  return 0;
}
int settimeofday(const struct timeval *now, const struct timezone *) {
  if (now) dayOffset = now->tv_sec * 1000000LL + now->tv_usec - (int64_t)chipMicros();
  return 0;
}
}

// Asks a time server, over WiFi: the simulated one knows what time it is.
static bool asked;
static bool askTime(void) {
  if (!asked || dayOffset || !wifiIsOn) return dayOffset != 0;
  dayOffset = chipCount(CHIP_DATE, 0) * 1000LL - (int64_t)chipMicros();
  return true;
}
extern "C" void configTzTime(const char *tz, const char *, const char *, const char *) {
  setenv("TZ", tz, 1);
  tzset();
  asked = true;
}
extern "C" void configTime(long gmtOffset, int daylightOffset, const char *, const char *, const char *) {
  // As a time zone: hours west of Greenwich, so the other way round.
  long offset = -(gmtOffset + daylightOffset);
  char zone[24];
  snprintf(zone, sizeof zone, "UTC%c%ld:%02ld:%02ld", offset < 0 ? '-' : '+', labs(offset) / 3600, labs(offset) / 60 % 60, labs(offset) % 60);
  configTzTime(zone, nullptr, nullptr, nullptr);
}
extern "C" bool getLocalTime(struct tm *info, uint32_t ms) {
  const uint32_t start = millis();
  do {
    // An answer takes a moment.
    if (askTime() || time(nullptr) > 1500000000) {
      const time_t now = time(nullptr);
      localtime_r(&now, info);
      return true;
    }
    delay(10);
  } while (millis() - start <= ms);
  return false;
}

// --- C++ ---

void *operator new(size_t size) {
  void *memory = malloc(size ? size : 1);
  if (!memory) abort();
  return memory;
}
void *operator new[](size_t size) { return operator new(size); }
void *operator new(size_t size, const std::nothrow_t &) noexcept { return malloc(size ? size : 1); }
void *operator new[](size_t size, const std::nothrow_t &) noexcept { return malloc(size ? size : 1); }
void operator delete(void *memory) noexcept { free(memory); }
void operator delete[](void *memory) noexcept { free(memory); }
void operator delete(void *memory, size_t) noexcept { free(memory); }
void operator delete[](void *memory, size_t) noexcept { free(memory); }

// Its library says what's wrong by exceptions, which these programs are made without: they stop.
namespace std {
void __throw_bad_alloc() { abort(); }
void __throw_bad_exception() { abort(); }
void __throw_bad_cast() { abort(); }
void __throw_bad_typeid() { abort(); }
void __throw_logic_error(const char *) { abort(); }
void __throw_domain_error(const char *) { abort(); }
void __throw_invalid_argument(const char *) { abort(); }
void __throw_length_error(const char *) { abort(); }
void __throw_out_of_range(const char *) { abort(); }
void __throw_out_of_range_fmt(const char *, ...) { abort(); }
void __throw_runtime_error(const char *) { abort(); }
void __throw_range_error(const char *) { abort(); }
void __throw_overflow_error(const char *) { abort(); }
void __throw_underflow_error(const char *) { abort(); }
void __throw_bad_function_call() { abort(); }
}

// --- What outlasts a sleep ---

static uint32_t cause;

void rtcKeep(void) {
  uint32_t size = (uint32_t)__rtc_end - (uint32_t)__rtc_start;
  if (size > STORE_RTC_SIZE) size = STORE_RTC_SIZE;
  if (size) chipCall(CHIP_STORE_WRITE, STORE_RTC, (int32_t)__rtc_start, size, 0, 0, 0);
}
static void rtcTakeBack(void) {
  uint32_t *from = cause == CHIP_BY_SLEEP ? __rtc_start : cause == CHIP_BY_PROGRAM ? __rtc_noinit : __rtc_end;
  const uint32_t at = (uint32_t)from - (uint32_t)__rtc_start, size = (uint32_t)__rtc_end - (uint32_t)from;
  if (size && at + size <= STORE_RTC_SIZE) chipCall(CHIP_STORE_READ, STORE_RTC + at, (int32_t)from, size, 0, 0, 0);
}

// --- Starting ---

__attribute__((weak)) size_t getArduinoLoopTaskStackSize(void) { return 8192; }
extern "C" __attribute__((weak)) void init(void) {}
extern "C" __attribute__((weak)) void initVariant(void) {}
extern "C" __attribute__((weak)) void initArduino(void) {}

extern "C" __attribute__((noreturn)) void chipStart(void) {
  cause = chipDo(CHIP_CAUSE);
  rtcTakeBack();
  const size_t stack = getArduinoLoopTaskStackSize();
  if (stack > 8192 && stack < 200000) stackBottom -= stack - 8192;
  rtosBegin(stackBottom);
  for (void (**construct)(void) = __init_array_start; construct < __init_array_end; construct++) (*construct)();
  initArduino();
  initVariant();
  setup();
  for (;;) {
    loop();
    if (serialEventRun) serialEventRun();
    // A round of loop() takes a moment, even one with nothing in it.
    chipDo(CHIP_ROUND);
  }
}

static shutdown_handler_t shutdowns[4];
extern "C" esp_err_t esp_register_shutdown_handler(shutdown_handler_t handler) {
  for (shutdown_handler_t &each : shutdowns) {
    if (each) continue;
    each = handler;
    return ESP_OK;
  }
  return ESP_ERR_NO_MEM;
}
extern "C" void esp_restart(void) {
  for (int i = 3; i >= 0; i--) if (shutdowns[i]) shutdowns[i]();
  fflush(stdout);
  chipFinish(CHIP_JOB_SENT);
  rtcKeep();
  chipAsk(CHIP_RESTART, CHIP_BY_PROGRAM);
  for (;;) { }
}
extern "C" esp_reset_reason_t esp_reset_reason(void) {
  static const esp_reset_reason_t reasons[] = {ESP_RST_POWERON, ESP_RST_POWERON, ESP_RST_SW, ESP_RST_TASK_WDT, ESP_RST_PANIC, ESP_RST_DEEPSLEEP};
  return reasons[cause];
}
extern "C" RESET_REASON rtc_get_reset_reason(int core) {
  static const RESET_REASON reasons[] = {POWERON_RESET, POWERON_RESET, SW_CPU_RESET, TG0WDT_SYS_RESET, SW_CPU_RESET, DEEPSLEEP_RESET};
  return cause == CHIP_BY_PROGRAM && core == 1 ? EXT_CPU_RESET : reasons[cause];
}

// --- Sleeping ---

static uint64_t sleepFor, wakePins;
static int wakeLevel;
static esp_sleep_source_t wakeSource = ESP_SLEEP_WAKEUP_EXT0;
static bool wakeUart;
static struct { uint64_t pins, high; } lightWake;

extern "C" {
esp_err_t esp_sleep_enable_timer_wakeup(uint64_t time) { sleepFor = time ? time : 1; return ESP_OK; }
esp_err_t esp_sleep_enable_ext0_wakeup(gpio_num_t pin, int level) {
  wakePins = 1ULL << pin;
  wakeLevel = level != 0;
  wakeSource = ESP_SLEEP_WAKEUP_EXT0;
  return ESP_OK;
}
esp_err_t esp_sleep_enable_ext1_wakeup(uint64_t mask, esp_sleep_ext1_wakeup_mode_t mode) {
  wakePins = mask;
  wakeLevel = mode;
  wakeSource = ESP_SLEEP_WAKEUP_EXT1;
  return ESP_OK;
}
esp_err_t esp_deep_sleep_enable_gpio_wakeup(uint64_t mask, esp_deepsleep_gpio_wake_up_mode_t mode) {
  wakePins = mask;
  wakeLevel = mode;
  wakeSource = ESP_SLEEP_WAKEUP_GPIO;
  return ESP_OK;
}
esp_err_t esp_sleep_enable_touchpad_wakeup(void) { wakeSource = ESP_SLEEP_WAKEUP_TOUCHPAD; return ESP_OK; }
void touchSleepWakeUpEnable(uint8_t pin, touch_value_t) {
  // A finger there takes it low, as a wire to ground does.
  if (wakeSource != ESP_SLEEP_WAKEUP_TOUCHPAD) wakePins = 0;
  pinMode(pin, INPUT_PULLUP);
  wakePins |= 1ULL << pin;
  wakeLevel = 0;
  wakeSource = ESP_SLEEP_WAKEUP_TOUCHPAD;
}
esp_err_t esp_sleep_enable_gpio_wakeup(void) { return ESP_OK; }
esp_err_t esp_sleep_enable_uart_wakeup(int) { wakeUart = true; return ESP_OK; }
esp_err_t esp_sleep_pd_config(esp_sleep_pd_domain_t, esp_sleep_pd_option_t) { return ESP_OK; }
esp_err_t esp_sleep_disable_wakeup_source(esp_sleep_source_t source) {
  if (source == ESP_SLEEP_WAKEUP_ALL || source == ESP_SLEEP_WAKEUP_TIMER) sleepFor = 0;
  if (source != ESP_SLEEP_WAKEUP_TIMER) wakePins = 0;
  return ESP_OK;
}
esp_err_t gpio_wakeup_enable(gpio_num_t pin, gpio_int_type_t type) {
  lightWake.pins |= 1ULL << pin;
  if (type == GPIO_INTR_HIGH_LEVEL) lightWake.high |= 1ULL << pin;
  else lightWake.high &= ~(1ULL << pin);
  return ESP_OK;
}
esp_err_t gpio_wakeup_disable(gpio_num_t pin) { lightWake.pins &= ~(1ULL << pin); return ESP_OK; }

// Which pins woke it: the chip keeps what it was, with the source in its top byte.
static uint32_t RTC_DATA_ATTR wokenBy = ESP_SLEEP_WAKEUP_UNDEFINED;
static uint32_t lightWokenBy = ESP_SLEEP_WAKEUP_UNDEFINED;
static uint64_t whichPins(void) { return chipCount(CHIP_CAUSE, 1); }

esp_sleep_wakeup_cause_t esp_sleep_get_wakeup_cause(void) {
  if (lightWokenBy != ESP_SLEEP_WAKEUP_UNDEFINED) return (esp_sleep_source_t)lightWokenBy;
  if (cause != CHIP_BY_SLEEP) return ESP_SLEEP_WAKEUP_UNDEFINED;
  return whichPins() ? (esp_sleep_source_t)wokenBy : ESP_SLEEP_WAKEUP_TIMER;
}
uint64_t esp_sleep_get_ext1_wakeup_status(void) { return cause == CHIP_BY_SLEEP ? whichPins() : 0; }
uint64_t esp_sleep_get_gpio_wakeup_status(void) { return cause == CHIP_BY_SLEEP ? whichPins() : 0; }
int8_t esp_sleep_get_touchpad_wakeup_status(void) { return cause == CHIP_BY_SLEEP && whichPins() ? digitalPinToTouchChannel(__builtin_ctzll(whichPins())) : -1; }

void esp_deep_sleep_start(void) {
  fflush(stdout);
  chipFinish(CHIP_JOB_SENT);
  wokenBy = wakeSource;
  rtcKeep();
  chipCall(CHIP_DEEP_SLEEP, sleepFor, sleepFor >> 32, wakePins, wakePins >> 32, wakeLevel, 0);
  for (;;) { }
}
void esp_deep_sleep(uint64_t time) {
  esp_sleep_enable_timer_wakeup(time);
  esp_deep_sleep_start();
}
esp_err_t esp_light_sleep_start(void) {
  const uint64_t until = sleepFor ? chipMicros() + sleepFor : ~0ULL >> 12;
  const uint64_t pins = wakePins | lightWake.pins, high = (wakeLevel ? wakePins : 0) | lightWake.high;
  chipFinish(CHIP_JOB_SENT);
  lightWokenBy = ESP_SLEEP_WAKEUP_TIMER;
  while (chipMicros() < until) {
    for (int pin = 0; pin < SOC_GPIO_PIN_COUNT; pin++) {
      if (!(pins >> pin & 1) || (chipAsk(CHIP_PIN_READ, pin) != 0) != (high >> pin & 1)) continue;
      lightWokenBy = lightWake.pins >> pin & 1 ? ESP_SLEEP_WAKEUP_GPIO : wakeSource;
      return ESP_OK;
    }
    if (wakeUart && chipAsk(CHIP_SERIAL_AVAILABLE, 0)) {
      lightWokenBy = ESP_SLEEP_WAKEUP_UART;
      return ESP_OK;
    }
    const uint64_t next = pins || wakeUart ? chipMicros() + 1000 : until;
    chipSleepUntil(next < until ? next : until);
  }
  return ESP_OK;
}

// --- The time ---

void yield(void) { rtosYield(); }
unsigned long micros() { return (unsigned long)chipMicros(); }
unsigned long millis() { return (unsigned long)(chipMicros() / 1000); }
void delay(uint32_t ms) { rtosDelayUntil(chipMicros() + ms * 1000ULL); }
void delayMicroseconds(uint32_t us) {
  const uint64_t until = chipMicros() + us;
  while (chipMicros() < until) chipSleepUntil(until);
}
void ets_delay_us(uint32_t us) { delayMicroseconds(us); }

// --- The chip ---

bool setCpuFrequencyMhz(uint32_t mhz) { return mhz == 240 || mhz == 160 || mhz == 80 || mhz == 40 || mhz == 20 || mhz == 10; }
uint32_t getCpuFrequencyMhz() { return F_CPU / 1000000; }
uint32_t getXtalFrequencyMhz() { return 40; }
uint32_t getApbFrequency() { return 80000000; }
float temperatureRead() { return 53.33f; }
void enableCore0WDT() {}
void disableCore0WDT() {}
void enableCore1WDT() {}
void disableCore1WDT() {}
void enableLoopWDT() {}
void disableLoopWDT() {}
void feedLoopWDT() {}
bool btStart() { return false; }
bool btStop() { return true; }
bool btStarted() { return false; }

uint32_t esp_random(void) { return chipDo(CHIP_UNIQUE); }
void esp_fill_random(void *to, size_t length) {
  for (size_t i = 0; i < length; i++) ((uint8_t *)to)[i] = esp_random();
}
esp_err_t esp_read_mac(uint8_t *mac, esp_mac_type_t type) {
  static const uint8_t base[6] = {0x24, 0x6f, 0x28, 0xa1, 0xb2, 0xc0};
  memcpy(mac, base, 6);
  mac[5] += type;
  return ESP_OK;
}
esp_err_t esp_efuse_mac_get_default(uint8_t *mac) { return esp_read_mac(mac, ESP_MAC_WIFI_STA); }
void esp_chip_info(esp_chip_info_t *info) {
#if CONFIG_IDF_TARGET_ESP32S3
  *info = {CHIP_ESP32S3, CHIP_FEATURE_WIFI_BGN | CHIP_FEATURE_BLE, 2, 2};
#elif CONFIG_IDF_TARGET_ESP32C3
  *info = {CHIP_ESP32C3, CHIP_FEATURE_WIFI_BGN | CHIP_FEATURE_BLE, 4, 1};
#else
  *info = {CHIP_ESP32, CHIP_FEATURE_WIFI_BGN | CHIP_FEATURE_BLE | CHIP_FEATURE_BT, 301, 2};
#endif
}
const char *esp_get_idf_version(void) { return "v5.1.4"; }
const char *esp_err_to_name(esp_err_t code) {
  switch (code) {
  case ESP_OK: return "ESP_OK";
  case ESP_FAIL: return "ESP_FAIL";
  case ESP_ERR_NO_MEM: return "ESP_ERR_NO_MEM";
  case ESP_ERR_INVALID_ARG: return "ESP_ERR_INVALID_ARG";
  case ESP_ERR_INVALID_STATE: return "ESP_ERR_INVALID_STATE";
  case ESP_ERR_NOT_FOUND: return "ESP_ERR_NOT_FOUND";
  case ESP_ERR_NOT_SUPPORTED: return "ESP_ERR_NOT_SUPPORTED";
  case ESP_ERR_TIMEOUT: return "ESP_ERR_TIMEOUT";
  case ESP_ERR_NVS_NOT_FOUND: return "ESP_ERR_NVS_NOT_FOUND";
  default: return "UNKNOWN ERROR";
  }
}
}

// --- Chance and numbers ---

static bool realRandom = true;
void useRealRandomGenerator(bool real) { realRandom = real; }
void randomSeed(unsigned long seed) {
  if (!seed) return;
  srand(seed);
  realRandom = false;
}
long random(long most) {
  if (!most) return 0;
  if (most < 0) return random(0, -most);
  return (realRandom ? esp_random() : (uint32_t)rand()) % most;
}
long random(long least, long most) { return least >= most ? least : random(most - least) + least; }
long map(long x, long fromLow, long fromHigh, long toLow, long toHigh) {
  const long run = fromHigh - fromLow;
  if (!run) return -1;
  return (x - fromLow) * (toHigh - toLow) / run + toLow;
}
uint16_t makeWord(uint16_t w) { return w; }
uint16_t makeWord(uint8_t h, uint8_t l) { return h << 8 | l; }
