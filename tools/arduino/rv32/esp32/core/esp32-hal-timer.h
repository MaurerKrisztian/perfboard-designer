// The chip's own timers. Version 2: timerBegin(number, divider, up), timerAlarmWrite() and timerAlarmEnable().
// Version 3: timerBegin(frequency) and timerAlarm(). Both work.
#pragma once
#include <stdint.h>
#include <stdbool.h>
struct hw_timer_s;
typedef struct hw_timer_s hw_timer_t;
#ifdef __cplusplus
hw_timer_t *timerBegin(uint8_t num, uint16_t divider, bool countUp = true);
hw_timer_t *timerBegin(uint32_t frequency);
void timerAttachInterrupt(hw_timer_t *timer, void (*fn)(void), bool edge = false);
void timerAttachInterruptArg(hw_timer_t *timer, void (*fn)(void *), void *arg);
extern "C" {
#endif
void timerEnd(hw_timer_t *timer);
void timerAlarm(hw_timer_t *timer, uint64_t alarm_value, bool autoreload, uint64_t reload_count);
void timerDetachInterrupt(hw_timer_t *timer);
void timerStart(hw_timer_t *timer);
void timerStop(hw_timer_t *timer);
void timerRestart(hw_timer_t *timer);
void timerWrite(hw_timer_t *timer, uint64_t val);
bool timerStarted(hw_timer_t *timer);
void timerAlarmWrite(hw_timer_t *timer, uint64_t alarm_value, bool autoreload);
void timerAlarmEnable(hw_timer_t *timer);
void timerAlarmDisable(hw_timer_t *timer);
bool timerAlarmEnabled(hw_timer_t *timer);
uint64_t timerAlarmRead(hw_timer_t *timer);
uint64_t timerRead(hw_timer_t *timer);
uint64_t timerReadMicros(hw_timer_t *timer);
uint64_t timerReadMilis(hw_timer_t *timer);
double timerReadSeconds(hw_timer_t *timer);
uint32_t timerGetFrequency(hw_timer_t *timer);
#ifdef __cplusplus
}
#endif
