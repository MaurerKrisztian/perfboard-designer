// Web switch: a web page turns the LED on and off, over WiFi.
// Run it, and the page opens in the Web page tab. Use dummy
// credentials here. On hardware, set your WiFi credentials
// in a local copy and open the address it prints.
// Nothing to wire: this is the small LED on the board itself.

#include <WiFi.h>
#include <WebServer.h>

const char* wifiName = "your-wifi";
const char* wifiPassword = "your-password";

const int ledPin = LED_BUILTIN;
bool lit = false;

WebServer server(80);

// What the page looks like, in HTML. LED and NEXT are put in
// as it's sent.
const char page[] = R"(
<!DOCTYPE html>
<meta name="viewport" content="width=device-width">
<title>LED</title>
<style>
  body { font: 1.2em sans-serif; text-align: center; }
  a { display: inline-block; padding: 0.6em 1.4em;
      border-radius: 9em; background: #0a7d55;
      color: white; text-decoration: none; }
</style>
<h1>The LED is LED</h1>
<a href="/switch">Turn it NEXT</a>
)";

void showPage() {
  String text = page;
  text.replace("is LED", lit ? "is on" : "is off");
  text.replace("NEXT", lit ? "off" : "on");
  server.send(200, "text/html", text);
}

void switchLed() {
  lit = !lit;
  digitalWrite(ledPin, lit);
  // Then back to the page.
  server.sendHeader("Location", "/");
  server.send(303);
}

void setup() {
  Serial.begin(115200);
  pinMode(ledPin, OUTPUT);

  WiFi.begin(wifiName, wifiPassword);
  while (WiFi.status() != WL_CONNECTED) {
    delay(250);
    Serial.print(".");
  }
  Serial.print("\nOpen http://");
  Serial.println(WiFi.localIP());

  server.on("/", showPage);
  server.on("/switch", switchLed);
  server.begin();
}

void loop() {
  server.handleClient();
}
