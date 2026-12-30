#include <Adafruit_NeoPixel.h>

const int trigPin = 7, echoPin = 8, buzzerPin = 3;
Adafruit_NeoPixel pixels(6, 6, NEO_GRB + NEO_KHZ800);

unsigned long lastBeep = 0;

void setup() {
  Serial.begin(9600);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  pixels.begin();
}

float distance() {
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  return pulseIn(echoPin, HIGH, 25000) / 58.0;
}

void loop() {
  float cm = distance();
  Serial.print("distance:");
  Serial.println(cm);

  // Closer: more lights, from green to red.
  int lit = constrain(map(cm, 10, 100, 6, 0), 0, 6);
  for (int i = 0; i < 6; i++) {
    uint32_t color = i < 2 ? 0x009000 : i < 4 ? 0x906000 : 0xB00000;
    pixels.setPixelColor(i, i < lit ? color : 0);
  }
  pixels.show();

  // And quicker beeps.
  unsigned long pause = map(constrain(cm, 10, 100), 10, 100, 90, 900);
  if (lit > 0 && millis() - lastBeep > pause) {
    tone(buzzerPin, 1500, 50);
    lastBeep = millis();
  }
  delay(30);
}
