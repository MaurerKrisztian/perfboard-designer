#pragma once
#include <memory>
#include "Arduino.h"
#include "Client.h"

// A connection to someone on the network. Copies of one are the same connection, which ends with the last.
class WiFiClient : public Client {
public:
  WiFiClient();
  WiFiClient(int id);
  int connect(IPAddress ip, uint16_t port) override { return connect(ip, port, 3000); }
  int connect(IPAddress ip, uint16_t port, int32_t timeout) { return connect(ip.toString().c_str(), port, timeout); }
  int connect(const char *host, uint16_t port) override { return connect(host, port, 3000); }
  int connect(const char *host, uint16_t port, int32_t timeout);
  size_t write(uint8_t data) override;
  size_t write(const uint8_t *buffer, size_t size) override;
  size_t write_P(PGM_P buffer, size_t size) { return write((const uint8_t *)buffer, size); }
  size_t write(Stream &stream);
  int available() override;
  int read() override;
  int read(uint8_t *buffer, size_t size) override;
  int peek() override;
  void flush() override;
  void clear() { flush(); }
  void stop() override;
  uint8_t connected() override;
  operator bool() override { return connected(); }
  bool operator==(const WiFiClient &other) const { return line == other.line; }
  bool operator!=(const WiFiClient &other) const { return !(*this == other); }
  int fd() const;
  int setTimeout(uint32_t seconds) { Client::setTimeout(seconds * 1000); return 0; }
  void setConnectionTimeout(uint32_t) {}
  int setNoDelay(bool) { return 0; }
  bool getNoDelay() { return true; }
  int setSocketOption(int, char *, size_t) { return 0; }
  int setSocketOption(int, int, const void *, size_t) { return 0; }
  int setOption(int, int *) { return 0; }
  IPAddress remoteIP() const;
  uint16_t remotePort() const;
  IPAddress localIP() const;
  uint16_t localPort() const;
  using Print::write;

private:
  struct Line;
  std::shared_ptr<Line> line;
};
