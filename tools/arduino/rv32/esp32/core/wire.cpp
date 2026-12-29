#include "core.h"
// What the Wire library sees to when the board is a slave.
void (*wireListener)(int number);
void wireInterrupt(int number) { if (wireListener) wireListener(number); }
