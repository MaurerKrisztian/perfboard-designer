// "/led/{}/on": whatever is where the braces are is pathArg(0), pathArg(1)…
#pragma once
#include "../Uri.h"
class UriBraces : public Uri {
public:
  explicit UriBraces(const char *uri) : Uri(uri) {}
  explicit UriBraces(const String &uri) : Uri(uri) {}
  Uri *clone() const override { return new UriBraces(_uri); }
  bool canHandle(const String &requestUri, std::vector<String> &pathArgs) override {
    pathArgs.clear();
    size_t at = 0;
    for (size_t i = 0; i < _uri.length(); i++) {
      if (_uri[i] != '{' || _uri[i + 1] != '}') {
        if (at >= requestUri.length() || requestUri[at++] != _uri[i]) return false;
        continue;
      }
      i++;
      String found;
      while (at < requestUri.length() && requestUri[at] != '/' && requestUri[at] != _uri[i + 1]) found += requestUri[at++];
      pathArgs.push_back(found);
    }
    return at == requestUri.length();
  }
};
