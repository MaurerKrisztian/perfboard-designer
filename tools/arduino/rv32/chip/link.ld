/* A program for a 32-bit board: the program from 0x1000, its variables from 0x200000 (src/emulator/rv32/cpu.ts). */
ENTRY(_start)
SECTIONS
{
  .text 0x1000 :
  {
    KEEP(*(.start))
    *(.text .text.* .gnu.linkonce.t.*)
    KEEP(*(.init)) KEEP(*(.fini))
    . = ALIGN(4);
    __init_array_start = .;
    KEEP(*(SORT_BY_INIT_PRIORITY(.init_array.*))) KEEP(*(.init_array))
    __init_array_end = .;
    *(.rodata .rodata.* .gnu.linkonce.r.*)
    *(.srodata .srodata.*)
    . = ALIGN(8);
  }
  __data_from = LOADADDR(.data);
  .data 0x200000 : AT(ADDR(.text) + SIZEOF(.text))
  {
    __data_start = .;
    __rtc_start = .;
    *(.rtc.data .rtc.data.*)
    . = ALIGN(4);
    __rtc_noinit = .;
    *(.rtc_noinit .rtc_noinit.* .noinit .noinit.*)
    . = ALIGN(8);
    __rtc_end = .;
    *(.data .data.* .gnu.linkonce.d.*)
    . = ALIGN(8);
    __global_pointer$ = . + 0x800;
    *(.sdata .sdata.* .gnu.linkonce.s.*)
    . = ALIGN(8);
    __data_end = .;
  }
  .bss (NOLOAD) :
  {
    *(.sbss .sbss.* .bss .bss.* .gnu.linkonce.sb.* .gnu.linkonce.b.* COMMON)
    . = ALIGN(16);
  }
  _end = ADDR(.bss) + SIZEOF(.bss);
  /DISCARD/ : { *(.eh_frame .eh_frame.* .eh_frame_hdr .comment .gcc_except_table* .riscv.attributes) }
}
