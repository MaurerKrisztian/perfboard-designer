// The serial ports. Serial goes to the serial monitor, over the board's USB plug, and out on its TX pin.
#ifndef HardwareSerial_h
#define HardwareSerial_h
#include <inttypes.h>
#include <functional>
#include "Stream.h"
#include "esp32-hal.h"
#include "soc/soc_caps.h"

enum SerialConfig {
  SERIAL_5N1 = 0x8000010, SERIAL_6N1 = 0x8000014, SERIAL_7N1 = 0x8000018, SERIAL_8N1 = 0x800001c,
  SERIAL_5N2 = 0x8000030, SERIAL_6N2 = 0x8000034, SERIAL_7N2 = 0x8000038, SERIAL_8N2 = 0x800003c,
  SERIAL_5E1 = 0x8000012, SERIAL_6E1 = 0x8000016, SERIAL_7E1 = 0x800001a, SERIAL_8E1 = 0x800001e,
  SERIAL_5E2 = 0x8000032, SERIAL_6E2 = 0x8000036, SERIAL_7E2 = 0x800003a, SERIAL_8E2 = 0x800003e,
  SERIAL_5O1 = 0x8000013, SERIAL_6O1 = 0x8000017, SERIAL_7O1 = 0x800001b, SERIAL_8O1 = 0x800001f,
  SERIAL_5O2 = 0x8000033, SERIAL_6O2 = 0x8000037, SERIAL_7O2 = 0x800003b, SERIAL_8O2 = 0x800003f,
};
typedef enum {UART_NO_ERROR, UART_BREAK_ERROR, UART_BUFFER_FULL_ERROR, UART_FIFO_OVF_ERROR, UART_FRAME_ERROR, UART_PARITY_ERROR} hardwareSerial_error_t;
typedef std::function<void(void)> OnReceiveCb;
typedef std::function<void(hardwareSerial_error_t)> OnReceiveErrorCb;

class HardwareSerial : public Stream {
public:
  HardwareSerial(uint8_t number);
  void begin(unsigned long baud = 115200, uint32_t config = SERIAL_8N1, int8_t rxPin = -1, int8_t txPin = -1, bool invert = false, unsigned long timeout_ms = 20000UL, uint8_t rxfifo_full_thrhd = 112);
  void end(bool turnOffDebug = true);
  void updateBaudRate(unsigned long baud);
  int available(void) override;
  int availableForWrite(void) override;
  int peek(void) override;
  int read(void) override;
  size_t read(uint8_t *buffer, size_t size);
  size_t read(char *buffer, size_t size) { return read((uint8_t *)buffer, size); }
  void flush(void) override;
  void flush(bool) { flush(); }
  size_t write(uint8_t) override;
  size_t write(const uint8_t *buffer, size_t size) override;
  size_t write(const char *buffer, size_t size) { return write((const uint8_t *)buffer, size); }
  size_t write(const char *s) { return write((const uint8_t *)s, strlen(s)); }
  size_t write(unsigned long n) { return write((uint8_t)n); }
  size_t write(long n) { return write((uint8_t)n); }
  size_t write(unsigned int n) { return write((uint8_t)n); }
  size_t write(int n) { return write((uint8_t)n); }
  uint32_t baudRate() { return baud; }
  operator bool() const { return baud != 0; }
  void setDebugOutput(bool) {}
  void setRxInvert(bool) {}
  bool setPins(int8_t rxPin, int8_t txPin, int8_t ctsPin = -1, int8_t rtsPin = -1);
  bool setHwFlowCtrlMode(uint8_t = 3, uint8_t = 64) { return true; }
  bool setMode(uint8_t) { return true; }
  size_t setRxBufferSize(size_t size) { return size; }
  size_t setTxBufferSize(size_t size) { return size; }
  void setTxTimeoutMs(uint32_t) {}
  bool setRxTimeout(uint8_t) { return true; }
  bool setRxFIFOFull(uint8_t) { return true; }
  // Its function is called once something has come in and it has been quiet for a moment.
  void onReceive(OnReceiveCb function, bool onlyOnTimeout = false);
  void onReceiveError(OnReceiveErrorCb) {}
  void eventQueueReset() {}

private:
  const uint8_t number;
  int8_t rx = -1, tx = -1;
  uint32_t baud = 0, shape = 8;
  OnReceiveCb received;
  TaskHandle_t listener = nullptr;
  void open();
  static void listen(void *port);
};

#if ARDUINO_USB_CDC_ON_BOOT
// The chip's own USB is Serial, and Serial0 has the pins.
extern HardwareSerial Serial;
extern HardwareSerial Serial0;
#else
extern HardwareSerial Serial;
#define Serial0 Serial
#endif
extern HardwareSerial Serial1;
#if SOC_UART_NUM > 2
extern HardwareSerial Serial2;
#endif
extern HardwareSerial USBSerial;
#endif
