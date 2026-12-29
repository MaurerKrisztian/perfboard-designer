#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
static uint32_t seed = 12345;
static uint32_t next(void) { seed ^= seed << 13; seed ^= seed >> 17; seed ^= seed << 5; return seed; }
static uint32_t odd(void) { static const uint32_t some[] = {0, 1, 2, 0xffffffff, 0x80000000, 0x7fffffff, 0x8000, 0xffff, 0xff, 0x100, 31, 32}; uint32_t r = next(); return r % 3 == 0 ? some[next() % 12] : r; }
static int cmp(const void *a, const void *b) { double p = *(const double*)a, q = *(const double*)b; return p < q ? -1 : p > q; }
static float fval(void) { uint32_t r = next() % 12; return r == 0 ? 0 : r == 1 ? 1 : r == 2 ? -1 : r == 3 ? 1e30f : r == 4 ? 0.5f : ((int32_t)next()) / (float)(next() % 100000 + 1); }
static double dval(void) { uint32_t r = next() % 12; return r == 0 ? 0 : r == 1 ? 1 : r == 2 ? -1 : r == 3 ? 1e300 : r == 4 ? 0.5 : ((int32_t)next()) / (double)(next() % 100000 + 1); }
int main(void) {
  uint32_t h = 0;
#define MIX(v) (h = (h ^ (uint32_t)(v)) * 16777619u)
  for (int i = 0; i < 40000; i++) {
    uint32_t p = odd(), q = odd(); int32_t s = (int32_t)p, t = (int32_t)q; int k = q & 31;
    MIX(p + q); MIX(p - q); MIX(p * q); MIX(p ^ q); MIX(p & q); MIX(p | q); MIX(p << k); MIX(p >> k); MIX(s >> k);
    MIX(p < q); MIX(s < t); MIX(p >= q); MIX(s >= t); MIX(p == q);
    if (q) { MIX(p / q); MIX(p % q); if (!(s == INT32_MIN && t == -1)) { MIX(s / t); MIX(s % t); } }
    uint64_t P = (uint64_t)p << 32 | q, Q = (uint64_t)odd() << 32 | odd(); int64_t S = (int64_t)P, T = (int64_t)Q;
    uint64_t R = P * Q; MIX(R); MIX(R >> 32); R = P + Q; MIX(R >> 32); R = P - Q; MIX(R >> 32); R = (uint64_t)p * q; MIX(R >> 32); int64_t U = (int64_t)s * t; MIX(U >> 32); U = (int64_t)s * q; MIX(U >> 32);
    if (Q) { R = P / Q; MIX(R); MIX(R >> 32); R = P % Q; MIX(R); if (!(S == INT64_MIN && T == -1)) { U = S / T; MIX(U); U = S % T; MIX(U); } }
    if (i % 4000 == 0) printf("%d %08x\n", i, (unsigned)h);
  }
  float fsum = 0; double dsum = 0;
  for (int i = 0; i < 20000; i++) {
    volatile float a = fval(), b = fval(); volatile double c = dval(), d = dval();
    float r[] = {a + b, a - b, a * b, b != 0 ? a / b : 1, sqrtf(fabsf(a)), -a, fabsf(b), a < b, a <= b, a == b, copysignf(a, b), fminf(a, b), fmaxf(a, b)};
    double e[] = {c + d, c - d, c * d, d != 0 ? c / d : 1, sqrt(fabs(c)), -c, fabs(d), c < d, c <= d, c == d, copysign(c, d), fmin(c, d), fmax(c, d), (double)a, (float)d};
    for (unsigned k = 0; k < sizeof r / sizeof *r; k++) { uint32_t v; memcpy(&v, &r[k], 4); MIX(v); }
    for (unsigned k = 0; k < sizeof e / sizeof *e; k++) { uint64_t v; memcpy(&v, &e[k], 8); MIX(v); MIX(v >> 32); }
    if (fabsf(a) < 2e9f) { MIX((int32_t)a); MIX(lrintf(a)); MIX((int32_t)floorf(a)); MIX((int32_t)ceilf(a)); MIX((int32_t)roundf(a)); }
    if (fabs(c) < 2e9) { MIX((int32_t)c); MIX(lrint(c)); MIX((int32_t)floor(c)); MIX((int64_t)(c * 1000) >> 8); }
    if (a >= 0 && a < 4e9f) MIX((uint32_t)a);
    if (c >= 0 && c < 4e9) MIX((uint32_t)c);
    MIX((int32_t)(float)(int32_t)next()); { float z = (float)next(); uint32_t v; memcpy(&v, &z, 4); MIX(v); double y = (double)next(); uint64_t w; memcpy(&w, &y, 8); MIX(w >> 32); }
    if (i % 4000 == 0) printf("f %d %08x\n", i, (unsigned)h);
  }
  double list[200]; for (int i = 0; i < 200; i++) list[i] = sin(i * 0.37) * exp(i * 0.01) + pow(1.01, i);
  qsort(list, 200, sizeof *list, cmp);
  for (int i = 0; i < 200; i += 25) printf("%.9f %g %e\n", list[i], list[i], list[i]);
  for (int i = 0; i < 12; i++) printf("%.6f %.6f %.6f %.6f %.6f\n", sin(i), cos(i), tan(i), atan2(i, 3), log(i + 1));
  printf("%f %s %5d|%-8s|%08lx %c %lld\n", atof("3.14159"), "text", 42, "left", (unsigned long)0xbeef, 'x', (long long)-1234567890123LL);
  char *text = malloc(100); strcpy(text, "heap"); strcat(text, " works"); puts(text); free(text);
  printf("%d %u %ld\n", atoi("-77"), (unsigned)strtoul("ff", 0, 16), strtol("123abc", 0, 10));
  return 0;
}
