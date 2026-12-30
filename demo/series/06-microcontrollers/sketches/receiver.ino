#include <RF24.h>
#include <Servo.h>

RF24 radio(9, 10);
Servo servo;
const byte address[] = "knob1";

void setup() {
  servo.attach(3);
  radio.begin();
  radio.openReadingPipe(1, address);
  radio.startListening();
}

void loop() {
  if (radio.available()) {
    char text[4] = "";
    radio.read(text, sizeof text);
    servo.write(atoi(text));
  }
  delay(10);
}
