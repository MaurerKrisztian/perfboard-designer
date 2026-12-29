// Morse code: type in the serial monitor, and an LED blinks
// it.
// Nothing to wire: this is the small LED on the board itself.

const int ledPin = LED_BUILTIN;
const int unit = 120;  // a dot, in milliseconds; a dash is 3

const char* const letters[] = {
  ".-", "-...", "-.-.", "-..", ".", "..-.", "--.",      // A to G
  "....", "..", ".---", "-.-", ".-..", "--", "-.",      // H to N
  "---", ".--.", "--.-", ".-.", "...", "-",             // O to T
  "..-", "...-", ".--", "-..-", "-.--", "--..",         // U to Z
};

void setup() {
  Serial.begin(9600);
  pinMode(ledPin, OUTPUT);
  Serial.println("Type a word, then press Enter.");
}

void loop() {
  if (Serial.available() == 0) return;

  char letter = toupper(Serial.read());
  if (letter == ' ') delay(4 * unit);
  if (letter < 'A' || letter > 'Z') return;

  const char* code = letters[letter - 'A'];
  Serial.print(letter);
  Serial.print("  ");
  Serial.println(code);
  for (int i = 0; code[i]; i++) {
    digitalWrite(ledPin, HIGH);
    delay(code[i] == '-' ? 3 * unit : unit);
    digitalWrite(ledPin, LOW);
    delay(unit);
  }
  delay(2 * unit);
}
