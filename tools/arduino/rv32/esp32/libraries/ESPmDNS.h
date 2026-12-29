// A name for the board on its network: "esp32.local". Its page opens by that name too.
#pragma once
#include "WiFi.h"
class MDNSResponder {
public:
  bool begin(const char *name) { return WiFi.setHostname(name); }
  bool begin(const String &name) { return begin(name.c_str()); }
  void end() {}
  void update() {}
  void setInstanceName(const String &) {}
  bool addService(const char *, const char *, uint16_t) { return true; }
  bool addService(const String &, const String &, uint16_t) { return true; }
  bool addServiceTxt(const char *, const char *, const char *, const char *) { return true; }
  bool addServiceTxt(const String &, const String &, const String &, const String &) { return true; }
  int queryService(const char *, const char *) { return 0; }
  IPAddress queryHost(const char *, uint32_t = 2000) { return IPAddress(); }
};
extern MDNSResponder MDNS;
