// Espressif's log says nothing unless it's switched on in Arduino's Tools menu ("Core Debug Level"), which is
// off there and here.
#pragma once
#include <stdint.h>
#define ARDUHAL_LOG_LEVEL_NONE 0
#define ARDUHAL_LOG_LEVEL_ERROR 1
#define ARDUHAL_LOG_LEVEL_WARN 2
#define ARDUHAL_LOG_LEVEL_INFO 3
#define ARDUHAL_LOG_LEVEL_DEBUG 4
#define ARDUHAL_LOG_LEVEL_VERBOSE 5
#ifndef CORE_DEBUG_LEVEL
#define CORE_DEBUG_LEVEL 0
#endif
#define ARDUHAL_LOG_LEVEL CORE_DEBUG_LEVEL
#define log_printf(...) do {} while (0)
#define log_e(...) do {} while (0)
#define log_w(...) do {} while (0)
#define log_i(...) do {} while (0)
#define log_d(...) do {} while (0)
#define log_v(...) do {} while (0)
#define log_n(...) do {} while (0)
#define log_buf_e(...) do {} while (0)
#define log_buf_d(...) do {} while (0)
