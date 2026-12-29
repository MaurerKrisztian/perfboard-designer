#include "WiFi.h"
#include "ESPmDNS.h"
#include "esp_mac.h"
#include "esp_timer.h"
#include "core.h"
#include <vector>

// How long it takes to be let in and to be given an address, and to look round, in microseconds.
static const uint64_t JOINS = 700000, ADDRESSED = 250000, LOOKS = 1200000;

static struct {
  uint8_t mode;
  wl_status_t status = WL_IDLE_STATUS;
  String name, pass, own;
  String host = "esp32";
  IPAddress ip = IPAddress(192, 168, 1, 42), gateway = IPAddress(192, 168, 1, 1), dns = IPAddress(192, 168, 1, 1), ownIp = IPAddress(192, 168, 4, 1);
  int looks = WIFI_SCAN_FAILED;
  esp_timer_handle_t timer, looking;
} net;
struct Listener { wifi_event_id_t id; arduino_event_id_t event; WiFiEventFuncCb function; WiFiEventCb plain; };
static std::vector<Listener> listeners;

// Tells the simulation where the board's pages are.
static void tell() {
  const bool on = net.status == WL_CONNECTED, own = net.mode & WIFI_AP;
  chipCall(CHIP_NET_ON, on ? (uint32_t)net.ip : own ? (uint32_t)net.ownIp : 0, (int32_t)net.host.c_str(), net.host.length(), 0, 0, 0);
}
static void happened(arduino_event_id_t event, arduino_event_info_t about = {}) {
  for (size_t i = 0; i < listeners.size(); i++) {
    const Listener listener = listeners[i];
    if (listener.event != ARDUINO_EVENT_MAX && listener.event != event) continue;
    if (listener.plain) listener.plain(event);
    else listener.function(event, about);
  }
}
static void later(esp_timer_handle_t &timer, void (*function)(void *), uint64_t micros) {
  if (timer) {
    esp_timer_stop(timer);
    esp_timer_delete(timer);
  }
  esp_timer_create_args_t how = {};
  how.callback = function;
  how.name = "wifi";
  esp_timer_create(&how, &timer);
  esp_timer_start_once(timer, micros);
}
static void addressed(void *) {
  if (!(net.mode & WIFI_STA)) return;
  net.status = WL_CONNECTED;
  tell();
  arduino_event_info_t about = {};
  about.got_ip.ip_info.ip.addr = net.ip;
  about.got_ip.ip_info.netmask.addr = IPAddress(255, 255, 255, 0);
  about.got_ip.ip_info.gw.addr = net.gateway;
  happened(ARDUINO_EVENT_WIFI_STA_GOT_IP, about);
}
static void joined(void *) {
  if (!(net.mode & WIFI_STA)) return;
  arduino_event_info_t about = {};
  about.wifi_sta_connected.channel = 6;
  about.wifi_sta_connected.ssid_len = min((unsigned)net.name.length(), 32U);
  memcpy(about.wifi_sta_connected.ssid, net.name.c_str(), about.wifi_sta_connected.ssid_len);
  happened(ARDUINO_EVENT_WIFI_STA_CONNECTED, about);
  later(net.timer, addressed, ADDRESSED);
}

// --- On a network ---

wl_status_t WiFiClass::begin(const char *ssid, const char *passphrase, int32_t, const uint8_t *, bool connect) {
  if (!ssid || !*ssid || strlen(ssid) > 32) {
    log_e("SSID too long or missing!");
    return net.status = WL_CONNECT_FAILED;
  }
  if (passphrase && *passphrase && strlen(passphrase) < 8) {
    log_e("passphrase too short!");
    return net.status = WL_CONNECT_FAILED;
  }
  net.name = ssid;
  net.pass = passphrase ? passphrase : "";
  mode((wifi_mode_t)(net.mode | WIFI_STA));
  if (connect) reconnect();
  return net.status;
}
wl_status_t WiFiClass::begin() { return begin(net.name.length() ? net.name.c_str() : "network", net.pass.c_str()); }
bool WiFiClass::reconnect() {
  if (!(net.mode & WIFI_STA)) return false;
  net.status = WL_DISCONNECTED;
  tell();
  later(net.timer, joined, JOINS);
  return true;
}
bool WiFiClass::disconnect(bool off, bool) {
  const bool was = net.status == WL_CONNECTED;
  if (net.timer) esp_timer_stop(net.timer);
  net.status = WL_DISCONNECTED;
  tell();
  if (was) {
    arduino_event_info_t about = {};
    about.wifi_sta_disconnected.reason = 8;
    happened(ARDUINO_EVENT_WIFI_STA_DISCONNECTED, about);
  }
  return !off || enableSTA(false);
}
bool WiFiClass::config(IPAddress ip, IPAddress gateway, IPAddress, IPAddress dns1, IPAddress) {
  if ((uint32_t)ip) net.ip = ip;
  if ((uint32_t)gateway) net.gateway = net.dns = gateway;
  if ((uint32_t)dns1) net.dns = dns1;
  if (isConnected()) tell();
  return true;
}
uint8_t WiFiClass::waitForConnectResult(unsigned long timeout) {
  if (!(net.mode & WIFI_STA)) return WL_DISCONNECTED;
  for (const uint32_t start = millis(); net.status == WL_DISCONNECTED && millis() - start < timeout;) delay(100);
  return status();
}
wl_status_t WiFiClass::status() { return net.mode & WIFI_STA || net.status == WL_CONNECT_FAILED ? net.status : WL_NO_SHIELD; }
IPAddress WiFiClass::localIP() { return isConnected() ? net.ip : IPAddress(); }
IPAddress WiFiClass::subnetMask() { return isConnected() ? IPAddress(255, 255, 255, 0) : IPAddress(); }
IPAddress WiFiClass::gatewayIP() { return isConnected() ? net.gateway : IPAddress(); }
IPAddress WiFiClass::dnsIP(uint8_t which) { return isConnected() && !which ? net.dns : IPAddress(); }
IPAddress WiFiClass::broadcastIP() { return isConnected() ? IPAddress(net.ip[0], net.ip[1], net.ip[2], 255) : IPAddress(); }
IPAddress WiFiClass::networkID() { return isConnected() ? IPAddress(net.ip[0], net.ip[1], net.ip[2], 0) : IPAddress(); }
static String macText(const uint8_t *mac) {
  char text[18];
  snprintf(text, sizeof text, "%02X:%02X:%02X:%02X:%02X:%02X", mac[0], mac[1], mac[2], mac[3], mac[4], mac[5]);
  return text;
}
uint8_t *WiFiClass::macAddress(uint8_t *mac) {
  esp_read_mac(mac, ESP_MAC_WIFI_STA);
  return mac;
}
String WiFiClass::macAddress() {
  uint8_t mac[6];
  return macText(macAddress(mac));
}
static uint8_t routers[][6] = {{0x5c, 0xa6, 0xe6, 0x12, 0x34, 0x56}, {0xd8, 0x47, 0x32, 0x65, 0x43, 0x21}, {0x9c, 0x9d, 0x7e, 0xab, 0xcd, 0xef}};
String WiFiClass::SSID() const { return net.status == WL_CONNECTED ? net.name : String(); }
String WiFiClass::psk() const { return net.status == WL_CONNECTED ? net.pass : String(); }
uint8_t *WiFiClass::BSSID() { return routers[0]; }
String WiFiClass::BSSIDstr() { return macText(routers[0]); }
// A room away, never quite the same.
int8_t WiFiClass::RSSI() { return isConnected() ? -52 - (int)(esp_random() % 7) : 0; }
int32_t WiFiClass::channel() { return 6; }

// --- A network of its own ---

bool WiFiClass::softAP(const char *ssid, const char *passphrase, int, int, int, bool) {
  if (!ssid || !*ssid || strlen(ssid) > 32 || (passphrase && *passphrase && strlen(passphrase) < 8)) {
    log_e("SSID missing, or passphrase too short!");
    return false;
  }
  net.own = ssid;
  mode((wifi_mode_t)(net.mode | WIFI_AP));
  return true;
}
bool WiFiClass::softAPConfig(IPAddress ip, IPAddress, IPAddress, IPAddress) {
  net.ownIp = ip;
  if (net.mode & WIFI_AP) tell();
  return true;
}
bool WiFiClass::softAPdisconnect(bool off) {
  net.own = "";
  return !off || enableAP(false);
}
uint8_t WiFiClass::softAPgetStationNum() { return net.mode & WIFI_AP ? 1 : 0; }
IPAddress WiFiClass::softAPIP() { return net.mode & WIFI_AP ? net.ownIp : IPAddress(); }
uint8_t *WiFiClass::softAPmacAddress(uint8_t *mac) {
  esp_read_mac(mac, ESP_MAC_WIFI_SOFTAP);
  return mac;
}
String WiFiClass::softAPmacAddress() {
  uint8_t mac[6];
  return macText(softAPmacAddress(mac));
}
String WiFiClass::softAPSSID() const { return net.own; }

// --- Which there are: the sketch's own, and those next door ---

static void looked(void *) {
  net.looks = 3;
  happened(ARDUINO_EVENT_WIFI_SCAN_DONE);
}
int16_t WiFiClass::scanNetworks(bool async, bool, bool, uint32_t, uint8_t, const char *, const uint8_t *) {
  enableSTA(true);
  net.looks = WIFI_SCAN_RUNNING;
  later(net.looking, looked, LOOKS);
  while (!async && net.looks == WIFI_SCAN_RUNNING) delay(10);
  return net.looks;
}
int16_t WiFiClass::scanComplete() { return net.looks; }
void WiFiClass::scanDelete() { net.looks = WIFI_SCAN_FAILED; }
String WiFiClass::SSID(uint8_t item) { return item >= net.looks ? "" : item == 0 ? net.name.length() ? net.name : String("Home") : item == 1 ? String("Workshop") : String("CoffeeShop"); }
wifi_auth_mode_t WiFiClass::encryptionType(uint8_t item) { return item == 2 ? WIFI_AUTH_OPEN : WIFI_AUTH_WPA2_PSK; }
int32_t WiFiClass::RSSI(uint8_t item) { return item >= net.looks ? 0 : -52 - 14 * item - (int)(esp_random() % 5); }
uint8_t *WiFiClass::BSSID(uint8_t item) { return item >= net.looks ? NULL : routers[item]; }
String WiFiClass::BSSIDstr(uint8_t item) { return item >= net.looks ? String() : macText(routers[item]); }
int32_t WiFiClass::channel(uint8_t item) { return item >= net.looks ? 0 : 6 - 5 * (item == 1) + 5 * (item == 2); }
bool WiFiClass::getNetworkInfo(uint8_t item, String &ssid, uint8_t &encryption, int32_t &rssi, uint8_t *&bssid, int32_t &on) {
  if (item >= net.looks) return false;
  ssid = SSID(item), encryption = encryptionType(item), rssi = RSSI(item), bssid = BSSID(item), on = channel(item);
  return true;
}

// --- All of it ---

bool WiFiClass::mode(wifi_mode_t mode) {
  const uint8_t was = net.mode;
  if (was == mode) return true;
  net.mode = mode;
  wifiIsOn = mode != WIFI_OFF;
  if (!(mode & WIFI_STA)) net.status = WL_DISCONNECTED;
  else if (!(was & WIFI_STA)) net.status = WL_DISCONNECTED;
  tell();
  if ((mode ^ was) & WIFI_STA) happened(mode & WIFI_STA ? ARDUINO_EVENT_WIFI_STA_START : ARDUINO_EVENT_WIFI_STA_STOP);
  if ((mode ^ was) & WIFI_AP) happened(mode & WIFI_AP ? ARDUINO_EVENT_WIFI_AP_START : ARDUINO_EVENT_WIFI_AP_STOP);
  return true;
}
wifi_mode_t WiFiClass::getMode() { return (wifi_mode_t)net.mode; }
bool WiFiClass::enableSTA(bool on) { return mode((wifi_mode_t)(on ? net.mode | WIFI_STA : net.mode & ~WIFI_STA)); }
bool WiFiClass::enableAP(bool on) { return mode((wifi_mode_t)(on ? net.mode | WIFI_AP : net.mode & ~WIFI_AP)); }
const char *WiFiClass::getHostname() { return net.host.c_str(); }
bool WiFiClass::setHostname(const char *name) {
  if (!name || !*name) return false;
  net.host = name;
  tell();
  return true;
}
int WiFiClass::hostByName(const char *name, IPAddress &result) {
  if (result.fromString(name)) return 1;
  if (net.status != WL_CONNECTED) return 0;
  // Those who say what time it is.
  if (strstr(name, "ntp") || strstr(name, "time")) {
    result = IPAddress(192, 168, 1, 1);
    return 1;
  }
  chipDo(CHIP_NET_OUT);
  return 0;
}

static wifi_event_id_t add(Listener listener) {
  static wifi_event_id_t last;
  listener.id = ++last;
  listeners.push_back(listener);
  return last;
}
wifi_event_id_t WiFiClass::onEvent(WiFiEventCb function, arduino_event_id_t event) { return add({0, event, nullptr, function}); }
wifi_event_id_t WiFiClass::onEvent(WiFiEventFuncCb function, arduino_event_id_t event) { return add({0, event, function, nullptr}); }
void WiFiClass::removeEvent(WiFiEventCb function, arduino_event_id_t event) {
  for (size_t i = listeners.size(); i-- > 0;) if (listeners[i].plain == function && listeners[i].event == event) listeners.erase(listeners.begin() + i);
}
void WiFiClass::removeEvent(wifi_event_id_t id) {
  for (size_t i = listeners.size(); i-- > 0;) if (listeners[i].id == id) listeners.erase(listeners.begin() + i);
}
const char *WiFiClass::eventName(arduino_event_id_t id) {
  static const char *const NAMES[] = {
    "WIFI_READY", "SCAN_DONE", "STA_START", "STA_STOP", "STA_CONNECTED", "STA_DISCONNECTED", "STA_AUTHMODE_CHANGE", "STA_GOT_IP", "STA_GOT_IP6", "STA_LOST_IP", "AP_START", "AP_STOP", "AP_STACONNECTED",
    "AP_STADISCONNECTED", "AP_STAIPASSIGNED", "AP_PROBEREQRECVED", "AP_GOT_IP6",
  };
  return id < ARDUINO_EVENT_MAX ? NAMES[id] : "";
}
void WiFiClass::printDiag(Print &out) {
  static const char *const MODES[] = {"NULL", "STA", "AP", "STA+AP"};
  out.printf("Mode: %s\nChannel: 6\nSSID (%d): %s\n", MODES[net.mode & 3], net.name.length(), net.name.c_str());
}
WiFiClass WiFi;
MDNSResponder MDNS;

// --- Connections ---

struct WiFiClient::Line {
  const int id;
  bool open = true;
  Line(int id) : id(id) {}
  ~Line() { close(); }
  void close() {
    if (open) chipAsk(CHIP_NET_CLOSE, id);
    open = false;
  }
};
WiFiClient::WiFiClient() {}
WiFiClient::WiFiClient(int id) : line(id < 0 ? nullptr : std::make_shared<Line>(id)) {}
int WiFiClient::connect(const char *host, uint16_t port, int32_t) {
  stop();
  if (net.status != WL_CONNECTED) return 0;
  log_e("connect on %s:%d: there's no internet in the simulation", host, port);
  chipDo(CHIP_NET_OUT);
  delay(120);
  return 0;
}
size_t WiFiClient::write(uint8_t byte) { return write(&byte, 1); }
size_t WiFiClient::write(const uint8_t *buffer, size_t size) {
  if (!line || !line->open || !size) return 0;
  const int sent = chipCall(CHIP_NET_WRITE, line->id, (int32_t)buffer, size, 0, 0, 0);
  return sent < 0 ? 0 : sent;
}
size_t WiFiClient::write(Stream &stream) {
  uint8_t some[512];
  size_t all = 0;
  while (stream.available()) {
    const size_t count = stream.readBytes((char *)some, min((size_t)stream.available(), sizeof some));
    if (!count || !write(some, count)) break;
    all += count;
  }
  return all;
}
int WiFiClient::available() {
  const int count = line && line->open ? chipAsk(CHIP_NET_AVAILABLE, line->id) : 0;
  return count < 0 ? 0 : count;
}
int WiFiClient::read() {
  uint8_t byte;
  return read(&byte, 1) == 1 ? byte : -1;
}
int WiFiClient::read(uint8_t *buffer, size_t size) {
  const int count = line && line->open ? chipCall(CHIP_NET_READ, line->id, (int32_t)buffer, size, 1, 0, 0) : 0;
  return count > 0 ? count : -1;
}
int WiFiClient::peek() {
  uint8_t byte;
  return line && line->open && chipCall(CHIP_NET_READ, line->id, (int32_t)&byte, 1, 0, 0, 0) == 1 ? byte : -1;
}
void WiFiClient::flush() { while (available()) read(); }
void WiFiClient::stop() {
  if (line) line->close();
  line = nullptr;
}
uint8_t WiFiClient::connected() { return line && line->open && chipAsk(CHIP_NET_AVAILABLE, line->id) >= 0; }
int WiFiClient::fd() const { return line ? line->id : -1; }
IPAddress WiFiClient::remoteIP() const { return !line ? IPAddress() : net.status == WL_CONNECTED ? IPAddress(net.ip[0], net.ip[1], net.ip[2], 20) : IPAddress(net.ownIp[0], net.ownIp[1], net.ownIp[2], 2); }
uint16_t WiFiClient::remotePort() const { return line ? 50000 + line->id % 10000 : 0; }
IPAddress WiFiClient::localIP() const { return net.status == WL_CONNECTED ? net.ip : net.ownIp; }
uint16_t WiFiClient::localPort() const { return 80; }

void WiFiServer::begin(uint16_t to) {
  if (to) port = to;
  chipSay(CHIP_NET_LISTEN, port, 1);
  listens = true;
}
void WiFiServer::end() {
  if (listens) chipSay(CHIP_NET_LISTEN, port, 0);
  listens = false;
}
bool WiFiServer::hasClient() {
  if (listens && next < 0) next = chipAsk(CHIP_NET_ACCEPT, port);
  return next >= 0;
}
WiFiClient WiFiServer::available() {
  if (!hasClient()) return WiFiClient();
  WiFiClient client(next);
  next = -1;
  return client;
}

uint8_t WiFiUDP::begin(uint16_t) { return 1; }
void WiFiUDP::stop() { left = 0; }
int WiFiUDP::beginPacket(IPAddress, uint16_t port) {
  to = port;
  out = "";
  return 1;
}
int WiFiUDP::beginPacket(const char *host, uint16_t port) {
  IPAddress ip;
  return WiFi.hostByName(host, ip) ? beginPacket(ip, port) : 0;
}
size_t WiFiUDP::write(uint8_t byte) { return write(&byte, 1); }
size_t WiFiUDP::write(const uint8_t *buffer, size_t size) { return out.concat((const char *)buffer, size) ? size : 0; }
int WiFiUDP::endPacket() {
  if (net.status != WL_CONNECTED) return 0;
  if (to != 123) return 1;
  // Asked the time: seconds since 1900, and 2^32 parts of one.
  const uint64_t now = chipCount(CHIP_DATE, 0);
  const uint32_t seconds = now / 1000 + 2208988800UL, part = (now % 1000 << 32) / 1000;
  memset(in, 0, sizeof in);
  in[0] = 0x24;
  in[1] = 1;
  for (int i = 0; i < 4; i++) in[32 + i] = in[40 + i] = seconds >> (24 - 8 * i), in[36 + i] = in[44 + i] = part >> (24 - 8 * i);
  answered = true;
  return 1;
}
int WiFiUDP::parsePacket() {
  left = answered ? sizeof in : 0;
  answered = false;
  return left;
}
int WiFiUDP::available() { return left; }
int WiFiUDP::read() { return left ? in[sizeof in - left--] : -1; }
int WiFiUDP::read(unsigned char *buffer, size_t size) {
  size_t count = 0;
  while (count < size && left) buffer[count++] = read();
  return count;
}
int WiFiUDP::peek() { return left ? in[sizeof in - left] : -1; }
void WiFiUDP::flush() { left = 0; }
IPAddress WiFiUDP::remoteIP() { return IPAddress(192, 168, 1, 1); }
