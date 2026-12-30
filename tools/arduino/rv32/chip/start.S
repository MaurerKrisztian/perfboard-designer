# Where a program starts: its variables get their first values, and the rest of its memory is empty already.
.section .start, "ax"
.globl _start
_start:
.option push
.option norelax
  la gp, __global_pointer$
.option pop
  la a0, __data_start
  la a1, __data_from
  la a2, __data_end
1: bgeu a0, a2, 2f
  lw a3, 0(a1)
  sw a3, 0(a0)
  addi a0, a0, 4
  addi a1, a1, 4
  j 1b
2: call chipStart
