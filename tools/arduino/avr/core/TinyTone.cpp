/*
  TinyTone.cpp - tone() for the chips without a timer 2, on timer 1.
  Part of the Arduino AVR core as PCB Perfboard Designer builds it (tools/arduino/README.md).

  This library is free software; you can redistribute it and/or modify it under the terms of the GNU
  Lesser General Public License as published by the Free Software Foundation; either version 2.1 of the
  License, or (at your option) any later version. It comes without any warranty.
*/

#include "Arduino.h"
#include "wiring_private.h"
#include "pins_arduino.h"

// How many times the pin still has to turn; less than nothing for as long as it's not told to stop.
static volatile long turns;
static volatile uint8_t *port;
static volatile uint8_t mask;
static uint8_t tone_pin = 255;

static void stop() {
#if defined(TIMSK1)
	TIMSK1 &= ~_BV(OCIE1A);
#else
	TIMSK &= ~_BV(OCIE1A);
#endif
}

void tone(uint8_t pin, unsigned int frequency, unsigned long duration) {
	if (tone_pin != 255 && tone_pin != pin) return;
	if (frequency == 0) return noTone(pin);
	tone_pin = pin;
	pinMode(pin, OUTPUT);
	port = portOutputRegister(digitalPinToPort(pin));
	mask = digitalPinToBitMask(pin);
	uint32_t half = F_CPU / frequency / 2;
	uint8_t divider = 1;
#if defined(TCCR1)
	// Eight bits wide, with a divider of 1, 2, 4 and on up to 16384.
	while (half > 256 && divider < 15) {
		half >>= 1;
		divider++;
	}
	TCCR1 = _BV(CTC1) | divider;
	OCR1C = half - 1;
	OCR1A = half - 1;
	TCNT1 = 0;
#else
	if (half > 65536) {
		half >>= 6;
		divider = 3;
	}
	TCCR1A = 0;
	TCCR1B = _BV(WGM12) | divider;
	OCR1A = half - 1;
	TCNT1 = 0;
#endif
	turns = duration > 0 ? 2 * frequency * duration / 1000 : -1;
#if defined(TIMSK1)
	TIMSK1 |= _BV(OCIE1A);
#else
	TIMSK |= _BV(OCIE1A);
#endif
}

void noTone(uint8_t pin) {
	if (tone_pin != pin && tone_pin != 255) return;
	stop();
	tone_pin = 255;
	digitalWrite(pin, 0);
}

ISR(TIMER1_COMPA_vect) {
	if (turns == 0) {
		stop();
		*port &= ~mask;
		tone_pin = 255;
		return;
	}
	*port ^= mask;
	if (turns > 0) turns--;
}
