"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");

// Een nep-Supabase: één tabel fpt_store (user_id, key, value), bereikbaar via fetch zoals sbRest dat doet.
// Net als bij Supabase krijg je hoogstens 1000 rijen per vraag. `sent` telt de documenten die verstuurd zijn.
function server(){
  const rows = new Map(), at = new Map(), sent = { docs: 0 };
  const fetch = async (url, o = {}) => {
    const u = new URL(url), q = u.searchParams, method = o.method || "GET", ok = b => ({ ok: true, status: 200, json: async () => b });
    if (!u.pathname.endsWith("/rest/v1/fpt_store")) return { ok: false, status: 404, json: async () => ({}) };
    const key = q.get("key") || "";
    if (method === "GET"){
      const cols = q.get("select").split(","), tests = q.getAll("key").map(f => {
        const v = f.slice(f.indexOf(".") + 1);
        if (f.startsWith("eq.")) return k => k === v;
        if (f.startsWith("gt.")) return k => k > v;
        if (f.startsWith("in.")){ const l = JSON.parse("[" + v.slice(1, -1) + "]"); return k => l.includes(k); }
        return k => k.startsWith(v.slice(0, -1));   // like.<prefix>*
      });
      let l = [...rows.keys()].filter(k => tests.every(t => t(k)));
      if (q.get("order") === "key.asc") l.sort();
      l = l.slice(0, Math.min(1000, +(q.get("limit") || 1000)));
      if (cols.includes("value")) sent.docs += l.length;
      return ok(l.map(k => { const r = { key: k, value: JSON.parse(rows.get(k)), updated_at: at.get(k) }; return Object.fromEntries(cols.map(c => [c, r[c]])); }));
    }
    if (method === "POST"){ const b = JSON.parse(o.body); rows.set(b.key, JSON.stringify(b.value)); at.set(b.key, b.updated_at.replace("Z", "+00:00")); return ok(null); }
    if (method === "DELETE"){ rows.delete(key.slice(3)); return ok(null); }
    return { ok: false, status: 400, json: async () => ({}) };
  };
  return { rows, sent, fetch, doc: k => rows.has(k) ? JSON.parse(rows.get(k)) : undefined };
}
const SESSION = JSON.stringify({ access_token: "t", refresh_token: "r", expires_at: 4e9, user: { id: "u1", email: "a@b.c" } });
const dev = (srv, storage = {}) => loadApp({ standalone: true, fetch: srv.fetch, storage: Object.assign({ "fpt.sb": SESSION }, storage) });
const set = (w, r, t) => ({ w, r, t });
const day = (date, k, name, sets) => ({ date, days: ["Push"], ex: { [k]: { name, order: 0, sets } } });
const sync = async a => { await a.ev("connectStore")(); await a.ev("waitForSync")(); };
const J = x => JSON.parse(JSON.stringify(x));
const T = (d, h) => `${d}T${h}:00:00.000Z`;
const wsets = (d, date, k) => J(d.ev("log"))[date].ex[k].sets.map(s => s.w);

test("eerste toestel schrijft zijn gegevens naar het account", async () => {
  const srv = server();
  const a = await dev(srv, { "ppl.log": JSON.stringify({ "2025-10-01": day("2025-10-01", "bench-press", "Bench Press", [set(80, 5, T("2025-10-01", "10"))]) }),
    "ppl.records": JSON.stringify({ "bench-press": { best: 80, last: 80, date: T("2025-10-01", "10"), name: "Bench Press" } }) });
  await sync(a);
  assert.ok(srv.doc("log/sessions/2025-10-01"), "dag niet geschreven");
  assert.equal(srv.doc("records").lifts["bench-press"].best, 80);
});

test("twee toestellen met verschillende wijzigingen: niets gaat verloren", async () => {
  const srv = server();
  const A = await dev(srv, { "ppl.log": JSON.stringify({ "2025-10-01": day("2025-10-01", "bench-press", "Bench Press", [set(80, 5, T("2025-10-01", "10"))]) }) });
  await sync(A);
  const B = await dev(srv);
  await sync(B);
  assert.deepEqual(wsets(B, "2025-10-01", "bench-press"), [80], "B krijgt de dag van A");

  // A voegt een set toe aan dezelfde dag; B voegt een andere dag toe én een record
  A.ev(`log["2025-10-01"].ex["bench-press"].sets.push({ w: 85, r: 3, t: "${T("2025-10-01", "11")}" }); lsSet(LS_LOG, log)`);
  B.ev(`log["2025-10-02"] = ${JSON.stringify(day("2025-10-02", "back-squat", "Back Squat", [set(100, 5, T("2025-10-02", "09"))]))}; lsSet(LS_LOG, log);
        records["back-squat"] = { best: 100, last: 100, date: "${T("2025-10-02", "09")}", name: "Back Squat" }; lsSet(LS_RECORDS, records)`);
  await sync(A); await sync(B); await sync(A);

  for (const d of [A, B]){
    assert.deepEqual(wsets(d, "2025-10-01", "bench-press"), [80, 85]);
    assert.deepEqual(wsets(d, "2025-10-02", "back-squat"), [100]);
    assert.equal(J(d.ev("records"))["back-squat"].best, 100);
  }
  assert.equal(srv.doc("log/sessions/2025-10-01").ex["bench-press"].sets.length, 2);
});

test("beide toestellen voegen een set toe aan dezelfde dag: beide sets blijven", async () => {
  const srv = server();
  const A = await dev(srv, { "ppl.log": JSON.stringify({ "2025-10-05": day("2025-10-05", "bench-press", "Bench Press", [set(80, 5, T("2025-10-05", "10"))]) }) });
  await sync(A);
  const B = await dev(srv); await sync(B);
  A.ev(`log["2025-10-05"].ex["bench-press"].sets.push({ w: 82.5, r: 5, t: "${T("2025-10-05", "11")}" }); lsSet(LS_LOG, log)`);
  B.ev(`log["2025-10-05"].ex["bench-press"].sets.push({ w: 90, r: 1, t: "${T("2025-10-05", "12")}" }); lsSet(LS_LOG, log)`);
  await sync(A); await sync(B); await sync(A);
  for (const d of [A, B]) assert.deepEqual(wsets(d, "2025-10-05", "bench-press"), [80, 82.5, 90]);
});

test("een dag die op het ene toestel verwijderd is, blijft weg (drieweg-merge)", async () => {
  const srv = server();
  const A = await dev(srv, { "ppl.log": JSON.stringify({ "2025-10-06": day("2025-10-06", "deadlift", "Deadlift", [set(140, 5, T("2025-10-06", "10"))]) }) });
  await sync(A);
  const B = await dev(srv); await sync(B);
  A.ev(`delete log["2025-10-06"]; lsSet(LS_LOG, log)`);
  await sync(A); await sync(B);
  assert.equal(srv.doc("log/sessions/2025-10-06"), undefined);
  assert.equal(J(B.ev("log"))["2025-10-06"], undefined);
});

test("eerste sync van een nieuw toestel met eigen data verenigt beide kanten", async () => {
  const srv = server();
  const A = await dev(srv, { "ppl.log": JSON.stringify({ "2025-10-01": day("2025-10-01", "bench-press", "Bench Press", [set(80, 5, T("2025-10-01", "10"))]) }) });
  await sync(A);
  const B = await dev(srv, { "ppl.log": JSON.stringify({ "2025-10-01": day("2025-10-01", "bench-press", "Bench Press", [set(70, 8, T("2025-10-01", "15"))]),
    "2025-10-03": day("2025-10-03", "row", "Row", [set(60, 8, T("2025-10-03", "10"))]) }) });
  await sync(B); await sync(A);
  for (const d of [A, B]){
    assert.deepEqual(wsets(d, "2025-10-01", "bench-press"), [80, 70]);
    assert.ok(J(d.ev("log"))["2025-10-03"]);
  }
});

test("records: hoogste best blijft, ook als de ander een lager record schrijft", async () => {
  const srv = server();
  const A = await dev(srv, { "ppl.records": JSON.stringify({ "bench-press": { best: 100, last: 100, date: T("2025-10-01", "10"), name: "Bench Press" } }) });
  const B = await dev(srv, { "ppl.records": JSON.stringify({ "bench-press": { best: 90, last: 90, date: T("2025-10-02", "10"), name: "Bench Press" } }) });
  await sync(A); await sync(B); await sync(A);
  for (const d of [A, B]) assert.equal(J(d.ev("records"))["bench-press"].best, 100);
});

test("zonder verbinding blijft alles lokaal en gaat niets verloren", async () => {
  const A = await dev({ fetch: async () => { throw new Error("offline"); } }, { "ppl.log": JSON.stringify({ "2025-10-01": day("2025-10-01", "bench-press", "Bench Press", [set(80, 5, T("2025-10-01", "10"))]) }) });
  await sync(A);
  assert.deepEqual(wsets(A, "2025-10-01", "bench-press"), [80]);
});

test("sbDoc: get/set/delete/collection praten met de juiste rijen", async () => {
  const A = await dev(server());
  await A.ev(`sbDoc("x/y")`).set({ a: 1 });
  assert.deepEqual(J((await A.ev(`sbDoc("x/y")`).get()).data()), { a: 1 });
  await A.ev(`sbDoc("c")`).collection("s").doc("d1").set({ n: 1 });
  await A.ev(`sbDoc("c")`).collection("s").doc("d2").set({ n: 2 });
  const docs = (await A.ev(`sbDoc("c")`).collection("s").limit(10).get()).docs;
  assert.deepEqual(J(docs.map(d => d.id)).sort(), ["d1", "d2"]);
  await A.ev(`sbDoc("x/y")`).delete();
  assert.equal((await A.ev(`sbDoc("x/y")`).get()).exists, false);
});

const manyDays = n => Object.fromEntries(Array.from({ length: n }, (_, i) => new Date(Date.UTC(2020, 0, 1 + i)).toISOString().slice(0, 10))
  .map(d => [d, day(d, "bench-press", "Bench Press", [set(80, 5, T(d, "10"))])]));

test("meer dan 1000 trainingsdagen: geen enkele dag verdwijnt, ook niet op een nieuw toestel", async () => {
  const srv = server(), A = await dev(srv, { "ppl.log": JSON.stringify(manyDays(1100)) });
  for (let i = 0; i < 3; i++) await sync(A);
  assert.equal(Object.keys(J(A.ev("log"))).length, 1100);
  const B = await dev(srv); await sync(B); await sync(B);
  assert.equal(Object.keys(J(B.ev("log"))).length, 1100);
  assert.equal([...srv.rows.keys()].filter(k => k.startsWith("log/")).length, 1100);
});

test("precies een volle bladzijde dagen komt ook helemaal binnen", async () => {
  const srv = server(), A = await dev(srv, { "ppl.log": JSON.stringify(manyDays(500)) }); await sync(A);
  const B = await dev(srv); await sync(B);
  assert.equal(Object.keys(J(B.ev("log"))).length, 500);
});

test("een sync haalt alleen de dagen op die veranderd zijn", async () => {
  const srv = server(), A = await dev(srv, { "ppl.log": JSON.stringify(manyDays(300)) }); await sync(A);
  const B = await dev(srv); await sync(B); await sync(A);
  srv.sent.docs = 0; await sync(B);
  assert.ok(srv.sent.docs <= 3, `${srv.sent.docs} documenten opgehaald terwijl er niets veranderde`);   // records, prefs, layout
  A.ev(`log["2020-02-01"].ex["bench-press"].sets.push({ w: 90, r: 3, t: "${T("2020-02-01", "11")}" }); delete log["2020-02-02"]; lsSet(LS_LOG, log)`);
  await sync(A);
  srv.sent.docs = 0; await sync(B);
  assert.ok(srv.sent.docs <= 4, `${srv.sent.docs} documenten opgehaald voor één gewijzigde dag`);
  assert.deepEqual(wsets(B, "2020-02-01", "bench-press"), [80, 90]);
  assert.equal(J(B.ev("log"))["2020-02-02"], undefined);
  assert.equal(Object.keys(J(B.ev("log"))).length, 299);
});

// Vanaf nu weigert het toestel elke grote waarde, zoals een browser met volle opslag.
const fill = a => a.ev(`globalThis.lsReal = localStorage.setItem; localStorage.setItem = () => { throw new Error("QuotaExceededError"); }`);
const room = a => a.ev(`localStorage.setItem = lsReal`);

test("opslag vol: je krijgt een melding, de back-up is volledig en alles wordt later alsnog bewaard", async () => {
  const A = await loadApp({ standalone: true });
  fill(A); A.ev(`logSet("Bench Press", 100, 5)`);
  assert.equal(A.ev("lsFull.size"), 1);   // dan staat #fullCard er
  const d = A.ev("today()"), stored = () => JSON.parse(A.ev(`localStorage.getItem("ppl.log")`) || "{}")[d];
  assert.equal(stored(), undefined);
  assert.ok(JSON.parse(A.ev("backupData()").items["ppl.log"])[d], "de set ontbreekt in de back-up");
  room(A); A.ev("lsRetry()");
  assert.ok(stored(), "niet alsnog bewaard");
  assert.equal(A.ev("lsFull.size"), 0);
});

test("opslag vol en daarna herstart: de set blijft in het account en komt terug", async () => {
  const srv = server(), d = "2025-10-01";
  const A = await dev(srv, { "ppl.log": JSON.stringify({ [d]: day(d, "bench-press", "Bench Press", [set(80, 5, T(d, "10"))]) }) });
  await sync(A);
  // alleen het logboek past niet meer; de kleinere gemeenschappelijke kopie zou nog wel passen
  A.ev(`globalThis.lsReal = localStorage.setItem; localStorage.setItem = (k, v) => { if (k === LS_LOG) throw new Error("vol"); lsReal(k, v); };
    log["${d}"].ex["bench-press"].sets.push({ w: 90, r: 3, t: "${T(d, "11")}" }); saveSession("${d}")`);
  await A.ev("waitForSync")();
  assert.equal(srv.doc("log/sessions/" + d).ex["bench-press"].sets.length, 2);
  const again = await dev(srv, Object.fromEntries(["ppl.log", "ppl.prefs", "ppl.records", "fpt.synced"].map(k => [k, A.ev(`localStorage.getItem("${k}")`)]).filter(x => x[1])));
  await sync(again);
  assert.deepEqual(wsets(again, d, "bench-press"), [80, 90]);
  assert.equal(srv.doc("log/sessions/" + d).ex["bench-press"].sets.length, 2);
});
