// Melody: plays the start of Beethoven's Ode to Joy. Turn on
// the sound to hear it.
// Wire a speaker or a buzzer from buzzerPin through a 100 Ω
// resistor to GND.

const int buzzerPin = 8;

const int C = 262, D = 294, E = 330, F = 349, G = 392;
const int notes[] = {E, E, F, G, G, F, E, D, C, C, D, E, E, D, D};
// How long each lasts, in eighths of a second.
const int beats[] = {2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 1, 4};
const int count = sizeof(notes) / sizeof(notes[0]);

void setup() {
  pinMode(buzzerPin, OUTPUT);
}

void loop() {
  for (int i = 0; i < count; i++) {
    int time = beats[i] * 125;
    tone(buzzerPin, notes[i], time * 0.9);  // then a little gap
    delay(time);
  }
  delay(1500);
}
