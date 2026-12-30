#include "WebServer.h"
// The server's own names for the methods, as bits: those of WebServer.h are numbers.
#undef HTTP_ANY
#define HTTP_GET ASYNC_GET
#define HTTP_POST ASYNC_POST
#define HTTP_DELETE ASYNC_DELETE
#define HTTP_PUT ASYNC_PUT
#define HTTP_PATCH ASYNC_PATCH
#define HTTP_HEAD ASYNC_HEAD
#define HTTP_OPTIONS ASYNC_OPTIONS
#include "ESPAsyncWebServer.h"
#undef HTTP_GET
#undef HTTP_POST
#undef HTTP_DELETE
#undef HTTP_PUT
#undef HTTP_PATCH
#undef HTTP_HEAD
#undef HTTP_OPTIONS

static const struct { HTTPMethod method; uint8_t bit; const char *name; } METHODS[] = {
  {HTTP_GET, ASYNC_GET, "GET"}, {HTTP_POST, ASYNC_POST, "POST"}, {HTTP_DELETE, ASYNC_DELETE, "DELETE"}, {HTTP_PUT, ASYNC_PUT, "PUT"}, {HTTP_PATCH, ASYNC_PATCH, "PATCH"}, {HTTP_HEAD, ASYNC_HEAD, "HEAD"},
  {HTTP_OPTIONS, ASYNC_OPTIONS, "OPTIONS"},
};

DefaultHeaders &DefaultHeaders::Instance() {
  static DefaultHeaders all;
  return all;
}

AsyncWebServerRequest::AsyncWebServerRequest(WebServer &server) : server(server), visitor(server.client()) {
  const bool post = server.method() == HTTP_POST || server.method() == HTTP_PUT;
  for (int i = 0; i < server.args(); i++) list.push_back({server.argName(i), server.arg(i), post});
}
AsyncWebServerRequest::~AsyncWebServerRequest() {
  free(_tempObject);
  if (!sent) server.send(501, "text/plain", "The sketch sent no answer.");
}
WebRequestMethodComposite AsyncWebServerRequest::method() const {
  for (const auto &item : METHODS) if (item.method == server.method()) return item.bit;
  return 0;
}
const char *AsyncWebServerRequest::methodToString() const {
  for (const auto &item : METHODS) if (item.method == server.method()) return item.name;
  return "UNKNOWN";
}
String AsyncWebServerRequest::url() const { return server.uri(); }
String AsyncWebServerRequest::host() const { return server.hostHeader(); }
size_t AsyncWebServerRequest::contentLength() const { return server.clientContentLength(); }
String AsyncWebServerRequest::arg(const String &name) const {
  for (const auto &item : list) if (item.name() == name) return item.value();
  return String();
}
const AsyncWebParameter *AsyncWebServerRequest::getParam(const String &name, bool post, bool file) const {
  if (!file) for (const auto &item : list) if (item.name() == name && item.isPost() == post) return &item;
  return nullptr;
}
bool AsyncWebServerRequest::hasHeader(const String &name) const { return server.hasHeader(name); }
String AsyncWebServerRequest::header(const char *name) const { return server.header(name); }
bool AsyncWebServerRequest::authenticate(const char *username, const char *password, const char *, bool) { return server.authenticate(username, password); }
void AsyncWebServerRequest::requestAuthentication(const char *realm, bool) {
  sent = true;
  server.requestAuthentication(BASIC_AUTH, realm);
}
void AsyncWebServerRequest::redirect(const String &url) {
  auto *response = beginResponse(302);
  response->addHeader("Location", url);
  send(response);
}
void AsyncWebServerRequest::send(AsyncWebServerResponse *response) {
  if (response && !sent) {
    for (const auto &item : DefaultHeaders::Instance().headers) server.sendHeader(item.first, item.second);
    for (const auto &item : response->headers) server.sendHeader(item.first, item.second);
    server.send(response->code, response->type.length() ? response->type : String("text/plain"), response->content);
    sent = true;
  }
  delete response;
}
// Each %NAME% is what the sketch says it is; %% is a % itself.
static String filled(const String &text, const AwsTemplateProcessor &fill) {
  if (!fill) return text;
  String out;
  for (int from = 0; from < (int)text.length();) {
    const int start = text.indexOf('%', from), end = start < 0 ? -1 : text.indexOf('%', start + 1);
    if (end < 0) {
      out += text.substring(from);
      break;
    }
    out += text.substring(from, start);
    const String name = text.substring(start + 1, end);
    bool isName = name.length() <= 32;
    for (size_t i = 0; i < name.length() && isName; i++) isName = isalnum(name[i]) || name[i] == '_' || name[i] == '-';
    if (!isName) {
      out += '%';
      from = start + 1;
      continue;
    }
    out += name.length() ? fill(name) : String("%");
    from = end + 1;
  }
  return out;
}
AsyncWebServerResponse *AsyncWebServerRequest::beginResponse(int code, const String &type, const char *content, AwsTemplateProcessor fill) { return new AsyncWebServerResponse(code, type, filled(content, fill)); }
AsyncWebServerResponse *AsyncWebServerRequest::beginResponse(fs::FS &fs, const String &path, const String &type, bool download, AwsTemplateProcessor fill) {
  static const char *const TYPES[][2] = {{".html", "text/html"}, {".htm", "text/html"}, {".css", "text/css"}, {".js", "application/javascript"}, {".json", "application/json"}, {".png", "image/png"}, {".svg", "image/svg+xml"}};
  fs::File file = fs.open(path, "r");
  if (!file || file.isDirectory()) return new AsyncWebServerResponse(404, "text/plain", "Not found");
  String kind = type;
  if (!kind.length()) for (const auto &item : TYPES) if (path.endsWith(item[0])) kind = item[1];
  auto *response = new AsyncWebServerResponse(200, kind, filled(file.readString(), fill));
  if (download) response->addHeader("Content-Disposition", String("attachment; filename=\"") + path.substring(path.lastIndexOf('/') + 1) + "\"");
  return response;
}

void AsyncWebServerRequest::keep(const String &head) {
  sent = true;
  server.leaveOpen();
  visitor.print(head);
}

// --- Events ---

void AsyncEventSourceClient::send(const char *message, const char *event, uint32_t id, uint32_t reconnect) {
  String text;
  if (reconnect) text += String("retry: ") + reconnect + "\r\n";
  if (id) text += String("id: ") + id + "\r\n";
  if (event && *event) text += String("event: ") + event + "\r\n";
  for (const char *from = message ? message : ""; from;) {
    const char *end = strchr(from, '\n');
    String line = end ? String(from).substring(0, end - from) : String(from);
    line.replace("\r", "");
    text += "data: " + line + "\r\n";
    from = end ? end + 1 : NULL;
  }
  line.print(text + "\r\n");
}
bool AsyncEventSource::canHandle(AsyncWebServerRequest *request) { return request->method() == ASYNC_GET && request->url() == address; }
void AsyncEventSource::handleRequest(AsyncWebServerRequest *request) {
  request->keep("HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-cache\r\nConnection: keep-alive\r\n\r\n");
  AsyncWebLock hold(lock);
  clients.emplace_back(new AsyncEventSourceClient(request->visitor, request->header("Last-Event-ID").toInt()));
  if (came) came(clients.back().get());
}
void AsyncEventSource::send(const char *message, const char *event, uint32_t id, uint32_t reconnect) {
  AsyncWebLock hold(lock);
  for (const auto &client : clients) client->send(message, event, id, reconnect);
}
void AsyncEventSource::close() {
  AsyncWebLock hold(lock);
  for (const auto &client : clients) client->close();
}
void AsyncEventSource::poll() {
  AsyncWebLock hold(lock);
  for (size_t i = clients.size(); i--;) {
    if (clients[i]->connected()) continue;
    if (left) left(clients[i].get());
    clients.erase(clients.begin() + i);
  }
}

// --- Web sockets ---

void AsyncWebSocketClient::send(uint8_t opcode, const uint8_t *data, size_t size) {
  uint8_t head[4] = {(uint8_t)(0x80 | opcode), (uint8_t)(size < 126 ? size : 126), (uint8_t)(size >> 8), (uint8_t)size};
  std::vector<uint8_t> frame(head, head + (size < 126 ? 2 : 4));
  if (size) frame.insert(frame.end(), data, data + size);
  line.write(frame.data(), frame.size());
}
void AsyncWebSocketClient::close(uint16_t code, const char *message) {
  std::vector<uint8_t> why;
  if (code) {
    why = {(uint8_t)(code >> 8), (uint8_t)code};
    if (message) why.insert(why.end(), message, message + strlen(message));
  }
  send(WS_DISCONNECT, why.data(), why.size());
  line.stop();
}
bool AsyncWebSocketClient::hear() {
  for (uint8_t some[256]; line.available();) {
    const int count = line.read(some, sizeof some);
    if (count > 0) come.insert(come.end(), some, some + count);
  }
  while (come.size() >= 2) {
    size_t at = 2, size = come[1] & 127;
    const bool masked = come[1] >> 7;
    if (size == 126) at = 4;
    if (size == 127) at = 10;
    if (come.size() < at + (masked ? 4 : 0)) break;
    if (at > 2) {
      size = 0;
      for (size_t i = 2; i < at; i++) size = size << 8 | come[i];
    }
    AwsFrameInfo info = {};
    info.final = come[0] >> 7;
    info.opcode = come[0] & 15;
    info.masked = masked;
    info.len = size;
    if (masked) for (int i = 0; i < 4; i++) info.mask[i] = come[at++];
    if (come.size() < at + size) break;
    // One more than there are, for a sketch that ends its text there.
    std::vector<uint8_t> data(come.begin() + at, come.begin() + at + size);
    data.push_back(0);
    come.erase(come.begin(), come.begin() + at + size);
    if (masked) for (size_t i = 0; i < size; i++) data[i] ^= info.mask[i & 3];
    if (info.opcode == WS_DISCONNECT) {
      send(WS_DISCONNECT, data.data(), min(size, (size_t)2));
      line.stop();
    } else if (info.opcode == WS_PING) {
      send(WS_PONG, data.data(), size);
      socket.tell(this, WS_EVT_PING, NULL, data.data(), size);
    } else if (info.opcode == WS_PONG) socket.tell(this, WS_EVT_PONG, NULL, data.data(), size);
    else {
      if (info.opcode) {
        kind = info.opcode;
        piece = 0;
      }
      info.message_opcode = kind;
      info.num = piece++;
      socket.tell(this, WS_EVT_DATA, &info, data.data(), size);
    }
  }
  return line.connected();
}
static String written(const char *format, va_list list) {
  va_list again;
  va_copy(again, list);
  std::vector<char> text(vsnprintf(NULL, 0, format, again) + 1);
  va_end(again);
  vsnprintf(text.data(), text.size(), format, list);
  return String(text.data());
}
#define WRITTEN(name) va_list list; va_start(list, format); const String name = written(format, list); va_end(list)
size_t AsyncWebSocketClient::printf(const char *format, ...) {
  WRITTEN(message);
  text(message);
  return message.length();
}
size_t AsyncWebSocket::printf(uint32_t id, const char *format, ...) {
  WRITTEN(message);
  text(id, message);
  return message.length();
}
size_t AsyncWebSocket::printfAll(const char *format, ...) {
  WRITTEN(message);
  textAll(message);
  return message.length();
}
AsyncWebSocketMessageBuffer *AsyncWebSocket::makeBuffer(const uint8_t *data, size_t size) {
  auto *buffer = makeBuffer(size);
  memcpy(buffer->get(), data, size);
  return buffer;
}
AsyncWebSocketClient *AsyncWebSocket::client(uint32_t id) {
  AsyncWebLock hold(lock);
  for (const auto &item : clients) if (item->id() == id && item->status() == WS_CONNECTED) return item.get();
  return nullptr;
}
void AsyncWebSocket::sendAll(uint8_t opcode, const uint8_t *data, size_t size) {
  AsyncWebLock hold(lock);
  for (const auto &item : clients) item->send(opcode, data, size);
}
void AsyncWebSocket::closeAll(uint16_t code, const char *message) {
  AsyncWebLock hold(lock);
  for (const auto &item : clients) item->close(code, message);
}
void AsyncWebSocket::cleanupClients(uint16_t most) {
  AsyncWebLock hold(lock);
  if (clients.size() > most) clients.front()->close();
}
bool AsyncWebSocket::canHandle(AsyncWebServerRequest *request) { return takes && request->method() == ASYNC_GET && request->url() == address && request->header("Upgrade").equalsIgnoreCase("websocket"); }
void AsyncWebSocket::handleRequest(AsyncWebServerRequest *request) {
  if (user.length() && !request->authenticate(user.c_str(), pass.c_str())) return request->requestAuthentication();
  // Without the proof browsers ask for that it understood: the simulation's own doesn't.
  request->keep("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n\r\n");
  AsyncWebLock hold(lock);
  clients.emplace_back(new AsyncWebSocketClient(*this, request->visitor, next++));
  tell(clients.back().get(), WS_EVT_CONNECT, request);
}
void AsyncWebSocket::poll() {
  AsyncWebLock hold(lock);
  // One that's heard may have another added, never one taken away.
  for (size_t i = clients.size(); i--;) {
    if (clients[i]->hear()) continue;
    tell(clients[i].get(), WS_EVT_DISCONNECT);
    clients.erase(clients.begin() + i);
  }
}

// --- The server ---

AsyncWebServer::AsyncWebServer(uint16_t port) : server(new WebServer(port)) {
  server->collectAllHeaders();
  server->onNotFound([this]() { ask(); });
}
AsyncWebServer::~AsyncWebServer() { end(); }
void AsyncWebServer::begin() {
  server->begin();
  if (!task) xTaskCreate([](void *about) {
    for (AsyncWebServer &own = *(AsyncWebServer *)about;;) {
      own.server->handleClient();
      for (AsyncWebHandler *handler : own.handlers) handler->poll();
    }
  }, "async_tcp", 8192, this, 3, &task);
}
void AsyncWebServer::end() {
  if (task) vTaskDelete(task);
  task = nullptr;
  server->close();
}
AsyncWebHandler &AsyncWebServer::on(const char *uri, WebRequestMethodComposite methods, ArRequestHandlerFunction function, ArUploadHandlerFunction, ArBodyHandlerFunction body) {
  struct Page : public AsyncWebHandler {
    void answer(WebServer &from, const ArRequestHandlerFunction &function, const ArBodyHandlerFunction &body) {
      AsyncWebServerRequest request(from);
      if (user.length() && !request.authenticate(user.c_str(), pass.c_str())) return request.requestAuthentication();
      const String text = body ? from.arg("plain") : String();
      if (body && text.length()) body(&request, (uint8_t *)text.c_str(), text.length(), 0, text.length());
      if (function) function(&request);
    }
  };
  WebServer *from = server.get();
  Page *page = new Page();
  own.emplace_back(page);
  for (const auto &item : METHODS) if (methods & item.bit) from->on(uri, item.method, [from, page, function, body]() { page->answer(*from, function, body); });
  return *page;
}
AsyncStaticWebHandler &AsyncWebServer::serveStatic(const char *uri, fs::FS &fs, const char *path, const char *cache) {
  static AsyncStaticWebHandler handler;
  server->serveStatic(uri, fs, path, cache);
  return handler;
}
bool AsyncWebServer::removeHandler(AsyncWebHandler *handler) {
  for (size_t i = 0; i < handlers.size(); i++) if (handlers[i] == handler) return handlers.erase(handlers.begin() + i), true;
  return false;
}
void AsyncWebServer::ask() {
  AsyncWebServerRequest request(*server);
  for (AsyncWebHandler *handler : handlers) if (handler->filter(&request) && handler->canHandle(&request)) return handler->handleRequest(&request);
  if (notFound) notFound(&request);
  else request.send(404, "text/plain", "Not found: " + request.url());
}
