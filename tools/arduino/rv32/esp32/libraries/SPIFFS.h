// The older way to keep files in a board's own memory: the same ones as LittleFS here.
#pragma once
#include "LittleFS.h"

namespace fs {
class SPIFFSFS : public LittleFSFS {};
}
extern fs::SPIFFSFS SPIFFS;
