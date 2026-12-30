// Blink: an LED goes on for half a second, off for half a
// second, over and over.
// Nothing to wire: this is the small LED on the board itself.

const int ledPin = LED_BUILTIN;

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  digitalWrite(ledPin, HIGH);
  delay(500);
  digitalWrite(ledPin, LOW);
  delay(500);
}
