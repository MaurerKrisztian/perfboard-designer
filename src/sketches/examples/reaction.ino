// Reaction game: the LED lights when you don't expect it.
// Press the button as fast as you can, and the serial monitor
// says how long you took.
// Wire a button from buttonPin to GND, and an LED from ledPin
// through a 220 Ω resistor to GND.

const int buttonPin = 2;
const int ledPin = 9;

int best = 32767;

void setup() {
  Serial.begin(9600);
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
  randomSeed(analogRead(A5));  // a bare pin reads anything
  Serial.println("Press the button when the LED lights.");
}

void loop() {
  delay(random(1500, 5000));
  if (digitalRead(buttonPin) == LOW) {
    Serial.println("Too early!");
    return;
  }

  digitalWrite(ledPin, HIGH);
  unsigned long lit = millis();
  while (digitalRead(buttonPin) == HIGH) {}
  int took = millis() - lit;
  digitalWrite(ledPin, LOW);

  Serial.print(took);
  Serial.print(" ms");
  if (took < best) {
    best = took;
    Serial.print(", your best so far!");
  }
  Serial.println();
  while (digitalRead(buttonPin) == LOW) {}
}
