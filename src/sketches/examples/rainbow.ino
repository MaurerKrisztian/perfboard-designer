// Rainbow: the colors run along a chain of WS2812 LEDs.
// Wire the first one's DIN to pixelPin, each one's DOUT to
// the next one's DIN, and all their VDD to 5V and GND to GND.

#include <Adafruit_NeoPixel.h>

const int pixelPin = 6;
const int count = 8;  // how many there are

Adafruit_NeoPixel pixels(count, pixelPin, NEO_GRB + NEO_KHZ800);

long hue = 0;

void setup() {
  pixels.begin();
  pixels.setBrightness(80);
}

void loop() {
  pixels.rainbow(hue);
  pixels.show();
  hue += 512;
  delay(20);
}
