#pragma once
#include "FreeRTOS.h"
#include "task.h"
struct RtosQueue;
typedef struct RtosQueue *QueueHandle_t;
typedef QueueHandle_t QueueSetHandle_t;
typedef QueueHandle_t QueueSetMemberHandle_t;
typedef struct { uint32_t unused[20]; } StaticQueue_t;
#ifdef __cplusplus
extern "C" {
#endif
// Where in it: at its end, at its start, or in place of what's there.
enum {RTOS_BACK, RTOS_FRONT, RTOS_OVERWRITE};
QueueHandle_t rtosQueueCreate(UBaseType_t length, UBaseType_t size, int kind);
BaseType_t rtosQueueSend(QueueHandle_t queue, const void *item, TickType_t ticks, int where);
BaseType_t rtosQueueReceive(QueueHandle_t queue, void *item, TickType_t ticks, bool stays);
UBaseType_t uxQueueMessagesWaiting(QueueHandle_t queue);
UBaseType_t uxQueueSpacesAvailable(QueueHandle_t queue);
BaseType_t xQueueReset(QueueHandle_t queue);
void vQueueDelete(QueueHandle_t queue);
QueueSetHandle_t xQueueCreateSet(UBaseType_t length);
BaseType_t xQueueAddToSet(QueueSetMemberHandle_t member, QueueSetHandle_t set);
QueueSetMemberHandle_t xQueueSelectFromSet(QueueSetHandle_t set, TickType_t ticks);
#ifdef __cplusplus
}
#endif
#define xQueueCreate(length, size) rtosQueueCreate(length, size, 0)
#define xQueueCreateStatic(length, size, storage, queue) ((void)(storage), (void)(queue), rtosQueueCreate(length, size, 0))
#define xQueueSend(queue, item, ticks) rtosQueueSend(queue, item, ticks, RTOS_BACK)
#define xQueueSendToBack(queue, item, ticks) rtosQueueSend(queue, item, ticks, RTOS_BACK)
#define xQueueSendToFront(queue, item, ticks) rtosQueueSend(queue, item, ticks, RTOS_FRONT)
#define xQueueOverwrite(queue, item) rtosQueueSend(queue, item, 0, RTOS_OVERWRITE)
#define xQueueSendFromISR(queue, item, woken) (rtosWoken(woken), rtosQueueSend(queue, item, 0, RTOS_BACK))
#define xQueueSendToBackFromISR xQueueSendFromISR
#define xQueueSendToFrontFromISR(queue, item, woken) (rtosWoken(woken), rtosQueueSend(queue, item, 0, RTOS_FRONT))
#define xQueueOverwriteFromISR(queue, item, woken) (rtosWoken(woken), rtosQueueSend(queue, item, 0, RTOS_OVERWRITE))
#define xQueueReceive(queue, item, ticks) rtosQueueReceive(queue, item, ticks, false)
#define xQueuePeek(queue, item, ticks) rtosQueueReceive(queue, item, ticks, true)
#define xQueueReceiveFromISR(queue, item, woken) (rtosWoken(woken), rtosQueueReceive(queue, item, 0, false))
#define xQueuePeekFromISR(queue, item) rtosQueueReceive(queue, item, 0, true)
#define uxQueueMessagesWaitingFromISR uxQueueMessagesWaiting
#define xQueueIsQueueFullFromISR(queue) (uxQueueSpacesAvailable(queue) == 0)
#define xQueueIsQueueEmptyFromISR(queue) (uxQueueMessagesWaiting(queue) == 0)
