// How many starts: it counts how often it was started, and
// remembers it with the power off. Press the board's reset to
// see it go up. It needs nothing wired.

#include <EEPROM.h>

void setup() {
  Serial.begin(9600);

  int starts;
  EEPROM.get(0, starts);
  if (starts < 0) starts = 0;  // a new chip's memory is all ones
  starts++;
  EEPROM.put(0, starts);

  Serial.print("Started ");
  Serial.print(starts);
  Serial.println(starts == 1 ? " time" : " times");
}

void loop() {
}
