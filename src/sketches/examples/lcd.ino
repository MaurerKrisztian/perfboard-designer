// LCD: writes on a display of two lines of 16 letters.
// Wire VSS and RW to GND, VDD to 5V, VO to a 10 kΩ
// potentiometer's middle leg (its outer legs to 5V and GND)
// for the contrast, and the others to the pins below.

#include <LiquidCrystal.h>

const int rs = 12, e = 11, d4 = 5, d5 = 4, d6 = 3, d7 = 2;

LiquidCrystal lcd(rs, e, d4, d5, d6, d7);

void setup() {
  lcd.begin(16, 2);
  lcd.print("Hello, world!");
}

void loop() {
  lcd.setCursor(0, 1);  // the start of the second line
  lcd.print("Up for ");
  lcd.print(millis() / 1000);
  lcd.print(" s");
  delay(100);
}
