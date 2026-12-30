// How many starts: it counts how often it was started, and
// remembers it with the power off. Press the board's reset to
// see it go up. It needs nothing wired.

#include <Preferences.h>

Preferences memory;

void setup() {
  Serial.begin(115200);

  memory.begin("my-sketch");  // its own drawer in the memory
  int starts = memory.getInt("starts", 0) + 1;  // 0 the first time
  memory.putInt("starts", starts);
  memory.end();

  Serial.print("Started ");
  Serial.print(starts);
  Serial.println(starts == 1 ? " time" : " times");
}

void loop() {
}
