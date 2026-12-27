// ---------- the poses ----------
const DS = { x: 80, y: 58.3, t: -90, foot: [80, 105] };                 // standing
const DSEAT = { x: 74, y: 84, t: -90, foot: [99, 105] };               // seated on a bench
const DLIE = { x: 92, y: 78, t: 180, foot: [114, 105] };               // lying on a flat bench
const DPRONE = { x: 72.6, y: 82.4, t: -23.6, th: 156.4, sh: 156.4, fd: 50 }; // push-up top, angle legs
// a side plank: lying on the side seen from the front (pat.lie), the floor is at x 64.5
const DSIDE = { x: 84.6, y: 62, t: -69.6, tl: 1, foot: [73.5, 105.5], foot2: [67.5, 105.5], ub: 180, fb: 150, fs: 1, sl2: 1, wf2: [-19, 3], ua: 0, fa: 0, ko: 0 };
// on hands and knees seen from behind: torso and shins point away from you
const DQUADB = { x: 80, y: 78, t: -90, tl: .42, th: 89, sh: 90, sl: .22, tb: 91, sb: 90, sl2: .22, ts: .92, ts2: .92, ua: 88, fa: 89, us: .95 };
const dmBenchGear = J => DG.back(J, 8, 7.5) + DG.tube(50, 80, 50, 108) + DG.tube(96, 80, 96, 108);
const dmSeatGear = J => DG.rect(J.H[0] - 16, J.H[1] + 6, 30, 5) + DG.tube(J.H[0] - 4, J.H[1] + 11, J.H[0] - 4, 108);
// the arm of a machine (or both, near and far): from its pivot to the hand
const dmLever = (J, p, near) => { const z = near ? -13 : 13, W = near ? J.W1 : J.W2; return DG.rod(dmZ(p, z), W, 2.8) + DG.wheel(dmZ(p, z), 2.4); };
// a pec deck: beams that turn above the shoulders, with a grip that hangs down to each hand
const dmDeck = J => { const s = J.view === "b" ? -.2 : .2; return ["1", "2"].map(n => { const z = J.D["W" + n], W = J["W" + n], p = [J["S" + n][0], 16], q = [W[0], 16 + s * z]; return DG.rod(p, q, 3.2) + DG.wheel(p, 3) + DG.rod(q, [W[0], W[1] + 7], 2.6); }).join(""); };
const dmDeckBack = J => DG.rod([80, 108], [80, 12], 4.4) + DG.rod([J.S1[0] + 3, 14], [J.S2[0] - 3, 14], 4.4);
const DFRONT = { x: 80, y: 59, t: -90 }, DSEATF = { x: 80, y: 84, t: -90, lf: 1, foot: [92, 104], ts: .55 };   // standing and sitting, seen from the front
// leg extension and leg curl: the arm of the machine turns in the knee and carries a roller in front of the shin (side -90) or behind the calf (90)
const dmLegSpot = (J, side) => { const a = dmAng(J.K1, J.A1), k = [(J.K1[0] + J.K2[0]) / 2, (J.K1[1] + J.K2[1]) / 2], p = [(J.A1[0] + J.A2[0]) / 2, (J.A1[1] + J.A2[1]) / 2]; return [k, dmAdd(dmAdd(p, dmDir(a), -3.5), dmDir(a + side), side < 0 ? 5.2 : 5.4)]; };
const dmLegArm = (J, side) => { const [k, r] = dmLegSpot(J, side); return DG.rod(dmZ(k, 13), dmZ(r, 13), 2.8) + DG.rod(dmZ(r, 13), dmZ(r, 0), 2) + DG.wheel(dmZ(k, 13), 4); };
const dmLegRoll = (J, side) => DG.roller(dmLegSpot(J, side)[1]);
// a shoulder pad of the hack squat with its handle
const dmPadGrip = (J, S, W) => { const f = dmDir(J.t + 90), u = dmDir(J.t), p = dmAdd(dmAdd(S, u, 5.5), f, -7), q = dmAdd(dmAdd(S, u, 4.6), f, 5); return DG.rod(q, W, 2.4) + DG.line(p, q, 5, 3.4) + DG.rod(dmAdd(W, u, -3.6), dmAdd(W, u, 3.6), 2.6); };
const dmPair = (A, B, o) => Object.assign({ k: [A, B] }, o);

// Walking and running from the feet up: a table of where the ankle is during one stride [part of the stride, x from the
// hip, height, direction of the foot]. On the ground the foot stays flat and travels back at the speed of the belt, then the
// heel comes off, the foot swings through under a bent knee and lands in front of the body. Hip and knee follow (IK).
const dmCyc = (T, p, c) => { const n = T.length; p = (p % 1 + 1) % 1; let i = n - 1; while (i > 0 && T[i][0] > p) i--;
  const at = j => { const q = Math.floor(j / n), r = T[(j % n + n) % n]; return [r[0] + q, r[c]]; }, [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], h = d[0] - b[0], u = (p - b[0]) / h;
  const m1 = (d[1] - a[1]) / (d[0] - a[0]) * h, m2 = (e[1] - b[1]) / (e[0] - b[0]) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[1] + (u3 - u2) * m2; };
const DM_WALK = [[0, 15, 103.4, -20], [.1, 9.5, 105, 1], [.3, -1, 105, 2], [.45, -8, 104, 12], [.62, -13.5, 99, 52], [.73, -8, 94.5, 62], [.85, 6, 97.5, 24], [.95, 14.6, 101.4, -14]];
const DM_RUN = [[0, 10, 103, -4], [.1, 2.5, 105, 3], [.2, -5.5, 104.6, 9], [.36, -15.5, 99.6, 60], [.5, -21, 84, 94], [.64, -8, 76.5, 86], [.8, 12, 87, 42], [.92, 16, 98.5, 4]];
const DM_KNEES = [[0, 2, 103, 24], [.2, -1, 104.6, 12], [.42, -4, 101, 40], [.56, 5, 90, 50], [.72, 23, 81, 42], [.87, 14, 92, 38]];
const DM_PUSH = [[0, 9, 102, 36], [.3, -6, 102, 38], [.62, -29, 98.5, 58], [.74, -22, 93, 70], [.88, 0, 93, 48]];
// o: y/bob: height of the hip and how far it bounces (lowest at part dip of the stride), arms: [middle, swing, elbow], slope: degrees uphill
const dmGait = (T, g, o) => Object.assign({ period: g.period, hl: ["th"], fn: p => {
  const w = 2 * Math.PI, sl = Math.tan((g.slope || 0) * Math.PI / 180), foot = q => { const x = dmCyc(T, q, 1) * (g.len || 1); return [80 + x, dmCyc(T, q, 2) - x * sl]; }, c = Math.cos(w * (p - (g.lead || 0))), A = g.arms;
  const P = { x: 80, y: g.y + g.bob * Math.cos(2 * w * (p - g.dip)), t: g.t, foot: foot(p), foot2: foot(p + .5), fd: dmCyc(T, p, 3) - (g.slope || 0), fd2: dmCyc(T, p + .5, 3) - (g.slope || 0), tw: g.tw === undefined ? -1.3 * c : g.tw * c };
  if (A){ P.hc = A[2] > 50 ? .78 : .4; P.ua = A[0] + A[1] * c; P.ub = A[0] - A[1] * c; P.fa = P.ua - A[2] + A[1] * .35 * c; P.fb = P.ub - A[2] - A[1] * .35 * c; }
  return Object.assign(P, g.pose || {}); } }, o);
const DG_WALK = { period: 1.15, y: 59.7, bob: .7, dip: .05, t: -87, arms: [92, 21, 26] }, DG_RUN = { period: .78, y: 58.1, bob: 2.3, dip: .16, t: -81, arms: [98, 36, 92], tw: -2 };
// a treadmill: the belt between two side rails, the uprights and the console (up: degrees uphill)
const dmTreadmill = up => { const s = Math.tan(up * Math.PI / 180), y = x => 107.4 - (x - 80) * s, P = (x, z, d = 0) => dmPt(dmZ([x, y(x) + d], z)), q = (z1, z2, d1, d2, c, a = 26, b = 132) => `<path d="M${P(a, z1, d1)}L${P(a, z2, d2)}L${P(b, z2, d2)}L${P(b, z1, d1)}Z" class="${c}"/>`;
  const post = z => DG.rod(dmZ([127, y(127)], z), dmZ([137, 44 - 40 * s], z), 3) + DG.rod(dmZ([137, 44 - 40 * s], z), dmZ([120, 48 - 40 * s], z), 2.6);
  return dmSoft(82, 110, 66, 6, .9) + q(17, 13, 0, 0, "dm-pad dm-top") + q(13, -13, 0, 0, "dm-belt") + q(-13, -17, 0, 0, "dm-pad dm-top") + q(-17, -17, 0, 5, "dm-pad") + post(15) + DG.line([137, 43 - 40 * s], [133, 32 - 40 * s], 5, 14) + post(-15); };
// a foot or hand that steps from a to b (in a bow over the floor) and goes back; flat: it goes back over the floor at an even speed
const dmStep = (p, a, b, lift, flat) => { p = (p % 1 + 1) % 1; if (p < .5){ const q = dmMix(a, b, dmWave(p * 2)); return [q[0], q[1] - lift * Math.sin(Math.PI * p * 2)]; } const q = dmMix(b, a, flat ? p * 2 - 1 : dmWave(p * 2 - 1)); return flat ? q : [q[0], q[1] - lift * .4 * Math.sin(Math.PI * (p * 2 - 1))]; };
// to and fro between two poses with a hop in between
const dmHop = (A, B, hop, period, o) => Object.assign({ period, fn: p => { const P = dmLerp(A, B, (1 - Math.cos(2 * Math.PI * p)) / 2), h = hop * Math.abs(Math.sin(2 * Math.PI * p)); P.y -= h; ["foot", "foot2"].forEach(k => { if (P[k]) P[k] = [P[k][0], P[k][1] - h]; }); return P; } }, o);

const DEMOS = {
  bench: dmPair(Object.assign({}, DLIE, { hand: [69, 70] }), Object.assign({}, DLIE, { hand: [61, 42] }),
    { eq: "bb", back: dmBenchGear, hl: ["t", "ua"], ph: ["Uitduwen", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  benchDb: null, // filled below (same motion, dumbbells)
  incline: dmPair({ x: 92, y: 78, t: -150, foot: [114, 105], hr: [10, 6] }, { x: 92, y: 78, t: -150, foot: [114, 105], hr: [36, -2] },
    { eq: "db", back: J => DG.back(J, 8, 7.5) + DG.rect(84, 85, 26, 5) + DG.tube(96, 90, 96, 108), hl: ["t", "ua"], ph: ["Uitduwen", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  decline: dmPair({ x: 92, y: 66, t: 168, foot: [116, 82], kb: -1, hr: [10, 6] }, { x: 92, y: 66, t: 168, foot: [116, 82], hr: [36, -1] },
    { eq: "bb", back: J => DG.back(J, 8, 7.5) + DG.tube(60, 80, 60, 108) + DG.tube(96, 76, 96, 108) + DG.rect(108, 84, 14, 6), hl: ["t", "ua"], ph: ["Uitduwen", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  chestPress: dmPair(Object.assign({}, DSEAT, { hr: [6, 9] }), Object.assign({}, DSEAT, { hr: [35, 7] }),
    { eq: "handle", hi: 6, back: J => DG.tube(52, 108, 52, 12) + DG.rod([52, 13], [95, 16], 3.4) + dmLever(J, [95, 16]) + DG.back(J, 4, 7.5) + dmSeatGear(J), front_: J => dmLever(J, [95, 16], true) + DG.handle(J.W1), hl: ["t", "ua"], ph: ["Uitduwen", "Terug laten komen"], tm: [1, 2] }),
  fly: dmPair(Object.assign({}, DSEATF, { ua: 0, fa: -3, hz: -6, hb: 22 }), Object.assign({}, DSEATF, { ua: 0, fa: -3, hz: 74, hb: 22 }),
    { front: true, view: "f", grip: true, hi: 8, back: J => dmDeckBack(J) + DG.tube(80, 93, 80, 108) + DG.rect(64, 88, 32, 5) + DG.rect(70, 46, 20, 36, 2), front_: dmDeck, hl: ["t"], ph: ["Armen in een boog samenbrengen", "Gecontroleerd openen"], tm: [1.2, 2] }),
  flyLow: dmPair(Object.assign({}, DFRONT, { foot: [86, 105], ua: 46, fa: 40, hz: -8, hb: 26 }), Object.assign({}, DFRONT, { foot: [86, 105], ua: 0, fa: -28, hz: 92, hb: 26 }),
    { front: true, view: "f", grip: true, cables: [[9, 100], [151, 100]], back: () => DG.tower(5) + DG.tower(155), hl: ["t"], ph: ["Van laag naar hoog samenbrengen", "Gecontroleerd terug"], tm: [1.2, 2] }),
  flyHigh: dmPair(Object.assign({}, DFRONT, { foot: [86, 105], ua: -34, fa: -30, hz: -8, hb: 26 }), Object.assign({}, DFRONT, { foot: [86, 105], ua: 48, fa: 38, hz: 86, hb: 34 }),
    { front: true, view: "f", grip: true, cables: [[9, -14], [151, -14]], hi: -16, back: () => DG.tower(5) + DG.tower(155), hl: ["t"], ph: ["Van hoog naar laag samenbrengen", "Gecontroleerd terug"], tm: [1.2, 2] }),
  revFly: dmPair(Object.assign({}, DSEATF, { ua: 2, fa: 1, hz: 88, hb: 10 }), Object.assign({}, DSEATF, { ua: 0, fa: -1, hz: -4, hb: 10 }),
    { front: true, view: "b", grip: true, hi: 8, back: () => DG.rect(70, 46, 20, 30, 2), front_: J => dmDeckBack(J) + dmDeck(J) + DG.tube(80, 93, 80, 108) + DG.rect(64, 88, 32, 5), hl: ["ua"], ph: ["Armen naar achter openen", "Gecontroleerd terug"], tm: [1.2, 2] }),
  pushup: dmPair(Object.assign({}, DPRONE, { hand: [102, 106] }), { x: 75.8, y: 92.9, t: -10, th: 170, sh: 170, fd: 50, hand: [102, 106] },
    { mat: [20, 132], hl: ["t", "ua"], ph: ["Laten zakken", "Uitduwen"], tm: [2, 1] }),
  pike: dmPair({ x: 66, y: 61, t: 40, n: 18, foot: [48, 104], fd: 4, hand: [117, 105] }, { x: 72, y: 62, t: 50, n: 22, foot: [50, 101], fd: 36, hand: [117, 105] },
    { mat: [20, 132], hl: ["ua"], ph: ["Hoofd naar de grond", "Uitduwen"], tm: [2, 1] }),
  ohp: dmPair(Object.assign({}, DS, { hr: [10, 0] }), Object.assign({}, DS, { hr: [3, -36] }),
    { eq: "bb", hl: ["ua"], ph: ["Boven je hoofd uitduwen", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  ohpSeat: dmPair(Object.assign({}, DSEAT, { hr: [10, 0] }), Object.assign({}, DSEAT, { hr: [2, -36] }),
    { eq: "db", back: J => DG.back(J, 6, 7.5) + dmSeatGear(J), gz: 9, hl: ["ua"], ph: ["Uitduwen", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  landmine: dmPair(Object.assign({}, DS, { t: -80, x: 60, foot: [66, 105], foot2: [48, 103.5], fd2: 12, hand: [75, 32] }), Object.assign({}, DS, { t: -76, x: 62, foot: [66, 105], foot2: [48, 103.5], fd2: 14, hand: [101, 14] }),
    // the bar turns on the floor in front of you; the plates sit on the end you push
    { grip: true, gz: 2.6, front_: J => { const c = dmMix(J.W1, J.W2, .5), p = [152, 106], a = dmAng(p, c), e = dmAdd(c, dmDir(a), 3); return dmSoft(150, 109, 12, 3, .8) + DG.rod(p, e, 2.4) + DG.wheel(p, 3.4) + DG.disc(dmAdd(c, dmDir(a), -13), a, 10) + DG.disc(dmAdd(c, dmDir(a), -9.6), a, 7); }, hl: ["ua", "t"], ph: ["Schuin omhoog duwen", "Terug laten zakken"], tm: [1, 2] }),
  latRaise: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 82, fa: 86 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: -2, fa: 2 },
    { front: true, eq: "db", hl: ["ua"], ph: ["Zijwaarts heffen tot schouderhoogte", "Langzaam laten zakken"], tm: [1, 2] }),
  frontRaise: dmPair(Object.assign({}, DS, { ua: 86, fa: 88 }), Object.assign({}, DS, { ua: -4, fa: -6 }),
    { eq: "db", hl: ["ua"], ph: ["Voorwaarts heffen", "Langzaam laten zakken"], tm: [1, 2] }),
  // seen from the front: the elbows go up and out to the side, above the hands, the bar stays close to the body
  uprightRow: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: 93, us: 1 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: -15, fa: 148, us: .75 },
    { front: true, view: "f", eq: "bb", hl: ["ua"], ph: ["Ellebogen hoog optrekken", "Laten zakken"], tm: [1, 2] }),
  shrug: dmPair(Object.assign({}, DFRONT, { foot: [84, 105], ua: 86, fa: 88, el: -1.5 }), Object.assign({}, DFRONT, { foot: [84, 105], ua: 86, fa: 88, el: 6 }),
    { front: true, eq: "db", hl: ["t"], ph: ["Schouders naar je oren", "Laten zakken"], tm: [1, 1.5] }),
  // elbows stay high and go out to the side (seen from the side the upper arm is short), hands end beside the face
  facePull: dmPair(Object.assign({}, DS, { ua: -6, fa: -7, us: 1, gz: 4, ez: 8 }), Object.assign({}, DS, { ua: -14, fa: -72, us: .32, gz: 9, ez: 27 }),
    { eq: "handle", anchor: [138, 14], back: () => DG.tower(142), hl: ["ua"], ph: ["Naar je gezicht trekken, ellebogen hoog", "Gecontroleerd terug"], tm: [1, 2] }),
  pushdown: dmPair(Object.assign({}, DS, { x: 77, t: -80, ua: 95, fa: -35 }), Object.assign({}, DS, { x: 77, t: -80, ua: 95, fa: 86 }),
    { eq: "handle", anchor: [94, -14], back: () => DG.rod([94, -14], [108, -14], 3) + DG.tower(108), gz: 4, hl: ["ua"], ph: ["Naar beneden duwen", "Gecontroleerd terug"], tm: [1, 2] }),
  ohExt: dmPair(Object.assign({}, DS, { ua: -100, fa: 120 }), Object.assign({}, DS, { ua: -98, fa: -94 }),
    { eq: "db1", hang: 1, gz: 4, hl: ["ua"], ph: ["Onderarmen strekken", "Achter je hoofd laten zakken"], tm: [1, 2] }),
  ohExtCable: dmPair(Object.assign({}, DS, { x: 74, t: -62, foot: [84, 105], foot2: [62, 101], fd2: 34, ua: -44, fa: 172 }), Object.assign({}, DS, { x: 74, t: -62, foot: [84, 105], foot2: [62, 101], fd2: 34, ua: -40, fa: -38 }),
    { eq: "handle", anchor: [26, 86], gz: 4, back: () => DG.tower(20), hl: ["ua"], ph: ["Naar voor strekken", "Gecontroleerd terug"], tm: [1, 2] }),
  skull: dmPair(Object.assign({}, DLIE, { ua: -104, fa: 172 }), Object.assign({}, DLIE, { ua: -100, fa: -98 }),
    { eq: "bb", back: dmBenchGear, hl: ["ua"], ph: ["Onderarmen strekken", "Naar je voorhoofd laten zakken"], tm: [1, 2] }),
  kickback: dmPair({ x: 70, y: 62, t: -22, foot: [80, 105], ua: 168, fa: 92, hand2: [86, 79], hc2: .3 }, { x: 70, y: 62, t: -22, foot: [80, 105], ua: 168, fa: 166, hand2: [86, 79], hc2: .3 },
    { eq: "handle", one: true, az: 1, anchor: [134, 100], back: () => DG.tower(140), hl: ["ua"], ph: ["Onderarm naar achter strekken", "Gecontroleerd terug"], tm: [1, 2] }),
  dips: dmPair({ x: 78, y: 50, t: -88, foot: [64, 86], hand: [84, 54] }, { x: 76, y: 66, t: -80, foot: [62, 100], hand: [84, 54] },
    { grip: true, back: () => DG.dip(84, 56, 11), front_: () => DG.dip(84, 56, -11), hl: ["ua", "t"], ph: ["Laten zakken", "Uitduwen"], tm: [2, 1] }),
  chestDip: dmPair({ x: 78, y: 50, t: -84, foot: [62, 86], hand: [84, 54] }, { x: 72, y: 64, t: -64, foot: [52, 94], hand: [84, 54] },
    { grip: true, back: () => DG.dip(84, 56, 11), front_: () => DG.dip(84, 56, -11), hl: ["t", "ua"], ph: ["Voorover laten zakken", "Uitduwen"], tm: [2, 1] }),
  benchDip: dmPair({ x: 69, y: 78, t: -92, foot: [107.5, 104], fd: -80, hand: [60, 80] }, { x: 70, y: 89, t: -88, foot: [107.5, 104], fd: -80, hand: [60, 80] },
    { back: () => DG.bench(30, 64, 81), hl: ["ua"], ph: ["Laten zakken", "Uitduwen"], tm: [2, 1] }),
  pullup: dmPair({ x: 79, y: 52, t: -92, foot: [66, 90], hand: [84, -16] }, { x: 75, y: 24, t: -100, foot: [62, 62], hand: [84, -16] },
    { back: () => DG.bar(84, -16), grip: true, gz: 12, hl: ["ua", "t"], ph: ["Optrekken tot je kin boven de stang", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  hang: dmPair({ x: 79, y: 52, t: -92, foot: [70, 96], hand: [84, -16] }, { x: 80, y: 52, t: -90, foot: [72, 96], hand: [84, -16] },
    { back: () => DG.bar(84, -16), grip: true, hl: ["ua"], ph: ["Ontspannen hangen", "Rustig ademen"], tm: [2.5, 2.5] }),
  pulldown: dmPair({ x: 76, y: 82, t: -98, foot: [102, 105], hand: [83, 17] }, { x: 76, y: 82, t: -102, foot: [102, 105], hand: [82, 48] },
    { eq: "handle", gz: 13, anchor: [84, -14], back: J => DG.tower(116) + DG.tube(84, -16, 116, -16) + DG.rect(60, 88, 30, 5) + DG.tube(74, 93, 74, 108) + DG.rect(92, 72, 14, 6), hl: ["t", "ua"], ph: ["Stang naar je borst trekken", "Gecontroleerd terug"], tm: [1, 2] }),
  saPulldown: dmPair({ x: 76, y: 60, t: -66, foot: [82, 105], hand: [114, 6] }, { x: 76, y: 60, t: -66, foot: [82, 105], hand: [96, 64] },
    { eq: "handle", anchor: [134, -12], back: () => DG.tower(140), gz: 7, hl: ["t"], ph: ["Gestrekte armen naar je dijen", "Langzaam terug"], tm: [1, 2] }),
  pullover: dmPair(Object.assign({}, DLIE, { ua: 176, fa: 178 }), Object.assign({}, DLIE, { ua: -86, fa: -86 }),
    { eq: "db1", hang: 1, back: dmBenchGear, gz: 4, hl: ["t"], ph: ["Boog naar boven", "Langzaam achter je hoofd"], tm: [1.2, 2] }),
  row: dmPair({ x: 68, y: 62, t: -22, foot: [80, 105], hand: [97, 86] }, { x: 68, y: 62, t: -22, foot: [80, 105], hand: [85, 69] },
    { eq: "bb", hl: ["t", "ua"], ph: ["Naar je buik roeien", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  tbar: dmPair({ x: 68, y: 62, t: -24, foot: [80, 105], hand: [99, 85] }, { x: 68, y: 62, t: -24, foot: [80, 105], hand: [88, 71] },
    { grip: true, gz: 3, mid: J => { const c = dmMix(J.W1, J.W2, .5), p = [14, 106], a = dmAng(p, c), q = k => dmAdd(c, dmDir(a), k); return DG.rod(p, q(22), 2.6) + DG.wheel(p, 3.4) + DG.disc(q(13), a, 10) + DG.disc(q(17), a, 10) + DG.grip(J.W1, J.W2, 3, 1.8); }, hl: ["t", "ua"], ph: ["Naar je borst roeien", "Laten zakken"], tm: [1, 2] }),
  cableRow: dmPair({ x: 60, y: 92, t: -74, foot: [104, 92], fd: -70, hand: [104, 74] }, { x: 60, y: 92, t: -94, foot: [104, 92], fd: -70, hand: [73, 76] },
    { eq: "handle", gz: 4, anchor: [128, 88], back: () => DG.tower(134) + DG.tube(55, 103, 55, 108) + DG.rect(40, 98, 32, 5) + DG.tube(72, 104, 130, 104) + DG.rect(106, 82, 6, 18), hl: ["t", "ua"], ph: ["Naar je buik trekken", "Armen gecontroleerd strekken"], tm: [1, 2] }),
  dbRow: dmPair({ x: 60, y: 60, t: -5, foot: [66, 105], tb: 90, sb: 180, fd2: 180, hand: [92, 93], hand2: [95, 85] }, { x: 60, y: 60, t: -5, foot: [66, 105], tb: 90, sb: 180, fd2: 180, hand: [79, 68], hand2: [95, 85] },
    { eq: "db1", one: true, gz: 10, back: () => DG.bench(30, 112, 88), hl: ["t", "ua"], ph: ["Elleboog naar je heup trekken", "Laten zakken"], tm: [1, 2] }),
  csRow: dmPair({ x: 68, y: 72, t: -38, foot: [42, 102], fd: 50, hand: [95, 88] }, { x: 68, y: 72, t: -38, foot: [42, 102], fd: 50, hand: [83, 68] },
    { eq: "db", back: J => DG.tube(86, 74, 86, 108) + DG.back(J, 4, -8), hl: ["t", "ua"], ph: ["Naar je ribben roeien", "Laten zakken"], tm: [1, 2] }),
  invRow: dmPair({ x: 83.3, y: 98.1, t: 186, foot: [130, 103], fr: 90, hand: [69, 63] }, { x: 88.5, y: 80.9, t: 208, foot: [130, 103], fr: 90, hand: [69, 63] },
    { grip: true, gz: 13, back: () => DG.rackBar(69, 63), hl: ["t", "ua"], ph: ["Borst naar de stang trekken", "Laten zakken"], tm: [1, 2] }),
  curl: dmPair(Object.assign({}, DS, { ua: 92, fa: 86 }), Object.assign({}, DS, { ua: 94, fa: -50 }),
    { eq: "bb", hl: ["ua"], ph: ["Omhoog krullen", "Langzaam laten zakken"], tm: [1, 2] }),
  curlDb: null, curlCable: null,
  preacher: dmPair({ x: 72, y: 84, t: -78, foot: [98, 105], ua: 50, fa: 48 }, { x: 72, y: 84, t: -78, foot: [98, 105], ua: 50, fa: -74 },
    { eq: "bb", back: J => DG.line(dmAdd(J.S1, [2, 7]), dmAdd(J.E1, [3, 8]), 6) + dmSeatGear(J), hl: ["ua"], ph: ["Omhoog krullen", "Laten zakken tot bijna gestrekt"], tm: [1, 2] }),
  inclineCurl: dmPair({ x: 88, y: 80, t: -122, foot: [110, 105], ua: 98, fa: 96 }, { x: 88, y: 80, t: -122, foot: [110, 105], ua: 98, fa: -22 },
    { eq: "db", back: J => DG.back(J, 8, 7.5) + DG.tube(86, 88, 86, 108), hl: ["ua"], ph: ["Omhoog krullen", "Volledig laten zakken"], tm: [1, 2] }),
  concCurl: dmPair({ x: 66, y: 88, t: -50, foot: [96, 105], ua: 84, fa: 86, hand2: [89, 77] }, { x: 66, y: 88, t: -50, foot: [96, 105], ua: 84, fa: -58, hand2: [89, 77] },
    { eq: "db1", one: true, gz: 8, back: J => dmSeatGear(J), hl: ["ua"], ph: ["Omhoog krullen", "Laten zakken"], tm: [1, 2] }),
  spiderCurl: dmPair({ x: 66, y: 72, t: -36, foot: [40, 102], fd: 50, ua: 92, fa: 90 }, { x: 66, y: 72, t: -36, foot: [40, 102], fd: 50, ua: 92, fa: -40 },
    { eq: "bb", back: J => DG.tube(84, 74, 84, 108) + DG.back(J, 4, -8), hl: ["ua"], ph: ["Omhoog krullen", "Laten zakken"], tm: [1, 2] }),
  bayesian: dmPair(Object.assign({}, DS, { x: 82, foot: [86, 105], ua: 116, fa: 112, ub: 90, fb: 82 }), Object.assign({}, DS, { x: 82, foot: [86, 105], ua: 114, fa: -20, ub: 90, fb: 82 }),
    { eq: "handle", one: true, anchor: [24, 98], back: () => DG.tower(18), hl: ["ua"], ph: ["Omhoog krullen, elleboog achter je", "Laten zakken"], tm: [1, 2] }),
  squat: dmPair(Object.assign({}, DS, { hr: [-6.5, .5], eb: -1 }), { x: 65, y: 78, t: -55, foot: [80, 105], hr: [-6.5, .5], eb: -1 },
    { eq: "bb", hl: ["th"], ph: ["Zakken: heupen naar achter", "Omhoog duwen"], tm: [2, 1] }),
  frontSquat: dmPair(Object.assign({}, DS, { hr: [10, -1] }), { x: 68, y: 80, t: -68, foot: [80, 105], hr: [10, -1] },
    { eq: "bb", hl: ["th"], ph: ["Rechtop zakken", "Omhoog duwen"], tm: [2, 1] }),
  goblet: dmPair(Object.assign({}, DS, { hr: [6.5, 9] }), { x: 67, y: 80, t: -64, foot: [80, 105], hr: [6.5, 9] },
    { eq: "db1", hang: 2, gz: 4, hl: ["th"], ph: ["Diep zakken, borst omhoog", "Omhoog duwen"], tm: [2, 1] }),
  bwSquat: dmPair(Object.assign({}, DS, { ua: 0, fa: 0 }), { x: 65, y: 78, t: -58, foot: [80, 105], ua: -4, fa: -4 },
    { hl: ["th"], ph: ["Zakken: heupen naar achter", "Omhoog duwen"], tm: [2, 1] }),
  hack: dmPair({ x: 72, y: 62, t: -108, foot: [93, 103], fd: -20, hr: [10, -2] }, { x: 78.8, y: 83, t: -108, foot: [93, 103], fd: -20, hr: [10, -2] },
    { grip: true, gz: 10, avoid: [0, 1, 2, 3, 4, 5, 6].map(i => [40 + i * 6, 5 + i * 17, 9]), front_: J => dmPadGrip(J, J.S1, J.W1), back: J => dmPadGrip(J, J.S2, J.W2) + DG.rod(dmZ([74, 110], 9), dmZ([37, -4], 9), 3) + DG.rod(dmZ([74, 110], -9), dmZ([37, -4], -9), 3) + DG.tube(60, 108, 112, 108) + DG.line([86, 109], [104, 100], 5) + DG.back(J, 7, 7.5), hl: ["th"], ph: ["Zakken", "Omhoog duwen"], tm: [2, 1] }),
  wallSit: dmPair({ x: 62, y: 84, t: -90, foot: [86, 105], ua: 78, fa: 20 }, { x: 62, y: 84, t: -90, foot: [86, 105], ua: 79, fa: 21, cv: 1 },
    { back: () => DG.wall(54), az: 1, hl: ["th"], ph: ["Vasthouden met rug tegen de muur", "Rustig ademen"], tm: [2.5, 2.5] }),
  deadlift: dmPair({ x: 62, y: 71, t: -20, foot: [80, 105], ua: 99, fa: 99 }, Object.assign({}, DS, { ua: 86, fa: 85 }),
    { eq: "bb", plateR: 11, hl: ["th", "t"], ph: ["Opstaan: duw de vloer weg", "Gecontroleerd laten zakken"], tm: [1.2, 2] }),
  rdl: dmPair(Object.assign({}, DS, { ua: 86, fa: 85 }), { x: 68, y: 60, t: -14, foot: [80, 105], ua: 103, fa: 102 },
    { eq: "bb", hl: ["th", "t"], ph: ["Heupen naar achter, rug recht", "Heupen naar voor"], tm: [2, 1] }),
  pullThrough: dmPair({ x: 66, y: 62, t: -22, foot: [82, 105], ua: 124, fa: 126 }, Object.assign({}, DS, { x: 80, foot: [84, 105], ua: 84, fa: 80 }),
    { eq: "handle", gz: 2, anchor: [22, 100], back: () => DG.tower(16), hl: ["th"], ph: ["Heupen krachtig naar voor", "Heupen naar achter"], tm: [1, 2] }),
  hipThrust: dmPair({ x: 82, y: 96, t: -140, foot: [108, 105], hand: [82, 89] }, { x: 86, y: 74, t: 180, n: -14, foot: [108, 105], hand: [86, 66.5] },
    { eq: "bb", back: () => DG.bench(28, 62, 80), hl: ["th"], ph: ["Heupen omhoog duwen", "Laten zakken"], tm: [1, 2] }),
  bridge: dmPair({ x: 84, y: 101, t: 180, foot: [108, 105], ua: 10, fa: 2, n: 0 }, { x: 86, y: 84, t: 153, n: 27, foot: [108, 105], ua: 18, fa: 4 },
    { mat: [20, 130], hl: ["th"], ph: ["Heupen omhoog", "Laten zakken"], tm: [1, 2] }),
  lunge: dmPair({ x: 77, y: 63, t: -90, foot: [100, 105], foot2: [52, 100], fd2: 30, hr: [1, 36] }, { x: 76, y: 80, t: -90, foot: [100, 105], foot2: [52, 100], fd2: 30, hr: [1, 36] },
    { eq: "db", hl: ["th"], ph: ["Achterste knie naar de vloer", "Omhoog duwen"], tm: [2, 1] }),
  bulgarian: dmPair({ x: 74, y: 63, t: -87, foot: [96, 105], foot2: [46, 80], fd2: 172, hr: [1, 36] }, { x: 74, y: 80, t: -80, foot: [96, 105], foot2: [46, 80], fd2: 172, hr: [1, 36] },
    { eq: "db", back: () => DG.bench(22, 52, 84), hl: ["th"], ph: ["Zakken op je voorste been", "Omhoog duwen"], tm: [2, 1] }),
  stepUp: dmPair({ x: 82, y: 64, t: -84, foot: [100, 81], foot2: [74, 105], fd: 4, fd2: 4, ua: 90, fa: 88 }, { x: 98, y: 34.6, t: -90, foot: [100, 81], foot2: [100, 81], fd: 4, fd2: 4, ua: 90, fa: 88 },
    { eq: "db", back: () => DG.box(86, 84, 34, 24), hl: ["th"], ph: ["Opstappen via de hiel", "Gecontroleerd afstappen"], tm: [1, 2] }),
  legPress: dmPair({ x: 60, y: 84, t: -148, foot: [75.6, 57.1], fd: -123, kb: -1, hand: [60, 92] }, { x: 60, y: 84, t: -148, foot: [86.2, 46.5], fd: -123, kb: -1, hand: [60, 92] },
    // the sled runs up and down two rails at 45 degrees and never turns: the footplate stays under the soles
    { grip: true, fz: 8, hi: 6, back: J => { const v = dmDir(-123), n = [-v[1], v[0]], A = dmMix(J.A1, J.A2, .5), c = dmAdd(dmAdd(A, v, 1.5), n, 5.8), u = dmDir(-45), w = dmDir(45), k = (148 - c[0] - c[1]) / (2 * w[0]), f = dmAdd(c, w, k), rail = z => DG.rod(dmZ([70, 78], z), dmZ([132, 16], z), 3);
        J.sled = dmAdd(f, u, 17);
        return DG.tube(76, 72, 76, 108) + DG.tube(130, 18, 130, 108) + DG.tube(50, 107, 132, 107) + rail(13) + DG.plate(dmZ(J.sled, 17), 9) + DG.tube(50, 96, 50, 108) + DG.back(J, 6, 7.5) + DG.rect(42, 92, 28, 5)
          + DG.rod(dmZ(J.sled, 17), dmZ(J.sled, -13), 3) + DG.rod(dmAdd(f, u, -4), dmAdd(f, u, 21), 5) + DG.rod(c, dmAdd(f, u, 9), 3.4) + DG.rod(c, dmAdd(f, u, -3), 3.4) + rail(-13) + DG.line(dmAdd(c, v, -13), dmAdd(c, v, 10), 5, 14); },
      front_: J => DG.rod(dmZ(J.sled, -13), dmZ(J.sled, -20), 2.2) + DG.plate(dmZ(J.sled, -17), 9) + DG.rod(dmAdd(J.W1, [-5, 0]), dmAdd(J.W1, [5, 0]), 2.4), hl: ["th"], ph: ["Wegduwen", "Gecontroleerd terug"], tm: [1, 2] }),
  legExt: dmPair(Object.assign({}, DSEAT, { foot: undefined, th: 0, sh: 96, ua: 96, fa: 96 }), Object.assign({}, DSEAT, { foot: undefined, th: 0, sh: 4, ua: 96, fa: 96 }),
    { back: J => DG.back(J, 4, 7.5) + dmSeatGear(J) + dmLegArm(J, -90), front_: J => dmLegRoll(J, -90), grip: true, hl: ["th"], ph: ["Benen strekken", "Laten zakken"], tm: [1, 2] }),
  legCurlSeat: dmPair(Object.assign({}, DSEAT, { foot: undefined, th: 0, sh: 6, ua: 96, fa: 96 }), Object.assign({}, DSEAT, { foot: undefined, th: 0, sh: 108, ua: 96, fa: 96 }),
    { back: J => DG.back(J, 4, 7.5) + dmSeatGear(J) + dmLegArm(J, 90) + dmLegRoll(J, 90), front_: J => DG.roller([93, 75.6], 3.2, 10), grip: true, hl: ["sh"], ph: ["Hielen onder je trekken", "Gecontroleerd terug"], tm: [1, 2] }),
  legCurlLie: dmPair({ x: 66, y: 80, t: 4, th: 180, sh: 182, fd: 180, hand: [106, 101], hc: .9 }, { x: 66, y: 80, t: 4, th: 180, sh: -82, fd: 180, hand: [106, 101], hc: .9 },
    { back: J => DG.bench(40, 112, 86) + dmLegArm(J, 90), front_: J => dmLegRoll(J, 90), hl: ["th"], ph: ["Hielen naar je billen", "Gecontroleerd terug"], tm: [1, 2] }),
  calf: dmPair(Object.assign({}, DS, { y: 53.4, foot: [80, 99.8], fd: -12, ua: 90, fa: 88 }), Object.assign({}, DS, { x: 82, y: 47.2, foot: [82, 93.6], fd: 42, ua: 90, fa: 88 }),
    { eq: "db", back: () => DG.box(81, 101.5, 27, 7), hl: ["sh"], ph: ["Op je tenen omhoog", "Hielen diep laten zakken"], tm: [1, 2] }),
  calfSeat: dmPair(Object.assign({}, DSEAT, { foot: [98, 99], fd: 0, hand: [96, 80] }), Object.assign({}, DSEAT, { foot: [99, 93], fd: 40, hand: [97, 74] }),
    { back: J => dmSeatGear(J) + DG.rect(96, 101, 20, 7), front_: J => DG.rect(J.K1[0] - 10, J.K1[1] - 8, 20, 5), hl: ["sh"], ph: ["Hielen omhoog", "Laten zakken"], tm: [1, 2] }),
  abduct: dmPair({ x: 80, y: 84, t: -90, foot: [88, 104], ts: .55, hand: [94, 86], eb: -1 }, { x: 80, y: 84, t: -90, foot: [104, 104], ts: .55, hand: [94, 86], eb: -1 },
    { front: true, back: () => DG.tube(80, 93, 80, 108) + DG.rect(60, 88, 40, 5), hl: ["th"], ph: ["Knieën naar buiten duwen", "Gecontroleerd terug"], tm: [1, 2] }),
  adduct: dmPair({ x: 80, y: 84, t: -90, lf: 1, foot: [104, 104], ts: .55, hand: [94, 86], eb: -1 }, { x: 80, y: 84, t: -90, lf: 1, foot: [88, 104], ts: .55, hand: [94, 86], eb: -1 },
    { front: true, back: () => DG.tube(80, 93, 80, 108) + DG.rect(60, 88, 40, 5), hl: ["th"], ph: ["Knieën naar elkaar knijpen", "Gecontroleerd open"], tm: [1, 2] }),
  nordic: dmPair({ x: 58, y: 80, t: -86, th: 95, sh: 180, fd: 180, ua: 70, fa: -30 }, { x: 77, y: 92, t: -30, th: 150, sh: 180, fd: 180, ua: 40, fa: -10 },
    { mat: [20, 120], back: () => DG.rect(24, 98, 14, 8), hl: ["th"], ph: ["Langzaam voorover laten vallen", "Terug omhoog"], tm: [3, 1.2] }),
  backExt: dmPair({ x: 72, y: 60, t: 72, th: 135, sh: 135, fd: 45, hr: [4, 10] }, { x: 72, y: 60, t: -45, th: 135, sh: 135, fd: 45, hr: [4, 10] },
    { back: () => DG.line([60, 72], [80, 52], 6) + DG.tube(70, 64, 70, 108) + DG.rect(30, 90, 12, 6), hl: ["t"], ph: ["Romp omhoog tot één lijn", "Gecontroleerd zakken"], tm: [1, 2] }),
  plank: dmPair({ x: 75.7, y: 92.5, t: -10.7, th: 169.3, sh: 169.3, fd: 50, ua: 90, fa: 1 }, { x: 75.7, y: 92.5, t: -10.7, th: 169.3, sh: 169.3, fd: 50, ua: 90, fa: 1, cv: -.8 },
    { mat: [20, 134], hl: ["t"], ph: ["Vasthouden: lichaam in één lijn", "Rustig doorademen"], tm: [2.5, 2.5] }),
  sidePlank: dmPair(DSIDE, Object.assign({}, DSIDE, { x: 85.6 }),
    { vb: "0 2 160 116", front: true, view: "f", lie: true, hl: ["t"], ph: ["Heupen hoog houden", "Rustig doorademen"], tm: [2.5, 2.5] }),
  abWheel: dmPair({ x: 64, y: 78, t: -31, th: 104, sh: 180, fd: 180, hand: [94, 98.4] }, { x: 84, y: 91, t: -12, th: 150, sh: 180, fd: 180, hand: [142, 101] },
    { mat: [20, 150], grip: true, gz: 5, az: 1, front_: J => { const c = dmMix(J.W1, J.W2, .5); return DG.grip(J.W1, J.W2, 2, 2) + DG.plate([c[0], 101.5], 6.5); }, hl: ["t"], ph: ["Uitrollen met strakke buik", "Terug oprollen"], tm: [2, 1.2] }),
  crunch: dmPair({ x: 72, y: 102, t: 180, foot: [100, 105], hr: [-4, -13] }, { x: 72, y: 102, t: -150, foot: [100, 105], hr: [-4, -13] },
    { mat: [20, 130], hl: ["t"], ph: ["Schouders oprollen", "Rustig terug"], tm: [1, 1.5] }),
  revCrunch: dmPair({ x: 72, y: 101, t: 180, th: -80, sh: 4, ua: 2, fa: 0 }, { x: 74, y: 96, t: 172, th: -128, sh: -30, ua: 2, fa: 0 },
    { mat: [20, 130], hl: ["t"], ph: ["Knieën naar je borst, bekken oprollen", "Rustig terug"], tm: [1, 1.5] }),
  bicycle: dmPair({ x: 72, y: 101, t: -152, th: -50, sh: 10, tb: -14, sb: -12, hr: [-4, -13] }, { x: 72, y: 101, t: -152, th: -14, sh: -12, tb: -50, sb: 10, hr: [-4, -13] },
    { mat: [20, 130], hl: ["t"], ph: ["Elleboog naar de andere knie", "Wisselen"], tm: [1, 1] }),
  vup: dmPair({ x: 81, y: 101, t: 180, th: -4, sh: -2, ua: 180, fa: 180 }, { x: 81, y: 99, t: -132, th: -48, sh: -46, ua: -48, fa: -46 },
    { mat: [20, 140], hl: ["t"], ph: ["Romp en benen samen omhoog", "Gecontroleerd terug"], tm: [1, 1.6] }),
  legRaise: dmPair({ x: 74, y: 101, t: 180, th: -4, sh: -4, ua: 4, fa: 2 }, { x: 74, y: 101, t: 180, th: -88, sh: -88, ua: 4, fa: 2 },
    { mat: [20, 140], hl: ["t"], ph: ["Benen omhoog", "Langzaam laten zakken"], tm: [1, 2] }),
  flutter: dmPair({ x: 74, y: 101, t: 180, th: -12, sh: -12, tb: -26, sb: -26, ua: 4, fa: 2 }, { x: 74, y: 101, t: 180, th: -26, sh: -26, tb: -12, sb: -12, ua: 4, fa: 2 },
    { mat: [20, 140], hl: ["t"], ph: ["Kleine trappen op en neer", "Onderrug tegen de grond"], tm: [.5, .5] }),
  hollow: dmPair({ x: 84, y: 101, t: -166, th: -14, sh: -14, ua: -168, fa: -170 }, { x: 84, y: 101, t: -165, th: -16, sh: -16, ua: -167, fa: -169 },
    { mat: [20, 140], hl: ["t"], ph: ["Vasthouden, onderrug plat", "Rustig doorademen"], tm: [2.5, 2.5] }),
  deadBug: dmPair({ x: 80, y: 101, t: 180, th: -90, sh: 0, ua: -90, fa: -90 }, { x: 80, y: 101, t: 180, th: -90, sh: 0, tb: -8, sb: -6, ua: -172, fa: -174, ub: -90, fb: -90 },
    { mat: [20, 140], hl: ["t"], ph: ["Arm en tegenovergesteld been strekken", "Terug en wisselen"], tm: [1.5, 1.5] }),
  superman: dmPair({ x: 70, y: 102, t: 0, n: -8, th: 180, sh: 180, fd: 180, ua: -2, fa: -2 }, { x: 70, y: 102, t: -13, n: -6, cv: 2, th: 188, sh: 190, fd: 190, ua: -20, fa: -20 },
    { mat: [10, 150], hl: ["t"], ph: ["Armen en benen optillen", "Laten zakken"], tm: [1, 1.5] }),
  birdDog: dmPair({ x: 62, y: 80, t: -22, th: 90, sh: 180, fd: 180, ua: 90, fa: 90 }, { x: 62, y: 80, t: -22, th: 90, sh: 180, fd: 180, tb: 180, sb: 180, ua: -18, fa: -18, ub: 90, fb: 90 },
    { mat: [10, 140], hl: ["t"], ph: ["Arm en tegenovergesteld been strekken", "Terug en wisselen"], tm: [1.5, 1.5] }),
  shoulderTap: dmPair(Object.assign({}, DPRONE, { ua: 92, fa: 92, ub: 92, fb: 92, gz: 10 }), Object.assign({}, DPRONE, { hand: [108, 75.5], ub: 92, fb: 92, gz: 3 }),
    { mat: [20, 132], hl: ["t"], ph: ["Tik je andere schouder aan", "Terug en wisselen"], tm: [.8, .8] }),
  climber: { fn: p => Object.assign({}, DPRONE, { ua: 92, fa: 92, th: undefined, sh: undefined, foot: dmStep(p, [29.5, 101.2], [66, 96], 5), foot2: dmStep(p + .5, [29.5, 101.2], [66, 96], 5) }), period: .95,
    mat: [20, 132], hl: ["t"], ph: ["Knieën om beurten naar je borst"] },
  // sitting and leaning back a bit, seen from the front: the shoulders turn along with the hands
  russian: dmPair({ x: 80, y: 96, t: -90, tl: .94, lf: 1, foot: [91, 104], ts: .55, h3: [98, 87, 18], h32: [95.5, 87, 18], yw: 34, hc: .85, hc2: .85, hy: .6 }, { x: 80, y: 96, t: -90, tl: .94, lf: 1, foot: [91, 104], ts: .55, h3: [64.5, 87, 18], h32: [62, 87, 18], yw: -34, hc: .85, hc2: .85, hy: -.6 },
    { front: true, view: "f", mat: [30, 130], hl: ["t"], ph: ["Draaien naar links en rechts", "Rug recht, buik aan"], tm: [1, 1] }),
  pallof: dmPair(Object.assign({}, DS, { foot: [84, 105], hr: [10, 10] }), Object.assign({}, DS, { foot: [84, 105], hr: [36, 4] }),
    { eq: "handle", gz: 1.8, az: -1, anchor: [52, 34], back: () => DG.tower(46, 58), hl: ["t"], ph: ["Armen recht vooruit duwen, niet meedraaien", "Terug naar je borst"], tm: [1.5, 1.5] }),
  farmer: dmGait(DM_WALK, Object.assign({}, DG_WALK, { len: .8, y: 59.3, period: 1.25, arms: null, tw: -.6, pose: { ua: 91, fa: 88 } }), { eq: "db", hl: ["fa"], ph: ["Rechtop stappen"] }),
  hangLeg: dmPair({ x: 79, y: 52, t: -90, th: 92, sh: 92, hand: [82, -16] }, { x: 80, y: 50, t: -92, th: -4, sh: -4, hand: [82, -16] },
    { back: () => DG.bar(82, -16), grip: true, hl: ["t"], ph: ["Benen omhoog", "Langzaam laten zakken"], tm: [1, 2] }),
  cableCrunch: dmPair({ x: 64, y: 80, t: -64, th: 90, sh: 180, fd: 180, hr: [6, -13] }, { x: 62, y: 81, t: 4, cv: -6, th: 86, sh: 180, fd: 180, hr: [6, -13] },
    { eq: "handle", gz: 5, az: 1, mat: [20, 100], anchor: [104, -14], back: () => DG.tower(112), hl: ["t"], ph: ["Ellebogen naar je knieën krullen", "Gecontroleerd terug"], tm: [1, 2] }),
  burpee: { k: [
      { x: 88, y: 59, t: -90, ua: 92, fa: 88, foot: [88, 105] },
      { x: 72, y: 88, t: -36, hand: [103, 106], foot: [88, 105] },
      { x: 72.6, y: 82.4, t: -23.6, hand: [103, 106], foot: [29.5, 101.2], fd: 50 },
      { x: 75.8, y: 92.9, t: -10, hand: [103, 106], foot: [29.5, 101.2], fd: 50 },
      { x: 72.6, y: 82.4, t: -23.6, hand: [103, 106], foot: [29.5, 101.2], fd: 50 },
      { x: 72, y: 88, t: -36, hand: [103, 106], foot: [88, 105] },
      { x: 88, y: 49, t: -90, ua: -98, fa: -94, foot: [88, 96], fd: 70 }],
    loop: true, tm: [.5, .5, .7, .5, .5, .45, .4], mat: [20, 132], hl: ["th", "t"], ph: ["Hurken", "Benen naar achter", "Laten zakken", "Uitduwen", "Terug in hurkzit", "Opspringen", "Zacht landen"] },
};
DEMOS.benchDb = Object.assign({}, DEMOS.bench, { eq: "db" });
DEMOS.curlDb = Object.assign({}, DEMOS.curl, { eq: "db" });
DEMOS.curlCable = Object.assign({}, DEMOS.curl, { eq: "handle", anchor: [113, 103], back: () => DG.tower(118) });
// lying on a flat bench, seen from above: the arms open to the sides and close over the chest
DEMOS.dbFly = dmPair({ x: 80, y: 56, t: -90, ua: 6, fa: 2, hz: 4, hb: 24, th: 62, sh: 96, sl: .3 }, { x: 80, y: 56, t: -90, ua: 0, fa: -2, hz: 78, hb: 24, th: 62, sh: 96, sl: .3 },
  { front: true, view: "f", eq: "db", plan: "bench", hl: ["t"], ph: ["Armen in een boog samenbrengen", "Gecontroleerd openen"], tm: [1.2, 2] });

// ---------- stretches and yoga: held poses that breathe ----------
const dmHold = (P, o, d = { t: 1.5 }) => {
  const B = Object.assign({}, P); Object.entries(d).forEach(([k, v]) => B[k] = (B[k] || 0) + v);
  return Object.assign({ k: [P, B], tm: [3, 3], ph: ["Vasthouden en rustig inademen", "Uitademen en iets dieper"] }, o);
};
Object.assign(DEMOS, {
  pecStretch: dmHold(Object.assign({}, DS, { x: 84, foot: [92, 105], foot2: [66, 103], fd2: 14, ua: 178, us: .42, fa: -88, gz: 25, ez: 25, t: -82 }), { az: 1, back: () => DG.rod(dmZ([84, 108], 27), dmZ([84, -40], 27), 5), front_: () => DG.rod(dmZ([87, 108], -27), dmZ([87, -40], -27), 5), hl: ["t"] }, { t: 2 }),
  crossBody: dmHold({ x: 80, y: 59, t: -90, foot: [86, 105], ua: 172, fa: 178, us: .72, fs: .85, hand2: [78, 37], eb2: 1 }, { front: true, view: "f", hl: ["ua"] }, { ua: 3 }),
  tricepsStretch: dmHold(Object.assign({}, DS, { ua: -106, fa: 112, hand2: [73, 9], eb2: 1, gz: 5 }), { az: -1, hl: ["ua"] }, { ua: -4 }),
  threadNeedle: dmHold({ x: 62, y: 80, t: 21, n: 8, th: 90, sh: 180, fd: 180, ua: 116, us: .55, fa: 14, fs: .8, ub: 20, fb: 8 }, { mat: [10, 140], hl: ["t"] }),
  wristStretch: dmHold(Object.assign({}, DS, { ua: -2, fa: -2, hw: -72, hw2: 0, hand2: [116, 20.6], hc2: .7 }), { hl: ["fa"] }, { fa: -2, hw: -8 }),
  latStretch: dmHold({ x: 60, y: 80, t: 6, n: 14, th: 90, sh: 180, fd: 180, hand: [122, 71] }, { mat: [10, 110], back: () => DG.bench(112, 150, 73), hl: ["t"] }, { y: 2 }),
  bicepsStretch: dmHold(Object.assign({}, DS, { x: 86, foot: [90, 105], ua: 146, fa: 147, hw: 20, ub: 90, fb: 82 }), { az: 1, back: () => DG.wall(48), hl: ["ua"] }, { t: 2 }),
  thoracic: dmPair({ x: 62, y: 80, t: -22, th: 90, sh: 180, fd: 180, ua: 98, us: .95, us2: 1, wf: [-3, -10], ub: 90, fb: 90, ez: 8, gz: 7, n: 22 }, { x: 62, y: 80, t: -22, th: 90, sh: 180, fd: 180, ua: 98, us: -.95, us2: 1, wf: [-3, -10], ub: 90, fb: 90, ez: 18, gz: 7, n: -8 },
    { mat: [10, 140], az: 1, hl: ["t"], ph: ["Elleboog naar het plafond draaien", "Terug onder je borst"], tm: [2, 2] }),
  catCow: dmPair({ x: 62, y: 80, t: -22, th: 90, sh: 180, fd: 180, ua: 90, fa: 90, cv: -7, n: 40 }, { x: 62, y: 80, t: -22, th: 90, sh: 180, fd: 180, ua: 90, fa: 90, cv: 6, n: -35 },
    { mat: [10, 140], hl: ["t"], ph: ["Rug bol, kin naar je borst", "Rug hol, blik vooruit"], tm: [2.5, 2.5] }),
  quadStretch: dmHold(Object.assign({}, DS, { th: 94, sh: -112, foot: undefined, foot2: [80, 105], fr: 32, fr2: 90, hand: [68, 59], hc: .8, hc2: .25, ub: 0, fb: 0 }), { hl: ["th"] }, { th: 2 }),
  couch: dmHold({ x: 70, y: 82, t: -86, foot: [102, 105], foot2: [54, 82], fd2: -114, hr: [4, 34] }, { back: () => DG.wall(44), mat: [40, 120], az: 1, hl: ["th2"] }, { t: -2 }),
  hamStretch: dmHold({ x: 50, y: 100, t: -44, cv: -4, th: 0, sh: 0, fd: -84, hand: [94, 93], as: .82 }, { mat: [20, 120], hl: ["th"] }, { t: 4 }),
  figure4: dmHold({ x: 84, y: 101, t: 190, foot: [101, 82], fd: -20, ts: .72, foot2: [114, 104], hand: [88, 86] }, { mat: [20, 130], hl: ["th2"] }, { t: 0, x: 1 }),
  butterfly: dmHold({ x: 80, y: 95.5, t: -90, tl: .97, th: 3, sh: 157, rot: 1, hand: [83.4, 101.6], eb: -1, hc: .7 }, { front: true, vb: "20 34 120 84", mat: [30, 130], hl: ["th"] }, { th: 3, sh: -2 }),
  calfStretch: dmHold({ x: 84, y: 64.6, t: -72, foot: [102, 105], foot2: [61, 104.6], fd2: 2, hand: [122, 34], hw: -70 }, { az: -1, back: () => DG.wall(125), hl: ["sh2"] }, { x: 1 }),
  deepSquat: dmHold({ x: 70, y: 94, t: -72, foot: [80, 105], hr: [14, 12] }, { mat: [40, 120], gz: 1.5, hl: ["th"] }, { y: 1 }),
  pigeon: dmHold({ x: 64, y: 95, t: -32, cv: 2, th: 14, sh: 170, fd: 172, tb: 170, sb: 173, fd2: 172, hand: [106, 105] }, { mat: [6, 140], hl: ["th"] }, { t: 5 }),
  worldsGreatest: dmHold({ x: 74, y: 86, t: -38, foot: [104, 105], foot2: [31, 101], fd2: 50, hand: [103, 104.5], ub: -96, fb: -92, n: -10 }, { mat: [20, 136], hl: ["th2"] }, { t: -2 }),
  hip9090: { k: [
      { th: 4, ts: .83, sh: 166, sl: 1, tb: -22, ts2: .32, sb: 164, sl2: 1 },
      { th: -62, ts: .4, sh: 78, sl: .66, tb: -118, ts2: .4, sb: 102, sl2: .68 },
      { th: 202, ts: .32, sh: 16, sl: 1, tb: 176, ts2: .83, sb: 14, sl2: 1 },
      { th: -62, ts: .4, sh: 78, sl: .66, tb: -118, ts2: .4, sb: 102, sl2: .68 }].map(a => Object.assign({ x: 80, y: 99, t: -90, hand: [104, 102], eb: -1, lf: 1 }, a)),
    loop: true, hold: 0, front: true, view: "f", mat: [30, 130], hl: ["th"], ph: ["Knieën naar de andere kant draaien", "Knieën naar de andere kant draaien", "En terug", "En terug"], tm: [1.1, 1.1, 1.1, 1.1] },
  legSwing: dmPair(Object.assign({}, DS, { foot: undefined, th: 38, sh: 46, foot2: [80, 105], hand2: [92, 38], ua: 122, fa: 104 }), Object.assign({}, DS, { foot: undefined, th: 118, sh: 138, foot2: [80, 105], hand2: [92, 38], ua: 58, fa: 36 }),
    { back: () => DG.rod(dmZ([94, 108], 11), dmZ([94, 6], 11), 3.4) + DG.tube(88, 107, 108, 107), az: 1, hl: ["th"], ph: ["Been naar voor zwaaien", "Been naar achter zwaaien"], tm: [.8, .8], hold: 0 }),
  armCircles: { fn: p => { const a = p * 2 * Math.PI; return { x: 80, y: 59, t: -90, foot: [84, 105], ua: 1 + 11 * Math.sin(a), fa: 1 + 11 * Math.sin(a), us: .96 + .04 * Math.cos(a), fs: .96 + .04 * Math.cos(a) }; }, period: 1.5, front: true, hl: ["ua"], ph: ["Kleine cirkels"] },
  wallSlide: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 14, fa: -88 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: -58, fa: -78 },
    { front: true, hl: ["ua"], ph: ["Armen omhoog schuiven tegen de muur", "Terug in een W"], tm: [2, 2] }),
  downDog: dmHold({ x: 66, y: 62, t: 40, n: 14, foot: [46, 104], fd: 0, hand: [118, 105] }, { mat: [20, 140], hl: ["th"] }, { y: -.8 }),
  cobra: dmHold({ x: 62, y: 101, t: -34, n: -8, cv: 5, th: 180, sh: 180, fd: 180, hand: [90, 105] }, { mat: [6, 140], hl: ["t"] }, { t: -3 }),
  lowLunge: dmHold({ x: 72, y: 85, t: -85, foot: [101, 105], tb: 130, sb: 181, fd: 4, fd2: 180, ua: -90, fa: -88 }, { mat: [20, 130], hl: ["th2"] }, { t: -2 }),
  warrior1: dmHold({ x: 76, y: 71, t: -86, foot: [104, 105], foot2: [44.5, 104.4], fd2: 6, ua: -91, fa: -89 }, { hl: ["th"] }, { y: 1 }),
  warrior2: dmHold({ x: 80, y: 74, t: -90, foot: [113, 105], foot2: [42, 105], kb: -1, kb2: -1, ua: 0, fa: 0, hy: 1 }, { front: true, hl: ["th"] }, { y: 1 }),
  warrior3: dmHold({ x: 66, y: 59, t: -4, foot: [68, 105], tb: 178, sb: 178, ua: -4, fa: -4 }, { hl: ["th2", "t"] }, { t: -1.5 }),
  triangle: dmHold({ x: 80, y: 68, t: -24, foot: [112, 105], foot2: [48, 105], ua: 66, fa: 66, ub: -114, fb: -114 }, { front: true, hl: ["th"] }, { t: -2 }),
  chair: dmHold({ x: 68, y: 76, t: -62, foot: [80, 105], ua: -64, fa: -62 }, { hl: ["th"] }, { y: 1 }),
  tree: dmHold({ x: 80, y: 58.4, t: -90, th: 30, sh: 168, foot2: [78, 105], hand: [81.6, -5.4], eb: -1 }, { front: true, view: "f", hl: ["th"] }, { y: -.3 }),
  boat: dmHold({ x: 72, y: 100, t: -126, th: -46, sh: -46, ua: -6, fa: -6 }, { mat: [20, 140], hl: ["t"] }, { t: 2 }),
  crow: dmHold({ x: 74, y: 65, t: 22, n: -34, cv: -4, th: 58, sh: 196, fd: 176, hand: [102, 105], eb: 1 }, { mat: [30, 130], hl: ["ua", "t"] }, { y: 1 }),
  dolphin: dmHold({ x: 66, y: 62, t: 52, n: 12, foot: [47, 104], fd: 0, ua: 72, fa: 2 }, { mat: [20, 140], hl: ["ua"] }, { t: -1.5 }),
  garland: dmHold({ x: 72, y: 94, t: -80, foot: [82, 105], hr: [14, 12] }, { mat: [40, 120], gz: 1.5, hl: ["th"] }, { y: 1 }),
  childPose: dmHold({ x: 58, y: 93.6, t: 11, n: -4, cv: -5, foot: [57, 104], fd: 180, hand: [125, 104.5], hip: 1 }, { mat: [20, 140], hl: ["t"] }, { y: .8 }),
  puppy: dmHold({ x: 62, y: 80, t: 25, n: -4, th: 90, sh: 180, fd: 180, hand: [125.5, 105] }, { mat: [20, 140], hl: ["t"] }, { t: 1.5 }),
  supineTwist: dmHold({ x: 80, y: 52, t: -90, ua: 2, fa: 0, th: 16, ts: .92, sh: 104, tb: 24, ts2: .95, sb: 108, hy: -.9 }, { front: true, view: "f", plan: true, hl: ["t"] }, { th: 5, tb: 5 }),
  happyBaby: dmHold({ x: 84, y: 101, t: 180, th: -132, sh: -92, fd: -178, hand: [64, 68] }, { mat: [20, 140], hl: ["th"] }, { th: -3 }),
  legsUpWall: dmHold({ x: 100, y: 101, t: 180, th: -90, sh: -90, fd: 185, ua: 174, fa: 172 }, { mat: [20, 120], az: -1, back: () => DG.wall(108), hl: ["th"] }, { th: 1 }),
  savasana: dmHold({ x: 84, y: 102, t: 180, th: 0, sh: 0, fd: -80, ua: 8, fa: 4 }, { mat: [20, 140], hl: [], ph: ["Volledig ontspannen", "Rustig ademen"] }, { y: -.6 }),
  sunSal: { k: [
      { x: 80, y: 59, t: -90, ua: -96, fa: -92, foot: [80, 105] },
      { x: 74, y: 60, t: 32, n: 14, cv: -3, hand: [106, 105], foot: [80, 105] },
      { x: 72.6, y: 82.4, t: -23.6, hand: [102, 106], foot: [29.5, 101.2], fd: 50 },
      { x: 66, y: 101, t: -34, n: -8, cv: 5, hand: [94, 105], foot: [19, 101], fd: 180 },
      { x: 66, y: 62, t: 40, n: 20, hand: [118, 105], foot: [46, 104], fd: 0 }],
    loop: true, tm: [2, 2, 2, 2, 2], mat: [20, 140], hl: ["t"], ph: ["Armen omhoog", "Voorover vouwen", "Plank", "Cobra", "Neerwaartse hond"] },
});

// ---------- cardio: cycles ----------
const dmCrank = (cx, cy, r, base, arms) => ({ fn: p => {
    const a = p * 360, f1 = [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)], f2 = [cx - r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
    const fd = base.fd === undefined ? 10 : base.fd, P = Object.assign({}, base, { foot: f1, foot2: f2, fd, fd2: fd });
    if (arms){ const s = Math.sin(a * Math.PI / 180) * arms; P.hand = [base.hand[0] + s, base.hand[1]]; P.hand2 = [base.hand[0] - s, base.hand[1]]; }
    return P;
  }, period: 1.1, ph: ["Rond trappen"], hl: ["th"] });
// a stationary bike: flywheel in front, frame, saddle and handlebar post
const dmBikeGear = (wx, wy, wr, bar) => dmSoft(88, 110, 44, 5, .8) + DG.wheel([wx, wy], wr)
  + `${DG.tube(84, 92, wx, wy)}${DG.tube(84, 92, 70, 66)}${DG.rect(61, 62.5, 19, 4, 5)}`
  + (bar ? DG.tube(wx, wy, bar[0], bar[1]) : "")
  + DG.tube(84, 92, 70, 108) + DG.tube(wx, wy, wx + 10, 108) + DG.tube(62, 108, wx + 16, 108);
const dmPedals = (cx, cy) => J => `<line x1="${cx}" y1="${cy}" x2="${dmF(J.A2[0] + 2)}" y2="${dmF(J.A2[1] + 3)}" stroke-width="2.2" class="dm-bar"/><line x1="${cx}" y1="${cy}" x2="${dmF(J.A1[0] + 2)}" y2="${dmF(J.A1[1] + 3)}" stroke-width="2.2" class="dm-bar"/><circle cx="${cx}" cy="${cy}" r="2.6" class="dm-handle"/>`;
Object.assign(DEMOS, {
  run: dmGait(DM_RUN, DG_RUN, { ph: ["Ritmisch lopen"] }),
  walk: dmGait(DM_WALK, DG_WALK, { ph: ["Stevig doorstappen"] }),
  treadmill: dmGait(DM_RUN, DG_RUN, { back: () => dmTreadmill(0), ph: ["Ritmisch lopen"] }),
  inclineWalk: dmGait(DM_WALK, Object.assign({}, DG_WALK, { slope: 7, t: -83, y: 60.6 }), { back: () => dmTreadmill(7), ph: ["Stevig stappen op helling"] }),
  bike: Object.assign(dmCrank(84, 92, 9, { x: 70, y: 57.6, t: -48, hand: [108, 47], hc: .8, kb: -1 }), { back: () => dmBikeGear(114, 90, 14, [110, 50]) + DG.tube(110, 50, 103, 47), front_: dmPedals(84, 92) }),
  airbike: Object.assign(dmCrank(84, 92, 9, { x: 70, y: 57.6, t: -68, hand: [104, 38], hc: .9, kb: -1 }, 8), { back: () => dmBikeGear(114, 86, 19), front_: J => DG.line([106, 84], J.W1, 2.6) + DG.line([106, 84], J.W2, 2.6) + DG.handle(J.W1) + dmPedals(84, 92)(J) }),
  recBike: Object.assign(dmCrank(98, 82, 7, { x: 58, y: 88, t: -118, hand: [62, 92], kb: -1, fd: -60 }), { back: J => DG.back(J, 6, 7.5) + DG.rect(44, 94, 28, 5) + `${DG.tube(54, 99, 98, 82)}<circle cx="98" cy="82" r="12" class="dm-cable"/>${DG.tube(98, 94, 98, 108)}${DG.tube(54, 99, 54, 108)}${DG.tube(42, 108, 112, 108)}`, front_: dmPedals(98, 82) }),
  armErgo: { fn: p => { const v = dmDir(p * 360); return Object.assign({}, DSEAT, { hand: [102 + 7 * v[0], 50 + 7 * v[1]], hand2: [102 - 7 * v[0], 50 - 7 * v[1]] }); }, period: 1.2, ph: ["Rond draaien met je armen"], grip: true, grip: true, grip: true, grip: true, hl: ["ua"],
    back: J => dmSeatGear(J) + `${DG.tube(116, 108, 104, 52)}${DG.tube(104, 108, 128, 108)}<circle cx="102" cy="50" r="7" class="dm-cable"/>`, front_: J => DG.line(J.W1, J.W2, 2) + DG.handle(J.W1) },
  elliptical: { fn: p => { const a = p * 2 * Math.PI, f = s => [79 + 13 * s * Math.cos(a), 98 + 3.6 * s * Math.sin(a)], g = s => 8 + 16 * Math.max(0, -s * Math.cos(a)), h = 9 * Math.cos(a); return { x: 77, y: 55 + .5 * Math.cos(2 * a), t: -86, foot: f(1), foot2: f(-1), fd: g(1), fd2: g(-1), hand: [98 - h, 40], hand2: [98 + h, 40], tw: 1.1 * Math.cos(a) }; }, period: 1.35,
    grip: true, ph: ["Rond trappen"], hl: ["th"], back: J => DG.tube(34, 107, 128, 107) + DG.tube(116, 107, 110, 24) + DG.wheel([48, 96], 10) + DG.rod([108, 84], J.W2, 2.6) + DG.rod(dmAdd(J.A2, [2, 5.6]), [48, 96], 2.6) + DG.rect(J.A2[0] - 5, J.A2[1] + 3.4, 17, 2.6, 3),
    front_: J => DG.rod([108, 87], dmAdd(J.W1, [-1, -6]), 2.6) + DG.rod(dmAdd(J.A1, [2, 5.6]), [48, 99], 2.6) + DG.rect(J.A1[0] - 5, J.A1[1] + 3.4, 17, 2.6, 3) },
  stairs: { fn: p => { const f = q => { q = (q % 1 + 1) % 1; if (q < .56){ const u = q / .56; return [97 - 20.2 * u, 82.5 + 11.2 * u]; } const u = (q - .56) / .44, w = dmWave(u); return [76.8 + 20.2 * w, 93.7 - 11.2 * w - 9 * Math.sin(Math.PI * u)]; }, c = Math.cos(2 * Math.PI * p);
      return { x: 81, y: 46.6 + .7 * Math.cos(4 * Math.PI * (p - .06)), t: -80, foot: f(p), foot2: f(p + .5), fd: 4, fd2: 4, ua: 90 + 20 * c, fa: 50 + 26 * c, ub: 90 - 20 * c, fb: 50 - 26 * c, tw: -1 * c, st: p }; }, period: 1.5,
    back: J => { const q = (J.P.st * 2) % 1; let s = ""; for (let i = 3; i >= -2; i--){ const x = 86 + (i - q) * 18, y = 97 - (i - q) * 10; s += DG.rect(x - 9, y, 19, 6, 12); } return DG.rod(dmZ([128, 108], 14), dmZ([122, 38], 14), 3) + s + DG.rod(dmZ([58, 106], 14), dmZ([112, 76], 14), 2.4); }, hl: ["th"], ph: ["Trede per trede"] },
  rower: { k: [
      { x: 78, y: 93, t: -70, foot: [114, 92], fd: -62, hand: [111, 78] },
      { x: 69.5, y: 93, t: -74, foot: [114, 92], fd: -70, hand: [105, 76] },
      { x: 69.5, y: 93, t: -108, foot: [114, 92], fd: -70, hand: [80, 74] },
      { x: 69.5, y: 93, t: -76, foot: [114, 92], fd: -70, hand: [104, 76] }],
    loop: true, flow: true, hold: 0, eq: "handle", gz: 6, anchor: [124, 82], tm: [.5, .45, .7, .9], back: () => DG.tube(20, 102, 134, 102) + DG.tube(28, 103, 28, 108) + DG.tube(126, 103, 126, 108) + DG.rect(112, 82, 5, 20, 9) + DG.wheel([130, 88], 11), front_: J => DG.rect(J.H[0] - 10, 98.5, 20, 3.4, 6), hl: ["th", "t"], ph: ["Benen, romp, armen: krachtig trekken", "Benen, romp, armen: krachtig trekken", "Armen, romp, benen: rustig terug", "Armen, romp, benen: rustig terug"] },
  skierg: dmPair(Object.assign({}, DS, { foot: [82, 105], hand: [100, -2] }), { x: 70, y: 66, t: -40, foot: [82, 105], hand: [92, 82] },
    { eq: "handle", anchor: [112, -14], back: () => DG.tower(118), gz: 7, hl: ["t", "ua"], ph: ["Krachtig naar beneden trekken", "Terug omhoog reiken"], tm: [.8, 1.1] }),
  rope: { fn: p => { const j = Math.abs(Math.sin(p * Math.PI)) * 5; return { x: 80, y: 57 - j, t: -90, foot: [80, 103 - j], fd: 20, hr: [8, 30], eb: 1, rp: p }; }, period: .7,
    rope: true, grip: true, hl: ["sh"], ph: ["Kleine sprongetjes op je voorvoeten"] },
});

// ---------- more movements: each exercise its own pattern instead of a look-alike ----------
const dmAlt = (A, B, o) => Object.assign({ k: [A, B] }, o);
const DQUAD = { x: 62, y: 80, t: -22, th: 90, sh: 180, fd: 180, tb: 90, sb: 180, ua: 90, fa: 90 };   // on hands and knees
const dmSled = x => DG.rect(x, 101, 34, 5) + DG.tube(x + 8, 101, x + 6, 58) + DG.tube(x + 24, 101, x + 24, 80) + DG.rect(x + 17, 89, 14, 5) + DG.rect(x + 17, 95, 14, 5);
Object.assign(DEMOS, {
  inclineBb: Object.assign({}, DEMOS.incline, { eq: "bb" }),
  lungeBw: Object.assign({}, DEMOS.lunge, { eq: undefined }),
  calfBw: Object.assign({}, DEMOS.calf, { eq: undefined }),
  stepBw: dmPair({ x: 84, y: 61, t: -86, foot: [100, 93], foot2: [76, 105], fd: 4, fd2: 4, ua: 80, fa: 30 }, { x: 98, y: 46.6, t: -90, foot: [100, 93], foot2: [100, 93], fd: 4, fd2: 4, ua: 100, fa: 50 },
    { back: () => DG.rect(86, 96, 36, 12.5, 14), hl: ["th"], ph: ["Opstappen via de hiel", "Gecontroleerd afstappen"], tm: [.9, .9] }),
  stepKnee: dmPair({ x: 84, y: 61, t: -86, foot: [100, 93], foot2: [76, 105], fd: 4, fd2: 4, ua: 80, fa: 30 }, { x: 98, y: 46.6, t: -90, foot: [100, 93], tb: 5, sb: 95, fd: 4, fd2: 20, ua: 100, fa: 50 },
    { back: () => DG.rect(86, 96, 36, 12.5, 14), hl: ["th"], ph: ["Opstappen en knie heffen", "Gecontroleerd afstappen"], tm: [1, 1.5] }),
  floorPress: dmPair({ x: 92, y: 100, t: 180, foot: [112, 105], hand: [68, 92] }, { x: 92, y: 100, t: 180, foot: [112, 105], hand: [62, 65] },
    { eq: "db", mat: [20, 130], hl: ["t", "ua"], ph: ["Uitduwen", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  kneePushup: dmPair({ x: 66, y: 84, t: -22, th: 128, sh: 200, hand: [102, 106] }, { x: 74, y: 95.5, t: -8, th: 162, sh: 215, hand: [102, 106] },
    { mat: [20, 132], hl: ["t", "ua"], ph: ["Laten zakken", "Uitduwen"], tm: [2, 1] }),
  inclinePushup: dmPair({ x: 71, y: 72.2, t: -44, foot: [38, 104], hand: [106, 80] }, { x: 77.9, y: 79, t: -32, foot: [38, 104], hand: [106, 80] },
    { back: () => DG.bench(98, 138, 82), hl: ["t", "ua"], ph: ["Laten zakken", "Uitduwen"], tm: [2, 1] }),
  declinePushup: dmPair({ x: 74.2, y: 73.3, t: -6, n: -15, foot: [28, 78], fd: 60, hand: [102, 106] }, { x: 74, y: 83.5, t: 4, n: -18, foot: [28, 78], fd: 60, hand: [102, 106] },
    { back: () => DG.bench(8, 44, 82), mat: [60, 140], hl: ["t", "ua"], ph: ["Laten zakken", "Uitduwen"], tm: [2, 1] }),
  hindu: dmPair({ x: 66, y: 62, t: 40, n: 14, foot: [46, 104], fd: 10, hand: [118, 105] }, { x: 90, y: 95.5, t: -42, n: -8, cv: 4, foot: [46, 101], fd: 50, hand: [118, 105] },
    { mat: [20, 140], hl: ["ua", "t"], ph: ["In een boog naar voor duiken", "Terug naar een omgekeerde V"], tm: [1.5, 1.5] }),
  // one arm after the other: from the forearms to the hands and back
  plankUpDown: { k: [
      { x: 75.7, y: 92.5, t: -10.7, hand: [125, 105.8], hand2: [125, 105.8] },
      { x: 74.3, y: 87.4, t: -17, hand: [104, 105.8], hand2: [125, 105.8] },
      { x: 72.6, y: 82.4, t: -23.6, hand: [104, 105.8], hand2: [104, 105.8] },
      { x: 74.3, y: 87.4, t: -17, hand: [125, 105.8], hand2: [104, 105.8] }].map(a => Object.assign({ foot: [29.5, 101.2], fd: 50 }, a)),
    loop: true, mat: [20, 134], hl: ["t", "ua"], ph: ["Opduwen tot gestrekte armen", "Opduwen tot gestrekte armen", "Terug op je onderarmen", "Terug op je onderarmen"], tm: [.8, .8, .8, .8] },
  plankJack: dmAlt(Object.assign({}, DPRONE, { ua: 92, fa: 92, fz: 3 }), Object.assign({}, DPRONE, { ua: 92, fa: 92, fz: 21 }),
    { mat: [20, 132], hl: ["t"], ph: ["Voeten uit elkaar springen", "Voeten weer samen"], tm: [.35, .35] }),
  revPlank: dmHold({ x: 81.5, y: 82.6, t: 207, foot: [122.5, 104], hand: [56.4, 104.6] }, { mat: [20, 140], hl: ["t"], ph: ["Vasthouden: lichaam in één lijn", "Rustig doorademen"] }, { y: .8 }),
  hipDip: dmPair(DSIDE, Object.assign({}, DSIDE, { x: 75, y: 57.5, t: -50.6 }),
    { vb: "0 2 160 116", front: true, view: "f", lie: true, hl: ["t"], ph: ["Laten zakken", "Heupen omhoog duwen"], tm: [1.5, 1] }),
  bearHold: dmHold({ x: 58, y: 82, t: -14, hand: [94, 105], foot: [44, 102] }, { mat: [10, 140], hl: ["t"], ph: ["Knieën net boven de grond", "Rustig doorademen"] }, { y: 1 }),
  bearCrawl: { fn: p => ({ x: 58, y: 80.5 + .6 * Math.cos(4 * Math.PI * p), t: -12, hand: dmStep(p, [84, 105], [100, 105], 6, true), hand2: dmStep(p + .5, [84, 105], [100, 105], 6, true), foot: dmStep(p + .5, [34, 103], [50, 103], 5, true), foot2: dmStep(p, [34, 103], [50, 103], 5, true), fd: 40, fd2: 40 }), period: 1.2,
    mat: [10, 140], hl: ["t", "ua"], ph: ["Tegengestelde hand en voet samen"] },
  inchworm: { k: [
      { x: 60, y: 58.4, t: -90, foot: [60, 105], hand: [63, 63] },
      { x: 56, y: 61, t: 38, n: 12, cv: -3, hand: [107, 105], foot: [60, 105] },
      { x: 78, y: 63.5, t: 10, hand: [116, 105], foot: [60, 103.4] },
      { x: 103, y: 82.4, t: -23.6, hand: [132.5, 106], foot: [60, 101.2] },
      { x: 78, y: 63.5, t: 10, hand: [116, 105], foot: [60, 103.4] },
      { x: 56, y: 61, t: 38, n: 12, cv: -3, hand: [107, 105], foot: [60, 105] }],
    loop: true, flow: true, tm: [1, .8, .8, .8, .8, 1], mat: [20, 152], hl: ["t", "th"], ph: ["Voorover buigen, handen op de grond", "Met je handen uitlopen tot plank", "Met je handen uitlopen tot plank", "Teruglopen naar je voeten", "Teruglopen naar je voeten", "Rechtop komen"] },
  donkeyKick: dmPair(DQUAD, Object.assign({}, DQUAD, { th: 172, sh: -92 }),
    { mat: [10, 140], hl: ["th"], ph: ["Hiel naar het plafond duwen", "Gecontroleerd terug"], tm: [1, 1.5] }),
  fireHydrant: dmPair(DQUADB, Object.assign({}, DQUADB, { th: 14, sh: 22, sl: .5, pt: 2 }),
    { front: true, view: "b", mat: [44, 116], hl: ["th"], ph: ["Knie zijwaarts optillen", "Gecontroleerd terug"], tm: [1, 1.5] }),
  // lying on the side, seen from the front (lie: see demo-kine.js)
  sideLeg: dmPair({ x: 80, y: 59, t: -90, th: 89, sh: 89, tb: 91, sb: 91, ua: 66, fa: 118, ub: -86, fb: -88 }, { x: 80, y: 59, t: -90, th: 56, sh: 56, tb: 91, sb: 91, ua: 66, fa: 118, ub: -86, fb: -88 },
    { front: true, view: "f", lie: true, hl: ["th"], ph: ["Bovenste been heffen", "Langzaam laten zakken"], tm: [1, 2] }),
  clam: dmPair({ x: 80, y: 59, t: -90, foot: [84, 90], foot2: [76, 90], ts: .55, ts2: .55, ko: 1, ua: 66, fa: 118, ub: -86, fb: -88 }, { x: 80, y: 59, t: -90, foot: [84, 90], foot2: [76, 90], ts: 1, ts2: .55, ko: 1, ua: 66, fa: 118, ub: -86, fb: -88 },
    { front: true, view: "f", lie: true, hl: ["th"], ph: ["Bovenste knie openen, voeten samen", "Gecontroleerd terug"], tm: [1, 1.5] }),
  hollowRock: dmAlt({ x: 84, y: 101, t: -176, th: -24, sh: -24, ua: -178, fa: -180 }, { x: 84, y: 101, t: -156, th: -4, sh: -4, ua: -158, fa: -160 },
    { mat: [20, 140], hl: ["t"], ph: ["Wiegen van schouders naar heupen", "Wiegen van schouders naar heupen"], tm: [.8, .8] }),
  hundred: dmAlt({ x: 74, y: 101, t: -160, th: -40, sh: -40, ua: -8, fa: -6 }, { x: 74, y: 101, t: -160, th: -40, sh: -40, ua: 6, fa: 8 },
    { mat: [20, 140], hl: ["t"], ph: ["Armen kort op en neer pompen", "Armen kort op en neer pompen"], tm: [.25, .25] }),
  pilSwim: dmAlt({ x: 70, y: 102, t: -11, n: -6, cv: 2, th: 193, sh: 194, tb: 182, sb: 183, fd: 190, ua: -8, fa: -8, ub: -25, fb: -25 }, { x: 70, y: 102, t: -11, n: -6, cv: 2, th: 182, sh: 183, tb: 193, sb: 194, fd: 190, ua: -25, fa: -25, ub: -8, fb: -8 },
    { mat: [10, 150], hl: ["t"], ph: ["Arm en tegenovergesteld been strekken", "Terug en wisselen"], tm: [.45, .45] }),
  toeTouch: dmPair({ x: 74, y: 101, t: 180, th: -88, sh: -88, ua: -84, fa: -84 }, { x: 74, y: 101, t: -154, th: -88, sh: -88, ua: -47, fa: -47 },
    { mat: [20, 130], hl: ["t"], ph: ["Reik naar je tenen", "Rustig terug"], tm: [1, 1.5] }),
  rollUp: dmPair({ x: 78, y: 101, t: 180, th: 0, sh: 0, fd: -80, ua: 178, fa: 178 }, { x: 78, y: 100, t: -44, cv: -5, th: 0, sh: 0, fd: -80, ua: 14, fa: 14 },
    { mat: [4, 140], hl: ["t"], ph: ["Wervel per wervel oprollen", "Langzaam terugrollen"], tm: [2.5, 2.5] }),
  heelSlide: dmPair({ x: 76, y: 101, t: 180, foot: [122, 105], fr: 72, tb: 2, sb: 2, fr2: 72, ua: 4, fa: 2 }, { x: 76, y: 101, t: 180, foot: [98, 105], fr: 60, tb: 2, sb: 2, fr2: 72, ua: 4, fa: 2 },
    { mat: [20, 140], hl: ["th"], ph: ["Hiel naar je bil schuiven", "Langzaam strekken"], tm: [1.5, 1.5] }),
  slr: dmPair({ x: 76, y: 101, t: 180, th: 2, sh: 2, fr: 74, fd2: 0, foot2: [100, 105], ua: 4, fa: 2 }, { x: 76, y: 101, t: 180, th: -45, sh: -45, fr: 82, fd2: 0, foot2: [100, 105], ua: 4, fa: 2 },
    { mat: [20, 140], hl: ["th"], ph: ["Gestrekt been heffen", "Langzaam laten zakken"], tm: [1, 2] }),
  bridge1: dmPair({ x: 84, y: 101, t: 180, foot: [108, 105], tb: -35, sb: -20, ua: 10, fa: 2, n: 0 }, { x: 86, y: 84, t: 153, n: 27, foot: [108, 105], tb: -27, sb: -27, ua: 18, fa: 4 },
    { mat: [20, 140], hl: ["th"], ph: ["Heupen omhoog", "Laten zakken"], tm: [1, 2] }),
  pelvicTilt: dmHold({ x: 84, y: 101, t: 180, foot: [108, 105], ua: 4, fa: 2 }, { mat: [20, 130], hl: ["t"], ph: ["Onderrug in de mat drukken", "Loslaten"] }, { cv: 3 }),
  hangKnee: dmPair({ x: 79, y: 52, t: -90, th: 92, sh: 92, hand: [82, -16] }, { x: 79, y: 51, t: -94, th: -5, sh: 95, hand: [82, -16] },
    { back: () => DG.bar(82, -16), grip: true, hl: ["t"], ph: ["Knieën optrekken tot heuphoogte", "Langzaam laten zakken"], tm: [1, 2] }),
  cableLatRaise: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 80, fa: 84, ub: 100, fb: 96 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: -4, fa: 0, ub: 100, fb: 96 },
    { front: true, anchor: [30, 102], back: () => DG.tower(24), front_: J => DG.handle(J.W1), hl: ["ua"], ph: ["Zijwaarts heffen tot schouderhoogte", "Langzaam laten zakken"], tm: [1, 2] }),
  revFlyBent: dmPair({ x: 68, y: 62, t: -22, foot: [80, 105], ua: 92, fa: 88, as: 1, gz: 5, ez: 9 }, { x: 68, y: 62, t: -22, foot: [80, 105], ua: 84, fa: 96, as: .26, gz: 43, ez: 28 },
    { eq: "db", hl: ["t", "ua"], ph: ["Armen naar achter openen", "Gecontroleerd terug"], tm: [1.2, 2] }),
  extRot: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: -12, hz: 82 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: -12, hz: 8 },
    { front: true, view: "f", front_: J => DG.band(J.W1, J.W2), hl: ["ua"], ph: ["Onderarmen naar buiten draaien, ellebogen tegen je zij", "Gecontroleerd terug"], tm: [1.5, 1.5] }),
  wristCurl: dmPair({ x: 70, y: 84, t: -55, foot: [97, 105], ua: 80, fa: 2, wr: 35 }, { x: 70, y: 84, t: -55, foot: [97, 105], ua: 80, fa: 2, wr: -35 },
    { gz: 6, grip: true, back: J => dmSeatGear(J), front_: J => { const m = W => dmAdd(W, dmDir(J.P.wr), 5); return DG.grip(m(J.W1), m(J.W2), 5, 1.8) + DG.plate(dmAdd(m(J.W1), dmDepth, -6), 4.4) + dmLimb(J.W1, m(J.W1), 2, 2.1, "dm-body", 1); }, hl: ["fa"], ph: ["Pols omhoog krullen", "Langzaam laten zakken"], tm: [1, 2] }),
  rackPull: dmPair({ x: 68, y: 63, t: -40, foot: [80, 105], ua: 97, fa: 97 }, Object.assign({}, DS, { ua: 86, fa: 85 }),
    { eq: "bb", back: () => DG.rod(dmZ([98, 108], 15), dmZ([98, -12], 15), 3) + DG.rod(dmZ([80, 90.5], 15), dmZ([98, 90.5], 15), 3) + DG.tube(88, 108, 112, 108), hl: ["th", "t"], ph: ["Opstaan: duw de vloer weg", "Gecontroleerd laten zakken"], tm: [1.2, 2] }),
  sumoDl: dmPair({ x: 80, y: 79, t: -90, tl: .68, foot: [104, 105], hand: [90, 95], eb: -1 }, { x: 80, y: 61, t: -90, tl: 1, foot: [104, 105], hand: [89.6, 66], eb: -1 },
    { front: true, eq: "bb", plateR: 11, hl: ["th", "t"], ph: ["Opstaan: duw de vloer weg", "Gecontroleerd laten zakken"], tm: [1.2, 2] }),
  sumoSquat: dmPair({ x: 80, y: 61, t: -90, tl: 1, foot: [104, 105], hr: [-8.6, 11], eb: -1 }, { x: 80, y: 81, t: -90, tl: .9, foot: [104, 105], hr: [-8.6, 11], eb: -1 },
    { front: true, hl: ["th"], ph: ["Zakken: heupen naar achter", "Omhoog duwen"], tm: [2, 1] }),
  cossack: { k: [
      { x: 80, y: 66, t: -90, tl: 1, foot: [106, 105], foot2: [54, 105], kb2: 1, hr: [-8.6, 11], eb: -1 },
      { x: 98, y: 83, t: -90, tl: .9, foot: [106, 105], foot2: [54, 105], kb2: 1, hr: [-8.6, 11], eb: -1 },
      { x: 80, y: 66, t: -90, tl: 1, foot: [106, 105], foot2: [54, 105], kb2: 1, hr: [-8.6, 11], eb: -1 },
      { x: 62, y: 83, t: -90, tl: .9, foot: [106, 105], foot2: [54, 105], kb2: 1, hr: [-8.6, 11], eb: -1 }],
    loop: true, front: true, tm: [1.2, 1, 1.2, 1], hl: ["th"], ph: ["Opzij zakken, andere been gestrekt", "Terug en wisselen", "Opzij zakken, andere been gestrekt", "Terug en wisselen"] },
  latWalk: { k: [
      { x: 78, y: 68, t: -90, tl: .92, foot: [94, 105], foot2: [66, 105], kb2: 1, hr: [-8.6, 11], eb: -1 },
      { x: 84, y: 68, t: -90, tl: .92, foot: [106, 105], foot2: [66, 105], kb2: 1, hr: [-8.6, 11], eb: -1 },
      { x: 90, y: 68, t: -90, tl: .92, foot: [106, 105], foot2: [78, 105], kb2: 1, hr: [-8.6, 11], eb: -1 },
      { x: 84, y: 68, t: -90, tl: .92, foot: [106, 105], foot2: [66, 105], kb2: 1, hr: [-8.6, 11], eb: -1 }],
    loop: true, front: true, tm: [.6, .6, .6, .6], front_: J => `<line x1="${dmF(J.K1[0])}" y1="${dmF(J.K1[1] - 4)}" x2="${dmF(J.K2[0])}" y2="${dmF(J.K2[1] - 4)}" class="dm-band"/>`, hl: ["th"],
    ph: ["Kleine passen opzij, spanning op de band", "Kleine passen opzij, spanning op de band", "Kleine passen opzij, spanning op de band", "Kleine passen opzij, spanning op de band"] },
  singleRdl: dmPair({ x: 80, y: 59, t: -90, foot: [80, 105], tb: 90, sb: 90, ua: 90, fa: 90 }, { x: 78, y: 59, t: -8, foot: [80, 105], tb: 172, sb: 174, ua: 90, fa: 90 },
    { eq: "db", hl: ["th", "t"], ph: ["Heupen naar achter, rug recht", "Heupen naar voor"], tm: [2, 1] }),
  kbSwing: dmPair({ x: 68, y: 66, t: -32, foot: [84, 105], ua: 128, fa: 124 }, Object.assign({}, DS, { x: 82, foot: [84, 105], ua: 2, fa: -2 }),
    { eq: "kb", hl: ["th"], ph: ["Heupen krachtig naar voor", "Heupen naar achter"], tm: [.7, .9] }),
  thruster: { k: [
      { x: 68, y: 80, t: -68, foot: [80, 105], hr: [10, -1] },
      Object.assign({}, DS, { hr: [10, -1] }),
      Object.assign({}, DS, { hr: [3, -36] }),
      Object.assign({}, DS, { hr: [10, -1] })],
    loop: true, eq: "bb", tm: [.6, .5, .6, .8], hl: ["th", "ua"], ph: ["Omhoog duwen", "Boven je hoofd uitduwen", "Gecontroleerd laten zakken", "Rechtop zakken"] },
  wallBall: { k: [
      { x: 66, y: 80, t: -66, foot: [78, 105], hr: [9, 6], bf: 0 },
      { x: 78, y: 59, t: -88, foot: [78, 105], hr: [10, -33], bf: 0 },
      { x: 78, y: 59, t: -88, foot: [78, 105], hr: [10, -33], bf: 1 },
      { x: 78, y: 59, t: -88, foot: [78, 105], hr: [10, -33], bf: 0 }],
    loop: true, tm: [.6, .35, .35, .7], back: () => DG.wall(128) + `<rect x="124" y="-36" width="4" height="9" class="dm-handle"/>`,
    front_: J => DG.ball(dmAdd(J.W1, [3 + 20 * J.P.bf, -5 - 21 * J.P.bf]), 6.5), gz: 5, az: -1, hl: ["th", "ua"], ph: ["Omhoog duwen", "Bal naar het doel gooien", "Bal opvangen", "Diep zakken, borst omhoog"] },
  clean: { k: [
      { x: 62, y: 71, t: -20, foot: [80, 105], hand: [86, 96] },
      { x: 80, y: 57, t: -94, foot: [80, 101], fd: 26, hand: [85, 56] },
      { x: 70, y: 74, t: -72, foot: [80, 105], hand: [90.4, 45.7] },
      { x: 80, y: 58.4, t: -90, foot: [80, 105], hand: [90.6, 26] }],
    loop: true, eq: "bb", plateR: 11, tm: [.6, .35, .7, 1.3], hl: ["th", "t"], ph: ["Van de grond trekken", "Explosief strekken en onder de stang duiken", "Rechtop komen", "Gecontroleerd laten zakken"] },
  squatJump: dmPair({ x: 65, y: 78, t: -58, foot: [80, 105], ua: 130, fa: 110 }, { x: 80, y: 47, t: -90, foot: [80, 94], fd: 75, ua: -100, fa: -95 },
    { hl: ["th"], ph: ["Explosief omhoog springen", "Zacht landen en doorzakken"], tm: [.45, .7] }),
  boxJump: { k: [
      { x: 60, y: 76, t: -56, foot: [66, 105], fd: 4, ua: 150, fa: 140 },
      { x: 82, y: 50, t: -72, foot: [92, 76], fd: 16, ua: 20, fa: -10 },
      { x: 97, y: 62, t: -58, foot: [106, 81], fd: 4, ua: 60, fa: 30 },
      { x: 106, y: 34.6, t: -90, foot: [106, 81], fd: 4, ua: 90, fa: 88 }],
    loop: true, tm: [.4, .35, .6, .9], back: () => DG.box(94, 84, 36, 24.5), hl: ["th"], ph: ["Explosief omhoog springen", "Zacht landen op de box", "Rechtop komen", "Rustig afstappen"] },
  jumpingJack: dmHop({ x: 80, y: 58.6, t: -90, foot: [84, 105], ua: 84, fa: 86 }, { x: 80, y: 60.4, t: -90, foot: [99, 104.6], ua: -62, fa: -72 }, 4, .95,
    { front: true, hl: ["sh", "ua"], ph: ["Spreiden: armen omhoog"] }),
  starJump: dmPair({ x: 80, y: 74, t: -90, tl: .9, foot: [86, 105], ua: 70, fa: 110 }, { x: 80, y: 46, t: -90, tl: 1, foot: [97.5, 91], ua: -40, fa: -40 },
    { front: true, hl: ["th"], ph: ["Explosief omhoog springen", "Zacht landen en doorzakken"], tm: [.45, .7] }),
  skater: dmHop({ x: 101, y: 69, t: -84, tl: .94, th: 87, sh: 93, ts: .72, sl: .8, tb: 70, sb: 42, ts2: .8, sl2: .85, ua: 118, fa: 168, ub: 160, fb: 150, lb: 0 }, { x: 59, y: 69, t: -96, tl: .94, tb: 93, sb: 87, ts2: .72, sl2: .8, th: 110, sh: 138, ts: .8, sl: .85, ua: 20, fa: 30, ub: 62, fb: 12, lb: 1 }, 8, 1.5,
    { front: true, view: "f", hl: ["th"], ph: ["Zijwaarts springen, landen op één been"] }),
  dance: dmAlt({ x: 72, y: 60, t: -90, foot: [80, 105], foot2: [60, 105], kb2: 1, ua: -50, fa: -80, ub: 110, fb: 60 }, { x: 88, y: 60, t: -90, foot: [100, 105], foot2: [80, 105], kb2: 1, ua: 70, fa: 120, ub: -130, fb: -100 },
    { front: true, hl: ["th", "ua"], ph: ["Bewegen op de muziek", "Bewegen op de muziek"], tm: [.5, .5] }),
  highKnees: dmGait(DM_KNEES, { period: .62, y: 58.4, bob: 1.6, dip: .2, t: -88, arms: [90, 34, 88], lead: .28, tw: 1.4 }, { ph: ["Knieën om beurten naar je borst"] }),
  sledPush: dmGait(DM_PUSH, { period: 1.1, y: 72, bob: .6, dip: .1, t: -42, tw: 0, pose: { x: 72, hand: [122, 63] } }, { back: () => dmSled(116), grip: true, hl: ["th"], ph: ["Laag blijven, korte krachtige passen"] }),
  sledPull: dmAlt({ x: 74, y: 68, t: -106, foot: [90, 105], foot2: [78, 105], hand: [98, 52], hand2: [82, 54] }, { x: 74, y: 68, t: -106, foot: [90, 105], foot2: [78, 105], hand: [82, 54], hand2: [98, 52] },
    { back: () => dmSled(126), front_: J => { const a = J.W1[0] > J.W2[0] ? J.W1 : J.W2, b = a === J.W1 ? J.W2 : J.W1; return `<path d="M${dmPt(b)}L${dmPt(a)}L134 92" class="dm-cable dm-thick"/>`; }, grip: true, gz: 4, hl: ["t", "ua"], ph: ["Hand over hand naar je toe trekken", "Achterover leunen, benen gebogen"], tm: [.6, .6] }),
  battleRopes: dmAlt({ x: 72, y: 72, t: -62, foot: [84, 105], hand: [112, 52], hand2: [110, 70] }, { x: 72, y: 72, t: -62, foot: [84, 105], hand: [110, 70], hand2: [112, 52] },
    { front_: J => [J.W2, J.W1].map(W => { const d = W[1] < 61 ? 1 : -1; return `<path d="M${dmPt(W)}C${dmF(W[0] + 14)} ${dmF(W[1] - 18 * d)} ${dmF(W[0] + 28)} ${dmF(104 + 12 * d)} 158 105" class="dm-cable dm-thick"/>`; }).join(""), grip: true, hl: ["ua", "t"], ph: ["Om beurten golven slaan", "Half gehurkt, rug recht"], tm: [.3, .3] }),
  versa: dmAlt({ x: 76, y: 58, t: -80, hand: [98, 4], hand2: [96, 30], foot: [88, 84], foot2: [84, 104] }, { x: 76, y: 58, t: -80, hand: [96, 30], hand2: [98, 4], foot: [84, 104], foot2: [88, 84] },
    { back: () => DG.tube(92, 108, 104, -16) + DG.tube(70, 108, 116, 108), front_: J => DG.handle(J.W1) + DG.handle(J.W2) + DG.rect(J.A1[0] - 4, J.A1[1] + 3, 14, 2.6), grip: true, hl: ["th", "ua"], ph: ["Lange, vloeiende slagen", "Lange, vloeiende slagen"], tm: [.5, .5] }),
  swim: { fn: p => { const a = p * 360, s = Math.sin(a * Math.PI / 180), b = x => { const v = Math.sin(x * Math.PI / 180); return v * (v > 0 ? 22 : 38); };   // under water the hand leads, above it trails behind the elbow
     
      return { x: 62, y: 67, t: -3, th: 178 + 7 * s, sh: 181 + 12 * s, tb: 178 - 7 * s, sb: 181 - 12 * s, fr: 24, fr2: 24, ua: a, fa: a + b(a), ub: a + 180, fb: a + 180 + b(a + 180) }; }, period: 1.7,
    back: () => `<rect x="-90" y="64" width="340" height="44.5" class="dm-water"/><line x1="-90" y1="64" x2="250" y2="64" class="dm-edge"/>`, hl: ["ua", "t"], ph: ["Lange slagen, benen blijven trappen"] },
  pendulum: dmAlt({ x: 60, y: 60, t: -5, foot: [66, 105], tb: 90, sb: 180, fd2: 180, ua: 78, fa: 78, hand2: [95, 85] }, { x: 60, y: 60, t: -5, foot: [66, 105], tb: 90, sb: 180, fd2: 180, ua: 102, fa: 102, hand2: [95, 85] },
    { back: () => DG.bench(30, 112, 88), hl: ["ua"], ph: ["Arm ontspannen laten slingeren", "Arm ontspannen laten slingeren"], tm: [.9, .9] }),
  neckStretch: dmHold({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 86, fa: 88, n: 22 }, { front: true, hl: [] }, { n: 4 }),
  chinTuck: dmPair(Object.assign({}, DS, { ua: 90, fa: 90, n: 16 }), Object.assign({}, DS, { ua: 90, fa: 90, n: -3 }),
    { hl: [], ph: ["Kin recht naar achter trekken", "Ontspannen"], tm: [1.5, 1.5] }),
  ankle: dmPair(Object.assign({}, DSEAT, { foot: undefined, th: 8, sh: 54, fr: 112, fr2: 90, foot2: [99, 105], ua: 96, fa: 96 }), Object.assign({}, DSEAT, { foot: undefined, th: 8, sh: 58, fr: 48, fr2: 90, foot2: [99, 105], ua: 96, fa: 96 }),
    { back: J => dmSeatGear(J), hl: ["sh"], ph: ["Voet naar je toe trekken", "Tenen strekken"], tm: [1.2, 1.2] }),
  tibRaise: dmPair(Object.assign({}, DS, { x: 76, foot: [84, 105], t: -96, ua: 90, fa: 90, fr: 82 }), Object.assign({}, DS, { x: 76, foot: [84, 105], t: -96, ua: 90, fa: 90, fr: 114 }),
    { back: () => DG.wall(58), az: 1, hl: ["sh"], ph: ["Tenen optrekken, hielen blijven staan", "Langzaam laten zakken"], tm: [1, 1.5] }),
  camel: dmHold({ x: 74, y: 80, t: -110, n: -30, cv: 6, th: 90, sh: 180, fd: 180, hand: [68, 74] }, { mat: [20, 130], hl: ["t"] }, { t: -2 }),
});

// The pull-up seen from behind, with a wide grip: that is where the muscles of the back show.
DEMOS.pullupBack = dmPair({ x: 80, y: 47, t: -90, tl: 1, el: 3, hand: [101, -16], th: 88, sh: 92, lb: 0 }, { x: 80, y: 24.5, t: -90, tl: .97, el: -.6, hand: [101, -16], th: 87, sh: 93, lb: 0 },
  { front: true, view: "b", grip: true, hi: -24, back: () => DG.tube(38, 108, 38, -16) + DG.tube(122, 108, 122, -16) + DG.rod([36, -16], [124, -16], 2.8), hl: ["ua", "t"], ph: DEMOS.pullup.ph, tm: [1, 2] });
// The same movement with another grip.
DEMOS.chinup = Object.assign({}, DEMOS.pullup, { sup: true });
DEMOS.curlRev = Object.assign({}, DEMOS.curl);
DEMOS.curlHammer = Object.assign({}, DEMOS.curlDb);
// How the hands hold: sup = palms up or towards you, side = neutral (thumbs up), turn = how far a dumbbell is turned (0 = thumbs up, 90 = like a bar).
Object.entries({ sup: "curl curlDb curlCable preacher spiderCurl inclineCurl concCurl bayesian",
  side: "dips chestDip rope battleRopes sledPush sledPull facePull pushdown ohExtCable cableCrunch skierg kickback cableRow pullThrough elliptical airbike versa legExt legPress hack legCurlSeat" })
  .forEach(([k, names]) => names.split(" ").forEach(n => { DEMOS[n][k] = true; }));
Object.entries({ 62: "benchDb incline ohpSeat floorPress curlDb inclineCurl concCurl", 78: "frontRaise revFlyBent", 30: "singleRdl calf" })
  .forEach(([t, names]) => names.split(" ").forEach(n => { DEMOS[n].turn = +t; }));
DEMOS.dbFly.turn = "up";
// flat = palms flat on what is under them, hf = seen from behind with the hands in front of the body, hc = fingers bent (0-1).
["inclinePushup", "latStretch", "benchDip"].forEach(n => { DEMOS[n].flat = true; });
DEMOS.latWalk.hf = true;
Object.entries({ figure4: .55, happyBaby: .6, calfSeat: .45 }).forEach(([n, c]) => DEMOS[n].k.forEach(P => { P.hc = c; }));
DEMOS.legSwing.k.forEach(P => { P.hc2 = .8; });

// Exercise name → pattern (explicit first, then key words, then the exercise type).
const DEMO_OF = {
  "Bench Press": "bench", "Close-Grip Bench Press": "bench", "Decline Bench Press": "decline", "Dumbbell Bench Press": "benchDb",
  "Incline Dumbbell Press": "incline", "Incline Barbell Bench Press": "incline", "Smith Machine Incline Press": "incline",
  "Machine Chest Press": "chestPress", "Pec Deck Fly": "fly", "Dumbbell Fly": "dbFly", "Low-to-High Cable Fly": "flyLow", "High-to-Low Cable Fly": "flyHigh",
  "Chest Dip": "chestDip", "Dips": "dips", "Bench Dip": "benchDip", "Push-up": "pushup", "Close-Grip Push-up": "pushup", "Pike Push-up": "pike",
  "Overhead Press": "ohp", "Seated Dumbbell Shoulder Press": "ohpSeat", "Arnold Press": "ohpSeat", "Machine Shoulder Press": "ohpSeat", "Landmine Press": "landmine",
  "Lateral Raise": "latRaise", "Dumbbell Lateral Raise": "latRaise", "Cable Lateral Raise": "latRaise", "Front Raise": "frontRaise",
  "Triceps Pushdown": "pushdown", "Rope Triceps Pushdown": "pushdown", "Overhead Triceps Extension": "ohExt", "One-Arm Dumbbell Overhead Extension": "ohExt",
  "Cable Overhead Triceps Extension": "ohExtCable", "Skull Crusher": "skull", "Cable Triceps Kickback": "kickback",
  "Pull-up (added weight)": "pullup", "Chin-up": "chinup", "Assisted Pull-up": "pullup", "Lat Pulldown": "pulldown", "Close-Grip Lat Pulldown": "pulldown",
  "Straight-Arm Pulldown": "saPulldown", "Dumbbell Pullover": "pullover", "Barbell Row": "row", "T-Bar Row": "tbar", "Seated Cable Row": "cableRow",
  "Single-Arm Cable Row": "cableRow", "Machine Row": "cableRow", "Chest-Supported Dumbbell Row": "csRow", "Single-Arm Dumbbell Row": "dbRow", "Inverted Row": "invRow",
  "Face Pull": "facePull", "Machine Reverse Fly": "revFly", "Reverse Cable Fly": "revFly", "Bent-Over Dumbbell Reverse Fly": "revFly",
  "Upright Row": "uprightRow", "Cable Upright Row": "uprightRow", "Dumbbell Shrug": "shrug", "Rack Pull": "rdl",
  "Barbell Curl": "curl", "EZ-Bar Curl": "curl", "Reverse Curl": "curlRev", "Wrist Curl": "curl", "Hammer Curl": "curlHammer", "Cable Curl": "curlCable", "Rope Hammer Curl": "curlCable",
  "Preacher Curl": "preacher", "Incline Dumbbell Curl": "inclineCurl", "Concentration Curl": "concCurl", "Spider Curl": "spiderCurl", "Bayesian Cable Curl": "bayesian",
  "Deadlift": "deadlift", "Sumo Deadlift": "deadlift", "Romanian Deadlift": "rdl", "Back Squat": "squat", "Front Squat": "frontSquat", "Goblet Squat": "goblet",
  "Hack Squat": "hack", "Bodyweight Squat": "bwSquat", "Wall Sit": "wallSit", "Leg Press": "legPress", "Leg Curl": "legCurlSeat", "Lying Leg Curl": "legCurlLie",
  "Leg Extension": "legExt", "Walking Lunge": "lunge", "Bodyweight Lunge": "lunge", "Bulgarian Split Squat": "bulgarian", "Step-up": "stepUp",
  "Standing Calf Raise": "calf", "Seated Calf Raise": "calfSeat", "Hip Thrust": "hipThrust", "Glute Bridge": "bridge", "Cable Pull-Through": "pullThrough",
  "Hip Adduction Machine": "adduct", "Hip Abduction Machine": "abduct", "Nordic Hamstring Curl": "nordic", "Back Extension": "backExt",
  "Ab Wheel Rollout": "abWheel", "Plank": "plank", "Side Plank (left)": "sidePlank", "Side Plank (right)": "sidePlank", "Hanging Leg Raise": "hangLeg",
  "Cable Crunch": "cableCrunch", "Crunch": "crunch", "Russian Twist": "russian", "Dead Bug": "deadBug", "Mountain Climber": "climber", "Pallof Press": "pallof",
  "Hollow Hold": "hollow", "Bird Dog": "birdDog", "Farmer's Walk": "farmer", "Burpee": "burpee", "Superman": "superman",
  "Reverse Crunch": "revCrunch", "Bicycle Crunch": "bicycle", "V-up": "vup", "Plank Shoulder Tap": "shoulderTap", "Lying Leg Raise": "legRaise", "Flutter Kicks": "flutter",
  "Doorway Pec Stretch": "pecStretch", "Cross-Body Shoulder Stretch": "crossBody", "Overhead Triceps Stretch": "tricepsStretch", "Thread the Needle": "threadNeedle",
  "Wrist Flexor Stretch": "wristStretch", "Dead Hang": "hang", "Kneeling Lat Stretch": "latStretch", "Biceps Wall Stretch": "bicepsStretch",
  "Thoracic Rotation": "thoracic", "Cat-Cow": "catCow", "Standing Quad Stretch": "quadStretch", "Couch Stretch": "couch", "Hamstring Stretch": "hamStretch",
  "Figure-4 Stretch": "figure4", "Butterfly Stretch": "butterfly", "Calf Wall Stretch": "calfStretch", "Deep Squat Hold": "deepSquat", "Pigeon Stretch": "pigeon",
  "World's Greatest Stretch": "worldsGreatest", "90/90 Hip Switch": "hip9090", "Leg Swings": "legSwing", "Arm Circles": "armCircles", "Wall Slide": "wallSlide",
  "Sun Salutation A": "sunSal", "Downward Dog": "downDog", "Cobra Pose": "cobra", "Low Lunge": "lowLunge", "Warrior I": "warrior1", "Warrior II": "warrior2",
  "Warrior III": "warrior3", "Triangle Pose": "triangle", "Chair Pose": "chair", "Tree Pose": "tree", "Boat Pose": "boat", "Crow Pose": "crow", "Dolphin Pose": "dolphin",
  "Garland Pose": "garland", "Bridge Pose": "bridge", "Puppy Pose": "puppy", "Seated Forward Fold": "hamStretch", "Supine Twist": "supineTwist", "Happy Baby": "happyBaby",
  "Legs Up the Wall": "legsUpWall", "Child's Pose": "childPose", "Savasana": "savasana",
  "Loopband": "treadmill", "Hellingwandelen": "inclineWalk", "Lopen": "run", "Spinning": "bike", "Roeien": "rower", "Traploper": "stairs", "Crosstrainer": "elliptical", "Ligfiets": "bike", "Arc trainer": "elliptical", "VersaClimber": "stairs", "Stepper": "stairs", "Curved loopband": "treadmill", "Armergometer": "armCircles", "Battle ropes": "rope",
  "Air bike": "airbike", "SkiErg": "skierg", "Springtouw": "rope", "HIIT-intervallen": "treadmill", "Wandelen": "run", "Zwemmen": "superman", "Zwemintervallen": "superman", "Intervallopen": "run", "Fietsen": "bike",
  "Zumba": "armCircles", "Yoga": "downDog", "BBB": "bridge", "Pilates": "hollow", "Bootcamp": "burpee", "Step aerobics": "stepUp", "BodyPump": "squat", "CrossFit WOD": "burpee", "Hyrox training": "skierg",
  "Hyrox SkiErg (1000 m)": "skierg", "Hyrox sled push (50 m)": "lunge", "Hyrox sled pull (50 m)": "row", "Hyrox burpee broad jumps (80 m)": "burpee", "Hyrox row (1000 m)": "rower",
  "Hyrox farmers carry (200 m)": "farmer", "Hyrox sandbag lunges (100 m)": "lunge", "Hyrox wall balls (100×)": "frontSquat",
  "Jumping Jack": "rope", "High Knees": "run", "Squat Jump": "bwSquat", "Sumo Squat": "bwSquat", "Curtsy Lunge": "lunge", "Donkey Kick": "birdDog", "Fire Hydrant": "birdDog",
  "Side-Lying Leg Lift": "sidePlank", "The Hundred": "hollow", "Roll-up": "crunch", "Single Leg Stretch": "deadBug", "Pilates Swimming": "superman", "Pilates Teaser": "vup",
  "Basic Step": "stepUp", "Step Knee Lift": "stepUp", "Over the Top": "stepUp", "Bear Crawl": "climber", "Thruster": "frontSquat", "Kettlebell Swing": "pullThrough",
  "Box Jump": "stepUp", "Wall Ball": "frontSquat", "Power Clean": "deadlift", "Sled Push": "lunge", "Sled Pull": "row", "Burpee Broad Jump": "burpee", "Sandbag Lunge": "lunge",
};
for (let i = 1; i <= 8; i++) DEMO_OF[HYROX_RUN(i)] = "run";
KINE_EX.forEach(([n, , , , , demo]) => { DEMO_OF[n] = demo; });
HOME_EX.forEach(([n, , , , , demo]) => { DEMO_OF[n] = demo; });
OUT_EX.forEach(([n, , , , , demo]) => { DEMO_OF[n] = demo; });
MIND_EX.forEach(([n, , , demo]) => { if (demo) DEMO_OF[n] = demo; });
Object.assign(DEMO_OF, DEMO_LATE);
Object.assign(DEMO_OF, {
  "Incline Barbell Bench Press": "inclineBb", "Smith Machine Incline Press": "inclineBb", "Dumbbell Floor Press": "floorPress", "Cable Lateral Raise": "cableLatRaise",
  "Bent-Over Dumbbell Reverse Fly": "revFlyBent", "Band Pull-Apart": "revFly",
  "Wrist Curl": "wristCurl",
  "Rack Pull": "rackPull", "Sumo Deadlift": "sumoDl", "Single-Leg Romanian Deadlift": "singleRdl", "Kettlebell Swing": "kbSwing",
  "Thruster": "thruster", "Wall Ball": "wallBall", "Hyrox wall balls (100×)": "wallBall", "Power Clean": "clean", "Box Jump": "boxJump",
  "Jump Squat": "squatJump", "Squat Jump": "squatJump", "Star Jump": "starJump", "Jumping Jack": "jumpingJack", "Skater Jump": "skater",
  "Sumo Squat": "sumoSquat", "Cossack Squat": "cossack", "Side Lunge": "cossack", "Band Lateral Walk": "latWalk", "Squat Pulse": "bwSquat",
  "Bodyweight Lunge": "lungeBw", "Reverse Lunge": "lungeBw", "Curtsy Lunge": "lungeBw", "Calf Raise": "calfBw",
  "Step aerobics": "stepBw", "Basic Step": "stepBw", "Over the Top": "stepBw", "Step Knee Lift": "stepKnee",
  "Sled Push": "sledPush", "Hyrox sled push (50 m)": "sledPush", "Sled Pull": "sledPull", "Hyrox sled pull (50 m)": "sledPull",
  "Knee Push-up": "kneePushup", "Incline Push-up": "inclinePushup", "Decline Push-up": "declinePushup", "Hindu Push-up": "hindu", "Diamond Push-up": "pushup", "Wide Push-up": "pushup",
  "Plank Up-Down": "plankUpDown", "Plank Jack": "plankJack", "Reverse Plank": "revPlank", "Hip Dip Plank": "hipDip", "Bear Plank Hold": "bearHold", "Bear Crawl": "bearCrawl",
  "Inchworm": "inchworm", "Cross-Body Mountain Climber": "climber", "Donkey Kick": "donkeyKick", "Fire Hydrant": "fireHydrant", "Side-Lying Leg Lift": "sideLeg",
  "Hollow Rock": "hollowRock", "The Hundred": "hundred", "Pilates Swimming": "pilSwim", "Superman Pulse": "superman", "Prone Y Raise": "superman",
  "Toe Touch Crunch": "toeTouch", "Roll-up": "rollUp", "Heel Touch": "crunch", "Scissor Kicks": "flutter", "Leg Drop": "legRaise", "Windshield Wipers": "legRaise",
  "Single-Leg Glute Bridge": "bridge1", "Hanging Knee Raise": "hangKnee",
  "Camel Pose": "camel",
  "Wandelen": "walk", "Walking Meditation": "walk", "Air Walker": "walk", "High Knees": "highKnees", "Zwemmen": "swim", "Zwemintervallen": "swim",
  "Ligfiets": "recBike", "Armergometer": "armErgo", "Battle ropes": "battleRopes", "VersaClimber": "versa", "Zumba": "dance",
  "Belly Breathing": "savasana", "Wrist Flexor Stretch": "flexStretch", "Alternate Nostril Breathing": "butterfly",
});
DEMO_OF["Pull-up (added weight)"] = DEMO_OF["Assisted Pull-up"] = "pullupBack";
const DEMO_WORDS = [[/pull-?up|chin-?up/i, "pullup"], [/pulldown/i, "pulldown"], [/incline.*(press|bench)/i, "incline"], [/bench|chest press/i, "bench"],
  [/push-?up/i, "pushup"], [/fly|flye/i, "fly"], [/\bdips?\b/i, "dips"], [/shoulder press|overhead press|military/i, "ohp"], [/lateral/i, "latRaise"],
  [/pushdown/i, "pushdown"], [/extension.*tri|tri.*extension|skull/i, "ohExt"], [/curl/i, "curl"], [/row/i, "row"], [/squat/i, "squat"],
  [/deadlift|rdl/i, "deadlift"], [/lunge|split/i, "lunge"], [/calf/i, "calf"], [/hip thrust|bridge/i, "hipThrust"], [/leg press/i, "legPress"],
  [/plank/i, "plank"], [/crunch|sit-?up/i, "crunch"], [/raise/i, "frontRaise"], [/press/i, "ohp"], [/stretch/i, "hamStretch"]];
const DEMO_TYPE = { push: "pushup", pull: "row", legs: "bwSquat", core: "plank", mobility: "catCow", yoga: "downDog", cardio: "run", kine: "catCow", mind: "butterfly" };
function demoKey(name, type){
  if (DEMO_OF[name]) return DEMO_OF[name];
  const w = DEMO_WORDS.find(([re]) => re.test(name));
  return w ? w[1] : DEMO_TYPE[type] || null;
}

