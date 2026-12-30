// The tasks of a sketch: FreeRTOS's functions over a scheduler of its own. A task goes on from the frame an
// interrupt left of it on its stack, so switching is what an interrupt's function returns (chip.h). The two
// cores of an ESP32 are one here: the most important task of each takes turns with the other's, a
// millisecond each, and so do those that are as important as each other.
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <reent.h>
#include "core.h"
#include "esp_timer.h"
#include "esp_task_wdt.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/queue.h"
#include "freertos/semphr.h"
#include "freertos/event_groups.h"
#include "freertos/timers.h"

static const uint64_t NEVER = ~0ULL;
static const uint32_t FILL = 0xa5a5a5a5;
// How long a task has before the next one's turn, in microseconds.
static const uint64_t SLICE = 1000;
// What a task's stack is given on top of what it asks for: what an interrupt leaves there takes more here.
static const uint32_t EXTRA = 1280;
static const int NOTES = 3;

enum State : uint8_t {READY, BLOCKED, SUSPENDED, DEAD};

struct RtosTask {
  uint32_t *frame;
  RtosTask *next;
  char name[configMAX_TASK_NAME_LEN];
  State state;
  uint8_t priority, own;
  int8_t core;
  bool woken, ownsStack;
  // When it's woken by itself, what it waits for otherwise, and when it last had a turn.
  uint64_t wake;
  const void *on;
  uint32_t turn;
  uint8_t *stack;
  uint32_t size;
  int nest;
  struct _reent reent;
  uint32_t notes[NOTES];
  uint8_t noted[NOTES];
  // What it waits for of an event group, and what it was when that came.
  uint32_t bits;
  bool all, clears;
  void *local[2];
  // When it last said it's there, to the watchdog: NEVER if that doesn't look after it.
  uint64_t fed;
};

static RtosTask mainTask, idleTask;
static RtosTask *tasks = &mainTask, *current = &mainTask, *corpse;
static uint32_t turns, idleStack[320] __attribute__((aligned(16)));
static int nest, depth, held;
// Someone may have to go on instead of the current task.
static bool wanted;
static int core = ARDUINO_RUNNING_CORE;
static uint64_t tickAt = NEVER;
static uint64_t patience = 5000000;

// --- Interrupts, and what can't be interrupted ---

extern "C" void rtosEnter(void) {
  chipInterrupts(0);
  nest++;
}
extern "C" void rtosLeave(void) {
  if (nest > 0 && --nest == 0 && !depth) chipInterrupts(1);
}
struct Guard {
  Guard() { rtosEnter(); }
  ~Guard() { rtosLeave(); }
};
extern "C" BaseType_t xPortInIsrContext(void) { return depth > 0; }
extern "C" BaseType_t xPortCanYield(void) { return !depth && !nest; }
extern "C" BaseType_t xPortGetCoreID(void) { return core; }

// The whole of the time in ticks.
static uint64_t ticks64(void) { return chipMicros() / 1000; }
static uint64_t deadline(TickType_t ticks) { return ticks == portMAX_DELAY ? NEVER : (ticks64() + ticks) * 1000; }

// --- Who's next ---

static bool on(const RtosTask *task, int which) { return task->core < 0 || task->core == which; }

// The most important one that's ready on a core, of those the one that has waited longest for its turn.
static RtosTask *best(int which, const RtosTask *taken) {
  RtosTask *found = nullptr;
  for (RtosTask *task = tasks; task; task = task->next) {
    if (task->state != READY || task == taken || !on(task, which)) continue;
    if (!found || task->priority > found->priority || (task->priority == found->priority && (int32_t)(task->turn - found->turn) < 0)) found = task;
  }
  return found;
}

static void setTick(uint64_t at, uint64_t now) {
  if (at == tickAt) return;
  tickAt = at;
  if (at == NEVER) chipRates(CHIP_TIMER, TIMER_TICK, 0, 0, 0, 0);
  else chipRates(CHIP_TIMER, TIMER_TICK, 1, 0, at > now ? (double)(uint32_t)(at - now > 0xfffffffeULL ? 0xfffffffeULL : at - now) : 0.0, 0.0);
}

// Those whose time has come go on, and who's to go on now does.
static uint32_t *schedule(uint32_t *frame) {
  const uint64_t now = chipMicros();
  current->frame = frame;
  if (current != &idleTask) current->turn = ++turns;
  if (corpse && corpse != current) {
    RtosTask *gone = corpse;
    corpse = nullptr;
    if (gone->ownsStack) free(gone->stack);
    if (gone != &mainTask) free(gone);
  }
  uint64_t next = NEVER;
  for (RtosTask *task = tasks; task; task = task->next) {
    if (task->state != BLOCKED) continue;
    if (task->wake <= now) {
      task->state = READY;
      task->on = nullptr;
    } else if (task->wake < next) next = task->wake;
  }
  RtosTask *chosen = current;
  if (!held || current->state != READY) {
#if CONFIG_FREERTOS_UNICORE
    RtosTask *const second = nullptr;
    chosen = best(0, nullptr);
    core = 0;
#else
    // The one of a core of its own first: what may go on either takes what's left.
    RtosTask *first = best(1, nullptr), *second = best(0, first);
    if (first && first->core < 0 && !second) for (RtosTask *task = tasks; task; task = task->next) if (task != first && task->state == READY && on(task, 1)) second = task;
    chosen = !first ? second : !second ? first : (int32_t)(second->turn - first->turn) < 0 ? second : first;
    if (chosen) core = chosen->core >= 0 ? chosen->core : chosen == first && !(second && second->core == 1) ? 1 : 0;
    if (!first) second = nullptr;
#endif
    // Another has its turn after this one.
    bool more = second != nullptr;
    if (chosen) for (RtosTask *task = tasks; task && !more; task = task->next) more = task != chosen && task->state == READY && task->priority == chosen->priority;
    if (more && now + SLICE < next) next = now + SLICE;
    if (!chosen) chosen = &idleTask;
  }
  tickAt = NEVER;
  setTick(next, now);
  wanted = false;
  if (chosen != current) {
    current->nest = nest;
    nest = chosen->nest;
    current = chosen;
    _impure_ptr = &current->reent;
    // From when it goes on: this is on the stack of the one before still.
    chipSay(CHIP_HEAP, current->stack, 1);
  }
  return current->frame;
}

extern "C" uint32_t *rtosInterrupt(int number, uint32_t *frame) {
  depth++;
  if (number < CHIP_IRQ_TIMER) gpioInterrupt(number);
  else if (number == CHIP_IRQ_TASK) wanted = true;
  else if (number == CHIP_IRQ_TIMER + TIMER_TICK) {
    tickAt = NEVER;
    wanted = true;
  } else if (number < CHIP_IRQ_RECEIVED) timerInterrupt(number - CHIP_IRQ_TIMER);
  else wireInterrupt(number);
  depth--;
  return wanted ? schedule(frame) : frame;
}

static void reschedule(void) {
  wanted = true;
  if (!depth) chipAsk(CHIP_RAISE, CHIP_IRQ_TASK);
}
extern "C" void rtosYield(void) {
  if (!depth) chipAsk(CHIP_RAISE, CHIP_IRQ_TASK);
}

// The current task waits for `what` until then, in a Guard: whether it came.
static bool block(const void *what, uint64_t until) {
  if (depth) return false;
  current->on = what;
  current->wake = until;
  current->woken = false;
  current->state = BLOCKED;
  chipAsk(CHIP_RAISE, CHIP_IRQ_TASK);
  // It's gone from here until it's its turn again.
  const int depthOfGuards = nest;
  nest = 0;
  chipInterrupts(1);
  chipInterrupts(0);
  nest = depthOfGuards;
  return current->woken;
}

static void wake(RtosTask *task) {
  task->state = READY;
  task->woken = true;
  task->on = nullptr;
  reschedule();
}
// The most important of those that wait for something goes on.
static void wakeOne(const void *what) {
  RtosTask *found = nullptr;
  for (RtosTask *task = tasks; task; task = task->next) {
    if (task->state == BLOCKED && task->on == what && (!found || task->priority > found->priority || (task->priority == found->priority && (int32_t)(task->turn - found->turn) < 0))) found = task;
  }
  if (found) wake(found);
}

void rtosDelayUntil(uint64_t until) {
  // Nobody else to go on meanwhile: the chip sleeps, and interrupts are seen to.
  if (!tasks->next || depth || nest || held) {
    while (chipMicros() < until) chipSleepUntil(until);
    return;
  }
  Guard guard;
  while (chipMicros() < until) block(&until, until);
}

// --- Tasks ---

static void idle(void) {
  for (;;) chipSleepUntil(NEVER >> 12);
}

static void finished(void) {
  vTaskDelete(nullptr);
}

static void fresh(RtosTask *task, const char *name, UBaseType_t priority, BaseType_t which) {
  memset(task, 0, sizeof *task);
  strncpy(task->name, name ? name : "", sizeof task->name - 1);
  task->priority = task->own = priority < configMAX_PRIORITIES ? priority : configMAX_PRIORITIES - 1;
  task->core = which >= 0 && which < portNUM_PROCESSORS ? which : -1;
  task->fed = NEVER;
  _REENT_INIT_PTR(&task->reent);
}

static void setOff(RtosTask *task, TaskFunction_t code, void *parameter) {
  uint32_t top = (uint32_t)(task->stack + task->size) & ~15UL;
  uint32_t *frame = task->frame = (uint32_t *)top - CHIP_FRAME_WORDS;
  memset(frame, 0, 4 * CHIP_FRAME_WORDS);
  uint32_t global;
  __asm__("mv %0, gp" : "=r"(global));
  frame[0] = (uint32_t)code;
  frame[1] = (uint32_t)finished;
  frame[2] = top;
  frame[3] = global;
  frame[10] = (uint32_t)parameter;
}

void rtosBegin(uint32_t bottom) {
  fresh(&mainTask, "loopTask", 1, ARDUINO_RUNNING_CORE);
  mainTask.stack = (uint8_t *)bottom;
  uint32_t here;
  __asm__("mv %0, sp" : "=r"(here));
  for (uint32_t *at = (uint32_t *)bottom; at < (uint32_t *)(here - 64); at++) *at = FILL;
  mainTask.size = here - bottom;
  fresh(&idleTask, "IDLE", 0, -1);
  idleTask.stack = (uint8_t *)idleStack;
  idleTask.size = sizeof idleStack;
  setOff(&idleTask, (TaskFunction_t)idle, nullptr);
  _impure_ptr = &mainTask.reent;
  chipAsk(CHIP_HEAP, bottom);
  chipAsk(CHIP_HANDLER, rtosInterrupt);
  chipInterrupts(1);
}

static RtosTask *create(TaskFunction_t code, const char *name, uint32_t size, void *parameter, UBaseType_t priority, uint8_t *memory, BaseType_t which) {
  RtosTask *task = (RtosTask *)malloc(sizeof(RtosTask));
  uint8_t *stack = memory ? memory : (uint8_t *)malloc(size + EXTRA);
  if (!task || !stack || (memory && size < 4 * CHIP_FRAME_WORDS)) {
    free(task);
    if (!memory) free(stack);
    return nullptr;
  }
  fresh(task, name, priority, which);
  task->stack = stack;
  task->size = memory ? size : size + EXTRA;
  task->ownsStack = !memory;
  memset(stack, FILL & 255, task->size);
  setOff(task, code, parameter);
  Guard guard;
  task->turn = turns;
  RtosTask **last = &tasks;
  while (*last) last = &(*last)->next;
  *last = task;
  return task;
}

extern "C" BaseType_t xTaskCreatePinnedToCore(TaskFunction_t code, const char *name, uint32_t stack, void *parameter, UBaseType_t priority, TaskHandle_t *handle, BaseType_t which) {
  RtosTask *task = create(code, name, stack, parameter, priority, nullptr, which);
  if (!task) return errCOULD_NOT_ALLOCATE_REQUIRED_MEMORY;
  if (handle) *handle = task;
  reschedule();
  return pdPASS;
}
extern "C" TaskHandle_t xTaskCreateStaticPinnedToCore(TaskFunction_t code, const char *name, uint32_t stack, void *parameter, UBaseType_t priority, StackType_t *memory, StaticTask_t *, BaseType_t which) {
  RtosTask *task = create(code, name, stack, parameter, priority, memory, which);
  if (task) reschedule();
  return task;
}

extern "C" void vTaskDelete(TaskHandle_t task) {
  {
    Guard guard;
    if (!task) task = current;
    for (RtosTask **at = &tasks; *at; at = &(*at)->next) {
      if (*at != task) continue;
      *at = task->next;
      break;
    }
    task->state = DEAD;
    if (task != current) {
      if (task->ownsStack) free(task->stack);
      if (task != &mainTask) free(task);
      return;
    }
    corpse = task;
  }
  for (;;) rtosYield();
}

extern "C" void vTaskDelay(TickType_t ticks) {
  if (ticks) rtosDelayUntil(deadline(ticks));
  else rtosYield();
}
extern "C" BaseType_t xTaskDelayUntil(TickType_t *previous, TickType_t increment) {
  const uint64_t now = ticks64();
  *previous += increment;
  const int32_t left = (int32_t)(*previous - (TickType_t)now);
  if (left <= 0) return pdFALSE;
  rtosDelayUntil((now + left) * 1000);
  return pdTRUE;
}
extern "C" BaseType_t xTaskAbortDelay(TaskHandle_t task) {
  Guard guard;
  if (task->state != BLOCKED) return pdFAIL;
  task->state = READY;
  reschedule();
  return pdPASS;
}

extern "C" UBaseType_t uxTaskPriorityGet(TaskHandle_t task) { return (task ? task : current)->own; }
extern "C" void vTaskPrioritySet(TaskHandle_t task, UBaseType_t priority) {
  if (!task) task = current;
  task->priority = task->own = priority < configMAX_PRIORITIES ? priority : configMAX_PRIORITIES - 1;
  reschedule();
}
extern "C" void vTaskSuspend(TaskHandle_t task) {
  {
    Guard guard;
    (task ? task : current)->state = SUSPENDED;
    reschedule();
  }
}
extern "C" void vTaskResume(TaskHandle_t task) {
  Guard guard;
  if (!task || task->state != SUSPENDED) return;
  task->state = READY;
  reschedule();
}
extern "C" BaseType_t xTaskResumeFromISR(TaskHandle_t task) {
  vTaskResume(task);
  return pdTRUE;
}
extern "C" void vTaskSuspendAll(void) { held++; }
extern "C" BaseType_t xTaskResumeAll(void) {
  if (held && !--held) reschedule();
  return pdTRUE;
}
extern "C" void vTaskStartScheduler(void) {}
extern "C" TickType_t xTaskGetTickCount(void) { return (TickType_t)ticks64(); }
extern "C" UBaseType_t uxTaskGetNumberOfTasks(void) {
  UBaseType_t count = 1;
  for (RtosTask *task = tasks; task; task = task->next) count++;
  return count;
}
extern "C" char *pcTaskGetName(TaskHandle_t task) { return (task ? task : current)->name; }
extern "C" TaskHandle_t xTaskGetHandle(const char *name) {
  for (RtosTask *task = tasks; task; task = task->next) if (!strcmp(task->name, name)) return task;
  return nullptr;
}
extern "C" UBaseType_t uxTaskGetStackHighWaterMark(TaskHandle_t task) {
  if (!task) task = current;
  const uint32_t *at = (const uint32_t *)((uint32_t)(task->stack + 3) & ~3UL);
  uint32_t free = 0;
  while (free + 4 <= task->size && at[free / 4] == FILL) free += 4;
  // What it was given on top isn't its own.
  const uint32_t more = task->ownsStack ? EXTRA : 0;
  return free > more ? free - more : 0;
}
extern "C" TaskHandle_t xTaskGetCurrentTaskHandle(void) { return current; }
extern "C" TaskHandle_t xTaskGetIdleTaskHandle(void) { return &idleTask; }
extern "C" eTaskState eTaskGetState(TaskHandle_t task) {
  if (task == current) return eRunning;
  switch (task->state) {
  case READY: return eReady;
  case BLOCKED: return eBlocked;
  case SUSPENDED: return eSuspended;
  default: return eDeleted;
  }
}
extern "C" BaseType_t xTaskGetSchedulerState(void) { return held ? taskSCHEDULER_SUSPENDED : taskSCHEDULER_RUNNING; }
extern "C" BaseType_t xTaskGetAffinity(TaskHandle_t task) {
  if (!task) task = current;
  return task->core < 0 ? tskNO_AFFINITY : task->core;
}
extern "C" void vTaskList(char *buffer) {
  int number = 1;
  for (RtosTask *task = tasks; task; task = task->next) {
    buffer += sprintf(buffer, "%-15s\t%c\t%u\t%u\t%d\r\n", task->name, task == current ? 'X' : task->state == READY ? 'R' : task->state == BLOCKED ? 'B' : 'S', task->priority, uxTaskGetStackHighWaterMark(task), number++);
  }
}
extern "C" void vTaskSetThreadLocalStoragePointer(TaskHandle_t task, BaseType_t index, void *value) {
  if (index >= 0 && index < 2) (task ? task : current)->local[index] = value;
}
extern "C" void *pvTaskGetThreadLocalStoragePointer(TaskHandle_t task, BaseType_t index) {
  return index >= 0 && index < 2 ? (task ? task : current)->local[index] : nullptr;
}
// In an interrupt: whether it woke someone. Whoever it is goes on after it by itself.
extern "C" void rtosWoken(BaseType_t *woken) {
  if (woken) *woken = pdTRUE;
}

// --- Notifications ---

extern "C" BaseType_t xTaskGenericNotify(TaskHandle_t task, UBaseType_t index, uint32_t value, eNotifyAction action, uint32_t *previous) {
  Guard guard;
  if (!task || index >= NOTES) return pdFAIL;
  uint32_t &note = task->notes[index];
  if (previous) *previous = note;
  if (action == eSetValueWithoutOverwrite && task->noted[index]) return pdFAIL;
  if (action == eSetBits) note |= value;
  else if (action == eIncrement) note++;
  else if (action != eNoAction) note = value;
  task->noted[index] = 1;
  if (task->state == BLOCKED && task->on == &note) wake(task);
  return pdPASS;
}
extern "C" uint32_t ulTaskGenericNotifyTake(UBaseType_t index, BaseType_t clear, TickType_t ticks) {
  const uint64_t until = deadline(ticks);
  Guard guard;
  uint32_t &note = current->notes[index];
  while (!note && ticks && chipMicros() < until) block(&note, until);
  const uint32_t was = note;
  if (was) note = clear ? 0 : was - 1;
  current->noted[index] = 0;
  return was;
}
extern "C" BaseType_t xTaskGenericNotifyWait(UBaseType_t index, uint32_t clearFirst, uint32_t clearLast, uint32_t *value, TickType_t ticks) {
  const uint64_t until = deadline(ticks);
  Guard guard;
  uint32_t &note = current->notes[index];
  if (!current->noted[index]) note &= ~clearFirst;
  while (!current->noted[index] && ticks && chipMicros() < until) block(&note, until);
  if (value) *value = note;
  const bool came = current->noted[index];
  if (came) note &= ~clearLast;
  current->noted[index] = 0;
  return came ? pdTRUE : pdFALSE;
}
extern "C" BaseType_t xTaskGenericNotifyStateClear(TaskHandle_t task, UBaseType_t index) {
  Guard guard;
  uint8_t &noted = (task ? task : current)->noted[index];
  const BaseType_t was = noted ? pdTRUE : pdFALSE;
  noted = 0;
  return was;
}
extern "C" uint32_t ulTaskGenericNotifyValueClear(TaskHandle_t task, UBaseType_t index, uint32_t bits) {
  Guard guard;
  uint32_t &note = (task ? task : current)->notes[index], was = note;
  note &= ~bits;
  return was;
}

// --- Queues and semaphores ---

struct RtosQueue {
  uint8_t *items;
  uint32_t length, size, head, count;
  int kind;
  RtosTask *holder;
  uint32_t taken;
  RtosQueue *set;
};

extern "C" QueueHandle_t rtosQueueCreate(UBaseType_t length, UBaseType_t size, int kind) {
  RtosQueue *queue = (RtosQueue *)calloc(1, sizeof(RtosQueue) + length * size);
  if (!queue || !length) {
    free(queue);
    return nullptr;
  }
  queue->items = (uint8_t *)(queue + 1);
  queue->length = length;
  queue->size = size;
  queue->kind = kind;
  return queue;
}

extern "C" BaseType_t rtosQueueSend(QueueHandle_t queue, const void *item, TickType_t ticks, int where) {
  if (!queue) return errQUEUE_FULL;
  const uint64_t until = ticks ? deadline(ticks) : 0;
  Guard guard;
  while (queue->count >= queue->length && where != RTOS_OVERWRITE) {
    if (!ticks || depth || chipMicros() >= until) return errQUEUE_FULL;
    block(&queue->length, until);
  }
  if (where == RTOS_OVERWRITE && queue->count) queue->count--;
  uint32_t at = (queue->head + queue->count) % queue->length;
  if (where == RTOS_FRONT) at = queue->head = (queue->head + queue->length - 1) % queue->length;
  if (queue->size) memcpy(queue->items + at * queue->size, item, queue->size);
  queue->count++;
  wakeOne(&queue->count);
  if (queue->set) rtosQueueSend(queue->set, &queue, 0, RTOS_BACK);
  return pdPASS;
}

extern "C" BaseType_t rtosQueueReceive(QueueHandle_t queue, void *item, TickType_t ticks, bool stays) {
  if (!queue) return pdFALSE;
  const uint64_t until = ticks ? deadline(ticks) : 0;
  Guard guard;
  while (!queue->count) {
    if (!ticks || depth || chipMicros() >= until) return errQUEUE_EMPTY;
    // Whoever holds it is as important meanwhile as who waits for it.
    if (queue->holder && queue->holder->priority < current->priority) queue->holder->priority = current->priority;
    block(&queue->count, until);
  }
  if (queue->size && item) memcpy(item, queue->items + queue->head * queue->size, queue->size);
  if (stays) {
    wakeOne(&queue->count);
    return pdPASS;
  }
  queue->head = (queue->head + 1) % queue->length;
  queue->count--;
  wakeOne(&queue->length);
  return pdPASS;
}

extern "C" UBaseType_t uxQueueMessagesWaiting(QueueHandle_t queue) { return queue->count; }
extern "C" UBaseType_t uxQueueSpacesAvailable(QueueHandle_t queue) { return queue->length - queue->count; }
extern "C" BaseType_t xQueueReset(QueueHandle_t queue) {
  Guard guard;
  queue->count = queue->head = 0;
  wakeOne(&queue->length);
  return pdPASS;
}
extern "C" void vQueueDelete(QueueHandle_t queue) { free(queue); }
extern "C" QueueSetHandle_t xQueueCreateSet(UBaseType_t length) { return rtosQueueCreate(length, sizeof(QueueHandle_t), RTOS_QUEUE); }
extern "C" BaseType_t xQueueAddToSet(QueueSetMemberHandle_t member, QueueSetHandle_t set) {
  member->set = set;
  return pdPASS;
}
extern "C" QueueSetMemberHandle_t xQueueSelectFromSet(QueueSetHandle_t set, TickType_t ticks) {
  QueueHandle_t member = nullptr;
  return rtosQueueReceive(set, &member, ticks, false) ? member : nullptr;
}

extern "C" SemaphoreHandle_t rtosSemaphoreCreate(int kind, UBaseType_t most, UBaseType_t first) {
  RtosQueue *semaphore = rtosQueueCreate(most, 0, kind);
  if (semaphore) semaphore->count = first;
  return semaphore;
}
extern "C" BaseType_t xSemaphoreTake(SemaphoreHandle_t semaphore, TickType_t ticks) {
  if (!semaphore) {
    // As FreeRTOS does: a semaphore nobody made is a mistake in the sketch.
    printf("\nassert failed: xQueueSemaphoreTake queue.c:1709 (( pxQueue ))\n");
    abort();
  }
  if (semaphore->kind == RTOS_RECURSIVE && semaphore->holder == current) {
    semaphore->taken++;
    return pdTRUE;
  }
  if (!rtosQueueReceive(semaphore, nullptr, ticks, false)) return pdFALSE;
  if (semaphore->kind >= RTOS_MUTEX) {
    semaphore->holder = current;
    semaphore->taken = 1;
  }
  return pdTRUE;
}
extern "C" BaseType_t xSemaphoreGive(SemaphoreHandle_t semaphore) {
  if (!semaphore) {
    printf("\nassert failed: xQueueGenericSend queue.c:832 (pxQueue)\n");
    abort();
  }
  if (semaphore->kind >= RTOS_MUTEX) {
    if (semaphore->holder != current) return pdFALSE;
    if (--semaphore->taken) return pdTRUE;
    semaphore->holder = nullptr;
    current->priority = current->own;
  }
  return rtosQueueSend(semaphore, nullptr, 0, RTOS_BACK);
}
extern "C" TaskHandle_t xSemaphoreGetMutexHolder(SemaphoreHandle_t semaphore) { return semaphore->holder; }

// --- Event groups ---

struct RtosEvents { uint32_t bits; };

static bool there(uint32_t bits, uint32_t wants, bool all) { return all ? (bits & wants) == wants : (bits & wants) != 0; }

extern "C" EventGroupHandle_t xEventGroupCreate(void) { return (RtosEvents *)calloc(1, sizeof(RtosEvents)); }
extern "C" EventBits_t xEventGroupWaitBits(EventGroupHandle_t group, EventBits_t bits, BaseType_t clear, BaseType_t all, TickType_t ticks) {
  const uint64_t until = deadline(ticks);
  Guard guard;
  const uint32_t now = group->bits;
  if (there(now, bits, all)) {
    if (clear) group->bits &= ~bits;
    return now;
  }
  if (!ticks || depth) return now;
  current->bits = bits;
  current->all = all;
  current->clears = clear;
  // Who sets them leaves what they were then.
  return block(group, until) ? current->bits : group->bits;
}
extern "C" EventBits_t xEventGroupSetBits(EventGroupHandle_t group, EventBits_t bits) {
  Guard guard;
  group->bits |= bits;
  uint32_t clear = 0;
  for (RtosTask *task = tasks; task; task = task->next) {
    if (task->state != BLOCKED || task->on != group || !there(group->bits, task->bits, task->all)) continue;
    if (task->clears) clear |= task->bits;
    task->bits = group->bits;
    wake(task);
  }
  return group->bits &= ~clear;
}
extern "C" EventBits_t xEventGroupClearBits(EventGroupHandle_t group, EventBits_t bits) {
  Guard guard;
  const uint32_t was = group->bits;
  group->bits &= ~bits;
  return was;
}
extern "C" EventBits_t xEventGroupSync(EventGroupHandle_t group, EventBits_t set, EventBits_t wait, TickType_t ticks) {
  xEventGroupSetBits(group, set);
  return xEventGroupWaitBits(group, wait, pdTRUE, pdTRUE, ticks);
}
extern "C" void vEventGroupDelete(EventGroupHandle_t group) { free(group); }

// --- Timers in software: esp_timer's and FreeRTOS's, whose functions one task calls ---

struct esp_timer {
  esp_timer *next;
  void (*call)(void *);
  void *arg;
  uint64_t due, period;
};
struct RtosTimer {
  esp_timer timer;
  const char *name;
  TickType_t period;
  bool reload;
  void *id;
  TimerCallbackFunction_t callback;
};

static esp_timer *timers;
static RtosTask *service;

static void serve(void *) {
  for (;;) {
    esp_timer *found = nullptr;
    void (*call)(void *) = nullptr;
    void *arg = nullptr;
    {
      Guard guard;
      for (esp_timer *timer = timers; timer; timer = timer->next) if (!found || timer->due < found->due) found = timer;
      const uint64_t now = chipMicros();
      if (!found || found->due > now) {
        block(&timers, found ? found->due : NEVER);
        continue;
      }
      call = found->call;
      arg = found->arg;
      found->due = found->period ? found->due + found->period : NEVER;
    }
    call(arg);
  }
}

static void set(esp_timer *timer, uint64_t in, uint64_t period) {
  bool known = false;
  if (!service) service = create(serve, "esp_timer", 4096, nullptr, 22, nullptr, 0);
  Guard guard;
  for (esp_timer *each = timers; each; each = each->next) if (each == timer) known = true;
  if (!known) {
    timer->next = timers;
    timers = timer;
  }
  timer->due = in == NEVER ? NEVER : chipMicros() + in;
  timer->period = period;
  wakeOne(&timers);
  reschedule();
}
static void forget(esp_timer *timer) {
  Guard guard;
  for (esp_timer **at = &timers; *at; at = &(*at)->next) {
    if (*at != timer) continue;
    *at = timer->next;
    break;
  }
}

extern "C" esp_err_t esp_timer_create(const esp_timer_create_args_t *args, esp_timer_handle_t *out) {
  if (!args || !args->callback || !out) return ESP_ERR_INVALID_ARG;
  esp_timer *timer = (esp_timer *)calloc(1, sizeof(esp_timer));
  if (!timer) return ESP_ERR_NO_MEM;
  timer->call = args->callback;
  timer->arg = args->arg;
  timer->due = NEVER;
  *out = timer;
  return ESP_OK;
}
extern "C" bool esp_timer_is_active(esp_timer_handle_t timer) { return timer && timer->due != NEVER; }
extern "C" esp_err_t esp_timer_start_once(esp_timer_handle_t timer, uint64_t timeout) {
  if (!timer) return ESP_ERR_INVALID_ARG;
  if (esp_timer_is_active(timer)) return ESP_ERR_INVALID_STATE;
  set(timer, timeout, 0);
  return ESP_OK;
}
extern "C" esp_err_t esp_timer_start_periodic(esp_timer_handle_t timer, uint64_t period) {
  if (!timer) return ESP_ERR_INVALID_ARG;
  if (esp_timer_is_active(timer)) return ESP_ERR_INVALID_STATE;
  set(timer, period, period < 50 ? 50 : period);
  return ESP_OK;
}
extern "C" esp_err_t esp_timer_restart(esp_timer_handle_t timer, uint64_t timeout) {
  if (!esp_timer_is_active(timer)) return ESP_ERR_INVALID_STATE;
  set(timer, timeout, timer->period ? timeout : 0);
  return ESP_OK;
}
extern "C" esp_err_t esp_timer_stop(esp_timer_handle_t timer) {
  if (!esp_timer_is_active(timer)) return ESP_ERR_INVALID_STATE;
  timer->due = NEVER;
  return ESP_OK;
}
extern "C" esp_err_t esp_timer_delete(esp_timer_handle_t timer) {
  if (!timer) return ESP_ERR_INVALID_ARG;
  forget(timer);
  free(timer);
  return ESP_OK;
}
extern "C" int64_t esp_timer_get_time(void) { return chipMicros(); }
extern "C" int64_t esp_timer_get_next_alarm(void) {
  uint64_t next = NEVER >> 1;
  for (esp_timer *timer = timers; timer; timer = timer->next) if (timer->due < next) next = timer->due;
  return next;
}

static void ring(void *arg) {
  RtosTimer *timer = (RtosTimer *)arg;
  timer->callback(timer);
}
extern "C" TimerHandle_t xTimerCreate(const char *name, TickType_t period, UBaseType_t reload, void *id, TimerCallbackFunction_t callback) {
  RtosTimer *timer = (RtosTimer *)calloc(1, sizeof(RtosTimer));
  if (!timer) return nullptr;
  timer->timer.call = ring;
  timer->timer.arg = timer;
  timer->timer.due = NEVER;
  timer->name = name;
  timer->period = period;
  timer->reload = reload;
  timer->id = id;
  timer->callback = callback;
  return timer;
}
extern "C" BaseType_t rtosTimerStart(TimerHandle_t timer) {
  if (!timer) return pdFAIL;
  const uint64_t period = timer->period * 1000ULL;
  set(&timer->timer, period, timer->reload ? period : 0);
  return pdPASS;
}
extern "C" BaseType_t rtosTimerStop(TimerHandle_t timer) {
  if (!timer) return pdFAIL;
  timer->timer.due = NEVER;
  return pdPASS;
}
extern "C" BaseType_t rtosTimerDelete(TimerHandle_t timer) {
  if (!timer) return pdFAIL;
  forget(&timer->timer);
  free(timer);
  return pdPASS;
}
extern "C" BaseType_t rtosTimerPeriod(TimerHandle_t timer, TickType_t period) {
  if (!timer) return pdFAIL;
  timer->period = period;
  return rtosTimerStart(timer);
}
extern "C" BaseType_t xTimerIsTimerActive(TimerHandle_t timer) { return timer->timer.due != NEVER; }
extern "C" void *pvTimerGetTimerID(TimerHandle_t timer) { return timer->id; }
extern "C" void vTimerSetTimerID(TimerHandle_t timer, void *id) { timer->id = id; }
extern "C" const char *pcTimerGetName(TimerHandle_t timer) { return timer->name; }
extern "C" TickType_t xTimerGetPeriod(TimerHandle_t timer) { return timer->period; }
extern "C" void vTimerSetReloadMode(TimerHandle_t timer, UBaseType_t reload) { timer->reload = reload; }

// --- The watchdog of the tasks ---

extern "C" esp_err_t esp_task_wdt_init(const esp_task_wdt_config_t *config) {
  patience = config->timeout_ms * 1000ULL;
  return ESP_OK;
}
extern "C" esp_err_t esp_task_wdt_reconfigure(const esp_task_wdt_config_t *config) { return esp_task_wdt_init(config); }
esp_err_t esp_task_wdt_init(uint32_t timeout, bool) {
  patience = timeout * 1000000ULL;
  return ESP_OK;
}
extern "C" esp_err_t esp_task_wdt_deinit(void) { return ESP_OK; }

// Looks every so often whether one hasn't said anything for too long.
static void watch(void *) {
  const uint64_t now = chipMicros();
  for (RtosTask *task = tasks; task; task = task->next) {
    if (task->fed == NEVER || now - task->fed < patience) continue;
    printf("E (%u) task_wdt: Task watchdog got triggered. The following tasks did not reset the watchdog in time:\nE (%u) task_wdt:  - %s (CPU %d)\nE (%u) task_wdt: Aborting.\n\nRebooting...\n",
      (unsigned)(now / 1000), (unsigned)(now / 1000), task->name, task->core < 0 ? 0 : task->core, (unsigned)(now / 1000));
    fflush(stdout);
    chipFinish(CHIP_JOB_SENT);
    chipAsk(CHIP_RESTART, CHIP_BY_WATCHDOG);
  }
}
extern "C" esp_err_t esp_task_wdt_add(TaskHandle_t task) {
  static esp_timer *watcher;
  if (!watcher) {
    esp_timer_create_args_t args = {};
    args.callback = watch;
    esp_timer_create(&args, &watcher);
    esp_timer_start_periodic(watcher, 100000);
  }
  (task ? task : current)->fed = chipMicros();
  return ESP_OK;
}
extern "C" esp_err_t esp_task_wdt_reset(void) {
  if (current->fed == NEVER) return ESP_ERR_NOT_FOUND;
  current->fed = chipMicros();
  return ESP_OK;
}
extern "C" esp_err_t esp_task_wdt_delete(TaskHandle_t task) {
  (task ? task : current)->fed = NEVER;
  return ESP_OK;
}
