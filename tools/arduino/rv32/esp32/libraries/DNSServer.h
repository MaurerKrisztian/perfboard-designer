// Answers which address a name has, for a page that opens by itself on a network of the board's own.
#pragma once
#include "WiFi.h"
enum class DNSReplyCode {NoError, FormError, ServerFailure, NonExistentDomain, NotImplemented, Refused, YXDomain, YXRRSet, NXRRSet};
class DNSServer {
public:
  bool start() { return true; }
  bool start(uint16_t, const String &, const IPAddress &) { return true; }
  void stop() {}
  void processNextRequest() {}
  void setErrorReplyCode(const DNSReplyCode &) {}
  void setTTL(uint32_t) {}
};
