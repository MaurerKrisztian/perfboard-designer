#include "HTTPClient.h"

bool HTTPClient::begin(String url) {
  const int start = url.indexOf("://");
  if (start < 0) return false;
  const bool secure = url.startsWith("https");
  if (!secure && !url.startsWith("http")) return false;
  host = url.substring(start + 3);
  const int slash = host.indexOf('/');
  if (slash >= 0) host.remove(slash);
  const int colon = host.indexOf(':');
  port = colon < 0 ? secure ? 443 : 80 : host.substring(colon + 1).toInt();
  if (colon >= 0) host.remove(colon);
  return true;
}
String HTTPClient::errorToString(int error) {
  switch (error) {
  case HTTPC_ERROR_CONNECTION_REFUSED: return F("connection refused");
  case HTTPC_ERROR_SEND_HEADER_FAILED: return F("send header failed");
  case HTTPC_ERROR_SEND_PAYLOAD_FAILED: return F("send payload failed");
  case HTTPC_ERROR_NOT_CONNECTED: return F("not connected");
  case HTTPC_ERROR_CONNECTION_LOST: return F("connection lost");
  case HTTPC_ERROR_NO_STREAM: return F("no stream");
  case HTTPC_ERROR_NO_HTTP_SERVER: return F("no HTTP server");
  case HTTPC_ERROR_TOO_LESS_RAM: return F("too less ram");
  case HTTPC_ERROR_ENCODING: return F("Transfer-Encoding not supported");
  case HTTPC_ERROR_STREAM_WRITE: return F("Stream write error");
  case HTTPC_ERROR_READ_TIMEOUT: return F("read Timeout");
  default: return String();
  }
}
