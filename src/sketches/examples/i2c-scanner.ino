// I2C scanner: lists the address of everything on the I2C
// bus.
// When a display or a sensor stays silent, this says whether
// it's wired right and which address to give its library.

#include <Wire.h>

void setup() {
  Serial.begin(9600);
  Wire.begin();
}

void loop() {
  int found = 0;
  for (byte address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {
      Serial.print("Something at 0x");
      Serial.println(address, HEX);
      found++;
    }
  }
  if (found == 0) Serial.println("Nothing on the bus");
  delay(3000);
}
