#include <Keypad.h>
#include <LiquidCrystal.h>

const int ledPin = 2;
const String code = "2580";

LiquidCrystal lcd(12, 11, A0, A1, A2, A3);

char keys[4][3] = {
  {'1', '2', '3'}, {'4', '5', '6'}, {'7', '8', '9'}, {'*', '0', '#'},
};
byte rowPins[4] = {9, 8, 7, 6};
byte columnPins[3] = {5, 4, 3};
Keypad keypad(makeKeymap(keys), rowPins, columnPins, 4, 3);

String typed = "";

void ask() {
  typed = "";
  lcd.clear();
  lcd.print("Enter the code:");
}

void setup() {
  pinMode(ledPin, OUTPUT);
  lcd.begin(16, 2);
  ask();
}

void loop() {
  char key = keypad.getKey();
  if (!key) return;
  typed += key;
  lcd.setCursor(typed.length() - 1, 1);
  lcd.print('*');
  if (typed.length() < code.length()) return;

  bool right = typed == code;
  lcd.clear();
  lcd.print(right ? "Open. Welcome!" : "Nope. Try again.");
  digitalWrite(ledPin, right);
  delay(4000);
  digitalWrite(ledPin, LOW);
  ask();
}
