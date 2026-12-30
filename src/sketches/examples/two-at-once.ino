// Two things at once: two LEDs blink, each at its own pace.
// delay() would hold up both, so each looks at the clock
// instead and does its part when it's time.
// Wire two LEDs, from firstPin and from secondPin, each
// through a 220 Ω resistor to GND.

const int firstPin = 9;
const int secondPin = 10;

unsigned long firstChanged = 0;
unsigned long secondChanged = 0;

void setup() {
  pinMode(firstPin, OUTPUT);
  pinMode(secondPin, OUTPUT);
}

void loop() {
  if (millis() - firstChanged >= 500) {
    firstChanged = millis();
    digitalWrite(firstPin, !digitalRead(firstPin));
  }
  if (millis() - secondChanged >= 180) {
    secondChanged = millis();
    digitalWrite(secondPin, !digitalRead(secondPin));
  }
}
