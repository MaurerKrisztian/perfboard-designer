// Traffic light: red, then red and yellow, then green, then
// yellow, and round again.
// Wire three LEDs, from redPin, yellowPin and greenPin, each
// through a 220 Ω resistor to GND.

const int redPin = 11;
const int yellowPin = 10;
const int greenPin = 9;

void setup() {
  pinMode(redPin, OUTPUT);
  pinMode(yellowPin, OUTPUT);
  pinMode(greenPin, OUTPUT);
}

void loop() {
  show(HIGH, LOW, LOW, 3000);
  show(HIGH, HIGH, LOW, 800);
  show(LOW, LOW, HIGH, 3000);
  show(LOW, HIGH, LOW, 1000);
}

// Sets all three lights and keeps them that many milliseconds.
void show(int red, int yellow, int green, int time) {
  digitalWrite(redPin, red);
  digitalWrite(yellowPin, yellow);
  digitalWrite(greenPin, green);
  delay(time);
}
