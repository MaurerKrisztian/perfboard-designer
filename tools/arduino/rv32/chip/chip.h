// What a program on a 32-bit board asks its simulated chip for. The numbers are src/emulator/rv32/calls.ts's:
// change the two together. Each is an ECALL with its number in a7: what about goes in a0 and on, the answer
// comes back in a0 and a1.
#pragma once
#include <stdint.h>
#include <stddef.h>

enum {
  CHIP_MICROS = 1, CHIP_SLEEP_UNTIL, CHIP_ROUND, CHIP_WAIT, CHIP_DATE,
  CHIP_INTERRUPTS = 10, CHIP_HANDLER, CHIP_RAISE, CHIP_HEAP, CHIP_RESTART, CHIP_CAUSE, CHIP_STOP, CHIP_DEEP_SLEEP, CHIP_UNIQUE,
  CHIP_PIN_MODE = 20, CHIP_PIN_WRITE, CHIP_PIN_READ, CHIP_PIN_WATCH, CHIP_PWM, CHIP_PWM_STOP, CHIP_PULSE, CHIP_PULSE_LENGTH, CHIP_ANALOG, CHIP_DAC, CHIP_WAVE,
  CHIP_SERIAL_BEGIN = 40, CHIP_SERIAL_END, CHIP_SERIAL_WRITE, CHIP_SERIAL_ROOM, CHIP_SERIAL_AVAILABLE, CHIP_SERIAL_READ, CHIP_SERIAL_PEEK,
  CHIP_WIRE_BEGIN = 50, CHIP_WIRE_END, CHIP_WIRE_SPEED, CHIP_WIRE_GO, CHIP_WIRE_RESULT, CHIP_WIRE_LISTEN, CHIP_WIRE_TAKE, CHIP_WIRE_GIVE,
  CHIP_SPI_BEGIN = 60, CHIP_SPI_END, CHIP_SPI_MODE, CHIP_SPI_GO,
  CHIP_TIMER = 70, CHIP_STORE_READ, CHIP_STORE_WRITE,
  CHIP_NET_ON = 80, CHIP_NET_LISTEN, CHIP_NET_ACCEPT, CHIP_NET_AVAILABLE, CHIP_NET_READ, CHIP_NET_WRITE, CHIP_NET_CLOSE, CHIP_NET_OUT,
};

// What it can wait for (CHIP_WAIT).
enum {CHIP_JOB_PULSE = 0, CHIP_JOB_WAVE = 1, CHIP_JOB_WIRE = 2, CHIP_JOB_SPI = 4, CHIP_JOB_ROOM = 8, CHIP_JOB_SENT = 16};
// Its interrupts, by number: those of the pins are the first 64.
enum {CHIP_IRQ_TIMER = 64, CHIP_IRQ_RECEIVED = 100, CHIP_IRQ_REQUESTED = 102, CHIP_IRQ_TASK = 112};
// What a pin is made.
enum {CHIP_INPUT, CHIP_OUTPUT, CHIP_PULL_UP, CHIP_PULL_DOWN, CHIP_OPEN_DRAIN, CHIP_OPEN_DRAIN_UP};
// Why it started.
enum {CHIP_BY_SUPPLY, CHIP_BY_PIN, CHIP_BY_PROGRAM, CHIP_BY_WATCHDOG, CHIP_BY_CRASH, CHIP_BY_SLEEP};

// What an interrupt leaves on the stack of what it interrupted, in words: where that was, its registers x1 to
// x31, and those for numbers with a point in them. The interrupt's function returns the one to go on with.
#define CHIP_FRAME_WORDS 100

static inline __attribute__((always_inline)) int32_t chipCall(int which, int32_t a, int32_t b, int32_t c, int32_t d, int32_t e, int32_t f) {
  register int32_t a0 __asm__("a0") = a;
  register int32_t a1 __asm__("a1") = b;
  register int32_t a2 __asm__("a2") = c;
  register int32_t a3 __asm__("a3") = d;
  register int32_t a4 __asm__("a4") = e;
  register int32_t a5 __asm__("a5") = f;
  register int32_t a7 __asm__("a7") = which;
  __asm__ volatile("ecall" : "+r"(a0), "+r"(a1) : "r"(a2), "r"(a3), "r"(a4), "r"(a5), "r"(a7) : "memory");
  return a0;
}
// One with an answer of 64 bits.
static inline __attribute__((always_inline)) uint64_t chipCount(int which, int32_t a) {
  register uint32_t a0 __asm__("a0") = a;
  register uint32_t a1 __asm__("a1") = 0;
  register int32_t a7 __asm__("a7") = which;
  __asm__ volatile("ecall" : "+r"(a0), "+r"(a1) : "r"(a7) : "memory");
  return (uint64_t)a1 << 32 | a0;
}
// One with numbers with a point in them.
static inline __attribute__((always_inline)) void chipRates(int which, int32_t a, int32_t b, int32_t c, double first, double second) {
  register int32_t a0 __asm__("a0") = a;
  register int32_t a1 __asm__("a1") = b;
  register int32_t a2 __asm__("a2") = c;
  register int32_t a7 __asm__("a7") = which;
  register double fa0 __asm__("fa0") = first;
  register double fa1 __asm__("fa1") = second;
  __asm__ volatile("ecall" : "+r"(a0), "+r"(a1) : "r"(a2), "r"(a7), "f"(fa0), "f"(fa1) : "memory");
}

#define chipDo(which) chipCall(which, 0, 0, 0, 0, 0, 0)
#define chipAsk(which, a) chipCall(which, (int32_t)(a), 0, 0, 0, 0, 0)
#define chipSay(which, a, b) chipCall(which, (int32_t)(a), (int32_t)(b), 0, 0, 0, 0)

static inline uint64_t chipMicros(void) { return chipCount(CHIP_MICROS, 0); }
static inline void chipSleepUntil(uint64_t micros) { chipSay(CHIP_SLEEP_UNTIL, micros, micros >> 32); }
static inline int chipInterrupts(int on) { return chipAsk(CHIP_INTERRUPTS, on); }
static inline void chipFinish(int job) { while (!chipAsk(CHIP_WAIT, job)) { } }
