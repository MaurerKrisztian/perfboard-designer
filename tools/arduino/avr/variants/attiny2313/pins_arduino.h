/*
  pins_arduino.h - The pins of an ATtiny2313, numbered round the chip from its pin 2, as ATTinyCore does.
  Part of the Arduino AVR core as PCB Perfboard Designer builds it (tools/arduino/README.md).

  This library is free software; you can redistribute it and/or modify it under the terms of the GNU
  Lesser General Public License as published by the Free Software Foundation; either version 2.1 of the
  License, or (at your option) any later version. It comes without any warranty.
*/

#ifndef Pins_Arduino_h
#define Pins_Arduino_h

#include <avr/pgmspace.h>

#define NUM_DIGITAL_PINS            18
#define NUM_ANALOG_INPUTS           0
#define analogInputToDigitalPin(p)  (-1)
#define digitalPinHasPWM(p)         ((p) == 7 || (p) == 11 || (p) == 12 || (p) == 13)

#define PIN_PD0 0
#define PIN_PD1 1
#define PIN_PA1 2
#define PIN_PA0 3
#define PIN_PD2 4
#define PIN_PD3 5
#define PIN_PD4 6
#define PIN_PD5 7
#define PIN_PD6 8
#define PIN_PB0 9
#define PIN_PB1 10
#define PIN_PB2 11
#define PIN_PB3 12
#define PIN_PB4 13
#define PIN_PB5 14
#define PIN_PB6 15
#define PIN_PB7 16
#define PIN_PA2 17

#define PIN_WIRE_SDA 14
#define PIN_WIRE_SCL 16
static const uint8_t SDA = PIN_WIRE_SDA;
static const uint8_t SCL = PIN_WIRE_SCL;
#define PIN_SPI_MOSI 14
#define PIN_SPI_MISO 15
#define PIN_SPI_SCK 16
#define PIN_SPI_SS 13
static const uint8_t MOSI = PIN_SPI_MOSI;
static const uint8_t MISO = PIN_SPI_MISO;
static const uint8_t SCK = PIN_SPI_SCK;
static const uint8_t SS = PIN_SPI_SS;

#define LED_BUILTIN 8

#define digitalPinToPCICR(p)        ((p) >= 9 && (p) <= 16 ? (&GIMSK) : ((uint8_t *)0))
#define digitalPinToPCICRbit(p)     5
#define digitalPinToPCMSK(p)        ((p) >= 9 && (p) <= 16 ? (&PCMSK) : ((uint8_t *)0))
#define digitalPinToPCMSKbit(p)     ((p) - 9)
#define digitalPinToInterrupt(p)    ((p) == 4 ? 0 : ((p) == 5 ? 1 : NOT_AN_INTERRUPT))

#ifdef ARDUINO_MAIN

const uint16_t PROGMEM port_to_mode_PGM[] = {
	NOT_A_PORT,
	(uint16_t) &DDRA,
	(uint16_t) &DDRB,
	NOT_A_PORT,
	(uint16_t) &DDRD,
};

const uint16_t PROGMEM port_to_output_PGM[] = {
	NOT_A_PORT,
	(uint16_t) &PORTA,
	(uint16_t) &PORTB,
	NOT_A_PORT,
	(uint16_t) &PORTD,
};

const uint16_t PROGMEM port_to_input_PGM[] = {
	NOT_A_PORT,
	(uint16_t) &PINA,
	(uint16_t) &PINB,
	NOT_A_PORT,
	(uint16_t) &PIND,
};

const uint8_t PROGMEM digital_pin_to_port_PGM[] = {
	PD, /* 0: PD0 */
	PD, /* 1: PD1 */
	PA, /* 2: PA1 */
	PA, /* 3: PA0 */
	PD, /* 4: PD2 */
	PD, /* 5: PD3 */
	PD, /* 6: PD4 */
	PD, /* 7: PD5 */
	PD, /* 8: PD6 */
	PB, /* 9: PB0 */
	PB, /* 10: PB1 */
	PB, /* 11: PB2 */
	PB, /* 12: PB3 */
	PB, /* 13: PB4 */
	PB, /* 14: PB5 */
	PB, /* 15: PB6 */
	PB, /* 16: PB7 */
	PA, /* 17: PA2 */
};

const uint8_t PROGMEM digital_pin_to_bit_mask_PGM[] = {
	_BV(0),
	_BV(1),
	_BV(1),
	_BV(0),
	_BV(2),
	_BV(3),
	_BV(4),
	_BV(5),
	_BV(6),
	_BV(0),
	_BV(1),
	_BV(2),
	_BV(3),
	_BV(4),
	_BV(5),
	_BV(6),
	_BV(7),
	_BV(2),
};

const uint8_t PROGMEM digital_pin_to_timer_PGM[] = {
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	TIMER0B,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	TIMER0A,
	TIMER1A,
	TIMER1B,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
};

#endif

#endif
