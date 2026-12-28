import type {Datasheet} from "./datasheet-links";
import {datasheetByNumber} from "./datasheet-numbers";

// Generic catalog entries describe a package, not a particular orderable part. Keep these
// examples separate from exact matches so a reference never becomes a part-number match.
const references = new Map<string, Datasheet>();

function reference(ids: string, example: string, from: string, url: string, page?: number) {
  const sheet = {example, from, url, ...(page && {page})};
  for (const id of ids.split(" ")) references.set(id, sheet);
}

function drawing(ids: string, example: string, from: string, url: string) {
  for (const id of ids.split(" ")) references.set(id, {example, from, url, drawing: true});
}

reference("latching-switch", "482793 (form the leads to fit the grid)", "Switch Electronics",
  "https://cdn.shopify.com/s/files/1/0695/1347/8453/files/482793.pdf");
reference("resistor", "MRS25", "Vishay",
  "https://www.vishay.com/docs/28724/mrs16m25.pdf", 3);
reference("ceramic-capacitor", "D series", "Vishay",
  "https://www.vishay.com/docs/28549/dseries.pdf");
reference("electrolytic-capacitor electrolytic-capacitor-6.3mm", "UVR series", "Nichicon",
  "https://www.nichicon.co.jp/products/pdfs/uvr.pdf");
reference("electrolytic-capacitor-8mm electrolytic-capacitor-10mm electrolytic-capacitor-12.5mm electrolytic-capacitor-16mm", "UVR series", "Nichicon",
  "https://www.nichicon.co.jp/english/series_items/catalog_pdf/e-uvr.pdf");
reference("inductor", "78F series", "Bourns",
  "https://www.bourns.com/pdfs/78F_series.pdf");
reference("resistor-1206", "CRCW1206", "Vishay",
  "https://www.vishay.com/docs/20035/dcrcwe3.pdf");
reference("ceramic-capacitor-1206", "KAM 1206", "KYOCERA AVX",
  "https://datasheets.kyocera-avx.com/AutoMLCCKAM.pdf");
reference("led", "WP7113ID", "Kingbright",
  "https://www.kingbrightusa.com/images/catalog/SPEC/WP7113ID.pdf");
reference("led-3mm", "WP710A10ID", "Kingbright",
  "https://www.kingbrightusa.com/images/catalog/spec/WP710A10ID.pdf");
reference("led-1206", "APT3216SURCK", "Kingbright",
  "https://www.kingbrightusa.com/images/catalog/SPEC/APT3216SURCK.pdf");
reference("bicolor-led-2", "WP57EGW", "Kingbright",
  "https://www.kingbrightusa.com/images/catalog/SPEC/WP57EGW.pdf");
reference("bicolor-led-cc", "WP59EGW", "Kingbright",
  "https://www.kingbrightusa.com/images/catalog/SPEC/WP59EGW.pdf");
reference("bicolor-led-ca", "WP59EGW/CA", "Kingbright",
  "https://www.kingbrightusa.com/images/catalog/SPEC/WP59EGW-CA.pdf");

reference("potentiometer", "PDB181", "Bourns",
  "https://www.bourns.com/pdfs/PDB18.pdf");
reference("crystal-hc49", "ABL series", "Abracon",
  "https://abracon.com/Resonators/ABL.pdf", 4);
reference("battery-9v", "522", "Energizer",
  "https://data.energizer.com/pdfs/522.pdf");
reference("drum-inductor", "RLB0812", "Bourns",
  "https://www.bourns.com/pdfs/rlb.pdf");
reference("cement-resistor-5w cement-resistor-10w", "SQP series", "Aillen",
  "https://www.nextgencomponent.com/uploads/soft/20250405/1-2504050A143Y5.pdf", 4);
reference("pptc", "MF-R series", "Bourns",
  "https://bourns.com/docs/product-datasheets/mf-r.pdf", 3);
reference("tantalum-capacitor", "199D", "Vishay",
  "https://www.vishay.com/docs/40020/199d.pdf");
reference("sip-network", "4608X, circuit 101", "Bourns",
  "https://www.bourns.com/pdfs/4600x.pdf", 2);
reference("supercapacitor", "HY series", "CAP-XX",
  "https://www.cap-xx.com/wp-content/uploads/2024/02/CAP-XX-HY-Series-Datasheet-V4_4.pdf", 4);
reference("ferrite-bead", "BL01RN1-A62", "Murata",
  "https://www.farnell.com/datasheets/20170.pdf", 2);
reference("ptc-thermistor", "PTCCL series", "Vishay",
  "https://www.vishay.com/docs/29085/ptccl30v60vseries.pdf", 4);

reference("dip-switch-2 dip-switch-4 dip-switch-8", "A6D series", "Omron",
  "https://omronfs.omron.com/en_US/ecb/products/pdf/en-a6d_a6dr.pdf", 2);
reference("footswitch-3pdt", "FS series, 3PDT", "Taiway",
  "https://www.taiway.com/userfiles/files/products/09.Foot_Switches/Series%20FS_20241231.pdf", 2);
reference("rocker-switch", "KCD1-101", "Daier",
  "https://www.ecbazis.hu/pdf/switchkcd1-101.pdf");
reference("panel-button-red", "PBS-110", "Moussasoft",
  "https://www.moussasoft.com/wp-content/uploads/2023/09/49.Plastic-Push-Button-Switch%EF%BC%88ME%EF%BC%89.pdf", 18);
reference("panel-button-black", "PBS-110", "Moussasoft",
  "https://www.moussasoft.com/wp-content/uploads/2023/09/49.Plastic-Push-Button-Switch%EF%BC%88ME%EF%BC%89.pdf", 19);
reference("keypad-3x4", "MD0089", "Mantech",
  "https://www.mantech.co.za/Datasheets/Products/md0089.pdf");
reference("reed-switch", "KSK-1A66", "Standex",
  "https://standexdetect.com/wp-content/uploads/sites/2/2025/09/datasheet-reed-switch-series-ksk-1a66_15551c.pdf", 2);
reference("limit-switch", "SS-5GL", "Omron",
  "https://omronfs.omron.com/en_US/ecb/products/pdf/en-ss.pdf", 5);
reference("speaker-28", "CLS0281", "Same Sky",
  "https://www.sameskydevices.com/product/resource/cls0281.pdf", 2);
reference("speaker-40", "CLS0401MAE", "Same Sky",
  "https://www.sameskydevices.com/product/resource/cls0401mae.pdf", 2);

reference("header-pins", "TSW", "Samtec",
  "https://suddendocs.samtec.com/catalog_english/tsw_th.pdf");
reference("female-header", "SSW", "Samtec",
  "https://suddendocs.samtec.com/prints/ssw-1xx-xx-xxx-x-xx-xxx-xx-mkt.pdf");
reference("angled-male-2 angled-male-3 angled-male-4 angled-male-5 angled-male-6 angled-male-8 angled-male-10", "TSW right-angle", "Samtec",
  "https://suddendocs.samtec.com/catalog_english/tsw_th.pdf", 2);
reference("angled-female-2 angled-female-3 angled-female-4 angled-female-5 angled-female-6 angled-female-8 angled-female-10", "SSW right-angle", "Samtec",
  "https://suddendocs.samtec.com/prints/ssw-1xx-xx-xxx-x-xx-xxx-xx-mkt.pdf", 2);
reference("jumper-cap", "SNT", "Samtec",
  "https://suddendocs.samtec.com/catalog_english/snt.pdf");
reference("screw-terminal-2 screw-terminal-3", "DG500-5.08", "Degson",
  "https://www.dena-de.com/uploads/shop/recursos/DG500.pdf");
reference("screw-terminal-254-2 screw-terminal-254-3 screw-terminal-254-4", "KF128-2.54", "Kefa",
  "https://www.laskakit.cz/user/related_files/2001152333_cixi-kefa-elec-kf128-2-54-2p_c474920.pdf");
reference("micro-usb-breakout", "USB Micro-B breakout", "SparkFun",
  "https://cdn.sparkfun.com/datasheets/BreakoutBoards/Breakout%20Board%20for%20USB%20microB.pdf");
reference("binding-post-red binding-post-black", "3750 series", "Pomona",
  "https://www.pomonaelectronics.com/files/datasheets/binding-post-gold-plated.pdf");
reference("test-loop", "5000 series", "Keystone",
  "https://www.ftcelectronics.ph/datasheets-e3/5000.pdf");
drawing("spacer-brass-m3-5mm spacer-brass-m3-6mm spacer-brass-m3-10mm spacer-brass-m3-14mm spacer-brass-m3-15mm spacer-brass-m3-20mm spacer-brass-m3-25mm spacer-brass-m3-30mm spacer-brass-m3-40mm spacer-brass-m3-50mm", "M3 male-female dimensional drawing", "Multicomp Pro",
  "https://www.farnell.com/datasheets/3456964.pdf");

drawing("pololu-d24v22f5", "D24V22Fx dimension drawing", "Pololu",
  "https://www.pololu.com/file/0J1031/d24v22fx-step-down-voltage-regulator-dimension-diagram.pdf");
drawing("pololu-u3v16f5", "U3V16Fx dimension drawing", "Pololu",
  "https://www.pololu.com/file/0J1921/step-up-voltage-regulator-u3v16fx-dimensions.pdf");
drawing("dip-14-logic", "N14A package drawing", "Texas Instruments",
  "https://www.ti.com/lit/ml/mpdi093/mpdi093.pdf");
drawing("dip-16-logic", "N16E package drawing", "Texas Instruments",
  "https://www.ti.com/lit/ml/mpdi094/mpdi094.pdf");
reference("seeed-xiao", "XIAO series pinouts", "Seeed Studio",
  "https://www.seeedstudio.com/blog/wp-content/uploads/2022/08/Seeed-Studio-XIAO-Series-Package-and-PCB-Design.pdf", 2);

// Reuse the same manufacturer PDF as the corresponding part-number lookup.
for (const [id, example] of Object.entries({
  transistor: "2N3904", mosfet: "IRLZ44N", "power-transistor": "TIP120", "transistor-to126": "BD139",
  diode: "1N4148", "zener-diode": "1N4733A", "schottky-diode": "1N5819", "tvs-diode": "P6KE15A",
  "diode-sod-123": "1N4148W", "zener-diode-sod-123": "BZT52C5V1", "schottky-diode-sod-123": "1N5819HW",
  "ir-led": "TSAL6100", photodiode: "BPW34", phototransistor: "BPW96",
})) {
  const found = datasheetByNumber(example);
  if (found) references.set(id, {...found.sheet, example});
}

export const referenceEntries = (): [string, Datasheet][] => [...references];
