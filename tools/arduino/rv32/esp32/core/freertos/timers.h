#pragma once
#include "FreeRTOS.h"
#include "task.h"
struct RtosTimer;
typedef struct RtosTimer *TimerHandle_t;
typedef void (*TimerCallbackFunction_t)(TimerHandle_t timer);
#ifdef __cplusplus
extern "C" {
#endif
TimerHandle_t xTimerCreate(const char *name, TickType_t period, UBaseType_t reload, void *id, TimerCallbackFunction_t callback);
BaseType_t rtosTimerStart(TimerHandle_t timer);
BaseType_t rtosTimerStop(TimerHandle_t timer);
BaseType_t rtosTimerDelete(TimerHandle_t timer);
BaseType_t rtosTimerPeriod(TimerHandle_t timer, TickType_t period);
BaseType_t xTimerIsTimerActive(TimerHandle_t timer);
void *pvTimerGetTimerID(TimerHandle_t timer);
void vTimerSetTimerID(TimerHandle_t timer, void *id);
const char *pcTimerGetName(TimerHandle_t timer);
TickType_t xTimerGetPeriod(TimerHandle_t timer);
void vTimerSetReloadMode(TimerHandle_t timer, UBaseType_t reload);
#ifdef __cplusplus
}
#endif
#define xTimerStart(timer, ticks) ((void)(ticks), rtosTimerStart(timer))
#define xTimerReset(timer, ticks) ((void)(ticks), rtosTimerStart(timer))
#define xTimerStop(timer, ticks) ((void)(ticks), rtosTimerStop(timer))
#define xTimerDelete(timer, ticks) ((void)(ticks), rtosTimerDelete(timer))
#define xTimerChangePeriod(timer, period, ticks) ((void)(ticks), rtosTimerPeriod(timer, period))
#define xTimerStartFromISR(timer, woken) (rtosWoken(woken), rtosTimerStart(timer))
#define xTimerResetFromISR(timer, woken) (rtosWoken(woken), rtosTimerStart(timer))
#define xTimerStopFromISR(timer, woken) (rtosWoken(woken), rtosTimerStop(timer))
#define xTimerChangePeriodFromISR(timer, period, woken) (rtosWoken(woken), rtosTimerPeriod(timer, period))
