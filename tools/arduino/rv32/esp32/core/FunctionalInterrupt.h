// Interrupts that call anything that can be called: a lambda that keeps something, a member function.
#pragma once
#include <stdint.h>
#include <functional>
void attachInterrupt(uint8_t pin, std::function<void(void)> function, int mode);
