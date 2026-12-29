import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import {gunzipSync} from "node:zlib";
import {load, near} from "./simulation-bench.mjs";

// The 32-bit boards' processor, held to what a real compiler's program should do: fixtures/rv32/sum.c does all
// kinds of arithmetic, sorts, asks for memory and prints, with newlib's own code for that. sum.txt is what it
// prints when it's built for the computer it's written on. To build sum.bin.gz again:
//   riscv32-unknown-elf-gcc -Os -ffp-contract=off -nostartfiles -nostdlib -T link.ld start.S sys.c sum.c
//     -Wl,--start-group -lm -lc -lgcc -Wl,--end-group, then objcopy -O binary and gzip -9n; chip.bin.gz the same, from chip.c

const {Rv32Cpu, RAM} = await load("emulator/rv32/cpu");
const {Rv32Machine} = await load("emulator/rv32/rv32-machine");
const fixture = name => readFileSync(new URL(`fixtures/rv32/${name}`, import.meta.url));

test("The 32-bit processor computes and prints what the same program does elsewhere", () => {
  const ram = 256 * 1024;
  const cpu = new Rv32Cpu(gunzipSync(fixture("sum.bin.gz")), ram, {step: 1, divide: 0, single: 0, double: 0});
  cpu.x[2] = RAM + ram;
  let [text, done] = ["", false];
  cpu.onCall = () => {
    const {x} = cpu;
    if (x[17] === 1) {
      done = cpu.dead = cpu.asleep = true;
      cpu.halt();
    } else text += Buffer.from(cpu.bytes.subarray(x[10], x[10] + x[11])).toString("latin1");
  };
  cpu.onFault = ({kind, pc}) => assert.fail(`${kind} at ${pc.toString(16)}`);
  cpu.run(3e9);
  assert.ok(done);
  assert.equal(text, fixture("sum.txt").toString());
});

test("The chip round it blinks, dims, counts time, prints, measures and talks on its buses", () => {
  let text = "";
  const image = gunzipSync(fixture("chip.bin.gz")).toString("base64");
  const machine = new Rv32Machine({target: "esp32", image, hertz: 240e6}, {serial: bytes => text += String.fromCharCode(...bytes), notice: kind => assert.fail(kind)});
  const pin = number => machine.pins.get(String(number));
  const [blinks, beats] = [[], []];
  const [HIGH, joined] = [3, (from, to, seen) => { pin(from).outside = drive => { seen?.push([machine.time, drive]); pin(to).hear(drive === HIGH); }; }];
  joined(2, 5, blinks);
  joined(23, 19);
  pin(4).shown = drive => beats.push([machine.time, drive]);
  pin(34).volts = () => 1.65;
  for (let rounds = 0; machine.time < 0.15; rounds++) {
    assert.ok(rounds < 1e5, "it gets on");
    machine.run(0.15);
  }
  assert.equal(text, "10 edges, 100 ticks, 32768 of 65536\nI2C 2\nSPI 1 a5 7e\n");
  const ups = blinks.filter(([, drive]) => drive === HIGH).map(([time]) => time);
  near(ups[1] - ups[0], 0.02, 1e-3, "a blink");
  const highs = beats.filter(([, drive]) => drive === HIGH).map(([time]) => time);
  near(highs[11] - highs[10], 1e-3, 1e-6, "a beat");
  near(beats.find(([time, drive]) => time > highs[10] && drive !== HIGH)[0] - highs[10], 0.25e-3, 1e-6, "how long it's high");
});

// Exercise the board's call interface independently of the unfinished 32-bit Arduino core.
// An idle loop (jal zero, 0) lets the real scheduler advance peripherals between requests.
const {Call, Cause} = await load("emulator/rv32/calls");
const {HIGH, LOW} = await load("emulator/pin");
function idleBoard(events = {}) {
  const image = Buffer.from([0x6f, 0, 0, 0]).toString("base64");
  const machine = new Rv32Machine({target: "esp32", image, hertz: 240e6}, {notice: assert.fail, ...events});
  const {cpu} = machine;
  cpu.sleep(); // Until a peripheral wakes it, edges arrive at their exact cycles.
  const call = (which, ...args) => {
    cpu.x.fill(0, 10, 17);
    cpu.x.set(args, 10);
    cpu.x[17] = which;
    cpu.onCall();
    return cpu.x[10];
  };
  const until = seconds => {
    for (let i = 0; machine.time < seconds; i++) {
      assert.ok(i < 1000, "peripherals stop yielding");
      machine.run(seconds);
    }
  };
  return {machine, cpu, call, until, pin: n => machine.pins.get(String(n))};
}

test("a light strip gets every bit in order with the two requested pulse widths", () => {
  const {machine, pin, cpu, call, until} = idleBoard();
  const widths = [];
  let start;
  pin(2).shown = drive => {
    if (drive === HIGH) start = cpu.cycles;
    else if (drive === LOW && start !== undefined) widths.push(Math.round((cpu.cycles - start) * 1e9 / machine.hertz));
  };
  cpu.bytes[RAM] = 0xa5;
  call(Call.Wave, 2, RAM, 1, 350, 800, 1250);
  until(11e-6);
  assert.deepEqual(widths, [800, 350, 800, 350, 350, 800, 350, 800]);
});

test("pulseIn skips a pulse already in progress, measures the next, then times out on a quiet pin", () => {
  const {pin, call, until} = idleBoard();
  pin(4).hear(true);
  call(Call.Pulse, 4, 1, 500);
  until(10e-6);
  pin(4).hear(false);
  until(50e-6);
  pin(4).hear(true);
  until(150e-6);
  pin(4).hear(false);
  assert.equal(call(Call.PulseLength), 100);
  call(Call.Pulse, 4, 1, 200);
  until(400e-6);
  assert.equal(call(Call.PulseLength), 0);
});

test("serial bytes cross a wire between two UARTs", () => {
  const {pin, cpu, call, until} = idleBoard();
  pin(17).outside = drive => pin(16).hear(drive === HIGH);
  call(Call.SerialBegin, 1, 115200, 8, 16, -1);
  call(Call.SerialBegin, 2, 115200, 8, -1, 17);
  const bytes = [0, 0xa5, 0xff];
  cpu.bytes.set(bytes, RAM);
  assert.equal(call(Call.SerialWrite, 2, RAM, bytes.length), bytes.length);
  until(300e-6);
  assert.equal(call(Call.SerialAvailable, 1), bytes.length);
  assert.deepEqual(bytes.map(() => call(Call.SerialRead, 1)), bytes);
});

test("an I2C device acknowledges its address and replies with two bytes", () => {
  const {machine, cpu, call, until} = idleBoard();
  const sent = [], replies = [0, 0x5a << 1, 0xa5 << 1 | 1];
  machine.carriers = {twoWire: () => ({
    begins: bits => { sent.push(bits); return true; },
    arrives: () => replies.shift(),
  })};
  call(Call.WireBegin, 0, 21, 22, 100000);
  call(Call.WireGo, 0, 0x3c, 1, RAM, 2, 1);
  until(350e-6);
  assert.deepEqual(sent, [0x79 << 1 | 1, 0x1fe, 0x1ff]);
  assert.equal(call(Call.WireResult, 0), 0);
  assert.equal(cpu.x[11], 2);
  assert.deepEqual([...cpu.bytes.slice(RAM, RAM + 2)], [0x5a, 0xa5]);
});

test("deep sleep and a crash restart with different causes and keep nonvolatile data", () => {
  const notices = [], messages = [];
  const {machine, cpu, call, until} = idleBoard({notice: kind => notices.push(kind), serial: bytes => messages.push(String.fromCharCode(...bytes))});
  cpu.bytes[RAM] = 42;
  call(Call.StoreWrite, 0, RAM, 1);
  call(Call.DeepSleep, 1000);
  until(500e-6);
  assert.equal(machine.sleeping, true);
  until(1001e-6);
  assert.equal(machine.sleeping, false);
  assert.equal(call(Call.Cause), Cause.Sleep);
  assert.equal(cpu.bytes[RAM], 0);
  call(Call.Stop);
  assert.deepEqual(notices, ["crash"]);
  assert.match(messages.join(""), /Rebooting/);
  until(0.40101);
  assert.equal(call(Call.Cause), Cause.Crash);
  call(Call.StoreRead, 0, RAM, 1);
  assert.equal(cpu.bytes[RAM], 42);
});

test("restoring a saved chip resumes RAM, clock and an ongoing PWM cycle", () => {
  const first = idleBoard();
  first.pin(5).shown = () => {}; // PWM skips unobserved edges.
  first.cpu.bytes[RAM + 10] = 33;
  first.cpu.doubles[10] = 1000;
  first.call(Call.Pwm, 5, 1, 4);
  first.until(100e-6);
  const resumed = idleBoard();
  resumed.pin(5).shown = () => {};
  resumed.machine.restore(JSON.parse(JSON.stringify(first.machine.save())));
  assert.equal(resumed.machine.time, first.machine.time);
  assert.equal(resumed.cpu.bytes[RAM + 10], 33);
  for (const [us, level] of [[150, HIGH], [350, LOW], [1100, HIGH], [1300, LOW]]) {
    resumed.until(us / 1e6);
    assert.equal(resumed.pin(5).drive, level, `at ${us} µs`);
  }
});

test("a saved serial queue stays independent of the original chip and each restored chip", () => {
  const {machine, call, until} = idleBoard();
  call(Call.SerialBegin, 0, 115200, 8, -1, -1);
  machine.type([42]);
  until(100e-6);
  const state = machine.save();
  assert.equal(call(Call.SerialRead, 0), 42);
  for (let i = 0; i < 2; i++) {
    const restored = idleBoard();
    restored.machine.restore(state);
    assert.equal(restored.call(Call.SerialRead, 0), 42);
    assert.equal(restored.call(Call.SerialRead, 0), -1);
  }
});
