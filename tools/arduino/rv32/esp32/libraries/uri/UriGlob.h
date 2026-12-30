// "/files/*": any address that starts and ends as it does.
#pragma once
#include "../Uri.h"
class UriGlob : public Uri {
  static bool fits(const char *glob, const char *text) {
    if (!*glob) return !*text;
    if (*glob == '*') return fits(glob + 1, text) || (*text && fits(glob, text + 1));
    return *text && (*glob == '?' || *glob == *text) && fits(glob + 1, text + 1);
  }
public:
  explicit UriGlob(const char *uri) : Uri(uri) {}
  explicit UriGlob(const String &uri) : Uri(uri) {}
  Uri *clone() const override { return new UriGlob(_uri); }
  bool canHandle(const String &requestUri, std::vector<String> &) override { return fits(_uri.c_str(), requestUri.c_str()); }
};
