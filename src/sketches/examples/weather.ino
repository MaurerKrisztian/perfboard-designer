// Weather: temperature and humidity, measured by a DHT22.
// Wire its VDD to 5V, its GND to GND and its DATA to dhtPin,
// with a 10 kΩ resistor from DATA to 5V.

#include <DHT.h>

const int dhtPin = 7;

DHT dht(dhtPin, DHT22);  // DHT11 for the blue one

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  delay(2000);  // it needs two seconds between readings
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  if (isnan(temperature)) {
    Serial.println("No answer from the DHT. Is it wired right?");
    return;
  }
  Serial.print("temperature:");
  Serial.print(temperature);
  Serial.print(",humidity:");
  Serial.println(humidity);
}
