// Which addresses a page is for: this kind, only its own.
#pragma once
#include <vector>
#include "Arduino.h"
class Uri {
protected:
  const String _uri;
public:
  Uri(const char *uri) : _uri(uri) {}
  Uri(const String &uri) : _uri(uri) {}
  Uri(const __FlashStringHelper *uri) : _uri(uri) {}
  virtual ~Uri() {}
  virtual Uri *clone() const { return new Uri(_uri); }
  virtual void initPathArgs(std::vector<String> &) {}
  virtual bool canHandle(const String &requestUri, std::vector<String> &) { return _uri == requestUri; }
};
