// Tasks: two jobs side by side, each with a loop and a pace
// of its own. The chip switches between them by itself.
// Nothing to wire: this is the small LED on the board itself.

const int ledPin = LED_BUILTIN;

// One blinks.
void blink(void* unused) {
  while (true) {
    digitalWrite(ledPin, HIGH);
    delay(150);
    digitalWrite(ledPin, LOW);
    delay(150);
  }
}

// The other counts.
void count(void* unused) {
  for (int seconds = 0; true; seconds++) {
    Serial.printf("%d s\n", seconds);
    delay(1000);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(ledPin, OUTPUT);
  // What it runs, its name, its memory in bytes, what it's
  // given, how much it matters, and where to keep hold of it.
  xTaskCreate(blink, "blink", 2048, NULL, 1, NULL);
  xTaskCreate(count, "count", 4096, NULL, 1, NULL);
}

void loop() {
  // Nothing left to do here.
  delay(1000);
}
