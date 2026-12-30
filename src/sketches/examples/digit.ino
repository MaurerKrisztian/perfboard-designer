// Digit: counts from 0 to 9 on a 7-segment display.
// Wire its common leg to GND and its segments A to G, each
// through a 220 Ω resistor, to the pins below.
// A common anode one: wire that to 5V, and make `on` LOW.

const int segmentPins[] = {2, 3, 4, 5, 6, 7, 8};  // A to G
const int on = HIGH;

// Which segments each digit lights: G F E D C B A.
const byte digits[] = {
  0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110,
  0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111,
};

void setup() {
  for (int pin : segmentPins) pinMode(pin, OUTPUT);
}

void loop() {
  for (int digit = 0; digit < 10; digit++) {
    for (int i = 0; i < 7; i++) {
      bool lit = bitRead(digits[digit], i);
      digitalWrite(segmentPins[i], lit ? on : !on);
    }
    delay(700);
  }
}
