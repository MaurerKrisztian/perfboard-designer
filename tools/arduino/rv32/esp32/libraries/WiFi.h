// WiFi as a sketch uses it, on Perfboard Designer's simulated chip: any network it's told of is there, and
// lets it in with any password that could be one. Its web pages open in the editor's Web page tab, the only
// other thing on that network: there's no internet beyond it.
#pragma once
#include <stdint.h>
#include <functional>
#include "Arduino.h"
#include "IPAddress.h"
#include "esp_wifi_types.h"

#define WIFI_SCAN_RUNNING (-1)
#define WIFI_SCAN_FAILED (-2)
#define WiFiMode_t wifi_mode_t
#define WIFI_OFF WIFI_MODE_NULL
#define WIFI_STA WIFI_MODE_STA
#define WIFI_AP WIFI_MODE_AP
#define WIFI_AP_STA WIFI_MODE_APSTA
#define WiFiEvent_t arduino_event_id_t
#define WiFiEventInfo_t arduino_event_info_t
#define WiFiEventId_t wifi_event_id_t
typedef enum {
  WL_NO_SHIELD = 255, WL_STOPPED = 254, WL_IDLE_STATUS = 0, WL_NO_SSID_AVAIL, WL_SCAN_COMPLETED, WL_CONNECTED, WL_CONNECT_FAILED, WL_CONNECTION_LOST, WL_DISCONNECTED,
} wl_status_t;
typedef enum {
  ARDUINO_EVENT_WIFI_READY, ARDUINO_EVENT_WIFI_SCAN_DONE, ARDUINO_EVENT_WIFI_STA_START, ARDUINO_EVENT_WIFI_STA_STOP, ARDUINO_EVENT_WIFI_STA_CONNECTED, ARDUINO_EVENT_WIFI_STA_DISCONNECTED,
  ARDUINO_EVENT_WIFI_STA_AUTHMODE_CHANGE, ARDUINO_EVENT_WIFI_STA_GOT_IP, ARDUINO_EVENT_WIFI_STA_GOT_IP6, ARDUINO_EVENT_WIFI_STA_LOST_IP, ARDUINO_EVENT_WIFI_AP_START, ARDUINO_EVENT_WIFI_AP_STOP,
  ARDUINO_EVENT_WIFI_AP_STACONNECTED, ARDUINO_EVENT_WIFI_AP_STADISCONNECTED, ARDUINO_EVENT_WIFI_AP_STAIPASSIGNED, ARDUINO_EVENT_WIFI_AP_PROBEREQRECVED, ARDUINO_EVENT_WIFI_AP_GOT_IP6, ARDUINO_EVENT_MAX,
} arduino_event_id_t;
// What the same were called before version 2.
#define SYSTEM_EVENT_STA_START ARDUINO_EVENT_WIFI_STA_START
#define SYSTEM_EVENT_STA_CONNECTED ARDUINO_EVENT_WIFI_STA_CONNECTED
#define SYSTEM_EVENT_STA_DISCONNECTED ARDUINO_EVENT_WIFI_STA_DISCONNECTED
#define SYSTEM_EVENT_STA_GOT_IP ARDUINO_EVENT_WIFI_STA_GOT_IP
typedef struct { struct { uint32_t addr; } ip, netmask, gw; } wifi_ip_info_t;
typedef union {
  struct { uint8_t reason, ssid_len; uint8_t ssid[32]; int8_t rssi; } wifi_sta_disconnected;
  struct { uint8_t ssid_len, channel; uint8_t ssid[32]; } wifi_sta_connected;
  struct { wifi_ip_info_t ip_info; bool ip_changed; } got_ip;
  struct { uint8_t mac[6], aid; } wifi_ap_staconnected;
} arduino_event_info_t;
typedef struct { arduino_event_id_t event_id; arduino_event_info_t event_info; } arduino_event_t;
typedef void (*WiFiEventCb)(arduino_event_id_t event);
typedef std::function<void(arduino_event_id_t event, arduino_event_info_t info)> WiFiEventFuncCb;
typedef size_t wifi_event_id_t;
typedef enum {
  WIFI_POWER_19_5dBm = 78, WIFI_POWER_19dBm = 76, WIFI_POWER_18_5dBm = 74, WIFI_POWER_17dBm = 68, WIFI_POWER_15dBm = 60, WIFI_POWER_13dBm = 52, WIFI_POWER_11dBm = 44,
  WIFI_POWER_8_5dBm = 34, WIFI_POWER_7dBm = 28, WIFI_POWER_5dBm = 20, WIFI_POWER_2dBm = 8, WIFI_POWER_MINUS_1dBm = -4,
} wifi_power_t;

#include "WiFiClient.h"
#include "WiFiServer.h"
#include "WiFiUdp.h"

class WiFiClass {
public:
  // --- On a network ---
  wl_status_t begin(const char *ssid, const char *passphrase = NULL, int32_t channel = 0, const uint8_t *bssid = NULL, bool connect = true);
  wl_status_t begin(const String &ssid, const String &passphrase = emptyString, int32_t channel = 0, const uint8_t *bssid = NULL, bool connect = true) { return begin(ssid.c_str(), passphrase.c_str(), channel, bssid, connect); }
  wl_status_t begin();
  bool config(IPAddress ip, IPAddress gateway, IPAddress subnet, IPAddress dns1 = IPAddress(), IPAddress dns2 = IPAddress());
  bool reconnect();
  bool disconnect(bool off = false, bool erase = false);
  bool eraseAP() { return true; }
  bool isConnected() { return status() == WL_CONNECTED; }
  bool setAutoConnect(bool) { return true; }
  bool getAutoConnect() { return true; }
  bool setAutoReconnect(bool on) { again = on; return true; }
  bool getAutoReconnect() { return again; }
  uint8_t waitForConnectResult(unsigned long timeout = 60000);
  void setMinSecurity(wifi_auth_mode_t) {}
  void setScanMethod(wifi_scan_method_t) {}
  void setSortMethod(wifi_sort_method_t) {}
  wl_status_t status();
  IPAddress localIP();
  IPAddress subnetMask();
  IPAddress gatewayIP();
  IPAddress dnsIP(uint8_t which = 0);
  IPAddress broadcastIP();
  IPAddress networkID();
  uint8_t subnetCIDR() { return 24; }
  uint8_t *macAddress(uint8_t *mac);
  String macAddress();
  String SSID() const;
  String psk() const;
  uint8_t *BSSID();
  String BSSIDstr();
  int8_t RSSI();
  int32_t channel();

  // --- A network of its own ---
  bool softAP(const char *ssid, const char *passphrase = NULL, int channel = 1, int hidden = 0, int most = 4, bool = false);
  bool softAP(const String &ssid, const String &passphrase = emptyString, int channel = 1, int hidden = 0, int most = 4, bool = false) { return softAP(ssid.c_str(), passphrase.c_str(), channel, hidden, most); }
  bool softAPConfig(IPAddress ip, IPAddress gateway, IPAddress subnet, IPAddress = IPAddress());
  bool softAPdisconnect(bool off = false);
  uint8_t softAPgetStationNum();
  IPAddress softAPIP();
  IPAddress softAPSubnetMask() { return IPAddress(255, 255, 255, 0); }
  uint8_t *softAPmacAddress(uint8_t *mac);
  String softAPmacAddress();
  String softAPSSID() const;
  const char *softAPgetHostname() { return getHostname(); }
  bool softAPsetHostname(const char *name) { return setHostname(name); }

  // --- Which there are ---
  int16_t scanNetworks(bool async = false, bool hidden = false, bool passive = false, uint32_t each = 300, uint8_t channel = 0, const char *ssid = nullptr, const uint8_t *bssid = nullptr);
  int16_t scanComplete();
  void scanDelete();
  bool getNetworkInfo(uint8_t item, String &ssid, uint8_t &encryption, int32_t &rssi, uint8_t *&bssid, int32_t &channel);
  String SSID(uint8_t item);
  wifi_auth_mode_t encryptionType(uint8_t item);
  int32_t RSSI(uint8_t item);
  uint8_t *BSSID(uint8_t item);
  String BSSIDstr(uint8_t item);
  int32_t channel(uint8_t item);

  // --- All of it ---
  bool mode(wifi_mode_t mode);
  wifi_mode_t getMode();
  bool enableSTA(bool on);
  bool enableAP(bool on);
  void persistent(bool) {}
  void enableLongRange(bool) {}
  bool setSleep(bool on) { return setSleep(on ? WIFI_PS_MIN_MODEM : WIFI_PS_NONE); }
  bool setSleep(wifi_ps_type_t type) { naps = type; return true; }
  wifi_ps_type_t getSleep() { return naps; }
  bool setTxPower(wifi_power_t value) { power = value; return true; }
  wifi_power_t getTxPower() { return power; }
  const char *getHostname();
  bool setHostname(const char *name);
  bool hostname(const String &name) { return setHostname(name.c_str()); }
  int hostByName(const char *name, IPAddress &result);
  wifi_event_id_t onEvent(WiFiEventCb function, arduino_event_id_t event = ARDUINO_EVENT_MAX);
  wifi_event_id_t onEvent(WiFiEventFuncCb function, arduino_event_id_t event = ARDUINO_EVENT_MAX);
  void removeEvent(WiFiEventCb function, arduino_event_id_t event = ARDUINO_EVENT_MAX);
  void removeEvent(wifi_event_id_t id);
  const char *eventName(arduino_event_id_t id);
  const char *disconnectReasonName(int) { return "ASSOC_LEAVE"; }
  void printDiag(Print &out);

private:
  bool again = true;
  wifi_ps_type_t naps = WIFI_PS_MIN_MODEM;
  wifi_power_t power = WIFI_POWER_19_5dBm;
};
extern WiFiClass WiFi;
