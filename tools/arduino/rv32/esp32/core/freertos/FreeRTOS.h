// FreeRTOS, as much of it as sketches use: tasks, queues, semaphores, notifications, event groups and
// software timers (../rtos.cpp). The two cores take turns on the one the simulator has.
#pragma once
#include <stdint.h>
#include <stddef.h>
#include <stdbool.h>
#include "sdkconfig.h"
#include "esp_attr.h"
#include "chip.h"

typedef int BaseType_t;
typedef unsigned int UBaseType_t;
typedef uint32_t TickType_t;
typedef uint8_t StackType_t;
typedef uint32_t configSTACK_DEPTH_TYPE;
typedef void (*TaskFunction_t)(void *);

#define pdFALSE ((BaseType_t)0)
#define pdTRUE ((BaseType_t)1)
#define pdPASS pdTRUE
#define pdFAIL pdFALSE
#define errQUEUE_EMPTY ((BaseType_t)0)
#define errQUEUE_FULL ((BaseType_t)0)
#define errCOULD_NOT_ALLOCATE_REQUIRED_MEMORY (-1)

#define configTICK_RATE_HZ 1000
#define configMAX_PRIORITIES 25
#define configMINIMAL_STACK_SIZE 768
#define configMAX_TASK_NAME_LEN 16
#define configASSERT(x) do { if (!(x)) abort(); } while (0)
#define portMAX_DELAY ((TickType_t)0xffffffffUL)
#define portTICK_PERIOD_MS ((TickType_t)1)
#define portTICK_RATE_MS portTICK_PERIOD_MS
#define pdMS_TO_TICKS(ms) ((TickType_t)(ms))
#define pdTICKS_TO_MS(ticks) ((uint32_t)(ticks))
#if CONFIG_FREERTOS_UNICORE
#define portNUM_PROCESSORS 1
#else
#define portNUM_PROCESSORS 2
#endif
#define configNUM_CORES portNUM_PROCESSORS
#define tskNO_AFFINITY 0x7fffffff
#define tskIDLE_PRIORITY ((UBaseType_t)0)

typedef struct { uint32_t owner, count; } portMUX_TYPE;
typedef portMUX_TYPE spinlock_t;
#define portMUX_INITIALIZER_UNLOCKED {0xB33FFFFF, 0}
#define portMUX_INITIALIZE(mux) do { (mux)->owner = 0xB33FFFFF; (mux)->count = 0; } while (0)
#define spinlock_initialize portMUX_INITIALIZE
#define vPortCPUInitializeMutex portMUX_INITIALIZE

#ifdef __cplusplus
extern "C" {
#endif
// Nothing comes between: no interrupt, no other task.
void rtosEnter(void);
void rtosLeave(void);
void rtosYield(void);
BaseType_t xPortGetCoreID(void);
BaseType_t xPortInIsrContext(void);
BaseType_t xPortCanYield(void);
size_t xPortGetFreeHeapSize(void);
size_t xPortGetMinimumEverFreeHeapSize(void);
#ifdef __cplusplus
}
#endif

#define portENTER_CRITICAL(...) rtosEnter()
#define portEXIT_CRITICAL(...) rtosLeave()
#define portENTER_CRITICAL_ISR(...) rtosEnter()
#define portEXIT_CRITICAL_ISR(...) rtosLeave()
#define portENTER_CRITICAL_SAFE(...) rtosEnter()
#define portEXIT_CRITICAL_SAFE(...) rtosLeave()
#define taskENTER_CRITICAL(...) rtosEnter()
#define taskEXIT_CRITICAL(...) rtosLeave()
#define taskENTER_CRITICAL_ISR(...) rtosEnter()
#define taskEXIT_CRITICAL_ISR(...) rtosLeave()
#define taskENTER_CRITICAL_FROM_ISR() (rtosEnter(), 0)
#define taskEXIT_CRITICAL_FROM_ISR(x) ((void)(x), rtosLeave())
#define portDISABLE_INTERRUPTS() ((void)chipInterrupts(0))
#define portENABLE_INTERRUPTS() ((void)chipInterrupts(1))
#define taskDISABLE_INTERRUPTS() portDISABLE_INTERRUPTS()
#define taskENABLE_INTERRUPTS() portENABLE_INTERRUPTS()
#define portSET_INTERRUPT_MASK_FROM_ISR() chipInterrupts(0)
#define portCLEAR_INTERRUPT_MASK_FROM_ISR(state) ((void)chipInterrupts(state))
#define portYIELD() rtosYield()
#define portYIELD_WITHIN_API() rtosYield()
// Whoever became ready in an interrupt goes on right after it anyway.
#define portYIELD_FROM_ISR(...) do {} while (0)
#define portEND_SWITCHING_ISR(...) do {} while (0)
#define taskYIELD() rtosYield()
#define taskYIELD_FROM_ISR(...) do {} while (0)
#define pvPortMalloc malloc
#define vPortFree free
