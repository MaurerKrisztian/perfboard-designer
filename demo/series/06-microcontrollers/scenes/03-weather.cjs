// Libraries: a BME280 and an OLED with Adafruit's, the temperature dragged on the sensor itself.
const { narrator } = require("../../../lib/narrator.cjs");
const { options, projects, startWithCode, cam, zoomable, part, control, dial, drag } = require("./code.cjs");

module.exports = async (d) => {
  const { page } = d;
  await zoomable(d);
  await d.open("Weather station", projects.weather());
  await startWithCode(d);
  await page.waitForTimeout(3000);
  await d.glideTo(480, 750, 1);
  await d.wait(500);
  d.rollCamera();
  const n = narrator(d, "03-weather");
  await n.chapter("Real libraries", { num: 3, sub: "Sensors and displays, with the code you already use", showFor: 3800 });
  await d.wait(300);
  await n.line("weather_1");
  await n.leaving(3900);
  await d.glideTo(1010, 160, 24);
  await n.leaving(1300);
  const [screen, sensor] = [await part(d, "DS1"), await control(d, "weather", "M1.temperature")];
  await d.glideTo(sensor.x, sensor.y, 22);
  await n.done(-100);
  await n.line("weather_2");
  await cam(d, { x: (screen.x + sensor.x) / 2, y: screen.y + 40, scale: 2, ms: 1100 });
  const at = await control(d, "weather", "M1.temperature");
  await dial(d, at, 36, 2300, { glide: 5, keep: true });
  await n.done(300);
  await n.line("weather_3");
  await drag(d, at, -86, 2500, 36);
  await page.mouse.up();
  await d.glideTo(at.x + 30, at.y + 170, 12);
  const says = await page.evaluate(() => window.__perfboard && document.querySelector(".sim-panel")?.innerText);
  if (says && !/-\d/.test(says)) console.log("Not below zero?");
  await n.finish(1500);
};
module.exports.options = options;
