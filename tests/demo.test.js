// The exercise demos: every movement has to be one a body can make. Each pattern is played frame by frame; joints stay
// within their range, hands and feet reach what they hold or stand on, nothing goes through the floor, nothing jerks.
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadApp } = require("./harness.js");

// What a flat drawing cannot tell: the limb turns out of the plane of the picture (elbows out to the side, a hand behind
// the head), or a deep bend is partly the round of the back. Per pattern the checks that do not count.
const OUT_OF_PLANE = {
  squat: ["elbow"], pecStretch: ["elbow", "shoulder"], thoracic: ["elbow", "shoulder"], worldsGreatest: ["shoulder"], revFlyBent: ["elbow"],
  swim: ["elbow", "shoulder"], hipHinge: ["elbow"], childPose: ["hip"],
};
// Hands and feet on their way through the air from one key pose to the next: nothing to hold on to there.
const IN_THE_AIR = new Set(["inchworm", "dropLand", "clean", "worldsGreatest", "hipDip"]);

test("alle animaties: gewrichten, vloer, houvast en snelheid", async () => {
  const { ev } = await loadApp();
  const bad = ev(`(() => {
    const out = [], nm = x => ((x % 360) + 540) % 360 - 180, skip = ${JSON.stringify(OUT_OF_PLANE)}, air = new Set(${JSON.stringify([...IN_THE_AIR])});
    dmBody = { f: false, w: 1, k: 1 };
    for (const [key, pat] of Object.entries(DEMOS)){
      if (pat.draw) continue;
      const T = pat.fn ? pat.period : (pat.loop ? pat.tm : pat.tm.slice(0, 2)).reduce((a, b) => a + b + .3, 0), N = Math.max(24, Math.round(T * 15)), seen = new Set();
      const say = (what, v) => { const k = what.replace(/[0-9]/g, ""); if ((skip[key] || []).includes(k) || seen.has(what)) return; seen.add(what); out.push(key + ": " + what + " " + Math.round(v)); };
      let prev = null;
      for (let i = 0; i <= N; i++){
        const { P } = demoPose(pat, i / N * T * .9999), J = dmSolve(P, !!pat.front);
        if (!pat.front) [1, 2].forEach(n => {
          const ua = dmAng(J["S" + n], J["E" + n]), fa = dmAng(J["E" + n], J["W" + n]), th = dmAng(J["H" + n], J["K" + n]), sh = dmAng(J["K" + n], J["A" + n]);
          const elbow = nm(ua - fa), shoulder = (((J.t + 180 - ua) % 360) + 360 + 72) % 360 - 72, knee = nm(sh - th), hip = nm(J.t + 180 - th);
          if (elbow < -8 || elbow > 155) say("elbow" + n, elbow);
          if (shoulder > 200) say("shoulder" + n, shoulder);
          if (knee < -6 || knee > 157) say("knee" + n, knee);
          if (hip < -43 || hip > 156) say("hip" + n, hip);
        });
        if (!air.has(key)) [["hand", "W1"], ["hand2", "W2"], ["foot", "A1"], ["foot2", "A2"]].forEach(([k, j]) => { if (P[k]){ const d = Math.hypot(P[k][0] - J[j][0], P[k][1] - J[j][1]); if (d > 1.6) say("reach-" + k, d); } });
        if (!pat.lie && !pat.plan && !pat.vb) [["head", 102.5], ["H", 104.5], ["K1", 107], ["K2", 107], ["E1", 107.2], ["E2", 107.2], ["W1", 107.5], ["W2", 107.5], ["A1", 107], ["A2", 107]].forEach(([k, m]) => { if (J[k][1] > m + 1.5) say("floor-" + k, J[k][1] - m); });
        if (prev) [["S1", "E1"], ["E1", "W1"], ["S2", "E2"], ["E2", "W2"], ["H1", "K1"], ["K1", "A1"], ["H2", "K2"], ["K2", "A2"]].forEach(([a, b]) => {
          if (Math.hypot(J[b][0] - J[a][0], J[b][1] - J[a][1]) < 6 || Math.hypot(prev[b][0] - prev[a][0], prev[b][1] - prev[a][1]) < 6) return;   // pointing at you: no direction to measure
          const d = Math.abs(nm(dmAng(J[a], J[b]) - dmAng(prev[a], prev[b]))) / (T / N); if (d > 1000) say("speed-" + a + b, d); });
        prev = J;
      }
    }
    return out.join("\\n");
  })()`);
  assert.equal(bad, "");
});

test("elke animatie tekent zonder NaN, met geldige verwijzingen", async () => {
  const { ev } = await loadApp();
  const bad = ev(`(() => { const out = [];
    for (const f of [false, true]){ dmBody = { f, w: 1, k: 1 };
      for (const [key, pat] of Object.entries(DEMOS)){
        const T = pat.fn ? pat.period : pat.tm.reduce((a, b) => a + b, 0);
        for (const u of [0, .3, .6, .9]){
          const s = demoSvg(pat, demoPose(pat, u * T).P);
          if (/NaN|undefined|Infinity/.test(s)) out.push(key + " " + u);
          const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
          for (const m of s.matchAll(/url\\(#([^)]+)\\)/g)) if (!ids.has(m[1])) out.push(key + ": #" + m[1]);
        } } }
    return [...new Set(out)].join("\\n"); })()`);
  assert.equal(bad, "");
});

test("op je zij: de onderste arm ligt onder het hoofd, niet ervoor", async () => {
  const { ev } = await loadApp();
  for (const k of ["clam", "sideLeg", "sideExtRot"]){
    const s = ev(`demoSvg(DEMOS.${k}, demoPose(DEMOS.${k}, .5).P)`);
    // de vingers van de onderste hand worden getekend voor het oor, dus liggen ze erachter
    assert.ok(s.indexOf("dm-fo") > 0 && s.indexOf("dm-fo") < s.indexOf("dm-ear"), k);
  }
});

test("een beeld van net voor de start tekent gewoon het begin", async () => {
  const { ev } = await loadApp();
  const got = ev(`(() => { const got = [], real = demoPose; demoPose = (p, sec) => { got.push(sec); return real(p, sec); };
    demoLive.clear(); demoLive.add({ el: { isConnected: true, closest: () => null }, pat: DEMOS.bench, g: {}, label: {}, t0: 100, ph: -1, mus: null, path: "" });
    try { demoLast = -1e9; demoTick(80); } catch(e){} demoPose = real; demoLive.clear(); return got; })()`);
  assert.deepEqual([...got], [0]);
});

// ---------- is the exercise done the way its name and description say? ----------
const all = `const frames = (pat, n) => { const T = pat.fn ? pat.period : (pat.loop ? pat.tm : pat.tm.slice(0, 2)).reduce((a, b) => a + b + .3, 0); return Array.from({ length: n }, (_, i) => demoPose(pat, i / n * T).P); };`;

test("elke oefening heeft een eigen animatie, geen gok op haar naam", async () => {
  const { ev } = await loadApp();
  assert.equal(ev(`Object.keys(NL).filter(n => !BREATH[n] && !DEMOS[DEMO_OF[n]]).join(", ")`), "");
});

test("eenarmige oefeningen worden met één arm gedaan", async () => {
  const { ev } = await loadApp();
  const bad = ev(`(() => { ${all} const out = [];
    for (const n of Object.keys(NL).filter(n => /one-arm|single-arm/i.test(n))){ const p = DEMOS[DEMO_OF[n]];
      if (!p.one) out.push(n + ": niet eenarmig");
      const W = frames(p, 20).map(P => dmSolve(P, !!p.front)), span = k => Math.max(...W.map(J => Math.hypot(J[k][0] - W[0][k][0], J[k][1] - W[0][k][1])));
      if (span("W2") > span("W1") / 3) out.push(n + ": de andere hand doet mee"); }
    return out.join("\\n"); })()`);
  assert.equal(bad, "");
});

test("het gewicht in beeld past bij de naam", async () => {
  const { ev } = await loadApp();
  const bad = ev(`(() => { const out = [];
    for (const n of Object.keys(NL)){ const p = DEMOS[DEMO_OF[n]]; if (!p || p.draw) continue;
      const s = demoSvg(p, demoPose(p, .4).P), has = c => s.includes("dm-" + c), kine = KINE_EX.some(k => k[0] === n);
      if (/dumbbell|hammer curl/i.test(n) && !/rope/i.test(n) && !has("iron")) out.push(n + ": geen dumbbell");
      if (/barbell|bench press$|deadlift$|back squat|front squat/i.test(n) && !/dumbbell|single|romanian/i.test(n) && !has("plate")) out.push(n + ": geen halter");
      if (/cable|pulldown|pushdown/i.test(n) && !has("cable")) out.push(n + ": geen kabel");
      if (/^band /i.test(n) && !kine && !has("band")) out.push(n + ": geen elastiek");
      if (/^band |cable|machine|push-up|bodyweight/i.test(n) && !/smith/i.test(n) && has("iron")) out.push(n + ": een dumbbell die er niet hoort"); }
    return out.join("\\n"); })()`);
  assert.equal(bad, "");
});

test("beenpers: de slede schuift langs haar rails en kantelt nooit", async () => {
  const { ev } = await loadApp();
  const J = JSON.parse(ev(`(() => { ${all} return JSON.stringify(frames(DEMOS.legPress, 40).map(P => { const J = dmSolve(P, false); return { a: J.A1, d: dmAng(J.A1, J.T1) }; })); })()`));
  J.forEach(j => {
    assert.ok(Math.abs(j.d - J[0].d) < .5, "voet draait: " + (j.d - J[0].d));
    assert.ok(Math.abs((j.a[0] + j.a[1]) - (J[0].a[0] + J[0].a[1])) < .5, "voet wijkt van de rails af");   // rails at 45 degrees: x + y stays the same
  });
});

test("armen met diepte verspringen niet en houden hun lengte", async () => {
  const { ev } = await loadApp();
  const bad = ev(`(() => { ${all} const out = new Set();
    for (const [key, p] of Object.entries(DEMOS)){ if (!p.front || p.draw) continue; const F = frames(p, 90).map(P => dmSolve(P, true)); if (!F[0].D) continue;
      F.forEach((J, i) => { const N = F[(i + 1) % F.length];
        ["1", "2"].forEach(n => { if (J.D["W" + n] === undefined) return; const D = J.D, z = D["S" + n] || 0;
          const ua = Math.hypot(J["E" + n][0] - J["S" + n][0], J["E" + n][1] - J["S" + n][1], D["E" + n] - z), fa = Math.hypot(J["W" + n][0] - J["E" + n][0], J["W" + n][1] - J["E" + n][1], D["W" + n] - D["E" + n]);
          if (Math.abs(ua - DM_LEN.ua) > .3 || Math.abs(fa - DM_LEN.fa) > .3) out.add(key + ": lengte " + ua.toFixed(1) + " " + fa.toFixed(1));
          ["E", "W"].forEach(k => { const d = Math.hypot(N[k + n][0] - J[k + n][0], N[k + n][1] - J[k + n][1]); if (d > 6) out.add(key + ": sprong " + k + n + " " + d.toFixed(1)); }); }); }); }
    return [...out].join("\\n"); })()`);
  assert.equal(bad, "");
});

test("hoofd, handen en voeten blijven in beeld", async () => {
  const { ev } = await loadApp();
  const bad = ev(`(() => { ${all} const out = new Set(); dmBody = { f: false, w: 1, k: 1 };
    for (const [key, p] of Object.entries(DEMOS)){ if (p.draw || p.vb && !p.lie && !p.plan) continue;
      let vb = ""; demoFit({ pat: p, svg: { setAttribute: (a, v) => vb = v } }); const [x, y, w, h] = vb.split(" ").map(Number);
      frames(p, 16).forEach(P => { const J = dmTilt(dmSolve(P, !!p.front), dmView(p, dmMuscles("", p))); ["head", "W1", "W2", "A1", "A2"].forEach(k => { let q = J[k]; if (p.lie) q = [q[1] + 20, 173 - q[0]];
        if (q[0] < x + 1 || q[0] > x + w - 1 || q[1] < y + 2 || q[1] > y + h - 1) out.add(key + ": " + k + " " + q.map(Math.round)); }); }); }
    return [...out].join("\\n"); })()`);
  assert.equal(bad, "");
});

test("tenen optrekken gaat omhoog, touwtjespringen onder de voeten door", async () => {
  const { ev } = await loadApp();
  assert.ok(ev(`(() => { const p = DEMOS.tibRaise, y = i => dmSolve(dmTween(p, i, i, 0), false).T1[1]; return y(1) < y(0) - 3; })()`));
  assert.ok(ev(`(() => { const f = DEMOS.rope.fn, top = f(.5), low = f(0); return top.rp === .5 && top.y < low.y - 3; })()`));   // half way round the rope is under you, and then you are off the floor
});

test("het nieuwe lichaam: elke werkende spier die je kunt zien krijgt kleur, man en vrouw", async () => {
  const { ev } = await loadApp();
  const bad = ev(`(() => { const out = [];
    for (const f of [false, true]){ dmBody = { f, w: 1, k: 1 };
      for (const n of Object.keys(DEMO_OF)){ const p = DEMOS[DEMO_OF[n]]; if (!p || !p.nb) continue;
        const mus = dmMuscles(n, p), P = demoPose(p, .4).P, hot = m => (demoSvg(p, P, "", "", m).match(/dm-m1/g) || []).length;
        if (mus.p.size && !hot(mus)) out.push(n + ": geen spier in kleur");
        if (hot({ p: new Set(), s: new Set() })) out.push(n + ": kleur zonder werkende spier"); } }
    return [...new Set(out)].join("\\n"); })()`);
  assert.equal(bad, "");
});
