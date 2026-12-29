// Fade: an LED grows brighter and darker, as if breathing.
// Wire an LED from ledPin through a 220 Ω resistor to GND.

const int ledPin = 9;  // one of the pins that can dim

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  for (int brightness = 0; brightness <= 255; brightness++) {
    analogWrite(ledPin, brightness);
    delay(4);
  }
  for (int brightness = 255; brightness >= 0; brightness--) {
    analogWrite(ledPin, brightness);
    delay(4);
  }
}
