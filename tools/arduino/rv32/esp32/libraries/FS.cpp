#include "FS.h"
#include "FSImpl.h"

// What a file and a file system are to a sketch, over whichever keeps them: the chip's own memory
// (LittleFS.cpp) or a card (SD.cpp).

namespace fs {
size_t File::write(uint8_t byte) { return write(&byte, 1); }
size_t File::write(const uint8_t *bytes, size_t size) { return *this ? _p->write(bytes, size) : 0; }
size_t File::read(uint8_t *bytes, size_t size) { return *this ? _p->read(bytes, size) : 0; }
int File::available() { return *this ? _p->size() - _p->position() : 0; }
int File::read() {
  uint8_t byte;
  return *this && _p->read(&byte, 1) == 1 ? byte : -1;
}
int File::peek() {
  if (!*this) return -1;
  const size_t at = _p->position();
  const int byte = read();
  _p->seek(at, SeekSet);
  return byte;
}
void File::flush() { if (*this) _p->flush(); }
bool File::seek(uint32_t to, SeekMode mode) { return *this && _p->seek(to, mode); }
size_t File::position() const { return *this ? _p->position() : 0; }
size_t File::size() const { return *this ? _p->size() : 0; }
bool File::setBufferSize(size_t size) { return *this && _p->setBufferSize(size); }
void File::close() {
  if (_p) _p->close();
  _p = nullptr;
}
File::operator bool() const { return _p != nullptr && *_p; }
time_t File::getLastWrite() { return *this ? _p->getLastWrite() : 0; }
const char *File::path() const { return *this ? _p->path() : nullptr; }
const char *File::name() const { return *this ? _p->name() : nullptr; }
boolean File::isDirectory(void) { return *this && _p->isDirectory(); }
boolean File::seekDir(long to) { return *this && _p->seekDir(to); }
File File::openNextFile(const char *mode) { return *this ? _p->openNextFile(mode) : File(); }
String File::getNextFileName(void) { return *this ? _p->getNextFileName() : String(); }
String File::getNextFileName(boolean *isDir) { return *this ? _p->getNextFileName(isDir) : String(); }
void File::rewindDirectory(void) { if (*this) _p->rewindDirectory(); }

File FS::open(const String &path, const char *mode, const bool create) { return open(path.c_str(), mode, create); }
File FS::open(const char *path, const char *mode, const bool create) { return _impl ? File(_impl->open(path, mode, create)) : File(); }
bool FS::exists(const char *path) { return _impl && _impl->exists(path); }
bool FS::exists(const String &path) { return exists(path.c_str()); }
bool FS::remove(const char *path) { return _impl && _impl->remove(path); }
bool FS::remove(const String &path) { return remove(path.c_str()); }
bool FS::rename(const char *from, const char *to) { return _impl && _impl->rename(from, to); }
bool FS::rename(const String &from, const String &to) { return rename(from.c_str(), to.c_str()); }
bool FS::mkdir(const char *path) { return _impl && _impl->mkdir(path); }
bool FS::mkdir(const String &path) { return mkdir(path.c_str()); }
bool FS::rmdir(const char *path) { return _impl && _impl->rmdir(path); }
bool FS::rmdir(const String &path) { return rmdir(path.c_str()); }
void FSImpl::mountpoint(const char *at) { _mountpoint = at; }
const char *FSImpl::mountpoint() { return _mountpoint; }
}
