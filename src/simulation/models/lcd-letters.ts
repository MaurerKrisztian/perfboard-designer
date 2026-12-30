// The letters an HD44780 has built in, the chip behind nearly every display of one or two lines: those of
// the kind most are sold with (its "A00"), which has katakana where others have accents. So a "°" sent as a
// computer writes it comes out as two of those, here as there; its own is number 223.

// Each is five dots wide and eight high: a digit for a row, from 0 to 31 ("v"), the leftmost dot worth 16.
// The eighth is left out where it's empty. From 32 on, and from 160 on; the rest it hasn't got.
const FROM_32 = `
  0000000 4444004 aaa0000 aavavaa 4fke5u4 op248j3 cik8lid c480000 2488842 8422248 04lel40 044v440 0000c48 000v000 00000cc 01248g0
  ehjlphe 4c4444e eh1248v v2421he 26aiv22 vgu11he 68guhhe v124888 ehhehhe ehhf12c 0cc0cc0 0cc0c48 248g842 00v0v00 8421248 eh12404
  eh1dlle ehhhvhh uhhuhhu ehggghe sihhhis vgguggv vgguggg ehgnhhf hhhvhhh e44444e 72222ic hikokih ggggggv hrllhhh hhpljhh ehhhhhe
  uhhuggg ehhhlid uhhukih fgge11u v444444 hhhhhhe hhhhha4 hhhllla hha4ahh hhha444 v1248gv e88888e hav4v44 e22222e 4ah0000 000000v
  8420000 00e1fhf ggmphhu 00egghe 11djhhf 00ehvge 698s888 0fhhf1e ggmphhh 40c444e 20622ic ggikoki c44444e 00qllhh 00mphhh 00ehhhe
  00uhugg 00djf11 00mpggg 00ege1u 88s8896 00hhhjd 00hhha4 00hhlla 00ha4ah 00hhf1e 00v248v 2448442 4444444 8442448 042v240 048v840`;
const FROM_160 = `
  0000000 0000sks 7444000 000444s 0000g84 000cc00 0v1v124 00v1648 0024ck4 004vh16 000v44v 002v6ai 008v9a8 000e22v 00u2u2u 000ll16
  000v000 v156448 124ck44 4vhh124 0v4444v 2v26ai2 8v9999i 4v4v444 0f9h12c 8fi2224 0v1111v avaa248 0o1p12s 0v124ah 8v9a887 0hh912c
  0f9l32c 2s4v448 0lll124 e0v4448 888ca88 44v448g 0e0000v 0v1a4ag 4v24el4 2222248 042hhhh ggvgggf 0v1112c 08k2110 4v44ll4 0v11a42
  0e0e0e1 048ghv1 011a4ag 0v8v887 88v9a88 0e2222v 0v1v11v e0v1124 iiii248 04kkllm 0gghiko 0vhhhhv 0vhh124 0o0112s 4i80000 sks0000
  009liid a0e1fhf 00ehuhug 00egche 00hhhjtg 00fkihe 0069hhug 00fhhhf1 00744k8 02q2000 20622222 0k8k000 04ekle4 88s8s8f e0mphhh a0ehhhe
  00mphhug 00djhhf1 0ehvhhe 000blq0 00ehhar a0hhhjd vg848gv 00vaaaj v0ha4ah 00hhhhf1 0v4v440 00v8f9h 00vlvhh 0040v04 0000000 vvvvvvvv`;

// The same as text, for saying what a display shows.
const NAMES_32 = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[¥]^_`abcdefghijklmnopqrstuvwxyz{|}→←";
const NAMES_160 = " 。「」、・ヲァィゥェォャュョッーアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン゛°αäβεµσρg√⁻jˣ¢£ñöpqθ∞ΩüΣπxy千万円÷ █";

const rowsOf = (text: string) => text.trim().split(/\s+/).map(rows => Array.from({length: 8}, (_, i) => parseInt(rows[i] ?? "0", 32)));

const BLANK: readonly number[] = Array.from({length: 8}, () => 0);
const LETTERS: readonly (readonly number[])[] = [
  ...Array.from({length: 32}, () => BLANK), ...rowsOf(FROM_32), ...Array.from({length: 32}, () => BLANK), ...rowsOf(FROM_160),
];

/** A letter's eight rows of dots, by its number. */
export const letterRows = (code: number): readonly number[] => LETTERS[code] ?? BLANK;

/** A letter as text: "▪" for one a program drew itself. */
export const letterText = (code: number): string => code < 16 ? "▪" : code >= 160 ? Array.from(NAMES_160)[code - 160] : code >= 32 && code < 128 ? NAMES_32[code - 32] : " ";
