// Code lock: type 1234 on the keypad and the LED lights for
// three seconds. * starts over.
// Wire the keypad's rows and columns to the pins below, and
// an LED from ledPin through a 220 Ω resistor to GND.

#include <Keypad.h>

const int ledPin = 10;
const String code = "1234";

char keys[4][3] = {
  {'1', '2', '3'},
  {'4', '5', '6'},
  {'7', '8', '9'},
  {'*', '0', '#'},
};
byte rowPins[4] = {9, 8, 7, 6};
byte columnPins[3] = {5, 4, 3};
Keypad keypad(makeKeymap(keys), rowPins, columnPins, 4, 3);

String typed = "";

void setup() {
  Serial.begin(9600);
  pinMode(ledPin, OUTPUT);
}

void loop() {
  char key = keypad.getKey();
  if (!key) return;

  Serial.print(key);
  if (key == '*') typed = "";
  else typed += key;
  if (typed.length() < code.length()) return;

  if (typed == code) {
    Serial.println("  open");
    digitalWrite(ledPin, HIGH);
    delay(3000);
    digitalWrite(ledPin, LOW);
  } else {
    Serial.println("  wrong");
  }
  typed = "";
}
