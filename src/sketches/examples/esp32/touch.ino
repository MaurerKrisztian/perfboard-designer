// Touch: a bare wire is a button, and lights the LED. The
// chip feels a finger on it.
// Leave a wire on touchPin to touch. The simulator has no
// fingers: put a push button from touchPin to GND for one.
// Nothing to wire: this is the small LED on the board itself.

const int touchPin = 4;  // one of the pins that can feel
const int ledPin = LED_BUILTIN;

int untouched;

void setup() {
  Serial.begin(115200);
  pinMode(ledPin, OUTPUT);
  untouched = touchRead(touchPin);
}

void loop() {
  int value = touchRead(touchPin);
  // A finger makes it much smaller, or much larger on an S3.
  bool touched = value < untouched / 2 || value > untouched * 2;
  digitalWrite(ledPin, touched);

  Serial.print("touch:");
  Serial.println(value);
  delay(50);
}
