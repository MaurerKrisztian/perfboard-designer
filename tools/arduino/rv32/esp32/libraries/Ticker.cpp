#include "Ticker.h"

Ticker::Ticker() : _timer(nullptr) {}
Ticker::~Ticker() { detach(); }

void Ticker::_attach_ms(uint32_t milliseconds, bool repeat, callback_with_arg_t callback, uint32_t arg) {
  detach();
  esp_timer_create_args_t how = {};
  how.arg = reinterpret_cast<void *>(arg);
  how.callback = callback;
  how.dispatch_method = ESP_TIMER_TASK;
  how.name = "Ticker";
  esp_timer_create(&how, &_timer);
  if (repeat) esp_timer_start_periodic(_timer, milliseconds * 1000ULL);
  else esp_timer_start_once(_timer, milliseconds * 1000ULL);
}
void Ticker::detach() {
  if (!_timer) return;
  esp_timer_stop(_timer);
  esp_timer_delete(_timer);
  _timer = nullptr;
}
bool Ticker::active() { return _timer && esp_timer_is_active(_timer); }
