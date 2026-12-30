#include <stdint.h>
#include <stdio.h>
#include <string.h>
// Asks a 32-bit board's chip for what a sketch would, by the numbers in src/emulator/rv32/calls.ts.
static int call(int which, int a, int b, int c, int d, int e, int f) {
  register int a0 asm("a0") = a; register int a1 asm("a1") = b; register int a2 asm("a2") = c; register int a3 asm("a3") = d;
  register int a4 asm("a4") = e; register int a5 asm("a5") = f; register int a7 asm("a7") = which;
  asm volatile("ecall" : "+r"(a0), "+r"(a1) : "r"(a2), "r"(a3), "r"(a4), "r"(a5), "r"(a7) : "memory");
  return a0;
}
static void rates(int which, int a, int b, int c, double first, double second) {
  register int a0 asm("a0") = a; register int a1 asm("a1") = b; register int a2 asm("a2") = c; register int a7 asm("a7") = which;
  register double fa0 asm("fa0") = first; register double fa1 asm("fa1") = second;
  asm volatile("ecall" : "+r"(a0), "+r"(a1) : "r"(a2), "r"(a7), "f"(fa0), "f"(fa1) : "memory");
}
static uint64_t micros(void) {
  register unsigned a0 asm("a0"); register unsigned a1 asm("a1"); register int a7 asm("a7") = 1;
  asm volatile("ecall" : "=r"(a0), "=r"(a1) : "r"(a7));
  return (uint64_t)a1 << 32 | a0;
}
static void until(uint64_t time) { while (micros() < time) call(2, (int)time, (int)(time >> 32), 0, 0, 0, 0); }
static void finished(int job) { while (!call(4, job, 0, 0, 0, 0, 0)); }
static void say(const char *text) { call(42, 0, (int)text, strlen(text), 0, 0, 0); finished(16); }
static volatile int edges, ticks;
static unsigned *interrupt(int number, unsigned *frame) {
  if (number == 5) edges++;
  if (number == 64) ticks++;
  return frame;
}
int main(void) {
  char line[80];
  unsigned char out[3] = {1, 0xa5, 0x7e}, in[3] = {0, 0, 0};
  call(11, (int)interrupt, 0, 0, 0, 0, 0);
  call(20, 2, 1, 0, 0, 0, 0);
  call(23, 5, 3, 0, 0, 0, 0);
  call(40, 0, 115200, 8, -1, -1, 0);
  rates(24, 4, 64, 256, 1000.0, 0.0);
  rates(70, 0, 1, 0, 1000.0, 1000.0);
  call(10, 1, 0, 0, 0, 0, 0);
  uint64_t time = micros();
  for (int i = 0; i < 5; i++) {
    call(21, 2, 1, 0, 0, 0, 0); until(time += 10000);
    call(21, 2, 0, 0, 0, 0, 0); until(time += 10000);
  }
  sprintf(line, "%d edges, %d ticks, %d of 65536\n", edges, ticks, call(28, 34, 0, 0, 0, 0, 0)); say(line);
  call(50, 0, 21, 22, 100000, 0, 0); call(53, 0, 0x3c, 0, (int)out, 1, 1); finished(2);
  sprintf(line, "I2C %d\n", call(54, 0, 0, 0, 0, 0, 0)); say(line);
  call(60, 0, 18, 19, 23, 0, 0); call(62, 0, 8000000, 0, 0, 0, 0); call(63, 0, (int)out, (int)in, 3, 0, 0); finished(4);
  sprintf(line, "SPI %x %x %x\n", in[0], in[1], in[2]); say(line);
  for (;;) until(time += 1000000);
}
