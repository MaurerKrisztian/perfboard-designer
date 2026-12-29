// Knob: a potentiometer dims an LED. Open the plotter to see
// it move as you turn the knob.
// Wire the potentiometer's outer legs to 5V and GND and its
// middle leg to knobPin, and an LED from ledPin through a 220
// Ω resistor to GND.

const int knobPin = A0;
const int ledPin = 9;  // one of the pins that can dim

void setup() {
  Serial.begin(9600);
  pinMode(ledPin, OUTPUT);
}

void loop() {
  int knob = analogRead(knobPin);             // 0 to 1023
  int brightness = map(knob, 0, 1023, 0, 255);  // 0 to 255
  analogWrite(ledPin, brightness);

  Serial.print("knob:");
  Serial.print(knob);
  Serial.print(",brightness:");
  Serial.println(brightness);
  delay(30);
}
