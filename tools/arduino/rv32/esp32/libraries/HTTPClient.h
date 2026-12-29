// Asks for web pages, used as Espressif's HTTPClient library is. There's no internet in Perfboard Designer's
// simulation, so whoever it asks isn't there: GET() and the others say "connection refused".
#pragma once
#include "WiFi.h"
#include "WiFiClientSecure.h"

#define HTTPC_ERROR_CONNECTION_REFUSED (-1)
#define HTTPC_ERROR_SEND_HEADER_FAILED (-2)
#define HTTPC_ERROR_SEND_PAYLOAD_FAILED (-3)
#define HTTPC_ERROR_NOT_CONNECTED (-4)
#define HTTPC_ERROR_CONNECTION_LOST (-5)
#define HTTPC_ERROR_NO_STREAM (-6)
#define HTTPC_ERROR_NO_HTTP_SERVER (-7)
#define HTTPC_ERROR_TOO_LESS_RAM (-8)
#define HTTPC_ERROR_ENCODING (-9)
#define HTTPC_ERROR_STREAM_WRITE (-10)
#define HTTPC_ERROR_READ_TIMEOUT (-11)
typedef enum {
  HTTP_CODE_OK = 200, HTTP_CODE_CREATED = 201, HTTP_CODE_ACCEPTED = 202, HTTP_CODE_NO_CONTENT = 204, HTTP_CODE_MOVED_PERMANENTLY = 301, HTTP_CODE_FOUND = 302, HTTP_CODE_NOT_MODIFIED = 304,
  HTTP_CODE_TEMPORARY_REDIRECT = 307, HTTP_CODE_PERMANENT_REDIRECT = 308, HTTP_CODE_BAD_REQUEST = 400, HTTP_CODE_UNAUTHORIZED = 401, HTTP_CODE_FORBIDDEN = 403, HTTP_CODE_NOT_FOUND = 404,
  HTTP_CODE_TOO_MANY_REQUESTS = 429, HTTP_CODE_INTERNAL_SERVER_ERROR = 500, HTTP_CODE_BAD_GATEWAY = 502, HTTP_CODE_SERVICE_UNAVAILABLE = 503,
} t_http_codes;
typedef enum {HTTPC_DISABLE_FOLLOW_REDIRECTS, HTTPC_STRICT_FOLLOW_REDIRECTS, HTTPC_FORCE_FOLLOW_REDIRECTS} followRedirects_t;

class HTTPClient {
public:
  bool begin(WiFiClient &, String url) { return begin(url); }
  bool begin(WiFiClient &, String name, uint16_t to, String = "/", bool = false) { return begin(name, to); }
  bool begin(String url);
  bool begin(String url, const char *) { return begin(url); }
  bool begin(String name, uint16_t to, String = "/") { host = name, port = to; return true; }
  void end() {}
  bool connected() { return false; }
  void setReuse(bool) {}
  void setUserAgent(const String &) {}
  void setAuthorization(const char *, const char *) {}
  void setAuthorization(const char *) {}
  void setAuthorizationType(const char *) {}
  void setConnectTimeout(int32_t) {}
  void setTimeout(uint16_t) {}
  void setFollowRedirects(followRedirects_t) {}
  void setRedirectLimit(uint16_t) {}
  bool setURL(const String &url) { return begin(url); }
  void useHTTP10(bool = true) {}
  int GET() { return ask(); }
  int POST(uint8_t *, size_t) { return ask(); }
  int POST(String) { return ask(); }
  int PUT(uint8_t *, size_t) { return ask(); }
  int PUT(String) { return ask(); }
  int PATCH(uint8_t *, size_t) { return ask(); }
  int PATCH(String) { return ask(); }
  int sendRequest(const char *, String) { return ask(); }
  int sendRequest(const char *, uint8_t * = NULL, size_t = 0) { return ask(); }
  int sendRequest(const char *, Stream *, size_t = 0) { return ask(); }
  void addHeader(const String &, const String &, bool = false, bool = true) {}
  void collectHeaders(const char *[], const size_t) {}
  String header(const char *) { return ""; }
  String header(size_t) { return ""; }
  String headerName(size_t) { return ""; }
  int headers() { return 0; }
  bool hasHeader(const char *) { return false; }
  int getSize() { return -1; }
  String getLocation() { return ""; }
  WiFiClient &getStream() { return client; }
  WiFiClient *getStreamPtr() { return &client; }
  int writeToStream(Stream *) { return HTTPC_ERROR_NOT_CONNECTED; }
  String getString() { return ""; }
  static String errorToString(int error);

private:
  WiFiClient client;
  String host;
  uint16_t port = 80;
  int ask() {
    client.connect(host.c_str(), port);
    return HTTPC_ERROR_CONNECTION_REFUSED;
  }
};
