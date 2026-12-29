// The board's own button: each press of BOOT turns the LED on
// or off. Press it among the board's controls.
// Nothing to wire: this is the small LED on the board itself.

const int buttonPin = 0;  // BOOT, once the sketch runs
const int ledPin = LED_BUILTIN;

bool lit = false;
bool wasPressed = false;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(buttonPin) == LOW;
  if (pressed && !wasPressed) {
    lit = !lit;
    digitalWrite(ledPin, lit);
  }
  wasPressed = pressed;
  delay(20);  // a button's metal bounces for a moment
}
