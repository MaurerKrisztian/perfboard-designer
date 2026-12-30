/*
  pins_arduino.h - The pins of an ATtiny84, numbered as ATTinyCore does: PA0 to PA7 are 0 to 7, PB2, PB1 and PB0 are 8, 9 and 10.

  Its analog inputs A0 to A7 are PA0 to PA7.
  Part of the Arduino AVR core as PCB Perfboard Designer builds it (tools/arduino/README.md).

  This library is free software; you can redistribute it and/or modify it under the terms of the GNU
  Lesser General Public License as published by the Free Software Foundation; either version 2.1 of the
  License, or (at your option) any later version. It comes without any warranty.
*/

#ifndef Pins_Arduino_h
#define Pins_Arduino_h

#include <avr/pgmspace.h>

#define NUM_DIGITAL_PINS            12
#define NUM_ANALOG_INPUTS           8
#define analogInputToDigitalPin(p)  ((p) < 8 ? (p) : -1)
#define digitalPinHasPWM(p)         ((p) == 5 || (p) == 6 || (p) == 7 || (p) == 8)

#define PIN_PA0 0
#define PIN_PA1 1
#define PIN_PA2 2
#define PIN_PA3 3
#define PIN_PA4 4
#define PIN_PA5 5
#define PIN_PA6 6
#define PIN_PA7 7
#define PIN_PB2 8
#define PIN_PB1 9
#define PIN_PB0 10
#define PIN_PB3 11

#define PIN_A0 0
#define PIN_A1 1
#define PIN_A2 2
#define PIN_A3 3
#define PIN_A4 4
#define PIN_A5 5
#define PIN_A6 6
#define PIN_A7 7
static const uint8_t A0 = PIN_A0;
static const uint8_t A1 = PIN_A1;
static const uint8_t A2 = PIN_A2;
static const uint8_t A3 = PIN_A3;
static const uint8_t A4 = PIN_A4;
static const uint8_t A5 = PIN_A5;
static const uint8_t A6 = PIN_A6;
static const uint8_t A7 = PIN_A7;
#define analogPinToChannel(p)       (p)

#define PIN_WIRE_SDA 6
#define PIN_WIRE_SCL 4
static const uint8_t SDA = PIN_WIRE_SDA;
static const uint8_t SCL = PIN_WIRE_SCL;
#define PIN_SPI_MOSI 6
#define PIN_SPI_MISO 5
#define PIN_SPI_SCK 4
#define PIN_SPI_SS 3
static const uint8_t MOSI = PIN_SPI_MOSI;
static const uint8_t MISO = PIN_SPI_MISO;
static const uint8_t SCK = PIN_SPI_SCK;
static const uint8_t SS = PIN_SPI_SS;

#define LED_BUILTIN 8

#define digitalPinToPCICR(p)        ((p) <= 11 ? (&GIMSK) : ((uint8_t *)0))
#define digitalPinToPCICRbit(p)     ((p) <= 7 ? 4 : 5)
#define digitalPinToPCMSK(p)        ((p) <= 7 ? (&PCMSK0) : (p) <= 11 ? (&PCMSK1) : ((uint8_t *)0))
#define digitalPinToPCMSKbit(p)     ((p) <= 7 ? (p) : (p) <= 10 ? 10 - (p) : 3)
#define digitalPinToInterrupt(p)    ((p) == 8 ? 0 : NOT_AN_INTERRUPT)

#define TINY_SERIAL_PORT PORTA
#define TINY_SERIAL_DDR DDRA
#define TINY_SERIAL_BIT 1

#ifdef ARDUINO_MAIN

const uint16_t PROGMEM port_to_mode_PGM[] = {
	NOT_A_PORT,
	(uint16_t) &DDRA,
	(uint16_t) &DDRB,
};

const uint16_t PROGMEM port_to_output_PGM[] = {
	NOT_A_PORT,
	(uint16_t) &PORTA,
	(uint16_t) &PORTB,
};

const uint16_t PROGMEM port_to_input_PGM[] = {
	NOT_A_PORT,
	(uint16_t) &PINA,
	(uint16_t) &PINB,
};

const uint8_t PROGMEM digital_pin_to_port_PGM[] = {
	PA, /* 0: PA0 */
	PA, /* 1: PA1 */
	PA, /* 2: PA2 */
	PA, /* 3: PA3 */
	PA, /* 4: PA4 */
	PA, /* 5: PA5 */
	PA, /* 6: PA6 */
	PA, /* 7: PA7 */
	PB, /* 8: PB2 */
	PB, /* 9: PB1 */
	PB, /* 10: PB0 */
	PB, /* 11: PB3 */
};

const uint8_t PROGMEM digital_pin_to_bit_mask_PGM[] = {
	_BV(0),
	_BV(1),
	_BV(2),
	_BV(3),
	_BV(4),
	_BV(5),
	_BV(6),
	_BV(7),
	_BV(2),
	_BV(1),
	_BV(0),
	_BV(3),
};

const uint8_t PROGMEM digital_pin_to_timer_PGM[] = {
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	TIMER1B,
	TIMER1A,
	TIMER0B,
	TIMER0A,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
	NOT_ON_TIMER,
};

#endif

#endif
