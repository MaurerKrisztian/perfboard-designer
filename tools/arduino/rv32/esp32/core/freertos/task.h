#pragma once
#include "FreeRTOS.h"
struct RtosTask;
typedef struct RtosTask *TaskHandle_t;
typedef enum {eRunning, eReady, eBlocked, eSuspended, eDeleted, eInvalid} eTaskState;
typedef enum {eNoAction, eSetBits, eIncrement, eSetValueWithOverwrite, eSetValueWithoutOverwrite} eNotifyAction;
typedef struct { uint32_t unused[88]; } StaticTask_t;
#define taskSCHEDULER_NOT_STARTED 1
#define taskSCHEDULER_RUNNING 2
#define taskSCHEDULER_SUSPENDED 0
#ifdef __cplusplus
extern "C" {
#endif
BaseType_t xTaskCreatePinnedToCore(TaskFunction_t code, const char *name, uint32_t stack, void *parameter, UBaseType_t priority, TaskHandle_t *handle, BaseType_t core);
TaskHandle_t xTaskCreateStaticPinnedToCore(TaskFunction_t code, const char *name, uint32_t stack, void *parameter, UBaseType_t priority, StackType_t *memory, StaticTask_t *task, BaseType_t core);
static inline BaseType_t xTaskCreate(TaskFunction_t code, const char *name, uint32_t stack, void *parameter, UBaseType_t priority, TaskHandle_t *handle) {
  return xTaskCreatePinnedToCore(code, name, stack, parameter, priority, handle, tskNO_AFFINITY);
}
static inline TaskHandle_t xTaskCreateStatic(TaskFunction_t code, const char *name, uint32_t stack, void *parameter, UBaseType_t priority, StackType_t *memory, StaticTask_t *task) {
  return xTaskCreateStaticPinnedToCore(code, name, stack, parameter, priority, memory, task, tskNO_AFFINITY);
}
void vTaskDelete(TaskHandle_t task);
void vTaskDelay(TickType_t ticks);
BaseType_t xTaskDelayUntil(TickType_t *previous, TickType_t increment);
#define vTaskDelayUntil(previous, increment) ((void)xTaskDelayUntil(previous, increment))
BaseType_t xTaskAbortDelay(TaskHandle_t task);
UBaseType_t uxTaskPriorityGet(TaskHandle_t task);
void vTaskPrioritySet(TaskHandle_t task, UBaseType_t priority);
void vTaskSuspend(TaskHandle_t task);
void vTaskResume(TaskHandle_t task);
BaseType_t xTaskResumeFromISR(TaskHandle_t task);
void vTaskSuspendAll(void);
BaseType_t xTaskResumeAll(void);
void vTaskStartScheduler(void);
TickType_t xTaskGetTickCount(void);
#define xTaskGetTickCountFromISR xTaskGetTickCount
UBaseType_t uxTaskGetNumberOfTasks(void);
char *pcTaskGetName(TaskHandle_t task);
#define pcTaskGetTaskName pcTaskGetName
TaskHandle_t xTaskGetHandle(const char *name);
UBaseType_t uxTaskGetStackHighWaterMark(TaskHandle_t task);
#define uxTaskGetStackHighWaterMark2 uxTaskGetStackHighWaterMark
TaskHandle_t xTaskGetCurrentTaskHandle(void);
TaskHandle_t xTaskGetIdleTaskHandle(void);
eTaskState eTaskGetState(TaskHandle_t task);
BaseType_t xTaskGetSchedulerState(void);
BaseType_t xTaskGetAffinity(TaskHandle_t task);
#define xTaskGetCoreID xTaskGetAffinity
void vTaskList(char *buffer);
void vTaskSetThreadLocalStoragePointer(TaskHandle_t task, BaseType_t index, void *value);
void *pvTaskGetThreadLocalStoragePointer(TaskHandle_t task, BaseType_t index);

BaseType_t xTaskGenericNotify(TaskHandle_t task, UBaseType_t index, uint32_t value, eNotifyAction action, uint32_t *previous);
uint32_t ulTaskGenericNotifyTake(UBaseType_t index, BaseType_t clear, TickType_t ticks);
BaseType_t xTaskGenericNotifyWait(UBaseType_t index, uint32_t clearFirst, uint32_t clearLast, uint32_t *value, TickType_t ticks);
BaseType_t xTaskGenericNotifyStateClear(TaskHandle_t task, UBaseType_t index);
uint32_t ulTaskGenericNotifyValueClear(TaskHandle_t task, UBaseType_t index, uint32_t bits);
void rtosWoken(BaseType_t *woken);
#ifdef __cplusplus
}
#endif
#define xTaskNotifyGive(task) xTaskGenericNotify(task, 0, 0, eIncrement, NULL)
#define xTaskNotifyGiveIndexed(task, index) xTaskGenericNotify(task, index, 0, eIncrement, NULL)
#define vTaskNotifyGiveFromISR(task, woken) do { xTaskGenericNotify(task, 0, 0, eIncrement, NULL); rtosWoken(woken); } while (0)
#define vTaskNotifyGiveIndexedFromISR(task, index, woken) do { xTaskGenericNotify(task, index, 0, eIncrement, NULL); rtosWoken(woken); } while (0)
#define xTaskNotify(task, value, action) xTaskGenericNotify(task, 0, value, action, NULL)
#define xTaskNotifyIndexed(task, index, value, action) xTaskGenericNotify(task, index, value, action, NULL)
#define xTaskNotifyAndQuery(task, value, action, previous) xTaskGenericNotify(task, 0, value, action, previous)
#define xTaskNotifyFromISR(task, value, action, woken) (rtosWoken(woken), xTaskGenericNotify(task, 0, value, action, NULL))
#define ulTaskNotifyTake(clear, ticks) ulTaskGenericNotifyTake(0, clear, ticks)
#define ulTaskNotifyTakeIndexed(index, clear, ticks) ulTaskGenericNotifyTake(index, clear, ticks)
#define xTaskNotifyWait(first, last, value, ticks) xTaskGenericNotifyWait(0, first, last, value, ticks)
#define xTaskNotifyWaitIndexed(index, first, last, value, ticks) xTaskGenericNotifyWait(index, first, last, value, ticks)
#define xTaskNotifyStateClear(task) xTaskGenericNotifyStateClear(task, 0)
#define ulTaskNotifyValueClear(task, bits) ulTaskGenericNotifyValueClear(task, 0, bits)
