// A web server that answers while the sketch goes on, used as the ESP Async WebServer library is: requests,
// parameters, files, pages with %PLACEHOLDERS%, event sources and web sockets. Written for Perfboard
// Designer's simulated chip, over its WebServer.
#pragma once
#include <functional>
#include <memory>
#include <vector>
#include "WiFi.h"
#include "FS.h"

typedef enum {HTTP_GET = 1, HTTP_POST = 2, HTTP_DELETE = 4, HTTP_PUT = 8, HTTP_PATCH = 16, HTTP_HEAD = 32, HTTP_OPTIONS = 64, HTTP_ANY = 127} WebRequestMethod;
typedef uint8_t WebRequestMethodComposite;
typedef std::function<String(const String &)> AwsTemplateProcessor;
class WebServer;
class AsyncWebServerRequest;
typedef std::function<void(AsyncWebServerRequest *request)> ArRequestHandlerFunction;
typedef std::function<void(AsyncWebServerRequest *request, const String &filename, size_t index, uint8_t *data, size_t len, bool final)> ArUploadHandlerFunction;
typedef std::function<void(AsyncWebServerRequest *request, uint8_t *data, size_t len, size_t index, size_t total)> ArBodyHandlerFunction;

class AsyncWebParameter {
public:
  AsyncWebParameter(const String &name, const String &value, bool post) : _name(name), _value(value), _post(post) {}
  const String &name() const { return _name; }
  const String &value() const { return _value; }
  size_t size() const { return _value.length(); }
  bool isPost() const { return _post; }
  bool isFile() const { return false; }
private:
  String _name, _value;
  bool _post;
};
class AsyncWebServerResponse {
public:
  AsyncWebServerResponse(int code, const String &type, const String &content) : code(code), type(type), content(content) {}
  virtual ~AsyncWebServerResponse() {}
  void setCode(int value) { code = value; }
  void setContentType(const String &value) { type = value; }
  void setContentLength(size_t) {}
  void addHeader(const String &name, const String &value) { headers.push_back({name, value}); }
  int code;
  String type, content;
  std::vector<std::pair<String, String>> headers;
};
class AsyncResponseStream : public AsyncWebServerResponse, public Print {
public:
  AsyncResponseStream(const String &type) : AsyncWebServerResponse(200, type, "") {}
  size_t write(uint8_t byte) override { return content.concat((char)byte); }
  size_t write(const uint8_t *bytes, size_t size) override { return content.concat((const char *)bytes, size) ? size : 0; }
  using Print::write;
};

class AsyncWebServerRequest {
public:
  AsyncWebServerRequest(WebServer &server);
  ~AsyncWebServerRequest();
  WebRequestMethodComposite method() const;
  const char *methodToString() const;
  String url() const;
  String host() const;
  WiFiClient *client() { return &visitor; }
  size_t contentLength() const;
  size_t args() const { return list.size(); }
  String arg(const String &name) const;
  String arg(size_t i) const { return i < list.size() ? list[i].value() : String(); }
  String argName(size_t i) const { return i < list.size() ? list[i].name() : String(); }
  bool hasArg(const char *name) const { return hasParam(name) || hasParam(name, true); }
  size_t params() const { return list.size(); }
  bool hasParam(const String &name, bool post = false, bool file = false) const { return getParam(name, post, file) != nullptr; }
  const AsyncWebParameter *getParam(const String &name, bool post = false, bool file = false) const;
  const AsyncWebParameter *getParam(size_t i) const { return i < list.size() ? &list[i] : nullptr; }
  bool hasHeader(const String &name) const;
  String header(const char *name) const;
  bool authenticate(const char *username, const char *password, const char * = nullptr, bool = false);
  void requestAuthentication(const char *realm = nullptr, bool = true);
  void redirect(const String &url);
  void send(AsyncWebServerResponse *response);
  void send(int code, const String &type = String(), const String &content = String()) { send(beginResponse(code, type, content)); }
  void send(int code, const String &type, const char *content, AwsTemplateProcessor fill) { send(beginResponse(code, type, content, fill)); }
  void send(fs::FS &fs, const String &path, const String &type = String(), bool download = false, AwsTemplateProcessor fill = nullptr) { send(beginResponse(fs, path, type, download, fill)); }
  void send_P(int code, const String &type, PGM_P content, AwsTemplateProcessor fill = nullptr) { send(beginResponse(code, type, content, fill)); }
  AsyncWebServerResponse *beginResponse(int code, const String &type = String(), const String &content = String()) { return new AsyncWebServerResponse(code, type, content); }
  AsyncWebServerResponse *beginResponse(int code, const String &type, const char *content, AwsTemplateProcessor fill);
  AsyncWebServerResponse *beginResponse(fs::FS &fs, const String &path, const String &type = String(), bool download = false, AwsTemplateProcessor fill = nullptr);
  AsyncWebServerResponse *beginResponse_P(int code, const String &type, PGM_P content, AwsTemplateProcessor fill = nullptr) { return beginResponse(code, type, content, fill); }
  AsyncResponseStream *beginResponseStream(const String &type, size_t = 1460) { return new AsyncResponseStream(type); }
  void *_tempObject = nullptr;

private:
  friend class AsyncEventSource;
  friend class AsyncWebSocket;
  // Answers it by hand, and keeps the connection.
  void keep(const String &head);
  WebServer &server;
  WiFiClient visitor;
  std::vector<AsyncWebParameter> list;
  bool sent = false;
};
typedef std::function<bool(AsyncWebServerRequest *request)> ArRequestFilterFunction;
inline bool ON_STA_FILTER(AsyncWebServerRequest *) { return WiFi.getMode() & WIFI_STA; }
inline bool ON_AP_FILTER(AsyncWebServerRequest *) { return WiFi.getMode() & WIFI_AP; }

// Whoever answers some of what's asked.
class AsyncWebHandler {
public:
  virtual ~AsyncWebHandler() {}
  AsyncWebHandler &setFilter(ArRequestFilterFunction function) { only = function; return *this; }
  AsyncWebHandler &setAuthentication(const char *username, const char *password) { user = username; pass = password; return *this; }
  bool filter(AsyncWebServerRequest *request) { return !only || only(request); }
  virtual bool canHandle(AsyncWebServerRequest *) { return false; }
  virtual void handleRequest(AsyncWebServerRequest *) {}
  // Whatever comes over the connections it has kept.
  virtual void poll() {}

protected:
  ArRequestFilterFunction only;
  String user, pass;
};
class AsyncStaticWebHandler : public AsyncWebHandler {
public:
  AsyncStaticWebHandler &setDefaultFile(const char *) { return *this; }
  AsyncStaticWebHandler &setCacheControl(const char *) { return *this; }
  AsyncStaticWebHandler &setTemplateProcessor(AwsTemplateProcessor) { return *this; }
};
// Held while the connections are looked through, by the sketch or by the server beside it.
class AsyncWebLock {
public:
  AsyncWebLock(SemaphoreHandle_t lock) : lock(lock) { xSemaphoreTakeRecursive(lock, portMAX_DELAY); }
  ~AsyncWebLock() { xSemaphoreGiveRecursive(lock); }
private:
  SemaphoreHandle_t lock;
};

// --- Events a page is told as they happen (EventSource) ---

class AsyncEventSourceClient {
public:
  AsyncEventSourceClient(const WiFiClient &line, uint32_t last) : line(line), last(last) {}
  void send(const char *message, const char *event = NULL, uint32_t id = 0, uint32_t reconnect = 0);
  void send(const String &message, const String &event, uint32_t id = 0, uint32_t reconnect = 0) { send(message.c_str(), event.c_str(), id, reconnect); }
  void write(const String &text) { line.print(text); }
  void close() { line.stop(); }
  bool connected() { return line.connected(); }
  uint32_t lastId() const { return last; }
  WiFiClient *client() { return &line; }
private:
  WiFiClient line;
  uint32_t last;
};
typedef std::function<void(AsyncEventSourceClient *client)> ArEventHandlerFunction;
class AsyncEventSource : public AsyncWebHandler {
public:
  AsyncEventSource(const String &url) : address(url), lock(xSemaphoreCreateRecursiveMutex()) {}
  const char *url() const { return address.c_str(); }
  void onConnect(ArEventHandlerFunction function) { came = function; }
  void onDisconnect(ArEventHandlerFunction function) { left = function; }
  void send(const char *message, const char *event = NULL, uint32_t id = 0, uint32_t reconnect = 0);
  void send(const String &message, const char *event = NULL, uint32_t id = 0, uint32_t reconnect = 0) { send(message.c_str(), event, id, reconnect); }
  void send(const String &message, const String &event, uint32_t id = 0, uint32_t reconnect = 0) { send(message.c_str(), event.c_str(), id, reconnect); }
  size_t count() const { return clients.size(); }
  void close();
  bool canHandle(AsyncWebServerRequest *request) override;
  void handleRequest(AsyncWebServerRequest *request) override;
  void poll() override;
private:
  String address;
  SemaphoreHandle_t lock;
  ArEventHandlerFunction came, left;
  std::vector<std::unique_ptr<AsyncEventSourceClient>> clients;
};

// --- Web sockets ---

typedef enum {WS_CONTINUATION, WS_TEXT, WS_BINARY, WS_DISCONNECT = 0x08, WS_PING, WS_PONG} AwsFrameType;
typedef enum {WS_DISCONNECTED, WS_CONNECTED, WS_DISCONNECTING} AwsClientStatus;
typedef enum {WS_EVT_CONNECT, WS_EVT_DISCONNECT, WS_EVT_PING, WS_EVT_PONG, WS_EVT_ERROR, WS_EVT_DATA} AwsEventType;
typedef struct {
  uint8_t message_opcode;
  uint32_t num;
  uint8_t final, masked, opcode;
  uint64_t len;
  uint8_t mask[4];
  uint64_t index;
} AwsFrameInfo;
class AsyncWebSocketMessageBuffer {
public:
  AsyncWebSocketMessageBuffer(size_t size = 0) : bytes(size + 1) {}
  uint8_t *get() { return bytes.data(); }
  size_t length() const { return bytes.size() - 1; }
private:
  std::vector<uint8_t> bytes;
};
class AsyncWebSocket;
class AsyncWebSocketClient {
public:
  AsyncWebSocketClient(AsyncWebSocket &server, const WiFiClient &line, uint32_t id) : socket(server), line(line), number(id) {}
  uint32_t id() const { return number; }
  AwsClientStatus status() { return line.connected() ? WS_CONNECTED : WS_DISCONNECTED; }
  WiFiClient *client() { return &line; }
  AsyncWebSocket *server() { return &socket; }
  IPAddress remoteIP() { return line.remoteIP(); }
  uint16_t remotePort() { return line.remotePort(); }
  void send(uint8_t opcode, const uint8_t *data, size_t size);
  void text(const char *message, size_t size) { send(WS_TEXT, (const uint8_t *)message, size); }
  void text(const char *message) { text(message, strlen(message)); }
  void text(const String &message) { text(message.c_str(), message.length()); }
  void text(AsyncWebSocketMessageBuffer *buffer) { text((const char *)buffer->get(), buffer->length()); delete buffer; }
  void binary(const uint8_t *message, size_t size) { send(WS_BINARY, message, size); }
  void binary(const char *message, size_t size) { binary((const uint8_t *)message, size); }
  void ping(const uint8_t *data = NULL, size_t size = 0) { send(WS_PING, data, size); }
  size_t printf(const char *format, ...) __attribute__((format(printf, 2, 3)));
  void close(uint16_t code = 0, const char *message = NULL);
  bool queueIsFull() const { return false; }
  bool canSend() const { return true; }
  void keepAlivePeriod(uint16_t) {}
private:
  friend class AsyncWebSocket;
  // Goes on with what has come; false once the other end has gone.
  bool hear();
  AsyncWebSocket &socket;
  WiFiClient line;
  uint32_t number;
  std::vector<uint8_t> come;
  uint8_t kind = WS_TEXT;
  uint32_t piece = 0;
};
typedef std::function<void(AsyncWebSocket *server, AsyncWebSocketClient *client, AwsEventType type, void *arg, uint8_t *data, size_t len)> AwsEventHandler;
class AsyncWebSocket : public AsyncWebHandler {
public:
  AsyncWebSocket(const String &url, AwsEventHandler function = nullptr) : address(url), lock(xSemaphoreCreateRecursiveMutex()), happens(function) {}
  const char *url() const { return address.c_str(); }
  void onEvent(AwsEventHandler function) { happens = function; }
  void enable(bool on) { takes = on; }
  bool enabled() const { return takes; }
  size_t count() const { return clients.size(); }
  AsyncWebSocketClient *client(uint32_t id);
  bool hasClient(uint32_t id) { return client(id) != nullptr; }
  void close(uint32_t id, uint16_t code = 0, const char *message = NULL) { if (auto *one = client(id)) one->close(code, message); }
  void closeAll(uint16_t code = 0, const char *message = NULL);
  void cleanupClients(uint16_t most = 8);
  void ping(uint32_t id, const uint8_t *data = NULL, size_t size = 0) { if (auto *one = client(id)) one->ping(data, size); }
  void pingAll(const uint8_t *data = NULL, size_t size = 0) { sendAll(WS_PING, data, size); }
  template<typename... Text> void text(uint32_t id, Text... message) { if (auto *one = client(id)) one->text(message...); }
  void textAll(const char *message, size_t size) { sendAll(WS_TEXT, (const uint8_t *)message, size); }
  void textAll(const char *message) { textAll(message, strlen(message)); }
  void textAll(const String &message) { textAll(message.c_str(), message.length()); }
  void textAll(AsyncWebSocketMessageBuffer *buffer) { textAll((const char *)buffer->get(), buffer->length()); delete buffer; }
  void binary(uint32_t id, const uint8_t *message, size_t size) { if (auto *one = client(id)) one->binary(message, size); }
  void binary(uint32_t id, const char *message, size_t size) { binary(id, (const uint8_t *)message, size); }
  void binaryAll(const uint8_t *message, size_t size) { sendAll(WS_BINARY, message, size); }
  void binaryAll(const char *message, size_t size) { binaryAll((const uint8_t *)message, size); }
  size_t printf(uint32_t id, const char *format, ...) __attribute__((format(printf, 3, 4)));
  size_t printfAll(const char *format, ...) __attribute__((format(printf, 2, 3)));
  AsyncWebSocketMessageBuffer *makeBuffer(size_t size = 0) { return new AsyncWebSocketMessageBuffer(size); }
  AsyncWebSocketMessageBuffer *makeBuffer(const uint8_t *data, size_t size);
  bool availableForWriteAll() const { return true; }
  bool availableForWrite(uint32_t) const { return true; }
  bool canHandle(AsyncWebServerRequest *request) override;
  void handleRequest(AsyncWebServerRequest *request) override;
  void poll() override;
private:
  friend class AsyncWebSocketClient;
  void sendAll(uint8_t opcode, const uint8_t *data, size_t size);
  void tell(AsyncWebSocketClient *client, AwsEventType type, void *about = NULL, uint8_t *data = NULL, size_t size = 0) { if (happens) happens(this, client, type, about, data, size); }
  String address;
  SemaphoreHandle_t lock;
  AwsEventHandler happens;
  std::vector<std::unique_ptr<AsyncWebSocketClient>> clients;
  uint32_t next = 1;
  bool takes = true;
};
class AsyncWebServer {
public:
  AsyncWebServer(uint16_t port);
  ~AsyncWebServer();
  void begin();
  void end();
  AsyncWebHandler &on(const char *uri, ArRequestHandlerFunction function) { return on(uri, HTTP_ANY, function); }
  AsyncWebHandler &on(const char *uri, WebRequestMethodComposite methods, ArRequestHandlerFunction function, ArUploadHandlerFunction = nullptr, ArBodyHandlerFunction body = nullptr);
  AsyncStaticWebHandler &serveStatic(const char *uri, fs::FS &fs, const char *path, const char *cache = nullptr);
  AsyncWebHandler &addHandler(AsyncWebHandler *handler) { handlers.push_back(handler); return *handler; }
  bool removeHandler(AsyncWebHandler *handler);
  void onNotFound(ArRequestHandlerFunction function) { notFound = function; }
  void onRequestBody(ArBodyHandlerFunction) {}
  void onFileUpload(ArUploadHandlerFunction) {}
  void reset() {}

private:
  // Those are asked in turn for what no page of `server` is about.
  void ask();
  std::unique_ptr<WebServer> server;
  std::vector<AsyncWebHandler *> handlers;
  std::vector<std::unique_ptr<AsyncWebHandler>> own;
  ArRequestHandlerFunction notFound;
  TaskHandle_t task = nullptr;
};
class DefaultHeaders {
public:
  static DefaultHeaders &Instance();
  void addHeader(const String &name, const String &value) { headers.push_back({name, value}); }
  std::vector<std::pair<String, String>> headers;
};
