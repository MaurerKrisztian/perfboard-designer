/*
  SimulatorCalls.h - What the core tells the simulator it runs in.
  Part of the Arduino AVR core as PCB Perfboard Designer builds it (tools/arduino/README.md).

  A BREAK followed by a MOV of a register to itself asks the simulator for something, with a number in
  R25:R24, where it leaves its answer (src/emulator/avr/avr-machine.ts). A real chip takes both
  instructions for doing nothing, so a program with them in it still runs on one.

  This library is free software; you can redistribute it and/or modify it under the terms of the GNU
  Lesser General Public License as published by the Free Software Foundation; either version 2.1 of the
  License, or (at your option) any later version. It comes without any warranty.
*/

#ifndef SimulatorCalls_h
#define SimulatorCalls_h

#include <stdint.h>

// There's nothing to do for that many microseconds: so there's no need to go round in circles for them.
#define SIMULATOR_IDLE 0
// A byte to the serial monitor, how many bytes were typed into it, and the next of them (0xffff: none).
#define SIMULATOR_WRITE 1
#define SIMULATOR_AVAILABLE 2
#define SIMULATOR_READ 3

#define SIMULATOR_CALL(which, value) \
	(__extension__({ \
		register uint16_t both asm("r24") = (value); \
		asm volatile("break\n\tmov r%1, r%1" : "+r" (both) : "n" (which)); \
		both; \
	}))

#endif
