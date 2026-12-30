/*
  USBSerial.cpp - Serial over the chip's own USB plug, straight to the simulator's serial monitor.
  Part of the Arduino AVR core as PCB Perfboard Designer builds it (tools/arduino/README.md): it stands
  in for USBCore.cpp, CDC.cpp and PluggableUSB.cpp, whose other end would be a computer's USB port.

  This library is free software; you can redistribute it and/or modify it under the terms of the GNU
  Lesser General Public License as published by the Free Software Foundation; either version 2.1 of the
  License, or (at your option) any later version. It comes without any warranty.
*/

#include "USBAPI.h"
#include "SimulatorCalls.h"

#if defined(USBCON)

USBDevice_::USBDevice_() {}
void USBDevice_::attach() {}
void USBDevice_::detach() {}
void USBDevice_::poll() {}
bool USBDevice_::configured() { return true; }
bool USBDevice_::wakeupHost() { return false; }
bool USBDevice_::isSuspended() { return false; }
USBDevice_ USBDevice;

void Serial_::begin(unsigned long) { peek_buffer = -1; }
void Serial_::begin(unsigned long, uint8_t) { peek_buffer = -1; }
void Serial_::end(void) {}

int Serial_::available(void) {
	return (peek_buffer >= 0) + (int)SIMULATOR_CALL(SIMULATOR_AVAILABLE, 0);
}

int Serial_::peek(void) {
	if (peek_buffer < 0) peek_buffer = (int)SIMULATOR_CALL(SIMULATOR_READ, 0);
	return peek_buffer;
}

int Serial_::read(void) {
	if (peek_buffer >= 0) {
		int c = peek_buffer;
		peek_buffer = -1;
		return c;
	}
	return (int)SIMULATOR_CALL(SIMULATOR_READ, 0);
}

int Serial_::availableForWrite(void) { return USB_EP_SIZE - 1; }
void Serial_::flush(void) {}

size_t Serial_::write(uint8_t c) {
	SIMULATOR_CALL(SIMULATOR_WRITE, c);
	return 1;
}

size_t Serial_::write(const uint8_t *buffer, size_t size) {
	for (size_t i = 0; i < size; i++) SIMULATOR_CALL(SIMULATOR_WRITE, buffer[i]);
	return size;
}

// Someone is always listening.
Serial_::operator bool() { return true; }

int32_t Serial_::readBreak() { return -1; }
uint32_t Serial_::baud() { return 9600; }
uint8_t Serial_::stopbits() { return ONE_STOP_BIT; }
uint8_t Serial_::paritytype() { return NO_PARITY; }
uint8_t Serial_::numbits() { return 8; }
bool Serial_::dtr() { return true; }
bool Serial_::rts() { return true; }

Serial_ Serial;

#endif
