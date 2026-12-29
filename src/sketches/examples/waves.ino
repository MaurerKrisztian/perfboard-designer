// Waves: three curves for the plotter. It needs nothing
// wired.
// Anything printed as name:value is a curve there; more than
// one go in a line, with commas.

void setup() {
  Serial.begin(9600);
}

void loop() {
  float t = millis() / 1000.0;
  float sine = sin(2 * PI * t);
  float triangle = 2 * abs(2 * (t - floor(t + 0.5))) - 1;
  float fading = sin(8 * PI * t) * exp(-2 * (t - floor(t)));

  Serial.print("sine:");
  Serial.print(sine);
  Serial.print(",triangle:");
  Serial.print(triangle);
  Serial.print(",fading:");
  Serial.println(fading);
  delay(15);
}
