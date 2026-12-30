// Button: one press turns the LED on, the next turns it off.
// Wire a button from buttonPin to GND, and an LED from ledPin
// through a 220 Ω resistor to GND.

const int buttonPin = 2;
const int ledPin = 9;

bool lit = false;
int before = HIGH;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);  // HIGH until it's pressed
  pinMode(ledPin, OUTPUT);
}

void loop() {
  int now = digitalRead(buttonPin);
  if (before == HIGH && now == LOW) {
    lit = !lit;
    digitalWrite(ledPin, lit);
  }
  before = now;
  delay(20);  // a button's contacts bounce for a few milliseconds
}
