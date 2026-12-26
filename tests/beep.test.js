// The beep at the end of a rest when an iPhone has cut off the sound (another app in front, a call).
const test = require("node:test"), assert = require("node:assert");
const { loadApp } = require("./harness");

function withSound(ev, state, resumes){
  ev(`globalThis.__n = 0; globalThis.__r = 0;
    audioCtx = { state: ${JSON.stringify(state)}, currentTime: 0, destination: {},
      resume(){ __r++; if (${resumes}) this.state = "running"; return Promise.resolve(); },
      createOscillator(){ return { frequency: {}, connect(){}, start(){ __n++; }, stop(){} }; },
      createGain(){ return { gain: { setValueAtTime(){}, exponentialRampToValueAtTime(){} }, connect(){} }; } };`);
}
const tick = () => new Promise(r => setTimeout(r, 5));

test("piep: gewoon hoorbaar als het geluid aanstaat", async () => {
  const { ev } = await loadApp(); withSound(ev, "running", true);
  ev("beep()"); assert.equal(ev("__n"), 2); assert.equal(ev("__r"), 0);
});
test("piep: na een onderbreking op de iPhone gaat het geluid eerst weer aan", async () => {
  const { ev } = await loadApp(); withSound(ev, "interrupted", true);
  ev("beep()"); assert.equal(ev("__n"), 0, "niets klaarzetten zolang het geluid uit staat");
  await tick(); assert.equal(ev("__r"), 1); assert.equal(ev("__n"), 2);
});
test("piep: blijft het geluid uit, dan komt er later geen verlate piep", async () => {
  const { ev } = await loadApp(); withSound(ev, "interrupted", false);
  ev("beep()"); await tick(); assert.equal(ev("__n"), 0);
});
test("rust: op tijd voorbij piept en meldt, minuten te laat (iPhone legde de pagina stil) niet meer", async () => {
  const { ev } = await loadApp(); withSound(ev, "running", true);
  ev(`globalThis.__m = 0; restNotify = () => { __m++; }; startRest(60, "Bench Press"); restEnd = Date.now() - 200; tickRest()`);
  assert.equal(ev("__n"), 2); assert.equal(ev("__m"), 1);
  ev(`startRest(60, "Bench Press"); restEnd = Date.now() - 9e5; tickRest()`);
  assert.equal(ev("__n"), 2); assert.equal(ev("__m"), 1);
  assert.equal(ev("restTimer"), null, "de teller stopt wel");
  ev("stopRest()");
});
