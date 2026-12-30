// A web server, used as Espressif's WebServer library is. Written for Perfboard Designer's simulated chip:
// its pages open in the editor's Web page tab.
#pragma once
#include <functional>
#include <vector>
#include "WiFi.h"
#include "FS.h"
#include "HTTP_Method.h"
#include "Uri.h"

enum HTTPUploadStatus {UPLOAD_FILE_START, UPLOAD_FILE_WRITE, UPLOAD_FILE_END, UPLOAD_FILE_ABORTED};
enum HTTPClientStatus {HC_NONE, HC_WAIT_READ, HC_WAIT_CLOSE};
enum HTTPAuthMethod {BASIC_AUTH, DIGEST_AUTH};
#define HTTP_UPLOAD_BUFLEN 1436
#define CONTENT_LENGTH_UNKNOWN ((size_t)-1)
#define CONTENT_LENGTH_NOT_SET ((size_t)-2)
typedef struct {
  HTTPUploadStatus status;
  String filename, name, type;
  size_t totalSize, currentSize;
  uint8_t buf[HTTP_UPLOAD_BUFLEN];
} HTTPUpload;

class WebServer {
public:
  typedef std::function<void(void)> THandlerFunction;
  WebServer(int port = 80) : server(port) {}
  WebServer(IPAddress, int port = 80) : server(port) {}
  virtual ~WebServer();
  virtual void begin() { server.begin(); }
  virtual void begin(uint16_t port) { server.begin(port); }
  virtual void handleClient();
  virtual void close() { server.end(); }
  void stop() { close(); }

  bool authenticate(const char *username, const char *password);
  void requestAuthentication(HTTPAuthMethod mode = BASIC_AUTH, const char *realm = NULL, const String &message = String(""));

  void on(const Uri &uri, THandlerFunction function) { on(uri, HTTP_ANY, function); }
  void on(const Uri &uri, HTTPMethod method, THandlerFunction function) { on(uri, method, function, nullptr); }
  void on(const Uri &uri, HTTPMethod method, THandlerFunction function, THandlerFunction upload);
  void serveStatic(const char *uri, fs::FS &fs, const char *path, const char *cache = NULL);
  void onNotFound(THandlerFunction function) { notFound = function; }
  void onFileUpload(THandlerFunction function) { fileUpload = function; }

  String uri() { return address; }
  HTTPMethod method() { return how; }
  virtual WiFiClient client() { return visitor; }
  HTTPUpload &upload() { return *file; }
  // The connection goes on after its answer, in whoever took a copy of it: a web socket's.
  void leaveOpen() { left = answered = true; }

  String pathArg(unsigned int i) { return i < pathArgs.size() ? pathArgs[i] : String(""); }
  String arg(String name) { return valueOf(arguments, name, true); }
  String arg(int i) { return i >= 0 && i < args() ? arguments[i].value : String(""); }
  String argName(int i) { return i >= 0 && i < args() ? arguments[i].name : String(""); }
  int args() { return arguments.size(); }
  bool hasArg(String name) { return find(arguments, name, true) >= 0; }
  void collectHeaders(const char *names[], const size_t count);
  void collectAllHeaders() { all = true; }
  String header(String name) { return valueOf(said, name, false); }
  String header(int i) { return i >= 0 && i < headers() ? said[i].value : String(""); }
  String headerName(int i) { return i >= 0 && i < headers() ? said[i].name : String(""); }
  int headers() { return said.size(); }
  bool hasHeader(String name) { return header(name).length() > 0; }
  int clientContentLength() { return bodyLength; }
  String hostHeader() { return host; }

  void send(int code, const char *type = NULL, const String &content = String("")) { answer(code, type, content.c_str(), content.length()); }
  void send(int code, char *type, const String &content) { send(code, (const char *)type, content); }
  void send(int code, const String &type, const String &content) { send(code, type.c_str(), content); }
  void send(int code, const char *type, const char *content) { answer(code, type, content, strlen(content)); }
  void send(int code, const char *type, const char *content, size_t size) { answer(code, type, content, size); }
  void send_P(int code, PGM_P type, PGM_P content) { send(code, type, content); }
  void send_P(int code, PGM_P type, PGM_P content, size_t size) { answer(code, type, content, size); }
  void enableDelay(boolean on) { rests = on; }
  void enableCORS(boolean on = true) { shared = on; }
  void enableCrossOrigin(boolean on = true) { shared = on; }
  void setContentLength(const size_t size) { length = size; }
  void sendHeader(const String &name, const String &value, bool first = false);
  void sendContent(const String &content) { sendContent(content.c_str(), content.length()); }
  void sendContent(const char *content, size_t size);
  void sendContent_P(PGM_P content) { sendContent(content, strlen(content)); }
  void sendContent_P(PGM_P content, size_t size) { sendContent(content, size); }
  static String urlDecode(const String &text);
  static String responseCodeToString(int code);
  template<typename T> size_t streamFile(T &file, const String &type, const int code = 200) {
    head(code, type.c_str(), file.size());
    return how == HTTP_HEAD ? 0 : visitor.write(file);
  }

private:
  struct Pair { String name, value; };
  struct Page { Uri *uri; HTTPMethod method; THandlerFunction function, upload; fs::FS *files; String base, path, cache; };
  WiFiServer server;
  WiFiClient visitor;
  std::vector<Page> pages;
  THandlerFunction notFound, fileUpload;
  HTTPMethod how = HTTP_GET;
  String address, host, permission, answerHeaders;
  std::vector<String> pathArgs, wanted;
  std::vector<Pair> arguments, said;
  std::unique_ptr<HTTPUpload> file;
  int bodyLength = 0;
  size_t length = CONTENT_LENGTH_NOT_SET;
  bool rests = true, shared = false, chunked = false, all = false, answered = false, left = false;

  static int find(const std::vector<Pair> &list, const String &name, bool exact);
  static String valueOf(const std::vector<Pair> &list, const String &name, bool exact);
  bool readLine(String &line);
  bool readRequest();
  void readArguments(const String &text);
  bool readForm(const String &edge, Page *page);
  Page *pageFor();
  String fileFor(const Page &page);
  void giveFile(const Page &page);
  void head(int code, const char *type, size_t size);
  void answer(int code, const char *type, const char *content, size_t size);
};
