// The files a board keeps in its own memory. Written for Perfboard Designer's simulated chip, which has room
// for 30 KB of them and remembers them as long as the simulation does; used as Espressif's is.
#pragma once
#include "FS.h"

namespace fs {
class LittleFSFS : public FS {
public:
  LittleFSFS();
  bool begin(bool formatOnFail = false, const char *basePath = "/littlefs", uint8_t maxOpenFiles = 10, const char *partitionLabel = "spiffs");
  bool format();
  size_t totalBytes();
  size_t usedBytes();
  void end();
};
}
extern fs::LittleFSFS LittleFS;
