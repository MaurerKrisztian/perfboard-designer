#include <Adafruit_NeoPixel.h>
#include <Adafruit_SSD1306.h>
#include <Servo.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);
Adafruit_NeoPixel pixels(5, 6, NEO_GRB + NEO_KHZ800);
Servo servo;

void setup() {
  Wire.setClock(400000);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  pixels.begin();
  servo.attach(9);
}

// A pair of eyes that look where the servo points.
void eye(int x, int look, bool shut) {
  if (shut) {
    display.fillRoundRect(x - 17, 32, 34, 5, 2, SSD1306_WHITE);
    return;
  }
  display.fillRoundRect(x - 17, 12, 34, 42, 12, SSD1306_WHITE);
  display.fillCircle(x + look, 33, 8, SSD1306_BLACK);
}

void loop() {
  float t = millis() / 1000.0;
  int angle = 90 + 70 * sin(t * 1.6);
  servo.write(angle);

  for (int i = 0; i < 5; i++) {
    pixels.setPixelColor(i, pixels.ColorHSV(t * 20000 + i * 9000, 255, 150));
  }
  pixels.show();

  int look = map(angle, 20, 160, -9, 9);
  bool shut = fmod(t, 3.1) > 2.95;
  display.clearDisplay();
  eye(38, look, shut);
  eye(90, look, shut);
  display.display();
}
