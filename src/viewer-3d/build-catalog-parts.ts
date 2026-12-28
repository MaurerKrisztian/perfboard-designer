import {buildThroughHole} from "./parts/through-hole";
import {buildDiscrete} from "./parts/discretes";
import {Group} from "three";
import {AdvancedComponentDefinition, PinOffset} from "../parts/advanced-component-definitions";
import {ViewerAdvancedPart} from "./project-data";
import {SceneKit} from "./scene-kit";
import {buildAudioJack} from "./parts/audio-jack";
import {buildBattery9v} from "./parts/battery-9v";
import {buildBindingPost} from "./parts/binding-post";
import {buildBrassSpacer} from "./parts/brass-spacer";
import {bodyBounds} from "./parts/part-geometry";
import {buildBreakoutModule, isBreakoutModule} from "./parts/breakout-module";
import {buildBridgeRectifier} from "./parts/bridge-rectifier";
import {buildBuzzer} from "./parts/buzzer";
import {buildCellHolder} from "./parts/cell-holder";
import {buildCeramicResonator} from "./parts/ceramic-resonator";
import {buildCoinCellHolder} from "./parts/coin-cell-holder";
import {buildCrystal} from "./parts/crystal";
import {buildDcMotor} from "./parts/dc-motor";
import {buildDcBarrelJack} from "./parts/dc-barrel-jack";
import {buildDhtSensor} from "./parts/dht-sensor";
import {buildDipSwitch} from "./parts/dip-switch";
import {buildDualPot} from "./parts/dual-pot";
import {buildElectretMic} from "./parts/electret-mic";
import {buildFemaleHeader} from "./parts/female-header";
import {buildFilmCapacitor} from "./parts/film-capacitor";
import {buildFootswitch} from "./parts/footswitch";
import {buildFuseHolder} from "./parts/fuse-holder";
import {buildIrReceiver} from "./parts/ir-receiver";
import {buildJstXh} from "./parts/jst-xh";
import {buildKeypad} from "./parts/keypad";
import {buildJumperCap} from "./parts/jumper-cap";
import {buildLatchingSwitch} from "./parts/latching-switch";
import {buildLdr} from "./parts/ldr";
import {buildLedBargraph} from "./parts/led-bargraph";
import {buildPanelButton} from "./parts/panel-button";
import {buildPhoneJack} from "./parts/phone-jack";
import {buildPushButton, buildTactileSwitch} from "./parts/push-button";
import {buildRcaJack} from "./parts/rca-jack";
import {buildHiLink} from "./parts/hi-link";
import {buildSipConverter} from "./parts/sip-converter";
import {buildRelay} from "./parts/relay";
import {buildRgbLed} from "./parts/rgb-led";
import {buildRockerSwitch} from "./parts/rocker-switch";
import {buildRotaryEncoder} from "./parts/rotary-encoder";
import {buildRotarySwitch} from "./parts/rotary-switch";
import {buildScrewTerminal} from "./parts/screw-terminal";
import {buildServo} from "./parts/servo";
import {buildSevenSegment} from "./parts/seven-segment";
import {buildSlideSwitch} from "./parts/slide-switch";
import {buildSpeaker} from "./parts/speaker";
import {buildStepper} from "./parts/stepper";
import {buildThermistor} from "./parts/thermistor";
import {buildStaggeredTo220} from "./parts/to220";
import {buildToggleSwitch} from "./parts/toggle-switch";
import {buildTransformer} from "./parts/transformer";
import {buildTrimmer} from "./parts/trimmer";
import {buildUltrasonicSensor} from "./parts/ultrasonic-sensor";

export function buildCatalogPart(kit: SceneKit, part: ViewerAdvancedPart, definition: AdvancedComponentDefinition | undefined, offsets: PinOffset[]): Group | null {
  if (!definition) return null;
  if (definition.hiLink) return buildHiLink(kit, definition, definition.hiLink);
  if (definition.spacerHeightMm) return buildBrassSpacer(kit, definition.spacerHeightMm, bodyBounds(definition).width / 2);
  if (isBreakoutModule(part.definitionId)) return buildBreakoutModule(kit, part.definitionId, definition, part.mounting === "wire-legs", part.upright);
  switch (part.definitionId) {
    case "hc-sr04": return buildUltrasonicSensor(kit, definition, part.mounting === "wire-legs");
    case "r-78e3v3":
    case "r-78e5v0":
    case "r-78e12":
    case "b0505s-1wr3":
    case "b0512s-1wr3": return buildSipConverter(kit, definition);
    case "bridge-rectifier": return buildBridgeRectifier(kit, definition);
    case "tda2030a":
    case "tda2050":
    case "lm1875":
    case "tda2003":
    case "tda7297": return buildStaggeredTo220(kit, definition, part.value || definition.fallbackLabel);
    case "speaker-28":
    case "speaker-40": return buildSpeaker(kit, definition);
    case "rca-jack-black":
    case "rca-jack-red":
    case "rca-jack-white": return buildRcaJack(kit, definition);
    case "phone-jack-mono":
    case "phone-jack-stereo": return buildPhoneJack(kit, definition);
    case "potentiometer-dual": return buildDualPot(kit, definition);
    case "transformer-ei30": return buildTransformer(kit, definition, part.value);
    case "screw-terminal-2":
    case "screw-terminal-3":
    case "screw-terminal-254-2":
    case "screw-terminal-254-3":
    case "screw-terminal-254-4": return buildScrewTerminal(kit, definition);
    case "push-button": return buildPushButton(kit, definition);
    case "slide-switch": return buildSlideSwitch(kit, definition);
    case "trimmer": return buildTrimmer(kit, definition, part.value);
    case "female-header": return buildFemaleHeader(kit, offsets);
    case "jumper-cap": return buildJumperCap(kit, definition);
    case "buzzer": return buildBuzzer(kit, definition);
    case "relay-dpdt": return buildRelay(kit, definition, part.value);
    case "rgb-led-cathode":
    case "rgb-led-anode":
    case "ws2812d-f5": return buildRgbLed(kit, definition);
    case "crystal-hc49": return buildCrystal(kit, definition, part.value);
    case "ceramic-resonator": return buildCeramicResonator(kit, definition, part.value);
    case "ldr": return buildLdr(kit, definition);
    case "thermistor": return buildThermistor(kit, definition);
    case "film-capacitor": return buildFilmCapacitor(kit, definition, part.value);
    case "dip-switch-2":
    case "dip-switch-4":
    case "dip-switch-8": return buildDipSwitch(kit, definition);
    case "seven-segment-cc":
    case "seven-segment-ca": return buildSevenSegment(kit, definition);
    case "fuse-holder": return buildFuseHolder(kit, definition, part.value);
    case "rotary-encoder": return buildRotaryEncoder(kit, definition);
    case "dc-barrel-jack": return buildDcBarrelJack(kit, definition);
    case "tactile-6x6":
    case "tactile-2pin-6mm": return buildTactileSwitch(kit, definition);
    case "latching-switch": return buildLatchingSwitch(kit, definition);
    case "toggle-spdt":
    case "toggle-dpdt": return buildToggleSwitch(kit, definition);
    case "footswitch-3pdt": return buildFootswitch(kit, definition);
    case "rocker-switch": return buildRockerSwitch(kit, definition);
    case "panel-button-red": return buildPanelButton(kit, definition, "#d32f2f");
    case "panel-button-black": return buildPanelButton(kit, definition, "#2a2e34");
    case "rotary-switch-1p12t":
    case "rotary-switch-2p6t":
    case "rotary-switch-3p4t":
    case "rotary-switch-4p3t": return buildRotarySwitch(kit, definition);
    case "keypad-4x4":
    case "keypad-3x4": return buildKeypad(kit, definition);
    case "battery-9v": return buildBattery9v(kit, definition);
    case "servo-sg90": return buildServo(kit, definition);
    case "dc-motor-130": return buildDcMotor(kit, definition);
    case "stepper-28byj48": return buildStepper(kit, definition);
    case "binding-post-red": return buildBindingPost(kit, "#c62828");
    case "binding-post-black": return buildBindingPost(kit, "#23262b");
    case "led-bargraph-10": return buildLedBargraph(kit, definition);
    case "seven-segment-4-cc":
    case "seven-segment-4-ca": return buildSevenSegment(kit, definition, 4);
    case "ir-receiver": return buildIrReceiver(kit, definition);
    case "dht22": return buildDhtSensor(kit, definition, "#dadddc", 25, "DHT22");
    case "dht11": return buildDhtSensor(kit, definition, "#3d8fd1", 15.5, "DHT11");
    case "electret-mic": return buildElectretMic(kit, definition);
    case "audio-jack-3-5mm": return buildAudioJack(kit, definition);
    case "jst-xh-2":
    case "jst-xh-3":
    case "jst-xh-4":
    case "jst-xh-5": return buildJstXh(kit, definition);
    case "coin-cell-holder": return buildCoinCellHolder(kit, definition);
    case "battery-2xaa": return buildCellHolder(kit, definition, {diameter: 14.5, length: 50.5, wrap: "#2f7d4a", plusTowardRight: [false, true]});
    case "battery-18650": return buildCellHolder(kit, definition, {diameter: 18.6, length: 65, wrap: "#2563a6", plusTowardRight: [false]});
    default: return buildDiscrete(kit, definition, part.value) ?? buildThroughHole(kit, definition);
  }
}
