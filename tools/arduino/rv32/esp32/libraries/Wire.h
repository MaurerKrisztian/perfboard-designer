/*
  TwoWire.h - TWI/I2C library for Arduino & Wiring
  Copyright (c) 2006 Nicholas Zambetti.  All right reserved.

  This library is free software; you can redistribute it and/or
  modify it under the terms of the GNU Lesser General Public
  License as published by the Free Software Foundation; either
  version 2.1 of the License, or (at your option) any later version.

  This library is distributed in the hope that it will be useful,
  but WITHOUT ANY WARRANTY; without even the implied warranty of
  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU
  Lesser General Public License for more details.

  You should have received a copy of the GNU Lesser General Public
  License along with this library; if not, write to the Free Software
  Foundation, Inc., 51 Franklin St, Fifth Floor, Boston, MA  02110-1301  USA

  Modified 2012 by Todd Krein (todd@krein.org) to implement repeated starts
  Modified December 2014 by Ivan Grokhotkov (ivan@esp8266.com) - esp8266 support
  Modified April 2015 by Hrsto Gochkov (ficeto@ficeto.com) - alternative esp8266 support
  Modified November 2017 by Chuck Todd <stickbreaker on GitHub> to use ISR and increase stability.
  Modified Nov 2021 by Hristo Gochkov <Me-No-Dev> to support ESP-IDF API
  Modified 2026 for Perfboard Designer's simulated chip
*/
#ifndef TwoWire_h
#define TwoWire_h

#include <functional>
#include "Arduino.h"
#include "Stream.h"

#define WIRE_HAS_BUFFER_SIZE 1
#define WIRE_HAS_END 1
#ifndef I2C_BUFFER_LENGTH
#define I2C_BUFFER_LENGTH 128
#endif

class TwoWire : public Stream {
public:
  typedef std::function<void(void)> RequestCb;
  typedef std::function<void(int)> ReceiveCb;
  TwoWire(uint8_t bus);
  ~TwoWire();

  // Before begin(), so that a library that calls it without any uses these.
  bool setPins(int sda, int scl);
  bool begin(int sda, int scl, uint32_t frequency = 0);
  bool begin(uint8_t address, int sda, int scl, uint32_t frequency);
  bool begin() { return begin(-1, -1, (uint32_t)0); }
  bool begin(uint8_t address) { return begin(address, -1, -1, 0); }
  bool begin(int address) { return begin((uint8_t)address, -1, -1, 0); }
  bool end();

  size_t setBufferSize(size_t size);
  void setTimeOut(uint16_t milliseconds);
  uint16_t getTimeOut();
  bool setClock(uint32_t frequency);
  uint32_t getClock();

  void beginTransmission(uint8_t address);
  void beginTransmission(uint16_t address) { beginTransmission((uint8_t)address); }
  void beginTransmission(int address) { beginTransmission((uint8_t)address); }
  uint8_t endTransmission(bool stop);
  uint8_t endTransmission(void) { return endTransmission(true); }

  size_t requestFrom(uint8_t address, size_t size, bool stop);
  size_t requestFrom(uint16_t address, size_t size, bool stop) { return requestFrom((uint8_t)address, size, stop); }
  uint8_t requestFrom(uint16_t address, uint8_t size, bool stop) { return requestFrom((uint8_t)address, (size_t)size, stop); }
  uint8_t requestFrom(uint16_t address, uint8_t size, uint8_t stop) { return requestFrom((uint8_t)address, (size_t)size, stop != 0); }
  uint8_t requestFrom(uint8_t address, uint8_t size, uint8_t stop) { return requestFrom(address, (size_t)size, stop != 0); }
  uint8_t requestFrom(uint16_t address, uint8_t size) { return requestFrom((uint8_t)address, (size_t)size, true); }
  uint8_t requestFrom(uint8_t address, uint8_t size) { return requestFrom(address, (size_t)size, true); }
  uint8_t requestFrom(int address, int size, int stop) { return requestFrom((uint8_t)address, (size_t)size, stop != 0); }
  uint8_t requestFrom(int address, int size) { return requestFrom((uint8_t)address, (size_t)size, true); }

  size_t write(uint8_t data) override;
  size_t write(const uint8_t *data, size_t size) override;
  int available(void) override;
  int read(void) override;
  int peek(void) override;
  void flush(void) override;
  size_t write(const char *text) { return write((const uint8_t *)text, strlen(text)); }
  size_t write(unsigned long n) { return write((uint8_t)n); }
  size_t write(long n) { return write((uint8_t)n); }
  size_t write(unsigned int n) { return write((uint8_t)n); }
  size_t write(int n) { return write((uint8_t)n); }

  void onReceive(const ReceiveCb &function);
  void onRequest(const RequestCb &function);
  size_t slaveWrite(const uint8_t *data, size_t size);

private:
  uint8_t number;
  int8_t data = -1, clock = -1;
  uint32_t speed = 100000;
  uint16_t patience = 50;
  bool begun = false, slave = false, asked = false;
  uint8_t address = 0;
  size_t room = I2C_BUFFER_LENGTH;
  uint8_t *in = NULL, *out = NULL;
  size_t inLength = 0, inAt = 0, outLength = 0;
  bool lost = false;
  SemaphoreHandle_t lock = NULL;
  ReceiveCb received;
  RequestCb requested;
  bool start(int sda, int scl, uint32_t frequency);
  void hold();
  void letGo();
  uint8_t go(uint8_t to, bool reads, uint8_t *bytes, size_t size, bool stop, size_t *count);
  static void listen(int which);
};

extern TwoWire Wire;
#if SOC_I2C_NUM > 1
extern TwoWire Wire1;
#endif

#endif
