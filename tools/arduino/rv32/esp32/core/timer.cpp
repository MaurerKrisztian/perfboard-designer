// The chip's own timers, four of them (two on the C3): a sketch's functions called as an interrupt.
#include "Arduino.h"
#include "core.h"

struct hw_timer_s {
  bool used, running, ringing, again;
  // How long a tick is, in microseconds, and what it counted when it was last set, and when that was.
  double tick;
  bool up;
  uint64_t count, since;
  uint64_t alarm;
  void (*call)(void);
  void (*with)(void *);
  void *arg;
};
static const int COUNT = SOC_CPU_CORES_NUM == 1 ? 2 : 4;
static hw_timer_t timers[4];

static uint64_t counted(const hw_timer_t *timer) {
  if (!timer->running) return timer->count;
  const uint64_t gone = (uint64_t)((chipMicros() - timer->since) / timer->tick);
  return timer->up ? timer->count + gone : timer->count - gone;
}
static void settle(hw_timer_t *timer) {
  timer->count = counted(timer);
  timer->since = chipMicros();
}
static void ring(hw_timer_t *timer) {
  const int index = timer - timers;
  if (!timer->running || !timer->ringing) {
    chipRates(CHIP_TIMER, index, 0, 0, 0, 0);
    return;
  }
  settle(timer);
  const double left = ((double)timer->alarm - (double)timer->count) * (timer->up ? 1 : -1) * timer->tick;
  chipRates(CHIP_TIMER, index, 1, 0, left > 0 ? left : 0, timer->again ? timer->alarm * timer->tick : 0);
}

void timerInterrupt(int index) {
  if (index >= COUNT) return;
  hw_timer_t *timer = &timers[index];
  if (!timer->used) return;
  // It starts again from nothing, or goes on past it.
  if (timer->again) {
    timer->count = 0;
    timer->since = chipMicros();
  } else timer->ringing = false;
  if (timer->call) timer->call();
  else if (timer->with) timer->with(timer->arg);
}

static hw_timer_t *begin(int index, double tick, bool up) {
  if (index < 0 || index >= COUNT) return nullptr;
  hw_timer_t *timer = &timers[index];
  *timer = {};
  timer->used = timer->running = true;
  timer->tick = tick;
  timer->up = up;
  timer->since = chipMicros();
  return timer;
}
hw_timer_t *timerBegin(uint8_t number, uint16_t divider, bool up) { return divider < 2 ? nullptr : begin(number, divider / 80.0, up); }
hw_timer_t *timerBegin(uint32_t frequency) {
  if (!frequency || frequency > 40000000) return nullptr;
  for (int i = 0; i < COUNT; i++) if (!timers[i].used) return begin(i, 1e6 / frequency, true);
  return nullptr;
}
void timerAttachInterrupt(hw_timer_t *timer, void (*call)(void), bool) {
  if (!timer) return;
  timer->call = call;
  timer->with = nullptr;
}
void timerAttachInterruptArg(hw_timer_t *timer, void (*call)(void *), void *arg) {
  if (!timer) return;
  timer->call = nullptr;
  timer->with = call;
  timer->arg = arg;
}
extern "C" {
void timerEnd(hw_timer_t *timer) {
  if (!timer) return;
  timer->running = timer->used = false;
  ring(timer);
}
void timerAlarmWrite(hw_timer_t *timer, uint64_t value, bool again) {
  if (!timer) return;
  timer->alarm = value;
  timer->again = again;
  if (timer->ringing) ring(timer);
}
void timerAlarmEnable(hw_timer_t *timer) {
  if (!timer) return;
  timer->ringing = true;
  ring(timer);
}
void timerAlarm(hw_timer_t *timer, uint64_t value, bool again, uint64_t) {
  if (!timer) return;
  timer->alarm = value;
  timer->again = again;
  timerAlarmEnable(timer);
}
void timerAlarmDisable(hw_timer_t *timer) {
  if (!timer) return;
  timer->ringing = false;
  ring(timer);
}
bool timerAlarmEnabled(hw_timer_t *timer) { return timer && timer->ringing; }
uint64_t timerAlarmRead(hw_timer_t *timer) { return timer ? timer->alarm : 0; }
void timerDetachInterrupt(hw_timer_t *timer) { if (timer) timer->call = nullptr, timer->with = nullptr; }
void timerStart(hw_timer_t *timer) {
  if (!timer || timer->running) return;
  timer->since = chipMicros();
  timer->running = true;
  ring(timer);
}
void timerStop(hw_timer_t *timer) {
  if (!timer || !timer->running) return;
  settle(timer);
  timer->running = false;
  ring(timer);
}
void timerWrite(hw_timer_t *timer, uint64_t value) {
  if (!timer) return;
  timer->count = value;
  timer->since = chipMicros();
  ring(timer);
}
void timerRestart(hw_timer_t *timer) { timerWrite(timer, 0); }
bool timerStarted(hw_timer_t *timer) { return timer && timer->running; }
uint64_t timerRead(hw_timer_t *timer) { return timer ? counted(timer) : 0; }
uint64_t timerReadMicros(hw_timer_t *timer) { return timer ? (uint64_t)(counted(timer) * timer->tick) : 0; }
uint64_t timerReadMilis(hw_timer_t *timer) { return timerReadMicros(timer) / 1000; }
double timerReadSeconds(hw_timer_t *timer) { return timerReadMicros(timer) / 1e6; }
uint32_t timerGetFrequency(hw_timer_t *timer) { return timer ? (uint32_t)(1e6 / timer->tick + 0.5) : 0; }
}
