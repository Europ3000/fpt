// ---------- the demos of the physiotherapy exercises ----------
// Most are poses like those in demo-poses.js. What is new here:
// - close-ups of a foot or a hand (pat.draw): the figure is too small to show toes and fingers;
// - lying on the side, seen from the front (pat.lie): a standing front view turned a quarter, head to the left;
// - lying on a mat, seen from above (pat.plan): a front or back view with the mat behind it;
// - pat.top: gear and arrows on top of the figure.
// KINE_EX (kine-data.js) names the demo of each exercise.

// a short arrow from p in direction a (degrees): the way you push when nothing moves
const dmArr = (p, a, len = 12) => { const v = dmDir(a), n = dmDir(a + 90), e = dmAdd(p, v, len), b = dmAdd(e, v, -4.6);
  return `<path d="M${dmPt(p)}L${dmPt(b)}" class="dm-arrowl"/><path d="M${dmPt(e)}L${dmPt(dmAdd(b, n, 3.2))}L${dmPt(dmAdd(b, n, -3.2))}Z" class="dm-arrow"/>`; };
const dmBand = (...p) => `<path d="M${p.map(dmPt).join("L")}" class="dm-band"/>`;
const dmRoll = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" class="dm-pad"/><circle cx="${x}" cy="${y}" r="${dmF(r * .45)}" class="dm-cable"/>`;
const dmChair = (x, y = 90) => DG.rect(x, y, 28, 4) + DG.tube(x + 2, y - 34, x + 2, 108) + DG.tube(x + 25, y + 4, x + 25, 108) + DG.rod(dmZ([x + 2, y - 30], 6.5), dmZ([x + 2, y - 30], -6.5), 4) + DG.rod(dmZ([x + 2, y - 20], 6.5), dmZ([x + 2, y - 20], -6.5), 4);

// ---------- close-ups ----------
// Shapes that together are one body part: first all outlines, then all fills, so no seams show.
const dmBlob = parts => parts.map(f => f("dm-body dm-bold")).join("") + parts.map(f => f("dm-fill") + (f.lit ? f.lit() : "")).join("");
const dmCap2 = (a, b, ra, rb, bulge = 1.03) => { const f = c => dmLimb(a, b, ra, rb, c, bulge), v = dmDir(dmAng(a, b)); f.lit = () => dmFillPath(f(""), dmGrad(dmMix(a, b, .5), [-v[1], v[0]], Math.max(ra, rb))); return f; };
const dmLitShape = (pts, c, n, r) => { const f = k => dmSmooth(pts, k); f.lit = () => dmFillPath(f(""), dmGrad(c, n, r)); return f; };
// a muscle on a round limb: the light of the limb goes over it (c: middle of the limb, n: across it, r: its radius)
const dmLitMus = (o, c, n, r) => o ? o + dmFillPath(o, dmGrad(c, n, r)) : "";
const dmHot = (mus, ...k) => k.some(x => mus.p.has(x)) ? "dm-m1" : k.some(x => mus.s.has(x)) ? "dm-m2" : "";
// A bare foot from the inside. a: ankle, f: direction of the foot (0 = flat), s: direction of the shin (up), toe: the toes
// (minus = pulled up), arch: 0–1 higher arch, len: shorter when the foot turns away. Flat on the floor the ankle is at y 82.5.
function dmFootPic(P, mus){
  const L = P.len || 1, u = dmDir(P.f), d = dmDir(P.f + 90), F = (x, y) => dmAdd(dmAdd(P.a, u, x * L), d, y), s = dmDir(P.s), h = P.arch || 0;
  const pts = [[-10, -5], [-16, 5], [-18, 15], [-14, 24], [-4, 26], [9, 24 - h * 5], [20, 22 - h * 7], [31, 25], [39, 25.5], [43, 20], [40, 12], [29, 4 - h * 2], [17, -4 - h * 2], [8, -9]].map(p => F(...p));
  const ball = F(39, 19), td = dmDir(P.f + (P.toe || 0)), t2 = dmDir(P.f + (P.toe || 0) * .8 + 4), toe = dmAdd(ball, td, 15 * L), sh = k => dmAdd(P.a, s, k), b = dmDir(P.s - 90), front = dmDir(P.s + 90);
  let o = dmBlob([dmCap2(F(37, 19), dmAdd(F(37, 20), t2, 13 * L), 5, 3.6)]) + dmBlob([dmCap2(sh(92), sh(-1), 17, 9.6, 1.08), dmLitShape(pts, F(12, 11), d, 21), dmCap2(ball, toe, 6, 4.6)]);
  const calf = dmHot(mus, "calves"), tib = dmHot(mus, "tib"), sole = dmHot(mus, "sole");
  const mu = (n, w, cls) => cls ? dmSmooth([[88, .3], [70, .15], [48, .2], [26, .35], [44, .75 * w], [66, .92 * w], [84, .9 * w]].map(([k, x]) => dmAdd(sh(k), n, x * 15)), cls) : "";
  o += dmLitMus(mu(b, 1, calf), sh(46), front, 15) + dmLitMus(mu(front, .85, tib), sh(46), front, 15);
  if (calf) o += dmLimb(dmAdd(sh(26), b, 6), F(-14, 6), 1.6, 1.3, calf, 1);   // the Achilles tendon
  if (sole) o += dmSmooth([[-9, 24.5], [8, 22 - h * 5], [20, 20 - h * 7], [33, 22.5], [38, 23.5], [31, 24.5], [20, 21.6 - h * 7], [9, 23.6 - h * 5], [-4, 25.6]].map(p => F(...p)), sole);
  o += dmOpen([F(-3, -4), F(1, 1), F(5, -2)], "dm-def") + dmOpen([dmAdd(toe, dmDir(P.f + (P.toe || 0) - 90), 3.9), dmAdd(dmAdd(toe, td, 3), dmDir(P.f + (P.toe || 0) - 90), 2.4)], "dm-def");
  return { svg: o, F, toe, ball, td };
}
// A hand from the side. w: wrist, fa: direction the forearm points, wr: bend of the wrist (clockwise), pm: 1 = palm on the
// clockwise side (down when the arm points right), m/p/d: how far the three finger joints bend, th: the two parts of the thumb.
function dmHandPic(P, mus, side = "both", len = 95){
  const fd = dmDir(P.fa), hd = P.fa + (P.wr || 0), pm = P.pm || 1, h = dmDir(hd), q = dmDir(hd + 90 * pm), W = P.w, at = (x, y) => dmAdd(dmAdd(W, h, x), q, y);
  const chain = (root, m, p, d, k) => { const a = hd + m * pm, b = a + p * pm, c = b + d * pm, A = root, B = dmAdd(A, dmDir(a), 15 * k), C = dmAdd(B, dmDir(b), 10 * k), D = dmAdd(C, dmDir(c), 7.5 * k);
    return { svg: dmBlob([dmCap2(A, B, 4.3, 3.8, 1), dmCap2(B, C, 3.8, 3.4, 1), dmCap2(C, D, 3.4, 2.9, 1)]), B, C, D }; };
  const m = P.m || 0, p = P.p || 0, d = P.d || 0, [t1, t2] = P.th || [30, 15];
  const far = chain(at(23, .5), m - 7, p - 3, d, .95), near = chain(at(25, -1), m, p, d, 1);
  const T0 = at(7, 3), T1 = dmAdd(T0, dmDir(hd + t1 * pm), 13), T2 = dmAdd(T1, dmDir(hd + t2 * pm), 11);
  const b = dmDir(P.fa + 90 * pm), back = k => dmAdd(W, fd, -k), cls = mus && dmHot(mus, "fore");
  const mu = s => cls ? dmSmooth([[88, .1], [62, .05], [34, .15], [12, .3], [34, .7], [62, .88], [86, .85]].map(([k, x]) => dmAdd(back(k), b, s * x * (6.5 + k * .075))), cls) : "";
  const svg = far.svg + dmBlob([dmCap2(back(len), W, 14, 7, 1.04), dmCap2(at(-1, 0), at(25, -.5), 7.2, 6.2, 1.06)]) + near.svg
    + dmBlob([dmCap2(T0, T1, 5, 4, 1), dmCap2(T1, T2, 4, 3, 1)]) + (side !== "ext" ? dmLitMus(mu(1), back(45), b, 11) : "") + (side !== "flex" ? dmLitMus(mu(-1), back(45), b, 11) : "");
  return { svg, at, near, T2, hd };
}
const dmClose = (k, o, draw) => Object.assign({ k, front: true, hl: [], vb: "0 0 160 118", draw }, o);
const dmTable = (x1, x2, y) => DG.rect(x1, y, x2 - x1, 6);
const FOOT0 = { a: [62, 82.5], f: 0, s: -92, toe: 0, arch: 0 };
const HAND0 = { w: [80, 58], fa: 0, wr: 0, pm: 1, m: 8, p: 8, d: 5, th: [32, 14] };
const HOLD0 = ["Aanspannen en vasthouden", "Rustig doorademen"];
// two hands: the other hand comes from above and rests on the first
const dmPress = (w, fa = 140) => dmHandPic({ w, fa, wr: 8, pm: -1, m: 22, p: 14, d: 8, th: [34, 20] }, null, "both", 70).svg;
const dmThigh = () => `${dmLimb([-20, 92], [66, 88], 21, 16, "dm-body", 1.05)}${dmLimb([-20, 92], [44, 89], 21.6, 18, "dm-cloth", 1.02)}`;
// lowering a dumbbell on your own, lifting it with the other hand (pm 1: palm down, -1: palm up)
const dmEccWrist = pm => dmClose([
    { wr: 38, hp: 1 }, { wr: -32, hp: 1 }, { wr: -32, hp: 0 }, { wr: 38, hp: 0 }],
  { loop: true, tm: [1, .3, 3, .3], ph: ["Met je andere hand omhoog helpen", "Loslaten", "In 3–4 tellen laten zakken", "Met je andere hand omhoog helpen"] },
  (P, mus) => { const h = dmHandPic(Object.assign({}, HAND0, { w: [78, 62], wr: P.wr, pm, m: 62, p: 88, d: 50, th: [52, 100] }), mus, pm > 0 ? "ext" : "flex"), c = h.at(29, 9), n = dmDir(h.hd + 90);
    return dmThigh() + DG.plate(dmAdd(c, [3, -2]), 15) + h.svg + DG.plate(c, 5) + `<g opacity="${dmF(P.hp)}">${dmHandPic({ w: dmAdd(c, [30, 26]), fa: 215, pm: 1, m: 30, p: 30, d: 20, th: [30, 20] }, null, "both", 60).svg}</g>`; });
const dmIsoWrist = pm => dmClose([{ u: 0 }, { u: 1 }], { tm: [2.5, 2.5], ph: HOLD0 },
  (P, mus) => { const h = dmHandPic(Object.assign({}, HAND0, { w: [66, 78], wr: -4, pm, th: pm > 0 ? [32, 14] : [28, 10] }), mus, pm > 0 ? "ext" : "flex");
    return dmTable(-20, 66, 93) + h.svg + dmPress([125, 42 + P.u * .8], 146) + dmArr([88, 107], -90, 13 + P.u * 3) + dmArr([72, 38], 90, 13 + P.u * 3); });
// A foot from above, turning around the heel. sg 1: the right one in the picture
const dmFootTop = (x, y, a, sg) => { const r = dmDir(a - 90), n = dmDir(a), F = (u, v) => dmAdd(dmAdd([x, y], n, u * sg), r, v);
  const toes = [[-7.5, 47, 4.6, 7], [-1.6, 48.5, 3.4, 5.5], [3, 47, 3.1, 5], [7, 44.5, 2.9, 4.5], [10.4, 41, 2.7, 4]];
  return dmBlob([c => dmSmooth([[-7, -4], [0, -8], [7, -4], [8, 8], [10, 22], [13, 34], [10, 42], [0, 47], [-10, 45], [-12, 36], [-8, 22], [-7, 8]].map(p => F(...p)), c)].concat(toes.map(([u, v, w, l]) => dmCap2(F(u, v - 2), F(u, v + l), w, w * .85, 1))))
    + dmCirc(F(0, 3), 9.5, "dm-body") + dmFillPath(dmCirc(F(0, 3), 9.5, ""), dmBallGrad(F(0, 3), 9.5, 0)); };   // the shin comes towards you
const ALPHA = [[[-9, 14], [0, -14], [9, 14], [4.6, 3], [-4.6, 3]]];
const dmAlongPath = (pts, p) => { const L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), T = L.reduce((a, b) => a + b, 0); let x = p * T, i = 0;
  while (i < L.length - 1 && x > L[i]){ x -= L[i]; i++; } return { p: dmMix(pts[i], pts[i + 1], Math.min(1, x / L[i])), i }; };

Object.assign(DEMOS, {
  // foot, from close by
  footPump: dmClose([{ f: 32, toe: 12 }, { f: -48, toe: -8 }], { tm: [1, 1], ph: ["Voet naar je toe trekken", "Voet wegduwen"].reverse() },
    (P, mus) => DG.rect(-10, 92, 74, 30) + dmFootPic({ a: [88, 76], s: 180, f: P.f - 52, toe: P.toe }, mus).svg),
  footPush: dmClose([{ f: -58, toe: -6 }, { f: 4, toe: 6 }], { tm: [1, 3], ph: ["Voet wegduwen tegen het elastiek", "In 3 tellen laten terugkomen"] },
    (P, mus) => { const g = dmFootPic({ a: [84, 74], s: 180, f: P.f - 20, toe: P.toe }, mus), A = g.F(33, 27), B = g.F(33, 6);
      return dmFloorPlain() + g.svg + dmBand([4, 34], A) + dmBand(A, B) + dmBand([4, 26], B) + dmHandPic({ w: [-8, 36], fa: -10, pm: 1, m: 70, p: 85, d: 40, th: [55, 95] }, null, "both", 40).svg; }),
  ankleAbc: { fn: p => ({ p }), period: 7, front: true, hl: [], vb: "0 0 160 118", ph: ["Schrijf letters met je grote teen"],
    draw: ({ p }, mus) => { const pts = ALPHA[0], q = dmAlongPath(pts, p), g = dmFootPic({ a: [58 + q.p[0] * .25, 56], s: -96, f: 20 + q.p[1] * .95, toe: 0, len: 1 + q.p[0] * .012 }, mus), T = x => [138 + x[0] * 1.15, 74 + x[1] * 1.15];
      return DG.rect(-10, 2, 48, 12) + g.svg + `<path d="M${pts.map(x => dmPt(T(x))).join("L")}" class="dm-path"/><path d="M${pts.slice(0, q.i + 1).concat([q.p]).map(x => dmPt(T(x))).join("L")}" class="dm-arrowl"/>` + dmCirc(T(q.p), 3, "dm-arrow"); } },
  evert: dmClose([{ a: -4 }, { a: 28 }], { tm: [1, 2.5], ph: ["Voet naar buiten draaien tegen het elastiek", "Langzaam terug"] },
    P => { const F = (x, a, sg, u, v) => dmAdd(dmAdd([x, 88], dmDir(a), u * sg), dmDir(a - 90), v), r = F(104, P.a, 1, 13, 33), l = F(56, 3, -1, 13, 33);
      return `<rect x="-90" y="-20" width="340" height="150" class="dm-floor"/>` + dmFootTop(56, 88, 3, -1) + dmFootTop(104, 88, P.a, 1) + dmBand(l, F(56, 3, -1, -11, 34), F(104, P.a, 1, -11, 34), r) + dmBand(l, F(56, 3, -1, -11, 30), F(104, P.a, 1, -11, 30), F(104, P.a, 1, 12, 28)) + dmArr([136, 58], 18, 14); }),
  shortFoot: dmClose([{ h: 0 }, { h: 1 }], { tm: [1.5, 2], ph: ["Voetboog optrekken, tenen lang houden", "Ontspannen"] },
    (P, mus) => dmFloorPlain() + dmFootPic(Object.assign({}, FOOT0, { arch: P.h, len: 1 - P.h * .05 }), mus).svg + dmArr([79, 118], -90, 9 + P.h * 4)),
  towelScrunch: { k: [{ toe: -22, n: 0 }, { toe: 24, n: .5 }, { toe: 4, n: 1 }], loop: true, front: true, hl: [], vb: "0 0 160 118", tm: [.9, .5, .7], ph: ["Tenen krullen en de handdoek naar je toe trekken", "Loslaten", "Tenen weer strekken"],
    draw: (P, mus) => { const x0 = 152 - P.n * 16; let w = ""; for (let i = 0; i < 6; i++) w += `Q${dmF(48 + i * 9)} ${dmF(107 - (i > 2 ? P.n * 9 : 0))} ${dmF(52 + i * 9)} 106.5`;
      return dmFloorPlain() + `<path d="M44 107${w}L${dmF(x0)} 106.5" class="dm-towel"/>` + dmFootPic(Object.assign({}, FOOT0, { a: [56, 79.5], toe: P.toe, arch: Math.max(0, P.toe / 40) }), mus).svg; } },
  footRoll: dmClose([{ x: 0 }, { x: 1 }], { tm: [1.6, 1.6], ph: ["Rol van je hiel naar je tenen", "En rustig terug"] },
    (P, mus) => { const bx = 78 + P.x * 5, ax = 82 - P.x * 32; return dmFloorPlain() + dmCirc([bx, 99.5], 9, "dm-plate") + dmFootPic({ a: [ax, 65.5], f: 2, s: -92 - P.x * 8, toe: -4, arch: .15 }, mus).svg; }),
  soleStretch: dmClose([{ toe: -8 }, { toe: -58 }], { tm: [2, 4], ph: ["Tenen naar je scheen trekken en vasthouden", "Rustig loslaten"] },
    (P, mus) => { const g = dmFootPic({ a: [52, 76], f: -14 + P.toe * .12, s: -96, toe: P.toe }, mus), c = dmAdd(g.toe, dmDir(P.toe - 14 + 90), 9), fa = 215 - P.toe * .85;
      return dmHandPic({ w: dmAdd(c, dmDir(fa), -33), fa, pm: -1, m: 14, p: 40, d: 40, th: [24, 20] }, null, "both", 60).svg + g.svg; }),
  towelHeel: dmClose([{ u: 0 }, { u: 1 }], { tm: [3, 3], ph: ["In 3 tellen omhoog", "In 3 tellen laten zakken"] },
    (P, mus) => { const f = -14 + P.u * 50, d = dmDir(f), n = dmDir(f + 90), B = [98, 83], a = [B[0] - 39 * d[0] - 23 * n[0], B[1] - 39 * d[1] - 23 * n[1]];
      return dmFloorPlain() + DG.rect(82, 86, 60, 23) + dmRoll(113, 81, 5.5) + dmFootPic({ a, f, s: -90 - P.u * 3, toe: -f - 24 }, mus).svg; }),
  // hand and wrist, from close by
  wristMob: dmClose([{ wr: -48 }, { wr: 52 }], { tm: [1.6, 1.6], ph: ["Hand laten zakken", "Hand omhoog"] },
    (P, mus) => dmTable(-20, 74, 73) + dmHandPic(Object.assign({}, HAND0, { w: [80, 60], wr: P.wr }), mus).svg),
  isoExt: dmIsoWrist(1), isoFlex: dmIsoWrist(-1), eccExt: dmEccWrist(1), eccFlex: dmEccWrist(-1),
  extStretch: dmClose([{ wr: 58 }, { wr: 76 }], { tm: [3, 3], ph: ["Vingers rustig naar je toe buigen", "Vasthouden en rustig doorademen"] },
    (P, mus) => { const h = dmHandPic(Object.assign({}, HAND0, { w: [92, 34], fa: 0, wr: P.wr, m: 6, p: 6, d: 4, th: [20, 8] }), mus, "ext");
      const c = h.at(34, -5); return h.svg + dmHandPic({ w: dmAdd(c, [15, 28]), fa: 262, pm: -1, m: 40, p: 42, d: 20, th: [10, 12] }, null, "both", 50).svg + dmArr([68, 92], 180, 14); }),
  flexStretch: dmClose([{ wr: -58 }, { wr: -76 }], { tm: [3, 3], ph: ["Vingers rustig naar je toe trekken", "Vasthouden en rustig doorademen"] },
    (P, mus) => { const h = dmHandPic(Object.assign({}, HAND0, { w: [86, 88], fa: 0, wr: P.wr, m: 4, p: 4, d: 2, th: [36, 26] }), mus, "flex");
      const c = h.at(36, 5); return h.svg + dmHandPic({ w: dmAdd(c, [22, 22]), fa: 236, pm: 1, m: 40, p: 48, d: 26, th: [14, 16] }, null, "both", 60).svg + dmArr([66, 34], 180, 14); }),
  gripBall: dmClose([{ s: 0 }, { s: 1 }], { tm: [1, 2], ph: ["Stevig samenknijpen", "Loslaten"] },
    (P, mus) => { const h = Object.assign({}, HAND0, { w: [74, 78], fa: -14, pm: -1, m: 30 + P.s * 9, p: 52 + P.s * 9, d: 34 + P.s * 8, th: [72 - P.s * 6, 24 - P.s * 10] }), g = dmHandPic(h, mus, "flex"), c = g.at(24, 17 - P.s * 1.5);
      return `<ellipse cx="${dmF(c[0])}" cy="${dmF(c[1])}" rx="${dmF(13.5 - P.s * .5)}" ry="${dmF(13.5 - P.s * 2.5)}" class="dm-plate"/>` + g.svg; }),
  tendonGlide: { k: [{ m: 0, p: 2, d: 2, t: 20 }, { m: 4, p: 98, d: 62, t: 20 }, { m: 84, p: 96, d: 58, t: 34 }], loop: true, front: true, hl: [], vb: "0 0 160 118", tm: [1.4, 1.4, 1.4], ph: ["Haak maken met je vingers", "Volle vuist maken", "Vingers helemaal strekken"],
    draw: (P, mus) => dmHandPic({ w: [72, 76], fa: -90, pm: 1, m: P.m, p: P.p, d: P.d, th: [P.t, 10] }, mus, "flex").svg },
  fingerBand: dmClose([{ s: 0 }, { s: 1 }], { tm: [1, 2], ph: ["Hand openen tegen het elastiek in", "Langzaam sluiten"] },
    (P, mus) => { const W = [80, 94], K = [[-10, -30, -7, -22, 26], [-3.4, -33, -2, -7, 30], [3.4, -32.4, 2, 7, 28], [9.8, -29, 6, 21, 22]], s = P.s, dir = a => dmDir(a - 90), out = [], pts = [];
      out.push(dmCap2([80, 150], W, 14, 8.5, 1.05), c => dmSmooth([[-8, 0], [-13, -12], [-13.6, -28], [-6, -34], [4, -34.5], [12.6, -30], [12, -12], [8, 0]].map(p => dmAdd(W, p)), c));
      const T0 = dmAdd(W, [-9, -9]), a = -26 - s * 34, T1 = dmAdd(T0, dir(a), 17), T2 = dmAdd(T1, dir(a + 8), 12);
      out.push(dmCap2(T0, T1, 5.4, 4.4, 1), dmCap2(T1, T2, 4.4, 3.4, 1)); pts.push(dmAdd(T1, dir(a + 8), 7));
      K.forEach(([x, y, a0, a1, L]) => { const A = dmAdd(W, [x, y]), v = dir(a0 + (a1 - a0) * s), B = dmAdd(A, v, L * (.86 + .14 * s)); out.push(dmCap2(A, B, 4, 3.1, 1)); pts.push(dmAdd(A, v, L * .68)); });
      const cls = dmHot(mus, "fore"), L = pts[4], hi = dmAdd(L, [3, 0]);
      return dmBlob(out) + (cls ? dmLimb([80, 150], [80, 98], 8, 3, cls, 1.2) : "") + dmBand(dmAdd(pts[0], [-3, 0]), dmAdd(pts[1], [-2, -2]), dmAdd(pts[2], [0, -2]), dmAdd(pts[3], [1, -2]), hi); }),

  // standing on one leg, steps and jumps
  balance1: dmHold({ x: 79, y: 60, t: -90, foot: [80, 105], tb: 72, sb: 158, ua: 55, fa: 20, ub: 125, fb: 100 }, { hl: ["sh"], ph: ["Rustig op één been blijven staan", "Rustig doorademen"] }, { t: 2.5, x: .8 }),
  stepDown: dmPair({ x: 78, y: 43.5, t: -88, foot: [78, 89.6], fd: 4, tb: 72, sb: 82, fd2: 20, ua: 90, fa: 80 }, { x: 70, y: 64, t: -68, foot: [78, 89.6], fd: 4, tb: 50, sb: 62, fd2: -16, ua: 40, fa: 10 },
    { back: () => DG.box(52, 93, 34, 15.5), hl: ["th"], ph: ["Hiel langzaam naar de grond", "Weer omhoog duwen"], tm: [2, 1.2] }),
  calf1: dmPair({ x: 80, y: 59, t: -89, foot: [80, 105], tb: 84, sb: 168, hand: [107, 34], hw: -84 }, { x: 81, y: 52.5, t: -89, foot: [81, 98.5], fd: 42, tb: 84, sb: 168, hand: [107, 30], hw: -84 },
    { back: () => DG.wall(110), az: -1, hl: ["sh"], ph: ["Op je tenen omhoog", "Langzaam laten zakken"], tm: [1, 2] }),
  calfHold: dmHold({ x: 80, y: 55, t: -89, foot: [80, 101.3], fd: 24, hand: [107, 32], hw: -84 }, { back: () => DG.wall(110), az: -1, hl: ["sh"], ph: ["Halverwege blijven staan", "Rustig doorademen"] }, { y: -.4 }),
  heelDrop: { k: [
      { x: 78, y: 37, t: -89, foot: [77, 84], fd: 44, foot2: [77, 84], fd2: 44, hand: [107, 18], hw: -84 },
      { x: 78, y: 37, t: -89, foot: [77, 84], fd: 44, tb: 82, sb: 165, fd2: 80, hand: [107, 18], hw: -84 },
      { x: 76, y: 48.5, t: -89, foot: [75.5, 95], fd: -28, tb: 82, sb: 165, fd2: 80, hand: [107, 24], hw: -84 },
      { x: 76, y: 48.5, t: -89, foot: [75.5, 95], fd: -28, foot2: [75.5, 95], fd2: -28, hand: [107, 24], hw: -84 }],
    loop: true, az: -1, tm: [.5, 3, .5, 1], back: () => DG.wall(110) + DG.box(80, 93, 27, 15.5), hl: ["sh"], ph: ["Op één been gaan staan", "Hiel in 3 tellen laten zakken", "Andere voet erbij zetten", "Op beide tenen omhoog"] },
  pogo: { fn: p => { const j = Math.abs(Math.sin(p * Math.PI)) * 6; return { x: 80, y: 57.5 - j, t: -90, foot: [80, 103 - j], fd: 26 + j * 4, ua: 116, fa: 30 }; }, period: .6, hl: ["sh"], ph: ["Kleine sprongetjes op je voorvoeten"] },
  hop1: { k: [
      { x: 44, y: 70, t: -66, foot: [50, 105], tb: 80, sb: 160, ua: 130, fa: 110 },
      { x: 78, y: 49, t: -80, foot: [80, 94], fd: 35, tb: 40, sb: 125, ua: 40, fa: 0 },
      { x: 102, y: 71, t: -64, foot: [110, 105], tb: 82, sb: 162, ua: 60, fa: 20 },
      { x: 103, y: 70, t: -65, foot: [110, 105], tb: 82, sb: 162, ua: 62, fa: 22 },
      { x: 76, y: 60, t: -88, foot: [90, 105], foot2: [62, 105], ua: 80, fa: 70 }],
    loop: true, tm: [.4, .35, 1.7, .6, .6], hl: ["th"], ph: ["Op één been naar voor springen", "Stil landen, knie boven je voet", "2 tellen blijven staan", "Rustig terugstappen", "Rustig terugstappen"] },
  dropLand: { k: [
      { x: 42, y: 35.2, t: -88, foot: [42, 81.6], foot2: [42, 81.6], fd: 4, fd2: 4, ua: 90, fa: 80 },
      { x: 58, y: 39, t: -82, foot: [72, 80], foot2: [48, 81.6], fd: 20, fd2: 30, ua: 50, fa: 30 },
      { x: 84, y: 76, t: -56, foot: [98, 105], foot2: [98, 105], fd: 4, fd2: 4, ua: 60, fa: 20 },
      { x: 97, y: 59, t: -90, foot: [98, 105], foot2: [98, 105], fd: 4, fd2: 4, ua: 90, fa: 80 },
      { x: 70, y: 52, t: -76, foot: [44, 81.6], foot2: [80, 104], fd: 10, fd2: 4, ua: 80, fa: 50 }],
    loop: true, tm: [.7, .35, 1, .8, .8], back: () => DG.box(18, 85, 34, 23.5), hl: ["th"], ph: ["Van de trede stappen", "Zacht landen op twee voeten", "Rechtop komen", "Rustig terugstappen", "Rustig terugstappen"] },
  hopSide: { k: [
      { x: 60, y: 67, t: -90, tl: .95, foot: [58, 105], foot2: [44, 88], kb2: 1, ua: 60, fa: 100 },
      { x: 80, y: 50, t: -90, foot: [80, 92], foot2: [64, 78], kb2: 1, ua: 20, fa: 50 },
      { x: 100, y: 67, t: -90, tl: .95, foot: [102, 105], foot2: [84, 88], kb2: 1, ua: 60, fa: 100 },
      { x: 80, y: 50, t: -90, foot: [80, 92], foot2: [64, 78], kb2: 1, ua: 20, fa: 50 }],
    loop: true, front: true, tm: [.3, .3, .3, .3], back: () => `<line x1="80" y1="109" x2="80" y2="118" class="dm-band"/>`, hl: ["sh"], ph: ["Op één been over de lijn springen", "Stabiel landen, knie boven je voet", "Op één been over de lijn springen", "Stabiel landen, knie boven je voet"] },
  cutting: { k: [
      { x: 78, y: 62, t: -90, foot: [84, 98], foot2: [76, 105], ua: 60, fa: 20, ub: 110, fb: 60 },
      { x: 88, y: 70, t: -104, tl: .94, foot: [118, 105], foot2: [82, 100], ua: 30, fa: 70, ub: 130, fb: 90 },
      { x: 82, y: 62, t: -90, foot: [84, 105], foot2: [74, 98], ua: 70, fa: 120, ub: 120, fb: 160 },
      { x: 72, y: 70, t: -76, tl: .94, foot: [78, 100], foot2: [42, 105], ua: 50, fa: 90, ub: 150, fb: 110 }],
    loop: true, front: true, tm: [.5, .5, .5, .5], back: () => DG.cone(28) + DG.cone(132), hl: ["th"],
    ph: ["Buitenste voet neerzetten", "Wegduwen en de andere kant op", "Buitenste voet neerzetten", "Wegduwen en de andere kant op"] },
  kneeWall: dmPair({ x: 74, y: 72, t: -86, foot: [100, 105], fd: 0, foot2: [50, 101.5], fd2: 40, hand: [110, 46], hw: -84 }, { x: 86, y: 78, t: -86, foot: [100, 105], fd: 0, foot2: [50, 101.5], fd2: 48, hand: [110, 50], hw: -84 },
    { az: -1, back: () => DG.wall(113), hl: ["sh"], ph: ["Knie over je tenen naar de muur, hiel blijft staan", "Rustig terug"], tm: [1.5, 1.5] }),
  declineSquat: dmPair({ x: 74, y: 52, t: -89, foot: [75, 97.4], fd: 17, ua: 20, fa: 10 }, { x: 60, y: 72, t: -66, foot: [75, 97.4], fd: 17, ua: 0, fa: -4 },
    { back: () => `<path d="M62 108.5V96.6L102 108.5Z" class="dm-pad"/>`, hl: ["th"], ph: ["Langzaam zakken", "Omhoog duwen"], tm: [3, 1.2] }),
  miniSquat: dmPair(Object.assign({}, DS, { ua: 24, fa: 14 }), { x: 72, y: 65.5, t: -70, foot: [80, 105], ua: 12, fa: 4 },
    { hl: ["th"], ph: ["Zakken tot ongeveer 45°", "Omhoog duwen"], tm: [2, 1] }),
  sitStand: { k: [
      { x: 64, y: 83.5, t: -88, foot: [84, 105], hr: [8, 9] },
      { x: 67, y: 82, t: -54, foot: [84, 105], hr: [8, 9] },
      { x: 83, y: 59, t: -90, foot: [84, 105], hr: [8, 9] },
      { x: 67, y: 80, t: -56, foot: [84, 105], hr: [8, 9] }],
    loop: true, tm: [.7, 1, 2.2, .7], back: () => dmChair(48), hl: ["th"], ph: ["Naar voor leunen", "Opstaan zonder je handen", "In 3 tellen weer gaan zitten", "Rechtop zitten"] },
  spanish: dmPair({ x: 82, y: 59.5, t: -89, foot: [84, 105], ua: 30, fa: 10 }, { x: 60, y: 82, t: -92, foot: [84, 105], ua: 0, fa: 0 },
    { back: () => DG.tube(136, 20, 136, 108), front_: J => dmBand([136, 80], dmAdd(J.K1, [-3.5, -2]), dmAdd(J.K1, [-3.5, 3]), [136, 85]), hl: ["th"], ph: ["Naar achter leunen in een squat", "Omhoog duwen"], tm: [2.5, 1.5] }),
  tke: dmPair({ x: 74, y: 63, t: -86, foot: [78, 105], foot2: [62, 104], fd2: 20, ua: 116, fa: 30 }, { x: 78, y: 59, t: -90, foot: [78, 105], foot2: [62, 104], fd2: 20, ua: 116, fa: 30 },
    { back: () => DG.tube(140, 60, 140, 108), front_: J => dmBand([140, 80], dmAdd(J.K1, [-3.5, -2]), dmAdd(J.K1, [-3.5, 3]), [140, 85]), hl: ["th"], ph: ["Knie helemaal strekken tegen het elastiek", "Knie weer licht buigen"], tm: [1.2, 2] }),
  hipAbd: dmPair({ x: 78, y: 59, t: -90, foot2: [73, 105], th: 88, sh: 88, ub: 128, fb: 118, ua: 60, fa: 130 }, { x: 77, y: 59, t: -91, foot2: [73, 105], th: 56, sh: 56, ub: 128, fb: 118, ua: 60, fa: 130 },
    { front: true, back: () => DG.rect(26, 78, 26, 4) + DG.tube(28, 82, 28, 108) + DG.tube(50, 50, 50, 108), hl: ["th"], ph: ["Gestrekt been zijwaarts heffen", "Langzaam laten zakken"], tm: [1, 2] }),
  hipHitch: dmPair({ x: 78, y: 47, t: -92, pt: -4, foot2: [73, 89.6], th: 89, sh: 89, ua: 60, fa: 130 }, { x: 78, y: 39, t: -88, pt: 4, foot2: [73, 89.6], th: 89, sh: 89, ua: 60, fa: 130 },
    { front: true, back: () => DG.box(46, 93, 34, 15.5), top: J => `<line x1="54" y1="${dmF(J.H[1] - 2 - J.P.pt * -2)}" x2="102" y2="${dmF(J.H[1] - 2 - J.P.pt * 2)}" class="dm-path"/>`, hl: ["th"], ph: ["Bekken omhoog trekken", "Bekken rustig laten zakken"], tm: [1.2, 2] }),

  // lying on the back
  quadSet: dmPair({ x: 50, y: 100, t: -106, foot: [95.5, 104], fd: -70, hand: [28, 104], tb: 0, sb: 0, foot2: [76, 105], fd2: 0 }, { x: 50, y: 100, t: -106, foot: [97, 102.5], fd: -100, hand: [28, 104], foot2: [76, 105], fd2: 0 },
    { mat: [14, 130], front_: () => dmRoll(74, 105, 3.6), hl: ["th"], ph: ["Duw je knie in de handdoek", "Ontspannen"], tm: [1, 1.5], top: J => dmArr([74, 80], 90, 11) }),
  heelProp: dmPair({ x: 50, y: 100, t: -106, foot: [94, 95], fd: -80, hand: [28, 104], foot2: [76, 105], fd2: 0 }, { x: 50, y: 100, t: -106, foot: [96.7, 95], fd: -80, hand: [28, 104], foot2: [76, 105], fd2: 0 },
    { mat: [14, 130], front_: () => dmRoll(95, 102.6, 4.6), hl: ["th"], ph: ["Knie ontspannen laten zakken", "Rustig doorademen"], tm: [3, 3], top: () => dmArr([73, 74], 90, 12) }),
  shortArc: dmPair({ x: 72, y: 101, t: 180, th: -26, sh: 34, fd: -40, foot2: [94, 105], fd2: 0, ua: 4, fa: 2 }, { x: 72, y: 101, t: 180, th: -26, sh: -25, fd: -110, foot2: [94, 105], fd2: 0, ua: 4, fa: 2 },
    { mat: [16, 140], back: () => dmRoll(91, 100, 7), hl: ["th"], ph: ["Onderbeen strekken tot je knie recht is", "Rustig laten zakken"], tm: [1, 2] }),
  heelDig: dmHold({ x: 74, y: 101, t: 180, foot: [114, 104.5], fd: -64, foot2: [98, 105], ua: 4, fa: 2 }, { mat: [16, 136], hl: ["th"], ph: ["Hiel in de grond duwen en vasthouden", "Rustig doorademen"], top: J => dmArr([116, 82], 118, 14) }, { cv: .5 }),
  hamWalk: { k: [[108, 108, 84, 153], [118, 108, 85.5, 156], [118, 128, 90, 164.5], [128, 128, 91.5, 167.5], [118, 128, 90, 164.5], [118, 108, 85.5, 156]].map(([a, b, y, t]) => ({ x: 86 + (y - 84) * .4, y, t, n: 180 - t, foot: [a, 104.5], foot2: [b, 104.5], fd: -40, fd2: -40, ua: 14, fa: 3 })),
    loop: true, tm: [.6, .6, .6, .6, .6, .6], mat: [16, 146], hl: ["th"], ph: ["Kleine stapjes van je weg", "Kleine stapjes van je weg", "Kleine stapjes van je weg", "Stapjes terug, heupen hoog", "Stapjes terug, heupen hoog", "Stapjes terug, heupen hoog"] },
  hamSlide: dmPair({ x: 86, y: 84, t: 153, n: 27, foot: [108, 104], fd: -40, ua: 18, fa: 4 }, { x: 89, y: 93.5, t: 170, n: 10, foot: [132, 104], fd: -50, ua: 8, fa: 2 },
    { mat: [16, 92], front_: J => DG.rect(J.A1[0] - 8, 106.4, 16, 2.4, 2), hl: ["th"], ph: ["Hielen langzaam wegschuiven", "Hielen weer naar je toe trekken"], tm: [3, 1.5] }),
  kneeChest: dmPair({ x: 80, y: 101, t: 180, th: -112, sh: 8, tb: 2, sb: 2, fd2: -80, hand: [70, 80], hc: .55 }, { x: 80, y: 101, t: 180, th: -140, sh: -8, tb: 2, sb: 2, fd2: -80, hand: [61, 87], hc: .55 },
    { mat: [20, 140], hl: ["t"], ph: ["Knie rustig naar je borst trekken", "Iets lossen"], tm: [2.5, 2.5] }),
  mcgill: dmPair({ x: 72, y: 102, t: 180, foot: [100, 105], tb: 2, sb: 2, fd2: -80, hand: [66, 105], as: .74 }, { x: 72, y: 102, t: -169, foot: [100, 105], tb: 2, sb: 2, fd2: -80, hand: [66, 105], as: .74 },
    { mat: [16, 134], hl: ["t"], ph: ["Hoofd en schouders iets optillen, 8–10 tellen", "Rustig terug"], tm: [1.5, 1.5] }),
  rollerExt: dmPair({ x: 86, y: 100, t: 203, n: 22, cv: 0, foot: [110, 105], hr: [-4, -13] }, { x: 86, y: 100, t: 192, n: -20, cv: 7, foot: [110, 105], hr: [-4, -13] },
    { mat: [16, 134], back: () => dmRoll(62, 101.5, 6), hl: ["t"], ph: ["Over de roller naar achter strekken", "Rustig terug"], tm: [2, 1.5] }),
  stickRaise: dmPair({ x: 92, y: 101, t: 180, foot: [114, 105], ua: -14, fa: -14 }, { x: 92, y: 101, t: 180, foot: [114, 105], ua: -146, fa: -150 },
    { mat: [10, 134], grip: true, front_: J => { const v = dmDepth, a = dmAdd(J.W1, v, -9), b = dmAdd(J.W2, v, 9); return `<path d="M${dmPt(a)}L${dmPt(b)}" class="dm-stick"/>`; }, hl: ["ua"], ph: ["Stok met beide handen omhoog", "Langzaam laten zakken"], tm: [2, 2] }),
  kneeSqueeze: dmPair({ x: 80, y: 60, t: -90, foot: [88, 90], ts: .72, ua: 66, fa: 82, sq: 0 }, { x: 80, y: 60, t: -90, foot: [87, 90], ts: .72, ua: 66, fa: 82, sq: 1 },
    { front: true, view: "f", plan: true, hl: ["th"], ph: ["Bal tussen je knieën samenknijpen", "Ontspannen"], tm: [1, 2],
      top: J => `<ellipse cx="80" cy="${dmF(J.K1[1])}" rx="${dmF(7 - J.P.sq * 1.6)}" ry="8" class="dm-plate"/>` + dmArr([112 - J.P.sq * 3, J.K1[1]], 180, 13) + dmArr([48 + J.P.sq * 3, J.K1[1]], 0, 13) }),
  // lying on the belly or the side
  pressUp: dmPair({ x: 62, y: 101, t: -7, n: -6, th: 180, sh: 180, fd: 180, hand: [93, 105.5], eb: 1 }, { x: 62, y: 101, t: -40, n: -6, cv: 5, th: 180, sh: 180, fd: 180, hand: [93, 105.5], eb: 1 },
    { mat: [6, 140], hl: ["t"], ph: ["Romp omhoog duwen, heupen blijven liggen", "Rustig laten zakken"], tm: [2, 1.5] }),
  ytw: { k: [{ ua: -58, fa: -58 }, { ua: 0, fa: 0 }, { ua: 28, fa: -62 }].map(a => Object.assign({ x: 80, y: 59, t: -90, foot: [85, 105] }, a)),
    loop: true, front: true, view: "b", plan: true, vb: "0 -22 160 142", tm: [1.4, 1.4, 1.4], hl: ["ua"], ph: ["Van de Y naar de T", "Van de T naar de W", "Van de W naar de Y"] },
  copenhagen: dmHold(Object.assign({}, DSIDE, { x: 88, y: 63, t: -75.5, foot: [86, 109.5], foot2: [74, 107] }), { vb: "0 2 160 116", front: true, view: "f", lie: true, under: () => DG.bench(112, 146, 92.5), hl: ["th"], ph: ["Heupen hoog houden", "Rustig doorademen"] }, { x: -1.2 }),
  sideExtRot: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: 0, hz: 122, ub: -86, fb: -88 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: 0, hz: 14, ub: -86, fb: -88 },
    { front: true, view: "f", lie: true, eq: "db", one: true, turn: "up", hl: ["ua"], ph: ["Onderarm omhoog draaien", "In 3 tellen laten zakken"], tm: [1, 3] }),
  sleeper: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], us: .3, ub: 45, fb: 12, hand: [90.5, 38.5] }, { x: 80, y: 59, t: -90, foot: [84, 105], us: .3, ub: 45, fb: 52, hand: [85, 48] },
    { front: true, view: "f", lie: true, hl: ["ua"], ph: ["Onderarm zacht naar de grond duwen", "Rustig loslaten"], tm: [3, 2] }),

  // back and neck
  nerveLeg: dmPair(Object.assign({}, DSEAT, { t: -78, foot: undefined, th: 0, sh: 92, foot2: [99, 105], n: 34, cv: -6, ua: 82, fa: 30 }), Object.assign({}, DSEAT, { t: -84, foot: undefined, th: 0, sh: 8, foot2: [99, 105], n: -34, cv: -3, ua: 78, fa: 30 }),
    { back: () => dmChair(58), hl: ["th"], ph: ["Knie strekken en naar het plafond kijken", "Knie buigen en kin laten zakken"], tm: [1.5, 1.5] }),
  hipHinge: dmPair(Object.assign({}, DS, { n: 0, hr: [-9, 27], eb: 1, hr2: [-8, -7], eb2: -1 }), { x: 66, y: 60, t: -22, n: 0, foot: [80, 105], hr: [-9, 27], eb: 1, hr2: [-8, -7], eb2: -1 },
    { back: J => { const u = dmDir(J.t), b = dmDir(J.t - 90), o = dmAdd(J.H, b, 8.4); return `<path d="M${dmPt(dmAdd(o, u, -9))}L${dmPt(dmAdd(o, u, 58))}" class="dm-stick"/>`; }, grip: true, hl: ["th", "t"], ph: ["Heupen naar achter, rug recht", "Heupen naar voor"], tm: [2, 1.2] }),
  neckIso: { k: [{ hr: [11, -13], u: 0, as: 1, ez: 13, gz: 2 }, { hr: [11, -13], u: 1, as: 1, ez: 13, gz: 2 }, { hr: [-10, -12], u: 0, as: .52, ez: 25, gz: 2 }, { hr: [-10, -12], u: 1, as: .52, ez: 25, gz: 2 }].map(a => Object.assign({}, DS, { n: 0, eb: 1, ub: 90, fb: 88 }, a)),
    loop: true, az: 1, vb: "36 -2 88 66", tm: [2.5, .8, 2.5, .8], top: J => J.P.as > .8 ? dmArr([J.head[0] + 17, J.head[1]], 0, 8 + J.P.u * 3) : J.P.as < .7 ? dmArr([J.head[0] - 17, J.head[1]], 180, 8 + J.P.u * 3) : "", hl: [], ph: ["Hoofd naar voor tegen je hand duwen", "Andere kant", "Hoofd naar achter tegen je hand duwen", "Andere kant"] },
  neckTurn: { k: [0, 1, 0, -1].map(hy => ({ x: 80, y: 84, t: -90, foot: [89, 105], ts: .55, ua: 78, fa: 96, hy })),
    loop: true, front: true, view: "f", tm: [1.5, 1.5, 1.5, 1.5], vb: "36 8 88 65", back: () => DG.rect(58, 90, 44, 4), top: J => Math.abs(J.P.hy) > .6 ? dmArr([80 + Math.sign(J.P.hy) * 13, J.head[1]], J.P.hy > 0 ? 0 : 180, 7 + Math.abs(J.P.hy) * 5) : "", hl: [], ph: ["Hoofd rustig opzij draaien", "Terug naar het midden", "Hoofd rustig opzij draaien", "Terug naar het midden"] },
  trapStretch: dmHold({ x: 80, y: 59, t: -90, foot: [84, 105], n: 20, hand: [80.5, 5], hw: -52, ub: 94, fb: 92 }, { front: true, view: "f", hl: [], ph: ["Oor rustig naar je schouder", "Vasthouden en rustig doorademen"] }, { n: 7 }),

  // shoulder
  scapSqueeze: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 74, fa: 84, sq: 0 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: 80, fa: 78, el: -1.5, sq: 1 },
    { front: true, view: "b", vb: "36 -2 88 70", hl: ["t"], ph: ["Schouderbladen naar achter en naar beneden", "Ontspannen"], tm: [1.2, 1.8],
      top: J => [1, -1].map(s => { const m = 80 + s * (5.2 - J.P.sq * 3), y = J.S[1] + 4 + J.P.sq * 1.6; const q = (a, b) => dmF(m + s * a) + " " + dmF(y + b); return `<path d="M${q(.6, -.4)}Q${q(-.5, 4)} ${q(.5, 8)}Q${q(1.3, 11.6)} ${q(2.4, 10.4)}Q${q(4, 5.6)} ${q(7, 2.6)}Q${q(7.4, .6)} ${q(5.6, .6)}Q${q(3, -1.6)} ${q(.6, -.4)}Z" class="dm-blade"/><path d="M${q(.2, 2.4)}Q${q(4, 1.8)} ${q(8.4, -.2)}" class="dm-blade dm-spine"/>` + dmArr([80 + s * 38, 42], s > 0 ? 180 : 0, 10); }).join("") }),
  intRot: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: 0, hz: 12, ub: 96, fb: 92 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: 0, hz: 124, ub: 96, fb: 92 },
    { front: true, view: "f", back: () => DG.tower(146), top: J => dmBand(J.W1, [146, J.W1[1]]), grip: true, ax: () => [[0, -1, .01], null], hl: ["ua"], ph: ["Onderarm naar je buik draaien", "Langzaam naar buiten terug"], tm: [1.2, 2] }),
  stickExtRot: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: 0, hz: 84, ub: 92, fb: 0, hz2: 62 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: 0, hz: 16, ub: 92, fb: 0, hz2: 118 },
    { front: true, view: "f", top: J => { const v = [Math.sign(J.W1[0] - J.W2[0]) || 1, 0]; return `<path d="M${dmPt(dmAdd(J.W2, v, -5))}L${dmPt(dmAdd(J.W1, v, 4))}" class="dm-stick"/>`; }, grip: true, hl: ["ua"], ph: ["Onderarm rustig naar buiten duwen", "Langzaam terug"], tm: [2, 2] }),
  isoRot: { k: [0, .01, 1, 1.01].map(w => ({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: 0, hz: 84, ub: 96, fb: 92, w })),
    loop: true, front: true, view: "f", tm: [2.5, .3, 2.5, .3], vb: "20 -2 120 90", top: J => J.P.w < .5 ? DG.rect(J.W1[0] + 3.4, -18, 5, 126) + dmArr([J.W1[0] + 14, J.W1[1]], 0, 13) : DG.rect(J.W1[0] - 8, 34, 4.6, 74) + dmArr([J.W1[0] - 14, J.W1[1]], 180, 13), hl: ["ua"],
    ph: ["Hand naar buiten tegen de muur duwen", "Andere kant", "Hand naar binnen tegen de muur duwen", "Andere kant"] },
  scaption: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 84, fa: 86, hz: 55 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: -2, fa: -4, hz: 55 },
    { front: true, view: "f", hl: ["ua"], ph: ["Schuin naar voor heffen, duimen omhoog", "Langzaam laten zakken"], tm: [1.2, 2] }),
  wallPush: dmPair({ x: 73, y: 60, t: -77, foot: [61, 105], fd: 8, hand: [115, 37], hw: -86 }, { x: 84, y: 64, t: -62, foot: [61, 105], fd: 14, hand: [115, 37], hw: -86 },
    { back: () => DG.wall(118), az: -1, hl: ["t", "ua"], ph: ["Zakken naar de muur", "Uitduwen, schouderbladen uit elkaar"], tm: [2, 1] }),
  tableSlide: dmPair({ x: 48, y: 84, t: -89, foot: [72, 105], hand: [82, 63], hw: 8 }, { x: 48, y: 84, t: -46, n: 14, foot: [72, 105], hand: [106, 63], hw: 8 },
    { back: () => dmChair(32) , front_: J => DG.rect(74, 67, 72, 4) + DG.tube(140, 71, 140, 108) + DG.rect(J.W1[0] - 5, 65, 14, 2.2), az: -1, hl: ["ua"], ph: ["Arm naar voor schuiven, romp buigt mee", "Rustig terug"], tm: [2, 2] }),
  backTowel: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: -62, fa: 152, ub: 112, fb: 18 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: -78, fa: 168, ub: 124, fb: -4 },
    { front: true, view: "b", top: J => `<path d="M${dmPt(J.W1)}L${dmPt(J.W2)}" class="dm-towel"/>`, grip: true, ax: J => { const u = dmDir(dmAng(J.W2, J.W1)); return [[-u[0], -u[1], .01], [u[0], u[1], .01]]; }, hl: ["ua"], ph: ["Bovenste hand trekt de onderste omhoog", "Rustig loslaten"], tm: [3, 2] }),
  ballThrow: { k: [{ hr: [11, 10], bf: 0 }, { hr: [32, 4], bf: 0 }, { hr: [31, 5], bf: 1 }, { hr: [30, 6], bf: 0 }].map(a => Object.assign({}, DS, { x: 56, foot: [66, 105], foot2: [48, 105] }, a)),
    loop: true, tm: [.35, .3, .35, .6], back: () => DG.wall(134), front_: J => DG.ball([J.W1[0] + 5 + J.P.bf * (124 - J.W1[0]), J.W1[1] - Math.sin(J.P.bf * Math.PI) * 4], 5.5), gz: 5, az: -1, hl: ["ua"], ph: ["Bal naar de muur gooien", "Bal naar de muur gooien", "Bal opvangen", "Bal naar je borst"] },
  // elbow and nerve
  foreRot: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: 0, hz: 70, ub: 96, fb: 92, rt: 8 }, { x: 80, y: 59, t: -90, foot: [84, 105], ua: 88, fa: 0, hz: 70, ub: 96, fb: 92, rt: 172 },
    { front: true, view: "f", vb: "36 -2 88 70", top: J => { const v = dmDir(-J.P.rt), e = dmAdd(J.W1, v, 17), n = dmDir(-J.P.rt + 90); return `<path d="M${dmPt(dmAdd(J.W1, v, -4))}L${dmPt(e)}" class="dm-stick"/><path d="M${dmPt(dmAdd(e, n, 5))}L${dmPt(dmAdd(e, n, -5))}" stroke-width="5" class="dm-head"/>`; }, grip: true, ax: J => [dmDir(-J.P.rt).concat(.01), null],
      hl: ["fa"], ph: ["Naar handpalm onder draaien", "Naar handpalm boven draaien"], tm: [2, 2] }),
  nerveArm: dmPair({ x: 80, y: 59, t: -90, foot: [84, 105], n: -18, ua: 2, fa: 0, hw: -8, ub: 96, fb: 92 }, { x: 80, y: 59, t: -90, foot: [84, 105], n: 24, ua: 2, fa: 0, hw: 74, ub: 96, fb: 92 },
    { front: true, view: "f", hl: ["fa"], ph: ["Pols strekken, hoofd naar je arm", "Pols los, hoofd naar de andere kant"], tm: [1.5, 1.5] }),
});
