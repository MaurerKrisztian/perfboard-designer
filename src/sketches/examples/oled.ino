// OLED: a ball bounces round a small display.
// Wire its GND to GND, its VCC to 5V, and its SDA and SCL to
// the board's own (A4 and A5 on an Uno or a Nano).

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);

int x = 20, y = 30;
int right = 3, down = 2;

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);  // or 0x3D
  display.setTextColor(SSD1306_WHITE);
}

void loop() {
  x += right;
  y += down;
  if (x < 6 || x > 121) right = -right;
  if (y < 22 || y > 57) down = -down;

  display.clearDisplay();
  display.setCursor(0, 0);
  display.print("Bounces: ");
  display.print(millis() / 1000);
  display.print(" s");
  display.drawRect(0, 15, 128, 49, SSD1306_WHITE);
  display.fillCircle(x, y, 5, SSD1306_WHITE);
  display.display();
}
