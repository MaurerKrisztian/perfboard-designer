#include "Arduino.h"
#include "core.h"
#include "variant.h"

// The chip's port 0 is the one the serial monitor is on. Port 3 is Serial0 of a board whose USB is Serial.
HardwareSerial Serial(0);
HardwareSerial Serial1(1);
#if SOC_UART_NUM > 2
HardwareSerial Serial2(2);
#endif
#if CONFIG_IDF_TARGET_ESP32S3
#undef Serial0
HardwareSerial Serial0(3);
#endif
// The chip's USB beside a UART that's Serial: nobody listens to it here.
HardwareSerial USBSerial(7);

HardwareSerial::HardwareSerial(uint8_t which) : number(which) {}

void HardwareSerial::open() {
  chipCall(CHIP_SERIAL_BEGIN, number, baud, shape, rx, tx, 0);
}
void HardwareSerial::begin(unsigned long speed, uint32_t config, int8_t rxPin, int8_t txPin, bool, unsigned long, uint8_t) {
  baud = speed ? speed : 115200;
  // Espressif's numbers: bits less five from bit 2, stop bits from bit 4, and in the lowest two whether
  // there's a bit for parity and which.
  shape = (5 + (config >> 2 & 3)) | ((config >> 4 & 3) == 3 ? 64 : 0) | (config & 2 ? config & 1 ? 1 << 4 : 2 << 4 : 0);
  if (rxPin >= 0) rx = rxPin;
  if (txPin >= 0) tx = txPin;
  if (rx < 0 && tx < 0 && number < 4) {
    rx = variantSerialPins[number][0];
    tx = variantSerialPins[number][1];
  }
  open();
}
void HardwareSerial::end(bool) {
  flush();
  baud = 0;
  rx = tx = -1;
  chipAsk(CHIP_SERIAL_END, number);
}
void HardwareSerial::updateBaudRate(unsigned long speed) {
  flush();
  baud = speed;
  open();
}
bool HardwareSerial::setPins(int8_t rxPin, int8_t txPin, int8_t, int8_t) {
  if (rxPin >= 0) rx = rxPin;
  if (txPin >= 0) tx = txPin;
  if (baud) {
    flush();
    open();
  }
  return true;
}
int HardwareSerial::available(void) { return chipAsk(CHIP_SERIAL_AVAILABLE, number); }
int HardwareSerial::availableForWrite(void) { return chipAsk(CHIP_SERIAL_ROOM, number); }
int HardwareSerial::peek(void) { return available() ? chipAsk(CHIP_SERIAL_PEEK, number) : -1; }
int HardwareSerial::read(void) { return chipAsk(CHIP_SERIAL_READ, number); }
size_t HardwareSerial::read(uint8_t *buffer, size_t size) {
  size_t count = 0;
  for (int next; count < size && (next = read()) >= 0; count++) buffer[count] = next;
  return count;
}
void HardwareSerial::flush(void) {
  if (baud) chipFinish(CHIP_JOB_SENT + number);
}
size_t HardwareSerial::write(uint8_t byte) { return write(&byte, 1); }
size_t HardwareSerial::write(const uint8_t *buffer, size_t size) {
  if (!baud) return 0;
  for (size_t at = 0; at < size;) {
    const int sent = chipCall(CHIP_SERIAL_WRITE, number, (int32_t)(buffer + at), size - at, 0, 0, 0);
    at += sent;
    if (!sent) chipFinish(CHIP_JOB_ROOM + number);
  }
  return size;
}
void HardwareSerial::listen(void *port) {
  HardwareSerial &serial = *(HardwareSerial *)port;
  for (int before = 0;;) {
    delay(2);
    const int now = serial.baud ? serial.available() : 0;
    if (now && now == before && serial.received) serial.received();
    before = serial.baud ? serial.available() : 0;
    if (now == before && now) before = 0;
  }
}
void HardwareSerial::onReceive(OnReceiveCb function, bool) {
  received = function;
  if (function && !listener) xTaskCreateUniversal(listen, "uart_event_task", 2048, this, configMAX_PRIORITIES - 1, &listener, -1);
}

extern "C" BaseType_t xTaskCreateUniversal(TaskFunction_t code, const char *const name, const uint32_t stack, void *const parameter, UBaseType_t priority, TaskHandle_t *const handle, const BaseType_t core) {
  return xTaskCreatePinnedToCore(code, name, stack, parameter, priority, handle, core < 0 ? tskNO_AFFINITY : core);
}
