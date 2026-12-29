#include "Wire.h"
#include "core.h"
#include "variant.h"

static TwoWire *slaves[2];

TwoWire::TwoWire(uint8_t bus) : number(bus & 1) {}
TwoWire::~TwoWire() { end(); }

bool TwoWire::setPins(int sda, int scl) {
  if (begun) return false;
  if (sda >= 0) data = sda;
  if (scl >= 0) clock = scl;
  return data >= 0 && clock >= 0;
}

bool TwoWire::start(int sda, int scl, uint32_t frequency) {
  if (sda >= 0) data = sda;
  if (scl >= 0) clock = scl;
  if (data < 0) data = variantWirePins[number][0];
  if (clock < 0) clock = variantWirePins[number][1];
  if (data < 0 || clock < 0) {
    log_e("no pins for Wire%d", number);
    return false;
  }
  if (frequency) speed = frequency;
  if (!lock) lock = xSemaphoreCreateRecursiveMutex();
  if (!in) in = (uint8_t *)malloc(room);
  if (!out) out = (uint8_t *)malloc(room);
  if (!in || !out) return false;
  chipCall(CHIP_WIRE_BEGIN, number, data, clock, speed, 0, 0);
  return begun = true;
}
bool TwoWire::begin(int sda, int scl, uint32_t frequency) {
  // Once more is no mistake: many libraries begin it for themselves.
  if (begun) return true;
  slave = false;
  return start(sda, scl, frequency);
}
bool TwoWire::begin(uint8_t own, int sda, int scl, uint32_t frequency) {
  if (begun) return slave;
  if (!start(sda, scl, frequency)) return false;
  slave = true;
  slaves[number] = this;
  wireListener = listen;
  chipSay(CHIP_WIRE_LISTEN, number, own);
  return true;
}
bool TwoWire::end() {
  if (begun) chipAsk(CHIP_WIRE_END, number);
  begun = slave = false;
  if (slaves[number] == this) slaves[number] = NULL;
  free(in);
  free(out);
  in = out = NULL;
  inLength = inAt = outLength = 0;
  return true;
}

size_t TwoWire::setBufferSize(size_t size) {
  if (size < 32) size = 32;
  room = size;
  if (begun) {
    in = (uint8_t *)realloc(in, room);
    out = (uint8_t *)realloc(out, room);
  }
  return room;
}
void TwoWire::setTimeOut(uint16_t milliseconds) { patience = milliseconds; }
uint16_t TwoWire::getTimeOut() { return patience; }
bool TwoWire::setClock(uint32_t frequency) {
  speed = frequency;
  if (begun) chipSay(CHIP_WIRE_SPEED, number, speed);
  return true;
}
uint32_t TwoWire::getClock() { return speed; }

// --- As master: whoever begins a transmission has the bus until it's done ---

void TwoWire::hold() {
  if (lock && xSemaphoreGetMutexHolder(lock) != xTaskGetCurrentTaskHandle()) xSemaphoreTakeRecursive(lock, portMAX_DELAY);
}
void TwoWire::letGo() {
  if (lock && xSemaphoreGetMutexHolder(lock) == xTaskGetCurrentTaskHandle()) xSemaphoreGiveRecursive(lock);
}

uint8_t TwoWire::go(uint8_t to, bool reads, uint8_t *bytes, size_t size, bool stop, size_t *count) {
  chipCall(CHIP_WIRE_GO, number, to, reads, (int32_t)bytes, size, stop);
  chipFinish(CHIP_JOB_WIRE + number);
  const uint64_t result = chipCount(CHIP_WIRE_RESULT, number);
  if (count) *count = result >> 32;
  return result;
}
void TwoWire::beginTransmission(uint8_t to) {
  if (slave) return;
  hold();
  asked = true;
  lost = false;
  address = to;
  outLength = 0;
}
uint8_t TwoWire::endTransmission(bool stop) {
  if (slave || !begun) {
    log_e("Wire%d hasn't begun as a master", number);
    letGo();
    return 4;
  }
  if (!asked) return 4;
  asked = false;
  const uint8_t result = lost ? 1 : go(address, false, out, outLength, stop, NULL);
  if (stop || result) letGo();
  return result;
}
size_t TwoWire::requestFrom(uint8_t from, size_t size, bool stop) {
  if (slave || !begun) return 0;
  hold();
  if (size > room) size = room;
  inLength = inAt = 0;
  if (size) go(from, true, in, size, stop, &inLength);
  if (stop || inLength < size) letGo();
  return inLength;
}

size_t TwoWire::write(uint8_t byte) {
  if (slave && !requested && !received) return slaveWrite(&byte, 1);
  if (!out) return 0;
  if (outLength >= room) {
    lost = true;
    return 0;
  }
  out[outLength++] = byte;
  return 1;
}
size_t TwoWire::write(const uint8_t *bytes, size_t size) {
  size_t count = 0;
  while (count < size && write(bytes[count])) count++;
  return count;
}
int TwoWire::available(void) { return inLength - inAt; }
int TwoWire::read(void) { return inAt < inLength ? in[inAt++] : -1; }
int TwoWire::peek(void) { return inAt < inLength ? in[inAt] : -1; }
void TwoWire::flush(void) { inLength = inAt = outLength = 0; }

// --- As slave ---

void TwoWire::onReceive(const ReceiveCb &function) { received = function; }
void TwoWire::onRequest(const RequestCb &function) { requested = function; }
size_t TwoWire::slaveWrite(const uint8_t *bytes, size_t size) {
  chipCall(CHIP_WIRE_GIVE, number, (int32_t)bytes, size, 0, 0, 0);
  return size;
}
// In the middle of what the sketch does: what came in is there, or the master waits for an answer.
void TwoWire::listen(int which) {
  TwoWire *wire = slaves[which & 1];
  if (!wire) return;
  wire->inLength = chipCall(CHIP_WIRE_TAKE, wire->number, (int32_t)wire->in, wire->room, 0, 0, 0);
  wire->inAt = 0;
  if (wire->inLength && wire->received) wire->received(wire->inLength);
  if (which < 2) return;
  wire->outLength = 0;
  if (wire->requested) wire->requested();
  wire->slaveWrite(wire->out, wire->outLength);
}

TwoWire Wire(0);
#if SOC_I2C_NUM > 1
TwoWire Wire1(1);
#endif
