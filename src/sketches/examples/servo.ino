// Servo: turns from one side to the other and back.
// Wire the servo's brown lead to GND, its red one to 5V and
// its orange one to servoPin.

#include <Servo.h>

const int servoPin = 9;

Servo servo;

void setup() {
  servo.attach(servoPin);
}

void loop() {
  for (int angle = 0; angle <= 180; angle++) {
    servo.write(angle);
    delay(10);
  }
  for (int angle = 180; angle >= 0; angle--) {
    servo.write(angle);
    delay(10);
  }
}
