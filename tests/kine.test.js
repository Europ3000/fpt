"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");
const plain = x => JSON.parse(JSON.stringify(x));

test("kinetherapie: elke oefening, elk doel en elke waarschuwing bestaat", async () => {
  const a = await loadApp({});
  const bad = plain(a.ev(`SCHEMES.filter(s => s.kine).flatMap(s => s.days.flatMap(d => [
      ...d.ex.filter(e => !NL[e[0]] || !MUSCLES[e[0]] || !demoKey(e[0], e[4]) || !DEMOS[demoKey(e[0], e[4])]).map(e => s.id + ": " + e[0]),
      ...(d.goals || []).filter(g => !KINE_GOALS[g]).map(g => s.id + ": doel " + g),
      ...(d.goals && (!d.focus || !d.freq || !d.goals.length) ? [s.id + ": " + d.name] : [])
    ]).concat((s.flags || []).filter(f => !KINE_FLAGS[f]).map(f => s.id + ": vlag " + f), kineHas(s) && KINE_REGIONS.every(r => r[0] !== s.reg) ? [s.id + ": regio"] : []))`));
  assert.deepEqual(bad, []);
  const gaps = plain(a.ev(`SCHEMES.filter(kineHas).flatMap(s => s.days.slice(1).filter((d, i) => d.from !== s.days[i].to).map(d => s.id + " " + d.name))`));
  assert.deepEqual(gaps, []);
  assert.deepEqual(plain(a.ev(`Object.keys(KINE_GOALS).filter(k => !SCHEMES.some(s => kineHas(s) && s.days.some(d => d.goals.includes(k))))`)), []);
});

test("kinetherapie: fase wisselt op doelen, op tijd en nooit te vroeg na een operatie", async () => {
  const a = await loadApp({});
  const st = (start, phase, at, goals, pain) => a.ev(`(() => { const s = findScheme("kine-acl"), g = {};
    if (${goals}) s.days[${phase}].goals.forEach(k => g["${phase}." + k] = "2026-01-01");
    prefs.kine = { "kine-acl": { start: "${start}", phase: ${phase}, at: "${at}", g, pain: ${JSON.stringify(pain || {})} } };
    return kineStatus(s, prefs.kine["kine-acl"], "2026-06-01").state; })()`);
  assert.equal(st("2026-05-20", 0, "2026-05-20", false), "busy");
  assert.equal(st("2026-05-20", 0, "2026-05-20", true), "early");    // goals reached after 12 days: the graft needs time
  assert.equal(st("2026-04-10", 0, "2026-04-10", true), "go");
  assert.equal(st("2026-04-10", 0, "2026-04-10", false), "time");    // the usual 6 weeks are over
  assert.equal(st("2026-02-01", 1, "2026-05-25", false), "busy");    // started this phase late: it gets its full length
  assert.equal(st("2026-04-10", 0, "2026-04-10", true, { "2026-06-01": 7 }), "pain");
  assert.equal(st("2025-06-01", 4, "2026-02-01", true), "finish");
});

test("kinetherapie: de volgende training is je fase, en oude namen tellen mee", async () => {
  const a = await loadApp({});
  const out = plain(a.ev(`(() => { const s = findScheme("kine-acl");
    log = { "2026-01-05": { days: ["Kruisband · Fase 2 (kracht en balans)"], ex: {} } };
    const before = nextDayIndex(s);
    prefs.kine = { "kine-acl": { start: "2026-01-01", phase: 2, at: "2026-04-01", g: {}, pain: {} } };
    return [before.idx, nextDayIndex(s).idx, nextDayIndex(s).date]; })()`));
  assert.deepEqual(out, [1, 2, "2026-01-05"]);
});

test("kinetherapie: elke oefening gebruikt de animatie uit KINE_EX en die is in elke stand te tekenen", async () => {
  const a = await loadApp({});
  const bad = plain(a.ev(`KINE_EX.flatMap(([n, , , , , demo]) => {
    const pat = DEMOS[demo], N = pat ? pat.fn ? 6 : pat.k.length : 0;
    if (!pat || demoKey(n, "kine") !== demo) return [n + ": " + demo];
    if (!pat.fn && ((pat.loop ? N : 2) !== pat.tm.length || pat.ph.length !== pat.tm.length)) return [n + ": aantal fases"];
    return Array.from({ length: N * 2 }, (_, i) => demoSvg(pat, pat.fn ? pat.fn(i / 12) : dmTween(pat, i >> 1, ((i >> 1) + 1) % N, (i % 2) / 2), "", "", dmMuscles(n, pat))).some(s => /NaN|undefined/.test(s)) ? [n + ": NaN"] : [];
  })`));
  assert.deepEqual(bad, []);
});
