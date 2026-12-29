// A connection nobody can listen in on: as there's no internet here, one like any other.
#pragma once
#include "WiFi.h"
class WiFiClientSecure : public WiFiClient {
public:
  using WiFiClient::WiFiClient;
  void setInsecure() {}
  void setCACert(const char *) {}
  void setCertificate(const char *) {}
  void setPrivateKey(const char *) {}
  void setPreSharedKey(const char *, const char *) {}
  void setHandshakeTimeout(unsigned long) {}
  bool verify(const char *, const char *) { return true; }
  int lastError(char *text, size_t size) { if (size) *text = 0; return 0; }
};
