#include "WebServer.h"

static const uint32_t PATIENCE = 5000;

WebServer::~WebServer() {
  close();
  for (Page &page : pages) delete page.uri;
}
void WebServer::on(const Uri &uri, HTTPMethod method, THandlerFunction function, THandlerFunction upload) { pages.push_back({uri.clone(), method, function, upload, NULL, "", "", ""}); }
void WebServer::serveStatic(const char *uri, fs::FS &fs, const char *path, const char *cache) { pages.push_back({NULL, HTTP_GET, nullptr, nullptr, &fs, uri, path, cache ? cache : ""}); }
void WebServer::collectHeaders(const char *names[], const size_t count) {
  wanted.clear();
  for (size_t i = 0; i < count; i++) wanted.push_back(names[i]);
}

int WebServer::find(const std::vector<Pair> &list, const String &name, bool exact) {
  for (size_t i = 0; i < list.size(); i++) if (exact ? list[i].name == name : list[i].name.equalsIgnoreCase(name)) return i;
  return -1;
}
String WebServer::valueOf(const std::vector<Pair> &list, const String &name, bool exact) {
  const int i = find(list, name, exact);
  return i < 0 ? String("") : list[i].value;
}

// --- What's asked ---

void WebServer::handleClient() {
  visitor = server.available();
  if (!visitor) {
    // So that a sketch that does nothing else doesn't keep the chip busy with it.
    if (rests) delay(1);
    return;
  }
  arguments.clear();
  said.clear();
  pathArgs.clear();
  answerHeaders = permission = host = "";
  length = CONTENT_LENGTH_NOT_SET;
  answered = chunked = left = false;
  if (readRequest()) {
    Page *page = pageFor();
    if (page && page->files) giveFile(*page);
    else if (page && page->function) page->function();
    else if (notFound) notFound();
    else send(404, "text/plain", String("Not found: ") + address);
    if (chunked) visitor.print("0\r\n\r\n");
  }
  if (!left) visitor.stop();
  visitor = WiFiClient();
  file.reset();
}

bool WebServer::readLine(String &line) {
  line = "";
  for (const uint32_t start = millis(); millis() - start < PATIENCE;) {
    const int next = visitor.read();
    if (next == '\n') return true;
    if (next >= 0 && next != '\r') line += (char)next;
    if (next >= 0) continue;
    if (!visitor.connected()) return false;
    delay(1);
  }
  return false;
}
bool WebServer::readRequest() {
  static const struct { const char *name; HTTPMethod method; } METHODS[] = {
    {"GET", HTTP_GET}, {"POST", HTTP_POST}, {"PUT", HTTP_PUT}, {"DELETE", HTTP_DELETE}, {"HEAD", HTTP_HEAD}, {"OPTIONS", HTTP_OPTIONS}, {"PATCH", HTTP_PATCH},
  };
  String line;
  if (!readLine(line)) return false;
  const int first = line.indexOf(' '), second = line.indexOf(' ', first + 1);
  if (first < 0 || second < 0) return false;
  const String name = line.substring(0, first);
  how = HTTP_GET;
  for (const auto &item : METHODS) if (name == item.name) how = item.method;
  address = line.substring(first + 1, second);
  const int question = address.indexOf('?');
  if (question >= 0) {
    readArguments(address.substring(question + 1));
    address.remove(question);
  }
  address = urlDecode(address);
  String type;
  bodyLength = 0;
  while (readLine(line) && line.length()) {
    const int colon = line.indexOf(':');
    if (colon < 0) continue;
    const String title = line.substring(0, colon);
    String value = line.substring(colon + 1);
    value.trim();
    if (title.equalsIgnoreCase("Host")) host = value;
    else if (title.equalsIgnoreCase("Content-Length")) bodyLength = value.toInt();
    else if (title.equalsIgnoreCase("Content-Type")) type = value;
    else if (title.equalsIgnoreCase("Authorization")) permission = value;
    bool keep = all;
    for (const String &other : wanted) keep = keep || other.equalsIgnoreCase(title);
    if (keep) said.push_back({title, value});
  }
  if (type.startsWith("multipart/form-data")) return readForm(type.substring(type.indexOf("boundary=") + 9), pageFor());
  String body;
  for (const uint32_t start = millis(); (int)body.length() < bodyLength && millis() - start < PATIENCE;) {
    uint8_t some[129];
    const int count = visitor.read(some, min(bodyLength - (int)body.length(), 128));
    if (count > 0) body.concat((const char *)some, count);
    else if (!visitor.connected()) return false;
    else delay(1);
  }
  if (type.startsWith("application/x-www-form-urlencoded")) readArguments(body);
  if (body.length()) arguments.push_back({"plain", body});
  return true;
}
void WebServer::readArguments(const String &text) {
  for (int from = 0; from < (int)text.length();) {
    int end = text.indexOf('&', from);
    if (end < 0) end = text.length();
    const String part = text.substring(from, end);
    const int equals = part.indexOf('=');
    if (part.length()) arguments.push_back({urlDecode(equals < 0 ? part : part.substring(0, equals)), equals < 0 ? String("") : urlDecode(part.substring(equals + 1))});
    from = end + 1;
  }
}
// A form with files in it: each part after the edge, with lines of its own that say what it is.
bool WebServer::readForm(const String &edge, Page *page) {
  const String stop = String("\r\n--") + edge;
  String line;
  if (!readLine(line)) return false;
  const auto upload = [&](HTTPUploadStatus status) {
    file->status = status;
    if (page && page->upload) page->upload();
    else if (fileUpload) fileUpload();
  };
  for (;;) {
    String name, fileName, type = "text/plain";
    bool isFile = false;
    while (readLine(line) && line.length()) {
      const auto quoted = [&](const char *key) {
        const int at = line.indexOf(key);
        return at < 0 ? String("") : line.substring(at + strlen(key), line.indexOf('"', at + strlen(key)));
      };
      if (line.substring(0, 19).equalsIgnoreCase("Content-Disposition")) {
        name = quoted(" name=\"");
        fileName = quoted("filename=\"");
        isFile = line.indexOf("filename=\"") >= 0;
      } else if (line.substring(0, 13).equalsIgnoreCase("Content-Type:")) {
        type = line.substring(13);
        type.trim();
      }
    }
    if (isFile) {
      file.reset(new HTTPUpload());
      file->filename = fileName, file->name = name, file->type = type;
      file->totalSize = file->currentSize = 0;
      upload(UPLOAD_FILE_START);
    }
    String value;
    const auto put = [&](char byte) {
      if (!isFile) {
        value += byte;
        return;
      }
      file->buf[file->currentSize++] = byte;
      if (file->currentSize < HTTP_UPLOAD_BUFLEN) return;
      file->totalSize += file->currentSize;
      upload(UPLOAD_FILE_WRITE);
      file->currentSize = 0;
    };
    size_t same = 0;
    for (const uint32_t start = millis(); same < stop.length();) {
      const int next = visitor.read();
      if (next < 0) {
        if (!visitor.connected() || millis() - start > PATIENCE) return false;
        delay(1);
      } else if (next == stop[same]) same++;
      else {
        for (size_t i = 0; i < same; i++) put(stop[i]);
        same = next == stop[0];
        if (!same) put(next);
      }
    }
    if (isFile) {
      if (file->currentSize) {
        file->totalSize += file->currentSize;
        upload(UPLOAD_FILE_WRITE);
        file->currentSize = 0;
      }
      upload(UPLOAD_FILE_END);
    } else arguments.push_back({name, value});
    if (!readLine(line) || line == "--") return true;
  }
}

// The file of a folder that's served, for an address that starts as the folder's.
String WebServer::fileFor(const Page &page) {
  if ((how != HTTP_GET && how != HTTP_HEAD) || !address.startsWith(page.base)) return "";
  String path = page.path;
  if (address.length() > page.base.length()) {
    const String rest = address.substring(page.base.length());
    if (!page.base.endsWith("/") && !rest.startsWith("/")) return "";
    if (path.endsWith("/")) path.remove(path.length() - 1);
    path += rest.startsWith("/") ? rest : String("/") + rest;
  }
  if (path.endsWith("/")) path += "index.htm";
  if (page.files->exists(path)) return path;
  return page.files->exists(path + "l") ? path + "l" : String("");
}
WebServer::Page *WebServer::pageFor() {
  for (Page &page : pages) {
    if (page.files ? fileFor(page).length() > 0 : (page.method == HTTP_ANY || page.method == how) && page.uri->canHandle(address, pathArgs)) return &page;
  }
  return NULL;
}
void WebServer::giveFile(const Page &page) {
  static const struct { const char *ending, *type; } TYPES[] = {
    {".html", "text/html"}, {".htm", "text/html"}, {".css", "text/css"}, {".js", "application/javascript"}, {".json", "application/json"}, {".txt", "text/plain"}, {".csv", "text/csv"},
    {".png", "image/png"}, {".gif", "image/gif"}, {".jpg", "image/jpeg"}, {".ico", "image/x-icon"}, {".svg", "image/svg+xml"},
  };
  const String path = fileFor(page);
  fs::File found = page.files->open(path, "r");
  const char *type = "application/octet-stream";
  for (const auto &item : TYPES) if (path.endsWith(item.ending)) type = item.type;
  if (page.cache.length()) sendHeader("Cache-Control", page.cache);
  streamFile(found, type);
}

// --- What's answered ---

void WebServer::sendHeader(const String &name, const String &value, bool first) {
  const String line = name + ": " + value + "\r\n";
  answerHeaders = first ? line + answerHeaders : answerHeaders + line;
}
void WebServer::head(int code, const char *type, size_t size) {
  answered = true;
  String text = String("HTTP/1.1 ") + code + " " + responseCodeToString(code) + "\r\nContent-Type: " + (type && *type ? type : "text/html") + "\r\n" + answerHeaders;
  if (length == CONTENT_LENGTH_UNKNOWN) {
    chunked = true;
    text += "Transfer-Encoding: chunked\r\n";
  } else text += String("Content-Length: ") + (unsigned)(length == CONTENT_LENGTH_NOT_SET ? size : length) + "\r\n";
  if (shared) text += "Access-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: *\r\nAccess-Control-Allow-Headers: *\r\n";
  text += "Connection: close\r\n\r\n";
  answerHeaders = "";
  visitor.write((const uint8_t *)text.c_str(), text.length());
}
void WebServer::answer(int code, const char *type, const char *content, size_t size) {
  if (answered) return;
  head(code, type, size);
  if (size && how != HTTP_HEAD) sendContent(content, size);
}
void WebServer::sendContent(const char *content, size_t size) {
  if (chunked) {
    if (!size) return;
    visitor.printf("%x\r\n", (unsigned)size);
  }
  visitor.write((const uint8_t *)content, size);
  if (chunked) visitor.print("\r\n");
}

bool WebServer::authenticate(const char *username, const char *password) {
  static const char LETTERS[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const String plain = String(username) + ":" + password;
  String wantedText = "Basic ";
  for (size_t i = 0; i < plain.length(); i += 3) {
    const size_t left = plain.length() - i;
    const uint32_t bits = plain[i] << 16 | (left > 1 ? plain[i + 1] << 8 : 0) | (left > 2 ? plain[i + 2] : 0);
    wantedText += LETTERS[bits >> 18];
    wantedText += LETTERS[bits >> 12 & 63];
    wantedText += left > 1 ? LETTERS[bits >> 6 & 63] : '=';
    wantedText += left > 2 ? LETTERS[bits & 63] : '=';
  }
  return permission == wantedText;
}
void WebServer::requestAuthentication(HTTPAuthMethod, const char *realm, const String &message) {
  sendHeader("WWW-Authenticate", String("Basic realm=\"") + (realm ? realm : "Login Required") + "\"");
  send(401, "text/html", message);
}

String WebServer::urlDecode(const String &text) {
  String out;
  for (size_t i = 0; i < text.length(); i++) {
    if (text[i] == '%' && i + 2 < text.length()) {
      const char code[] = {text[i + 1], text[i + 2], 0};
      out += (char)strtol(code, NULL, 16);
      i += 2;
    } else out += text[i] == '+' ? ' ' : text[i];
  }
  return out;
}
String WebServer::responseCodeToString(int code) {
  switch (code) {
  case 200: return F("OK");
  case 201: return F("Created");
  case 204: return F("No Content");
  case 301: return F("Moved Permanently");
  case 302: return F("Found");
  case 303: return F("See Other");
  case 304: return F("Not Modified");
  case 400: return F("Bad Request");
  case 401: return F("Unauthorized");
  case 403: return F("Forbidden");
  case 404: return F("Not Found");
  case 405: return F("Method Not Allowed");
  case 500: return F("Internal Server Error");
  case 503: return F("Service Unavailable");
  default: return F("");
  }
}
