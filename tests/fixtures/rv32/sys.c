#include <sys/types.h>
#include <sys/stat.h>
#include <errno.h>
#include <unistd.h>
static int call(int which, int a, int b) { register int a0 asm("a0") = a; register int a1 asm("a1") = b; register int a7 asm("a7") = which; asm volatile("ecall" : "+r"(a0) : "r"(a1), "r"(a7) : "memory"); return a0; }
extern char _end[];
static char *top = _end;
void *_sbrk(ptrdiff_t by) { char *was = top; top += by; return was; }
int _write(int f, const char *p, int n) { call(2, (int)p, n); return n; }
int _read(int f, char *p, int n) { return 0; }
int _close(int f) { return -1; }
int _lseek(int f, int a, int b) { return 0; }
int _fstat(int f, struct stat *s) { s->st_mode = S_IFCHR; return 0; }
int _isatty(int f) { return 1; }
void _exit(int c) { call(1, c, 0); for (;;); }
int _kill(int a, int b) { return -1; }
int _getpid(void) { return 1; }
