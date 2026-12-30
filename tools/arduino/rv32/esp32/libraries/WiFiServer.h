#pragma once
#include "Arduino.h"
#include "Server.h"
#include "WiFiClient.h"

class WiFiServer : public Server {
public:
  WiFiServer(uint16_t port = 80, uint8_t = 4) : port(port) {}
  WiFiServer(const IPAddress &, uint16_t port = 80, uint8_t = 4) : port(port) {}
  ~WiFiServer() { end(); }
  WiFiClient available();
  WiFiClient accept() { return available(); }
  void begin(uint16_t to = 0) override;
  void begin(uint16_t to, int) { begin(to); }
  void setNoDelay(bool) {}
  bool getNoDelay() { return true; }
  bool hasClient();
  size_t write(const uint8_t *, size_t) override { return 0; }
  size_t write(uint8_t) override { return 0; }
  using Print::write;
  void end();
  void close() { end(); }
  void stop() { end(); }
  void stopAll() {}
  int setTimeout(uint32_t) { return 0; }
  operator bool() { return listens; }

private:
  uint16_t port;
  bool listens = false;
  int next = -1;
};
