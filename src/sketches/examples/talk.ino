// Talk to it: type on or off in the serial monitor.
// Nothing to wire: this is the small LED on the board itself.

const int ledPin = LED_BUILTIN;

void setup() {
  Serial.begin(9600);
  pinMode(ledPin, OUTPUT);
  Serial.println("Type on or off, then press Enter.");
}

void loop() {
  if (Serial.available() == 0) return;

  String said = Serial.readStringUntil('\n');
  said.trim();
  if (said == "on") {
    digitalWrite(ledPin, HIGH);
    Serial.println("The LED is on.");
  } else if (said == "off") {
    digitalWrite(ledPin, LOW);
    Serial.println("The LED is off.");
  } else {
    Serial.println("I only know on and off, not " + said + ".");
  }
}
