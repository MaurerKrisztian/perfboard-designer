/** What a program asks its chip for, by the number in x17: what about is in x10 and on, where the answer
 *  goes. The fixture in tests/fixtures/rv32/chip.c uses this calling convention. */
export const enum Call {
  // Time.
  Micros = 1, SleepUntil, Round, Wait, Date,
  // The program itself.
  Interrupts = 10, Handler, Raise, Heap, Restart, Cause, Stop, DeepSleep, Unique,
  // Its pins.
  PinMode = 20, PinWrite, PinRead, PinWatch, Pwm, PwmStop, Pulse, PulseLength, Analog, Dac, Wave,
  // Its serial ports.
  SerialBegin = 40, SerialEnd, SerialWrite, SerialRoom, SerialAvailable, SerialRead, SerialPeek,
  // I2C.
  WireBegin = 50, WireEnd, WireSpeed, WireGo, WireResult, WireListen, WireTake, WireGive,
  // SPI.
  SpiBegin = 60, SpiEnd, SpiMode, SpiGo,
  // Timers, and what it keeps without a supply.
  Timer = 70, StoreRead, StoreWrite,
  // The network it's on.
  NetOn = 80, NetListen, NetAccept, NetAvailable, NetRead, NetWrite, NetClose, NetOut,
}

/** What a program can wait for. */
export const enum Job { Pulse = 0, Wave = 1, Wire = 2, Spi = 4, Serial = 8 }

/** The interrupts there are: the first 64 are the pins'. */
export const enum Interrupt { Timer = 64, WireReceived = 100, WireRequested = 102, Task = 112 }

/** Why a program was started. */
export const enum Cause { Supply = 0, Pin = 1, Program = 2, Watchdog = 3, Crash = 4, Sleep = 5 }
