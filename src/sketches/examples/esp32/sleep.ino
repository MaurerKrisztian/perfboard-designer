// Deep sleep: the board wakes up, blinks once and sleeps for
// three seconds more. Asleep it takes next to no current, so
// a battery lasts for months.
// Nothing to wire: this is the small LED on the board itself.

const int ledPin = LED_BUILTIN;

// Each waking starts the sketch anew. Only what's kept in
// this memory is still there.
RTC_DATA_ATTR int wakings = 0;

void setup() {
  Serial.begin(115200);
  pinMode(ledPin, OUTPUT);

  wakings++;
  Serial.printf("Awake for the %d. time\n", wakings);
  digitalWrite(ledPin, HIGH);
  delay(300);
  digitalWrite(ledPin, LOW);

  esp_sleep_enable_timer_wakeup(3 * 1000000);  // in millionths of a second
  Serial.println("Good night");
  Serial.flush();
  esp_deep_sleep_start();
}

void loop() {
  // It never gets here.
}
