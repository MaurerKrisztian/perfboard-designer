// Color: the small light on the board goes round all the
// colors. There's nothing to wire.

void setup() {
}

void loop() {
  // One of the three fades out as the next one fades in.
  for (int i = 0; i < 64; i++) {
    rgbLedWrite(RGB_BUILTIN, 63 - i, i, 0);  // red to green
    delay(15);
  }
  for (int i = 0; i < 64; i++) {
    rgbLedWrite(RGB_BUILTIN, 0, 63 - i, i);  // green to blue
    delay(15);
  }
  for (int i = 0; i < 64; i++) {
    rgbLedWrite(RGB_BUILTIN, i, 0, 63 - i);  // blue to red
    delay(15);
  }
}
