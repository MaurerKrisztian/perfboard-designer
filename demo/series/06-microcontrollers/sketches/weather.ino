#include <Adafruit_BME280.h>
#include <Adafruit_SSD1306.h>

Adafruit_BME280 sensor;
Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  sensor.begin(0x76);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.setTextColor(SSD1306_WHITE);
}

void loop() {
  float celsius = sensor.readTemperature();
  float humidity = sensor.readHumidity();

  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.print("WEATHER");

  display.setTextSize(3);
  display.setCursor(0, 17);
  display.print(celsius, 1);
  display.print(" C");

  display.setTextSize(1);
  display.setCursor(0, 50);
  display.print("Humidity ");
  display.print(humidity, 0);
  display.print("%");
  display.display();
}
