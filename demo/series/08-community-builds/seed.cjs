// Fills the local builds site with made-up builds by made-up people, for the gallery in the scenes. Run once after
// local-site.cjs: NODE_PATH=<a folder with playwright> node demo/series/08-community-builds/seed.cjs <chrome>
const { chromium } = require("playwright");
const site = require("./scenes/site.cjs");

const BUILDS = [
  ["sam", "night-light", { title: "Hallway night light", summary: "Three LEDs that come on by themselves when the hallway gets dark.", tags: ["night light", "ldr", "beginner"], stage: "built" }, { nice: 6, clean: 3 }],
  ["theo", "electronic-dice", { title: "Pocket electronic dice", summary: "Press the button, and seven LEDs roll, slow down and stop on a number.", tags: ["555", "4017", "game"], stage: "built" }, { nice: 9, clever: 5, want: 4 }],
  ["lena", "traffic-light", { title: "Traffic light for a toy garage", summary: "Red, amber, green, all by itself, for a very busy carpet.", tags: ["555", "4017", "kids"], stage: "built" }, { nice: 11, clean: 6 }],
  ["oskar", "punk-console", { title: "Desk noise machine", summary: "Two timers, two knobs and a small speaker. It growls and squeals.", tags: ["555", "audio", "synth"], stage: "progress", feedback: true, question: "How would you add a volume knob without losing the growl?" }, { nice: 5, want: 7 }],
  ["priya", "led-thermometer", { title: "Four-LED thermometer", summary: "Warm the sensor and the LEDs light up one by one.", tags: ["lm324", "sensor"], stage: "ready" }, { clean: 4, clever: 3 }],
  ["tomas", "quiz-buzzer", { title: "Quiz night buzzers", summary: "The first to press lights up and locks the other one out until it's reset.", tags: ["game", "logic"], stage: "ready", feedback: true, question: "Would you put the buttons on long cables, or in boxes of their own?" }, { nice: 4, clever: 6 }],
  ["june", "rgb-mixer", { title: "Three-knob mood light", summary: "One RGB LED, three knobs, and every colour you can think of.", tags: ["rgb", "led", "beginner"], stage: "built" }, { nice: 8, clean: 5 }],
  ["mira", "police-lights", { title: "Police lights for a model car", summary: "Two transistors take turns with a red and a blue LED. No chip needed.", tags: ["transistor", "led", "beginner"], stage: "built" }, { nice: 7, clean: 6 }],
  ["theo", "code-lock", { title: "Four-button code lock", summary: "Press the right four buttons in the right order, and the relay clicks. Press a wrong one and you start over.", tags: ["logic", "relay"], stage: "progress" }, { nice: 6, clever: 9 }],
];

(async () => {
  await site.openSite();
  const browser = await chromium.launch({ executablePath: process.argv[2], args: ["--use-gl=angle", "--enable-gpu"] });
  const page = await browser.newPage();
  await page.goto(`${site.EDITOR}/app/`);
  await page.waitForSelector("[data-editor-ready]", { state: "attached" });
  for (const [who, file, words, likes] of BUILDS) {
    await site.remove(who, words.title);
    const post = await site.publish(page, who, file, words);
    await site.approve([post.id]);
    await site.reactions(post.id, likes);
    console.log(who, post.url, post.status);
  }
  for (const file of ["heart-v1", "heart-v2", "heart-green"]) await site.picture(page, file);
  await browser.close();
})().catch((err) => { console.error(err); process.exit(1); });
