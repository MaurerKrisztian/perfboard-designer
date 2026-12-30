#include "ESP32Servo.h"

bool ESP32PWM::explicateAllocationMode;

int Servo::attach(int to) { return attach(to, DEFAULT_uS_LOW, DEFAULT_uS_HIGH); }
int Servo::attach(int to, int min, int max) {
  detach();
  low = min < MIN_PULSE_WIDTH ? MIN_PULSE_WIDTH : min;
  high = max > MAX_PULSE_WIDTH ? MAX_PULSE_WIDTH : max;
  if (!ledcAttach(to, rate, width)) {
    log_e("no servo on pin %d", to);
    return 0;
  }
  pin = to;
  channel = analogGetChannel(pin);
  writeMicroseconds(pulse);
  return channel + 1;
}
void Servo::detach() {
  if (!attached()) return;
  ledcDetach(pin);
  pin = channel = -1;
}
void Servo::write(int value) {
  if (value < MIN_PULSE_WIDTH) value = map(constrain(value, 0, 180), 0, 180, low, high);
  writeMicroseconds(value);
}
void Servo::writeMicroseconds(int value) {
  pulse = constrain(value, low, high);
  if (attached()) ledcWriteChannel(channel, ticks(pulse));
}
void Servo::writeTicks(int value) { writeMicroseconds((int64_t)value * 1000000 / rate / (1 << width)); }
void Servo::release() { if (attached()) ledcWriteChannel(channel, 0); }
int Servo::read() { return map(pulse + 1, low, high, 0, 180); }
int Servo::readMicroseconds() { return pulse; }
int Servo::readTicks() { return ticks(pulse); }
bool Servo::attached() { return pin >= 0; }
void Servo::setTimerWidth(int value) {
  width = constrain(value, 10, 16);
  if (attached()) attach(pin, low, high);
}
void Servo::setPeriodHertz(int hertz) {
  rate = hertz > 0 ? hertz : REFRESH_CPS;
  if (attached()) attach(pin, low, high);
}
