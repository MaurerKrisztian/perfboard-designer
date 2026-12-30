/*
  pins_arduino.h - The pins of an ATtiny85, numbered as its port is (PB0 to PB5 are 0 to 5).

  Its analog inputs are A0 (PB5, which is its reset pin), A1 (PB2), A2 (PB4) and A3 (PB3).
  Part of the Arduino AVR core as PCB Perfboard Designer builds it (tools/arduino/README.md).

  This library is free software; you can redistribute it and/or modify it under the terms of the GNU
  Lesser General Public License as published by the Free Software Foundation; either version 2.1 of the
  License, or (at your option) any later version. It comes without any warranty.
*/

#ifndef Pins_Arduino_h
#define Pins_Arduino_h

#include <avr/pgmspace.h>

#define NUM_DIGITAL_PINS            6
#define NUM_ANALOG_INPUTS           4
#define analogInputToDigitalPin(p)  ((p) == 0 ? 5 : (p) == 1 ? 2 : (p) == 2 ? 4 : (p) == 3 ? 3 : -1)
#define digitalPinHasPWM(p)         ((p) == 0 || (p) == 1 || (p) == 4)

#define PIN_PB0 0
#define PIN_PB1 1
#define PIN_PB2 2
#define PIN_PB3 3
#define PIN_PB4 4
#define PIN_PB5 5

#define PIN_A0 6
#define PIN_A1 7
#define PIN_A2 8
#define PIN_A3 9
static const uint8_t A0 = PIN_A0;
static const uint8_t A1 = PIN_A1;
static const uint8_t A2 = PIN_A2;
static const uint8_t A3 = PIN_A3;
// analogRead(A2) and analogRead(2) are the same.
#define analogPinToChannel(p)       ((p) < 6 ? (p) : (p) - 6)

#define PIN_WIRE_SDA 0
#define PIN_WIRE_SCL 2
static const uint8_t SDA = PIN_WIRE_SDA;
static const uint8_t SCL = PIN_WIRE_SCL;
#define PIN_SPI_MOSI 0
#define PIN_SPI_MISO 1
#define PIN_SPI_SCK 2
#define PIN_SPI_SS 3
static const uint8_t MOSI = PIN_SPI_MOSI;
static const uint8_t MISO = PIN_SPI_MISO;
static const uint8_t SCK = PIN_SPI_SCK;
static const uint8_t SS = PIN_SPI_SS;

#define LED_BUILTIN 1

#define digitalPinToPCICR(p)        ((p) <= 5 ? (&GIMSK) : ((uint8_t *)0))
#define digitalPinToPCICRbit(p)     5
#define digitalPinToPCMSK(p)        ((p) <= 5 ? (&PCMSK) : ((uint8_t *)0))
#define digitalPinToPCMSKbit(p)     (p)
#define digitalPinToInterrupt(p)    ((p) == 2 ? 0 : NOT_AN_INTERRUPT)

#define TINY_SERIAL_PORT PORTB
#define TINY_SERIAL_DDR DDRB
#define TINY_SERIAL_BIT 0

#ifdef ARDUINO_MAIN

const uint16_t PROGMEM port_to_mode_PGM[] = {
	NOT_A_PORT,
	NOT_A_PORT,
	(uint16_t) &DDRB,
};

const uint16_t PROGMEM port_to_output_PGM[] = {
	NOT_A_PORT,
	NOT_A_PORT,
	(uint16_t) &PORTB,
};

const uint16_t PROGMEM port_to_input_PGM[] = {
	NOT_A_PORT,
	NOT_A_PORT,
	(uint16_t) &PINB,
};

const uint8_t PROGMEM digital_pin_to_port_PGM[] = {
	PB, /* 0: PB0 */
	PB, /* 1: PB1 */
	PB, /* 2: PB2 */
	PB, /* 3: PB3 */
	PB, /* 4: PB4 */
	PB, /* 5: PB5 */
	PB, /* 6: PB5 */
	PB, /* 7: PB2 */
	PB, /* 8: PB4 */
	PB, /* 9: PB3 */
};

const uint8_t PROGMEM digital_pin_to_bit_mask_PGM[] = {
	_BV(0),
	_BV(1),
	_BV(2),
	_BV(3),
	_BV(4),
	_BV(5),
	_BV(5),
	_BV(2),
	_BV(4),
	_BV(3),
};

const uint8_t PROGMEM digital_pin_to_timer_PGM[] = {
	TIMER0A,
	TIMER0B,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	TIMER1B,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	TIMER1B,
	NOT_ON_TIMER,
};

#endif

#endif
