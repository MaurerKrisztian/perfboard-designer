// What a sketch can call without including anything: the names someone who misspells one most likely
// meant, and what the program editor offers as you type (src/ui/program/).

export const ARDUINO_FUNCTIONS = [
  "pinMode", "digitalWrite", "digitalRead", "analogRead", "analogWrite", "analogReference", "delay", "delayMicroseconds", "millis", "micros", "map", "constrain", "random", "randomSeed", "tone", "noTone",
  "pulseIn", "pulseInLong", "shiftOut", "shiftIn", "attachInterrupt", "detachInterrupt", "digitalPinToInterrupt", "interrupts", "noInterrupts", "min", "max", "abs", "sq", "sqrt", "pow", "sin", "cos", "tan", "round",
  "bitRead", "bitWrite", "bitSet", "bitClear", "bit", "lowByte", "highByte", "isDigit", "isAlpha", "isSpace", "strcmp", "strlen", "memset", "memcpy", "sprintf", "atoi", "atof", "dtostrf", "floor", "ceil", "fabs", "exp", "log",
] as const;

export const ARDUINO_CONSTANTS = [
  "HIGH", "LOW", "INPUT", "OUTPUT", "INPUT_PULLUP", "LED_BUILTIN", "RISING", "FALLING", "CHANGE", "MSBFIRST", "LSBFIRST", "PI", "HEX", "DEC", "BIN", "OCT", "true", "false",
] as const;

export const ARDUINO_TYPES = [
  "void", "int", "long", "float", "double", "char", "bool", "boolean", "byte", "word", "unsigned", "const", "static", "volatile", "String", "uint8_t", "int8_t", "uint16_t", "int16_t", "uint32_t", "int32_t", "size_t", "struct", "enum",
] as const;

export const ARDUINO_NAMES: readonly string[] = [...ARDUINO_FUNCTIONS, ...ARDUINO_CONSTANTS, ...ARDUINO_TYPES, "Serial", "Serial1", "setup", "loop", "return", "while", "switch", "break", "continue", "else", "PROGMEM"];
