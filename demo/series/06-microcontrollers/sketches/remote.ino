#include <RF24.h>

RF24 radio(9, 10);
const byte address[] = "knob1";

void setup() {
  radio.begin();
  radio.openWritingPipe(address);
}

void loop() {
  int angle = map(analogRead(A0), 0, 1023, 0, 180);
  char text[4] = "";
  itoa(angle, text, 10);
  radio.write(text, sizeof text);
  delay(50);
}
