// Night light: an LED comes on when it gets dark. Drag the
// light sensor's slider to try it.
// Wire the light sensor from 5V to lightPin and a 10 kΩ
// resistor from there to GND, and an LED from ledPin through
// a 220 Ω resistor to GND.

const int lightPin = A0;
const int ledPin = 9;

// On below the first, off above the second. In between it
// stays as it is, so it doesn't flicker.
const int dark = 300;
const int bright = 400;

void setup() {
  Serial.begin(9600);
  pinMode(ledPin, OUTPUT);
}

void loop() {
  int light = analogRead(lightPin);
  if (light < dark) digitalWrite(ledPin, HIGH);
  if (light > bright) digitalWrite(ledPin, LOW);

  Serial.print("light:");
  Serial.println(light);
  delay(100);
}
