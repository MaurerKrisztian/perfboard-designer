#include "Arduino.h"
#include "variant.h"

#if CONFIG_IDF_TARGET_ESP32
static const int8_t RX_OF_0 = 3, TX_OF_0 = 1;
#elif CONFIG_IDF_TARGET_ESP32S3
static const int8_t RX_OF_0 = 44, TX_OF_0 = 43;
#else
static const int8_t RX_OF_0 = 20, TX_OF_0 = 21;
#endif
#ifndef RX1
#if CONFIG_IDF_TARGET_ESP32
#define RX1 9
#define TX1 10
#elif CONFIG_IDF_TARGET_ESP32S3
#define RX1 15
#define TX1 16
#else
#define RX1 18
#define TX1 19
#endif
#endif
#ifndef RX2
#if CONFIG_IDF_TARGET_ESP32
#define RX2 16
#define TX2 17
#else
#define RX2 19
#define TX2 20
#endif
#endif

extern const int8_t variantSerialPins[4][2] = {
#if ARDUINO_USB_CDC_ON_BOOT
  {-1, -1}, {RX1, TX1}, {RX2, TX2}, {RX_OF_0, TX_OF_0},
#else
  {RX_OF_0, TX_OF_0}, {RX1, TX1}, {RX2, TX2}, {-1, -1},
#endif
};

extern const int8_t variantWirePins[2][2] = {
  {SDA, SCL},
#ifdef PIN_WIRE1_SDA
  {PIN_WIRE1_SDA, PIN_WIRE1_SCL},
#else
  {-1, -1},
#endif
};
extern const int8_t variantSpiPins[4] = {SCK, MISO, MOSI, SS};
