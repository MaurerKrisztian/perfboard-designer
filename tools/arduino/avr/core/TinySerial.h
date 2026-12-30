/*
  TinySerial.h - Serial for the chips without a serial port: sent bit by bit, as ATTinyCore does.
  Part of the Arduino AVR core as PCB Perfboard Designer builds it (tools/arduino/README.md).

  This library is free software; you can redistribute it and/or modify it under the terms of the GNU
  Lesser General Public License as published by the Free Software Foundation; either version 2.1 of the
  License, or (at your option) any later version. It comes without any warranty.
*/

#ifndef TinySerial_h
#define TinySerial_h

#include "Stream.h"

class TinySerial : public Stream {
	uint16_t wait;
	int next;
public:
	TinySerial() : wait(0), next(-1) {}
	void begin(unsigned long baud);
	void begin(unsigned long baud, uint8_t) { begin(baud); }
	void end() { wait = 0; }
	virtual int available();
	virtual int peek();
	virtual int read();
	virtual int availableForWrite() { return 1; }
	virtual void flush() {}
	virtual size_t write(uint8_t c);
	inline size_t write(unsigned long n) { return write((uint8_t)n); }
	inline size_t write(long n) { return write((uint8_t)n); }
	inline size_t write(unsigned int n) { return write((uint8_t)n); }
	inline size_t write(int n) { return write((uint8_t)n); }
	using Print::write;
	operator bool() { return true; }
};

extern TinySerial Serial;

#endif
