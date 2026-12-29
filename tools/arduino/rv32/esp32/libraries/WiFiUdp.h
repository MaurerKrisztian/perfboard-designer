#pragma once
#include "Arduino.h"
#include "Udp.h"

// Messages without a connection. Who's asked for the time, on port 123, answers: nobody else is there.
class WiFiUDP : public UDP {
public:
  ~WiFiUDP() { stop(); }
  uint8_t begin(uint16_t port) override;
  uint8_t begin(IPAddress, uint16_t port) { return begin(port); }
  uint8_t beginMulticast(IPAddress, uint16_t port) { return begin(port); }
  void stop() override;
  int beginMulticastPacket() { return beginPacket(IPAddress(), 0); }
  int beginPacket() { return beginPacket(IPAddress(), 0); }
  int beginPacket(IPAddress ip, uint16_t port) override;
  int beginPacket(const char *host, uint16_t port) override;
  int endPacket() override;
  size_t write(uint8_t byte) override;
  size_t write(const uint8_t *buffer, size_t size) override;
  using Print::write;
  int parsePacket() override;
  int available() override;
  int read() override;
  int read(unsigned char *buffer, size_t size) override;
  int read(char *buffer, size_t size) override { return read((unsigned char *)buffer, size); }
  int peek() override;
  void flush() override;
  IPAddress remoteIP() override;
  uint16_t remotePort() override { return 123; }

private:
  uint16_t to = 0;
  String out;
  uint8_t in[48];
  size_t left = 0;
  bool answered = false;
};
