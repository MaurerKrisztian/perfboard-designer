#pragma once
#include "FreeRTOS.h"
#include "task.h"
struct RtosEvents;
typedef struct RtosEvents *EventGroupHandle_t;
typedef TickType_t EventBits_t;
#ifdef __cplusplus
extern "C" {
#endif
EventGroupHandle_t xEventGroupCreate(void);
EventBits_t xEventGroupWaitBits(EventGroupHandle_t group, EventBits_t bits, BaseType_t clear, BaseType_t all, TickType_t ticks);
EventBits_t xEventGroupSetBits(EventGroupHandle_t group, EventBits_t bits);
EventBits_t xEventGroupClearBits(EventGroupHandle_t group, EventBits_t bits);
EventBits_t xEventGroupSync(EventGroupHandle_t group, EventBits_t set, EventBits_t wait, TickType_t ticks);
void vEventGroupDelete(EventGroupHandle_t group);
#ifdef __cplusplus
}
#endif
#define xEventGroupGetBits(group) xEventGroupClearBits(group, 0)
#define xEventGroupGetBitsFromISR(group) xEventGroupClearBits(group, 0)
#define xEventGroupSetBitsFromISR(group, bits, woken) (rtosWoken(woken), xEventGroupSetBits(group, bits), pdPASS)
#define xEventGroupClearBitsFromISR(group, bits) xEventGroupClearBits(group, bits)
