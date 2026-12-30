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
    *(.rodata .rodata.* .srodata .srodata.* .gnu.linkonce.r.*)
    . = ALIGN(8);
  }
  __data_from = LOADADDR(.data);
  .data 0x200000 : AT(ADDR(.text) + SIZEOF(.text))
  {
    __data_start = .;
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
    . = ALIGN(8);
  }
  __bss_start = ADDR(.bss);
  __bss_end = ADDR(.bss) + SIZEOF(.bss);
  _end = .;
  /DISCARD/ : { *(.eh_frame .eh_frame.* .eh_frame_hdr .comment .gcc_except_table*) }
}
