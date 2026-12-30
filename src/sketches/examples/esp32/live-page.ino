// Live page: a web page shows where a knob is, as it's
// turned. Run it, and the page opens in the Web page tab. For
// the real board put in your own WiFi's name and password.
// Wire the potentiometer's outer legs to 3V3 and GND and its
// middle leg to knobPin.

#include <WiFi.h>
#include <WebServer.h>

const char* wifiName = "your-wifi";
const char* wifiPassword = "your-password";

const int knobPin = A0;

WebServer server(80);

// The page asks for /knob five times a second.
const char page[] = R"(
<!DOCTYPE html>
<meta name="viewport" content="width=device-width">
<title>Knob</title>
<style>
  body { font: 1.2em sans-serif; text-align: center; }
  meter { width: 80%; height: 2em; }
</style>
<h1 id="value">-</h1>
<meter id="bar" max="100"></meter>
<script>
  async function update() {
    const answer = await fetch("/knob");
    const percent = await answer.text();
    document.getElementById("value").textContent = percent + " %";
    document.getElementById("bar").value = percent;
  }
  setInterval(update, 200);
</script>
)";

void showPage() {
  server.send(200, "text/html", page);
}

void sendKnob() {
  int percent = map(analogRead(knobPin), 0, 4095, 0, 100);
  server.send(200, "text/plain", String(percent));
}

void setup() {
  Serial.begin(115200);

  WiFi.begin(wifiName, wifiPassword);
  while (WiFi.status() != WL_CONNECTED) delay(250);
  Serial.print("Open http://");
  Serial.println(WiFi.localIP());

  server.on("/", showPage);
  server.on("/knob", sendKnob);
  server.begin();
}

void loop() {
  server.handleClient();
}
