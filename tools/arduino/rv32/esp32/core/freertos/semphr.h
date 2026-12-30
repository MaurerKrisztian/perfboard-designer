#pragma once
#include "queue.h"
typedef QueueHandle_t SemaphoreHandle_t;
typedef QueueHandle_t xSemaphoreHandle;
typedef StaticQueue_t StaticSemaphore_t;
#ifdef __cplusplus
extern "C" {
#endif
enum {RTOS_QUEUE, RTOS_SEMAPHORE, RTOS_MUTEX, RTOS_RECURSIVE};
SemaphoreHandle_t rtosSemaphoreCreate(int kind, UBaseType_t most, UBaseType_t first);
BaseType_t xSemaphoreTake(SemaphoreHandle_t semaphore, TickType_t ticks);
BaseType_t xSemaphoreGive(SemaphoreHandle_t semaphore);
TaskHandle_t xSemaphoreGetMutexHolder(SemaphoreHandle_t semaphore);
#ifdef __cplusplus
}
#endif
#define xSemaphoreCreateBinary() rtosSemaphoreCreate(RTOS_SEMAPHORE, 1, 0)
#define xSemaphoreCreateBinaryStatic(memory) ((void)(memory), xSemaphoreCreateBinary())
#define vSemaphoreCreateBinary(semaphore) ((semaphore) = rtosSemaphoreCreate(RTOS_SEMAPHORE, 1, 1))
#define xSemaphoreCreateCounting(most, first) rtosSemaphoreCreate(RTOS_SEMAPHORE, most, first)
#define xSemaphoreCreateMutex() rtosSemaphoreCreate(RTOS_MUTEX, 1, 1)
#define xSemaphoreCreateMutexStatic(memory) ((void)(memory), xSemaphoreCreateMutex())
#define xSemaphoreCreateRecursiveMutex() rtosSemaphoreCreate(RTOS_RECURSIVE, 1, 1)
#define xSemaphoreTakeRecursive xSemaphoreTake
#define xSemaphoreGiveRecursive xSemaphoreGive
#define xSemaphoreTakeFromISR(semaphore, woken) (rtosWoken(woken), xSemaphoreTake(semaphore, 0))
#define xSemaphoreGiveFromISR(semaphore, woken) (rtosWoken(woken), xSemaphoreGive(semaphore))
#define uxSemaphoreGetCount uxQueueMessagesWaiting
#define vSemaphoreDelete vQueueDelete
