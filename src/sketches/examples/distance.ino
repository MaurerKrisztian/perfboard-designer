// Distance: measures how far away something is with sound too
// high to hear.
// Wire the HC-SR04's VCC to 5V, its GND to GND, TRIG to
// trigPin and ECHO to echoPin.

const int trigPin = 7;
const int echoPin = 6;

void setup() {
  Serial.begin(9600);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
}

void loop() {
  // A short pulse has it send a chirp.
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  // How long the echo took, there and back: 58 µs for each cm.
  unsigned long echo = pulseIn(echoPin, HIGH, 30000);
  if (echo == 0) {
    Serial.println("Nothing in sight");
  } else {
    Serial.print("distance:");
    Serial.println(echo / 58.0);
  }
  delay(100);
}
