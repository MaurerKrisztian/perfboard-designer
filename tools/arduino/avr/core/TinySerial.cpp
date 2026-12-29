/*
  TinySerial.cpp - Serial for the chips without a serial port: sent bit by bit on the pin ATTinyCore
  uses for it (PB0 of an ATtiny85, PA1 of an ATtiny84), and shown in the simulator's serial monitor.
  Part of the Arduino AVR core as PCB Perfboard Designer builds it (tools/arduino/README.md).

  This library is free software; you can redistribute it and/or modify it under the terms of the GNU
  Lesser General Public License as published by the Free Software Foundation; either version 2.1 of the
  License, or (at your option) any later version. It comes without any warranty.
*/

#include "Arduino.h"

#ifdef TINY_SERIAL_PORT
#include <util/delay_basic.h>
#include "SimulatorCalls.h"

void TinySerial::begin(unsigned long baud) {
	// A turn of the loop below, and of the one that waits.
	uint32_t cycles = F_CPU / baud;
	wait = cycles > 18 ? (cycles - 14) / 4 : 1;
	next = -1;
	TINY_SERIAL_PORT |= _BV(TINY_SERIAL_BIT);
	TINY_SERIAL_DDR |= _BV(TINY_SERIAL_BIT);
}

size_t TinySerial::write(uint8_t c) {
	if (!wait) return 0;
	// A start bit, the eight of the byte from the lowest, a stop bit.
	uint16_t frame = ((uint16_t)c << 1) | 0x200;
	uint8_t before = SREG;
	cli();
	for (uint8_t i = 0; i < 10; i++) {
		if (frame & 1) TINY_SERIAL_PORT |= _BV(TINY_SERIAL_BIT);
		else TINY_SERIAL_PORT &= ~_BV(TINY_SERIAL_BIT);
		frame >>= 1;
		_delay_loop_2(wait);
	}
	SREG = before;
	SIMULATOR_CALL(SIMULATOR_WRITE, c);
	return 1;
}

int TinySerial::available() { return (next >= 0) + (int)SIMULATOR_CALL(SIMULATOR_AVAILABLE, 0); }

int TinySerial::peek() {
	if (next < 0) next = (int)SIMULATOR_CALL(SIMULATOR_READ, 0);
	return next;
}

int TinySerial::read() {
	int c = peek();
	next = -1;
	return c;
}

TinySerial Serial;

#endif
