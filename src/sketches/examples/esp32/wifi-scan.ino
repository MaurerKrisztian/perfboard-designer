// WiFi scanner: lists the networks the board can hear, and
// how well. In the simulator those are three made up ones.

#include <WiFi.h>

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
}

void loop() {
  Serial.println("Listening...");
  int count = WiFi.scanNetworks();
  for (int i = 0; i < count; i++) {
    // How well it's heard: the nearer to 0, the better.
    Serial.printf("%4d dBm  ", WiFi.RSSI(i));
    Serial.print(WiFi.SSID(i));
    bool open = WiFi.encryptionType(i) == WIFI_AUTH_OPEN;
    Serial.println(open ? ", with no password" : "");
  }
  Serial.println();
  delay(3000);
}
