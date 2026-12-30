import type {BoardKind} from "../../../arduino";
import type {Word} from "./reference";

// What can be asked of the things most sketches use, offered after the dot. The compiler knows the rest:
// this is only what's worth pointing out.

export interface Method extends Word {
  name: string;
}

// "name(what it takes): what it does", a line each.
const list = (text: string): Method[] => text.trim().split("\n").map(line => {
  const [, name, takes, about] = /^\s*(\w+)(\(.*?\)):\s*(.*)$/.exec(line) as string[];
  return {name, takes, about};
});

const PRINTS = list(`
  print(value): Writes a text or a number.
  println(value): Writes a text or a number and ends the line.
  write(byte): Sends one byte as it is.`);

const SERIAL = [...list(`
  begin(baud): Starts it, once in setup(): Serial.begin(9600).
  available(): How many characters have come in that aren't read yet.
  read(): The next character that came in, or -1.
  readString(): All that comes in until there's a pause.
  readStringUntil(end): What comes in up to a character, such as '\\n'.
  parseInt(): The next whole number that comes in.
  parseFloat(): The next number that comes in.
  peek(): The next character, left where it is.
  flush(): Waits until everything has been sent.
  setTimeout(ms): How long the reading functions wait for more.`), ...PRINTS];

const GRAPHICS = [...PRINTS, ...list(`
  clearDisplay(): Clears the picture, which display() then shows.
  display(): Shows what's been drawn since the last time.
  setCursor(x, y): Where the next text starts, in pixels.
  setTextSize(times): How big text is: 1 is 6 by 8 pixels a letter.
  setTextColor(color): The color text is written in: SSD1306_WHITE.
  drawPixel(x, y, color): One pixel.
  drawLine(x0, y0, x1, y1, color): A line.
  drawRect(x, y, width, height, color): A rectangle's outline.
  fillRect(x, y, width, height, color): A filled rectangle.
  drawCircle(x, y, radius, color): A circle's outline.
  fillCircle(x, y, radius, color): A filled circle.
  drawTriangle(x0, y0, x1, y1, x2, y2, color): A triangle's outline.
  drawBitmap(x, y, bitmap, width, height, color): A picture kept in PROGMEM.
  fillScreen(color): Fills all of it.
  invertDisplay(on): Swaps dark and light.
  setRotation(quarters): Turns it by so many quarter turns.`)];

const LCD = [...PRINTS, ...list(`
  begin(columns, rows): Starts it, once in setup(): lcd.begin(16, 2).
  clear(): Clears it and goes back to its first letter.
  home(): Goes back to its first letter.
  setCursor(column, row): Where the next text starts, both from 0.
  createChar(number, dots): Makes a letter of your own, 0 to 7, of 8 rows of 5 dots.
  cursor(): Shows where the next letter goes.
  noCursor(): Hides that again.
  blink(): Has that place blink.
  scrollDisplayLeft(): Moves all of it one letter to the left.
  scrollDisplayRight(): Moves all of it one letter to the right.
  noDisplay(): Turns it off, keeping what's on it.`)];

const SERVO = list(`
    attach(pin): Says which pin it's on, once in setup().
    write(degrees): Turns it to an angle, 0 to 180.
    writeMicroseconds(us): Turns it by the length of its pulse, about 1000 to 2000.
    read(): The angle it was last turned to.
    detach(): Lets go of it.`);

/** By the name of a thing that's just there, or of the type it's declared as. */
const METHODS: Record<string, Method[]> = {
  Serial: SERIAL, Serial1: SERIAL, Serial2: SERIAL, Serial3: SERIAL, SoftwareSerial: [...SERIAL, ...list("listen(): Hears this one: only one SoftwareSerial at a time can.")],
  Servo: SERVO,
  LiquidCrystal: LCD,
  LiquidCrystal_I2C: [...LCD, ...list(`
    init(): Starts it, once in setup().
    backlight(): Turns its light on.
    noBacklight(): Turns its light off.`)],
  Adafruit_SSD1306: [...list("begin(SSD1306_SWITCHCAPVCC, address): Starts it, once in setup(). Its address is most often 0x3C."), ...GRAPHICS],
  Adafruit_NeoPixel: list(`
    begin(): Starts it, once in setup().
    show(): Sends the colors to the LEDs.
    setPixelColor(n, color): Gives one LED a color, which show() then sends.
    fill(color, first, count): Gives several LEDs a color.
    clear(): Turns them all off, once show() is called.
    setBrightness(0 to 255): How bright all of them are.
    Color(red, green, blue): A color, each from 0 to 255.
    ColorHSV(hue, saturation, value): A color by its hue, 0 to 65535 round the rainbow.
    rainbow(firstHue): Spreads a rainbow over them.
    numPixels(): How many there are.`),
  DHT: list(`
    begin(): Starts it, once in setup().
    readTemperature(): The temperature in °C, or NAN when it didn't answer.
    readHumidity(): The humidity in %, or NAN when it didn't answer.
    computeHeatIndex(temperature, humidity, false): What it feels like, in °C.`),
  DallasTemperature: list(`
    begin(): Finds the sensors, once in setup().
    requestTemperatures(): Has them all measure.
    getTempCByIndex(n): What a sensor measured, in °C: the first is 0.
    getDeviceCount(): How many were found.
    setResolution(bits): How finely they measure, 9 to 12 bits.`),
  Adafruit_BME280: list(`
    begin(address): Starts it, once in setup(): bme.begin(0x76).
    readTemperature(): In °C.
    readHumidity(): In %.
    readPressure(): In pascal: divide by 100 for hPa.
    readAltitude(seaLevelHpa): In meters, from the pressure.`),
  Adafruit_BMP280: list(`
    begin(address): Starts it, once in setup(): bmp.begin(0x76).
    readTemperature(): In °C.
    readPressure(): In pascal: divide by 100 for hPa.
    readAltitude(seaLevelHpa): In meters, from the pressure.`),
  Adafruit_MPU6050: list(`
    begin(): Starts it, once in setup().
    getEvent(acceleration, gyro, temperature): Reads all of it into three sensors_event_t.
    setAccelerometerRange(range): MPU6050_RANGE_2_G to MPU6050_RANGE_16_G.
    setGyroRange(range): MPU6050_RANGE_250_DEG to MPU6050_RANGE_2000_DEG.`),
  Keypad: list(`
    getKey(): The key just pressed, or NO_KEY.
    waitForKey(): Waits until one is pressed.
    getState(): PRESSED, HOLD, RELEASED or IDLE.
    setHoldTime(ms): After how long a key counts as held.`),
  Stepper: list(`
    setSpeed(rpm): How fast it turns, in turns a minute.
    step(steps): Turns so many steps, backwards when it's negative. Waits until it's there.`),
  AccelStepper: list(`
    setMaxSpeed(stepsPerSecond): The fastest it goes.
    setAcceleration(stepsPerSecond2): How quickly it gets there.
    moveTo(position): Where to go, which run() then does.
    move(steps): How far to go from here.
    run(): Makes a step when it's time for one: call it as often as you can.
    runToNewPosition(position): Goes there and waits for it.
    distanceToGo(): How many steps are left.
    currentPosition(): Where it is.
    setCurrentPosition(position): Calls where it is now that.`),
  Bounce: list(`
    attach(pin, mode): Says which pin the button is on: attach(2, INPUT_PULLUP).
    interval(ms): How long it must be still to count.
    update(): Looks at the button: call it once every loop().
    fell(): Whether it has just gone LOW.
    rose(): Whether it has just gone HIGH.
    read(): HIGH or LOW, without the bouncing.`),
  Encoder: list(`
    read(): How far it's been turned, four to a click.
    write(position): Calls where it is now that.`),
  LedControl: list(`
    shutdown(device, off): Wakes it with false, once in setup().
    setIntensity(device, 0 to 15): How bright it is.
    clearDisplay(device): Turns every LED off.
    setLed(device, row, column, on): One LED of a matrix.
    setRow(device, row, bits): A row of eight at once.
    setDigit(device, digit, value, point): A digit of a 7-segment display.`),
  TM1637Display: list(`
    setBrightness(0 to 7): How bright it is, which the next number shows.
    showNumberDec(number): Shows a whole number.
    showNumberDecEx(number, dots, zeros): With its colon: 0b01000000.
    clear(): Clears it.`),
  HX711: list(`
    begin(data, clock): Starts it, once in setup().
    is_ready(): Whether it has measured again.
    read(): What it measured, as it is.
    get_units(times): The weight, averaged over so many measurements.
    set_scale(scale): What a unit is worth.
    tare(): Calls what's on it now zero.`),
  RTC_DS1307: list(`
    begin(): Starts it, once in setup().
    now(): The time, as a DateTime.
    isrunning(): Whether its clock is going.
    adjust(time): Sets it: rtc.adjust(DateTime(F(__DATE__), F(__TIME__))).`),
  RTC_DS3231: list(`
    begin(): Starts it, once in setup().
    now(): The time, as a DateTime.
    lostPower(): Whether it needs setting.
    adjust(time): Sets it: rtc.adjust(DateTime(F(__DATE__), F(__TIME__))).
    getTemperature(): The chip's own temperature, in °C.`),
  DateTime: list(`
    year(): The year.
    month(): 1 to 12.
    day(): 1 to 31.
    hour(): 0 to 23.
    minute(): 0 to 59.
    second(): 0 to 59.
    dayOfTheWeek(): 0 for Sunday to 6.
    unixtime(): Seconds since 1970.`),
  Adafruit_ADS1115: list(`
    begin(address): Starts it, once in setup(): ads.begin(0x48).
    readADC_SingleEnded(input): What it measures at an input, 0 to 3.
    computeVolts(counts): What that is in volts.
    setGain(gain): What it measures up to: GAIN_ONE is 4.096 V.`),
  RF24: list(`
    begin(): Starts it, once in setup().
    openWritingPipe(address): Whom to send to.
    openReadingPipe(number, address): Whom to listen to.
    startListening(): Starts receiving.
    stopListening(): Stops, so that it can send.
    write(data, size): Sends it, and says whether it arrived.
    available(): Whether something has come in.
    read(data, size): Reads what has.
    setPALevel(level): How strongly it sends: RF24_PA_LOW.`),
  TinyGPSPlus: list(`
    encode(character): Takes what the module sends, a character at a time.`),
  WiFi: list(`
    begin(name, password): Joins a WiFi network. In the simulator any name will do.
    status(): WL_CONNECTED once it's on it.
    localIP(): The board's address there, to open in a browser.
    softAP(name, password): Makes a network of its own instead.
    softAPIP(): The board's address on that.
    RSSI(): How well the network is heard: the nearer to 0, the better.
    macAddress(): The number the board is known by.
    scanNetworks(): Looks for networks, and says how many there are.
    SSID(n): The name of the nth one found.
    disconnect(): Leaves it.
    setHostname(name): What the network calls it, before begin().`),
  WebServer: list(`
    on(path, function): Which function answers a page's address: server.on("/", showPage).
    onNotFound(function): What answers all others.
    begin(): Starts it, once in setup(), after WiFi has.
    handleClient(): Answers whoever has asked: call it every loop().
    send(code, type, text): Answers: server.send(200, "text/html", page).
    sendHeader(name, value): A header of the answer, before send().
    arg(name): What a form or the address says of something: /set?color=red.
    hasArg(name): Whether it says anything of it.
    uri(): The address that was asked for.
    method(): HTTP_GET, HTTP_POST…
    authenticate(name, password): Whether whoever asks knows them.
    requestAuthentication(): Asks for a name and a password.`),
  AsyncWebServer: list(`
    on(path, method, function): Which function answers a page's address: it's given the request.
    onNotFound(function): What answers all others.
    addHandler(&handler): Adds an AsyncWebSocket or an AsyncEventSource.
    begin(): Starts it, once in setup(), after WiFi has.`),
  AsyncWebSocket: list(`
    onEvent(function): What's called as pages come, go and send something.
    textAll(text): Sends a text to every page that's open.
    cleanupClients(): Forgets those that have gone: call it now and then.
    count(): How many pages are open.`),
  Preferences: list(`
    begin(name): Opens a drawer of the memory that's kept without power.
    putInt(name, value): Keeps a whole number.
    getInt(name, usual): What was kept, or the usual when nothing was.
    putString(name, text): Keeps a text.
    getString(name, usual): The text that was kept.
    putFloat(name, value): Keeps a number.
    getFloat(name, usual): The number that was kept.
    putBool(name, value): Keeps true or false.
    getBool(name, usual): What was kept.
    remove(name): Forgets one.
    clear(): Forgets all of this drawer.
    end(): Closes it.`),
  Ticker: list(`
    attach(seconds, function): Calls a function every so often.
    attach_ms(ms, function): The same in milliseconds.
    once(seconds, function): Calls it once, after so long.
    detach(): Stops.`),
  Wire: [...list(`
    begin(): Starts I2C, once in setup().
    beginTransmission(address): Starts talking to a chip.
    write(byte): Sends it a byte.
    endTransmission(): Ends that: 0 when the chip answered.
    requestFrom(address, count): Asks a chip for so many bytes.
    available(): How many of them are there to read.
    read(): The next of them.
    setClock(hertz): How fast it goes: 100000 or 400000.`)],
  SPI: list(`
    begin(): Starts SPI, once in setup().
    transfer(byte): Sends a byte and gives the one that came back.
    beginTransaction(settings): SPISettings(4000000, MSBFIRST, SPI_MODE0).
    endTransaction(): Lets others use it.`),
  EEPROM: list(`
    read(address): A byte kept through power-off.
    write(address, value): Keeps a byte.
    update(address, value): Keeps a byte, writing only when it's another.
    get(address, variable): Reads a whole variable.
    put(address, variable): Keeps a whole variable.
    length(): How many bytes there are.`),
  String: list(`
    length(): How many characters it has.
    toInt(): The whole number it starts with.
    toFloat(): The number it starts with.
    indexOf(text): Where something is in it, or -1.
    substring(from, to): A part of it.
    equals(text): Whether it's the same.
    startsWith(text): Whether it starts with something.
    endsWith(text): Whether it ends with something.
    trim(): Takes the spaces off its ends.
    charAt(n): One of its characters.
    replace(what, with): Puts something in another's place.
    toUpperCase(): Makes it CAPITALS.
    toLowerCase(): Makes it small letters.`),
};
METHODS.Adafruit_NeoPixel_NeoMatrix = METHODS.Adafruit_NeoPixel;
METHODS.Adafruit_ADS1015 = METHODS.Adafruit_ADS1115;

// What an ESP32's serial ports can do besides.
const ESP32_SERIAL = [...list(`
  begin(baud): Starts it, once in setup(): Serial.begin(115200).
  printf(format, …): Writes a text with numbers in it: Serial.printf("%d s\\n", seconds).`), ...SERIAL.filter(({name}) => name !== "begin")];

/** The things a sketch has, with what each can be asked: those it declares, and those just there. */
export function thingsIn(code: string, kind: BoardKind): Map<string, Method[]> {
  const things = new Map<string, Method[]>(["Serial", "Wire", "SPI", "EEPROM"].map(name => [name, METHODS[name]]));
  if (kind === "esp32") {
    for (const name of ["Serial", "Serial1", "Serial2"]) things.set(name, ESP32_SERIAL);
    if (/#\s*include\s*[<"](?:WiFi|WebServer|ESPAsyncWebServer|HTTPClient)\.h/.test(code)) things.set("WiFi", METHODS.WiFi);
  }
  for (const [, type, name] of code.matchAll(/^[ \t]*(?:static |const |extern )*([A-Za-z_]\w*)(?:<[^>\n]*>)?[ \t]+&?([A-Za-z_]\w*)[ \t]*(?=[;({=[,]|$)/gm)) {
    if (Object.prototype.hasOwnProperty.call(METHODS, type)) things.set(name, METHODS[type]);
  }
  return things;
}
