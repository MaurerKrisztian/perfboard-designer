// A serial port on any two pins, used as the EspSoftwareSerial library is: written for Perfboard Designer's
// simulated chip, which has ports to spare for it.
#pragma once
#include <Arduino.h>

enum SoftwareSerialConfig {
  SWSERIAL_5N1 = SERIAL_5N1, SWSERIAL_6N1 = SERIAL_6N1, SWSERIAL_7N1 = SERIAL_7N1, SWSERIAL_8N1 = SERIAL_8N1,
  SWSERIAL_8N2 = SERIAL_8N2, SWSERIAL_8E1 = SERIAL_8E1, SWSERIAL_8O1 = SERIAL_8O1,
};

class SoftwareSerial : public Stream {
public:
  SoftwareSerial();
  SoftwareSerial(int8_t rxPin, int8_t txPin = -1, bool invert = false);
  void begin(uint32_t baud, uint32_t config, int8_t rxPin, int8_t txPin, bool invert = false, int = 64, int = 0);
  void begin(uint32_t baud, uint32_t config) { begin(baud, config, rx, tx); }
  void begin(uint32_t baud = 9600) { begin(baud, SWSERIAL_8N1, rx, tx); }
  void end() { port.end(); }
  uint32_t baudRate() { return port.baudRate(); }
  void enableRx(bool) {}
  void enableTx(bool) {}
  void enableIntTx(bool) {}
  bool listen() { return true; }
  bool isListening() { return port; }
  bool stopListening() { return true; }
  bool overflow() { return false; }
  int available() override { return port.available(); }
  int availableForWrite() override { return port.availableForWrite(); }
  int read() override { return port.read(); }
  int read(uint8_t *buffer, size_t size) { return port.read(buffer, size); }
  int peek() override { return port.peek(); }
  void flush() override { port.flush(); }
  size_t write(uint8_t byte) override { return port.write(byte); }
  size_t write(const uint8_t *buffer, size_t size) override { return port.write(buffer, size); }
  using Print::write;
  operator bool() const { return port; }

private:
  HardwareSerial port;
  int8_t rx = -1, tx = -1;
};
