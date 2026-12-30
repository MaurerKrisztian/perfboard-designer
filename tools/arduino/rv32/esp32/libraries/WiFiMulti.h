// The first of several networks that lets the board in.
#pragma once
#include "WiFi.h"
class WiFiMulti {
public:
  bool addAP(const char *ssid, const char *passphrase = NULL) {
    if (!known) name = ssid, pass = passphrase ? passphrase : "";
    return known = true;
  }
  uint8_t run(uint32_t timeout = 5000) {
    if (WiFi.status() == WL_CONNECTED) return WL_CONNECTED;
    if (!known) return WL_NO_SSID_AVAIL;
    WiFi.begin(name, pass);
    return WiFi.waitForConnectResult(timeout);
  }
private:
  bool known = false;
  String name, pass;
};
