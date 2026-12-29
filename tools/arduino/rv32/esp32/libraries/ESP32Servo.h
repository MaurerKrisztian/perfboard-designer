// Servos on an ESP32, used as the ESP32Servo library is: this one is written for Perfboard Designer's
// simulated chip, over the core's own PWM.
#pragma once
#include <Arduino.h>

#define MIN_PULSE_WIDTH 500
#define MAX_PULSE_WIDTH 2500
#define DEFAULT_PULSE_WIDTH 1500
#define DEFAULT_uS_LOW 544
#define DEFAULT_uS_HIGH 2400
#define DEFAULT_TIMER_WIDTH 16
#define DEFAULT_PULSE_WIDTH_TICKS 4825
#define REFRESH_CPS 50
#define REFRESH_USEC 20000
#define MAX_SERVOS LEDC_CHANNELS
#define ESP32_Servo_VERSION 3

class Servo {
public:
  // Returns its channel, or 0 if there's none left or the pin can't.
  int attach(int pin);
  int attach(int pin, int min, int max);
  void detach();
  // An angle from 0 to 180, or a pulse in microseconds from 500 up.
  void write(int value);
  void writeMicroseconds(int value);
  void writeTicks(int value);
  void release();
  int read();
  int readMicroseconds();
  int readTicks();
  bool attached();
  void setTimerWidth(int value);
  int readTimerWidth() { return width; }
  void setPeriodHertz(int hertz);

private:
  int pin = -1, channel = -1;
  int low = DEFAULT_uS_LOW, high = DEFAULT_uS_HIGH;
  int pulse = DEFAULT_PULSE_WIDTH;
  int width = DEFAULT_TIMER_WIDTH, rate = REFRESH_CPS;
  int ticks(int micros) const { return (int64_t)micros * rate * (1 << width) / 1000000; }
};

// What sketches for the library say of the chip's timers: here each servo has what it needs.
class ESP32PWM {
public:
  static void allocateTimer(int) {}
  static bool explicateAllocationMode;
  void attachPin(uint8_t which, double frequency, uint8_t bits = 10) { if (ledcAttach(which, frequency, bits)) pin = which, most = (1 << bits) - 1; }
  void attachPin(uint8_t which) { attachPin(which, 1000); }
  void detachPin(int which) { ledcDetach(which); pin = -1; }
  void write(uint32_t duty) { if (attached()) ledcWriteChannel(analogGetChannel(pin), duty); }
  void writeScaled(double share) { write(share * most); }
  bool attached() const { return pin >= 0; }
  int getPin() const { return pin; }
private:
  int pin = -1;
  uint32_t most = 1023;
};
