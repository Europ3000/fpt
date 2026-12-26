// ---------- the gym: floor, shadows and gear ----------
// Gear has depth too: boxes with a top and a side, bars that run from the far hand to the near one, tubes and plates with light.

// The room: a wall, the floor with its tile lines, and soft shadows under everything that is on or above the floor.
const DM_WALL_Y = 97;
function dmRoom(front){
  const id = "dg" + (++dmGid), [dx, dy] = dmDepth, ls = [];
  dmDefs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="dm-fl0"/><stop offset=".5" class="dm-fl1"/></linearGradient>`);
  for (let i = -4; i <= 8; i++){ const x = 80 + (i - 2) * 34; ls.push(front ? `M${x} ${DM_WALL_Y}L${dmF(80 + (x - 80) * 1.55)} 140` : `M${x} ${DM_WALL_Y}L${dmF(x + (140 - DM_WALL_Y) * dx / dy)} 140`); }
  [101.4, 107.2, 115].forEach(y => ls.push(`M-90 ${y}H250`));
  return `<rect x="-90" y="${DM_WALL_Y - 3.4}" width="340" height="3.4" class="dm-skirt"/><rect x="-90" y="${DM_WALL_Y}" width="340" height="44" fill="url(#${id})"/><path d="${ls.join("")}" class="dm-tile"/><line x1="-90" y1="${DM_WALL_Y}" x2="250" y2="${DM_WALL_Y}" class="dm-edge"/>`;
}
function dmShadows(J){
  const pts = [["A1", 1], ["A2", 1], ["K1", .9], ["K2", .9], ["W1", .7], ["W2", .7], ["E1", .7], ["H", 1.6], ["S", 1.5], ["head", 1]], xs = [J.H[0], J.A1[0], J.A2[0], J.S[0]], lo = Math.min(...xs), hi = Math.max(...xs), low = Math.max(J.A1[1], J.A2[1], J.H[1], J.K1[1]);
  let s = dmSoft((lo + hi) / 2 + 2, 109.6, Math.min(52, Math.max(17, (hi - lo) / 2 + 13)), 4.2, Math.max(.3, Math.min(.75, 1 - (105 - low) / 40)));
  pts.forEach(([k, w]) => { const p = J[k], h = 106 - p[1]; if (h > 13) return; const o = Math.max(0, 1 - Math.max(0, h - 2) / 11), T = k === "A1" ? J.T1 : k === "A2" ? J.T2 : null, z = J.front ? 0 : /1$/.test(k) ? 1 : /2$/.test(k) ? -1 : 0;
    if (o > .08) s += dmSoft(T ? (p[0] + T[0]) / 2 : p[0] + 1, 109.4 + z * 1.1, (T && !J.front ? 9.5 : 7) * w, 1.9 * Math.sqrt(w), o); });
  return s;
}
// a rubber floor behind the close-ups
const dmFloorPlain = () => { const d = dmDepth; dmDepth = [.34, -.17]; const s = dmRoom(false); dmDepth = d; return s; };

const DG = {
  // light over a flat or round piece of gear
  lit: (shape, c, n, r) => shape + dmFillPath(shape, dmGrad(c, n, r)),
  // a weight plate: thickness along the depth, a groove, a ring and a steel hub
  plate: (p, r = 10, cls = "") => { const b = dmZ(p, 2.4), c = (q, R, k) => dmCirc(q, dmF(R), k), face = c(p, r, "dm-plate");
    return `<g${cls ? ` class="${cls}"` : ""}>` + c(b, r, "dm-plate-e") + dmLimb(b, p, r, r, "dm-plate-e", 1) + face + dmFillPath(c(p, r, ""), dmGrad(p, [.52, .85], r * 1.02)) + c(p, r * .8, "dm-groove") + c(p, r * .4, "dm-groove") + (r > 5 ? c(p, Math.max(1.9, r * .24), "dm-hub") : "") + c(p, Math.max(.8, r * .1), "dm-hole") + "</g>"; },
  // a dumbbell along angle a: hexagonal heads on a steel handle
  db: (p, a = 0) => { const v = dmDir(a), n = dmDir(a + 90), q = (x, y) => dmAdd(dmAdd(p, v, x), n, y), nn = n[0] * dmLamp[0] + n[1] * dmLamp[1] > 0 ? n : [-n[0], -n[1]];
    const h = s => { const pts = [q(s * 3.1, -3.4), q(s * 3.7, -4.1), q(s * 6.9, -4.1), q(s * 7.7, -3.1), q(s * 7.7, 3.1), q(s * 6.9, 4.1), q(s * 3.7, 4.1), q(s * 3.1, 3.4)], o = dmPoly(pts, "dm-iron");
      return o + dmFillPath(o, dmGrad(q(s * 5.4, 0), nn, 4.3)) + `<path d="M${dmPt(q(s * 3.4, -1.7))}L${dmPt(q(s * 7.6, -1.7))}M${dmPt(q(s * 3.4, 1.7))}L${dmPt(q(s * 7.6, 1.7))}" class="dm-facet"/>`; };
    return DG.rod(q(-4, 0), q(4, 0), 1.7) + h(1) + h(-1); },
  // the same in three dimensions, along axis u = [x, y, z] (z towards you): what is behind the hand and what is in front of it
  db3: (p, u) => { const D = dmDepth, U = dmUnit3(u), a = dmUnit3(dmCross(U, Math.abs(U[1]) < .8 ? [0, 1, 0] : [1, 0, 0])), b = dmCross(U, a);
    const at = (l, x, y) => { const q = [0, 1, 2].map(i => U[i] * l + a[i] * x + b[i] * y); return [p[0] + q[0] - D[0] * q[2], p[1] + q[1] - D[1] * q[2]]; };
    const hex = (l, r) => [0, 1, 2, 3, 4, 5].map(i => at(l, r * Math.cos(i * Math.PI / 3), r * Math.sin(i * Math.PI / 3)));
    const head = s => { const o = dmPoly(dmHull(hex(s * 3.2, 3.8).concat(hex(s * 3.8, 4.4), hex(s * 6.9, 4.4), hex(s * 7.6, 3.6))), "dm-iron"), c = at(s * 5.4, 0, 0), v = dmDir(dmAng(at(0, 0, 0), at(5, 0, .01)) + 90), n = v[0] * dmLamp[0] + v[1] * dmLamp[1] > 0 ? v : [-v[0], -v[1]];
      const f = Math.sign(U[2]) === s || !U[2] ? s * 7.6 : s * 3.2; return o + dmFillPath(o, dmGrad(c, n, 4.8)) + dmPoly(hex(f, 3.6), "dm-facet") + (Math.abs(U[2]) > .45 && f === s * 7.6 ? dmFillPath(dmPoly(hex(f, 3.6), ""), 'fill="#fff" opacity=".09"') : ""); };
    const w = U[2] > 0 ? 1 : -1; return [head(-w) + DG.rod(at(-4, 0, 0), at(4, 0, 0), 1.7), head(w)]; },
  // a plate on a bar along angle a: you see its edge and a bit of the side
  disc: (p, a, r = 10, w = 3.2) => { const v = dmDir(a), n = dmDir(a + 90), D = dmDepth, el = (o, R) => Array.from({ length: 28 }, (_, i) => { const t = i * Math.PI / 14, y = R * Math.sin(t), z = R * Math.cos(t); return [p[0] + v[0] * o + n[0] * y + D[0] * z, p[1] + v[1] * o + n[1] * y + D[1] * z]; });
    const s = v[0] * D[0] + v[1] * D[1] > 0 ? w / 2 : -w / 2, b = dmPoly(dmHull(el(-w / 2, r).concat(el(w / 2, r))), "dm-plate-e"), f = dmPoly(el(s, r), "dm-plate"); return b + dmFillPath(b, dmGrad(p, n, r)) + f + dmFillPath(f, dmGrad(p, n, r)) + dmPoly(el(s, r * .4), "dm-groove"); },
  // a kettlebell hanging from the hand along angle a
  kb: (p, a = 90) => { const v = dmDir(a), n = dmDir(a + 90), c = dmAdd(p, v, 8.6), q = (x, y) => dmAdd(dmAdd(p, n, x), v, y);
    const o = dmSmooth([q(-3.2, 4.4), q(-5.9, 7.6), q(-5.4, 12), q(-2.8, 14), q(2.8, 14), q(5.4, 12), q(5.9, 7.6), q(3.2, 4.4)], "dm-iron");
    return `<path d="M${dmPt(q(-3.1, 5.6))}C${dmPt(q(-4.6, -1.8))} ${dmPt(q(4.6, -1.8))} ${dmPt(q(3.1, 5.6))}" class="dm-khandle"/>` + o + dmFillPath(o, dmBallGrad(c, 6.4)) + dmCirc(c, 2.5, "dm-groove"); },
  ball: (p, r = 7) => dmCirc(p, dmF(r), "dm-plate") + `<path d="M${dmPt([p[0] - r * .94, p[1] - r * .3])}Q${dmPt([p[0], p[1] + r * .5])} ${dmPt([p[0] + r * .94, p[1] - r * .3])}" class="dm-groove"/>` + dmFillPath(dmCirc(p, dmF(r), ""), dmBallGrad(p, r)),
  // a thin steel bar from a to b
  rod: (a, b, w = 2) => { const v = dmDir(dmAng(a, b)), n = [-v[1], v[0]], s = n[0] * dmLamp[0] + n[1] * dmLamp[1] > 0 ? 1 : -1, L = (o, k, c) => `<path d="M${dmPt(dmAdd(a, n, o))}L${dmPt(dmAdd(b, n, o))}" stroke-width="${dmF(k)}" class="${c}"/>`;
    return L(0, w, "dm-steel-d") + L(s * w * .1, w * .62, "dm-steel") + L(s * w * .2, w * .22, "dm-steel-l"); },
  // a barbell seen from the front: the bar through both hands, plates on edge at the ends
  barFront: (a, b, r = 10) => { const y = (a[1] + b[1]) / 2, x1 = Math.min(a[0], b[0]) - 17, x2 = Math.max(a[0], b[0]) + 17;
    const pl = (x, R, w = 3.4) => { const o = `<rect x="${dmF(x - w / 2)}" y="${dmF(y - R)}" width="${w}" height="${2 * R}" rx="1.3" class="dm-plate"/>`; return o + dmFillPath(o, dmGrad([x, y], [0, 1], R)); };
    return DG.rod([x1 - 8, y], [x2 + 8, y], 1.9) + pl(x1 - 3.9, r * .82) + pl(x1, r) + pl(x2 + 3.9, r * .82) + pl(x2, r) + pl(x1 + 2.6, 2, 1.8) + pl(x2 - 2.6, 2, 1.8); },
  sleeve: p => dmCirc(p, 1.5, "dm-sleeve"),
  handle: p => dmCirc(p, 2.5, "dm-handle") + dmFillPath(dmCirc(p, 2.5, ""), dmBallGrad(p, 2.5)),
  // a D-handle on a cable: the grip in the hand (u: the way it runs), two straps and the ring they hang from
  dgrip: (p, to, u = [0, -1]) => { const a = dmAdd(p, u, 3.6), b = dmAdd(p, u, -3.6), r = dmAdd(p, dmDir(dmAng(p, to)), 8.5); return `<path d="M${dmPt(a)}L${dmPt(r)}L${dmPt(b)}" class="dm-strap"/>` + dmCirc(r, 1, "dm-hub") + DG.rod(a, b, 2.3); },
  // an elastic band through a few points
  band: (...p) => `<path d="M${p.map(dmPt).join("L")}" class="dm-band"/>`,
  // a padded roller across both legs
  roller: (p, r = 3.3, zw = 9) => { const a = dmZ(p, zw), b = dmZ(p, -zw), o = dmLimb(a, b, r, r, "dm-pad", 1), c = dmCirc(b, dmF(r), "dm-pad"); return o + dmFillPath(o, dmGrad(p, [0, 1], r)) + c + dmFillPath(c, dmBallGrad(b, r)) + dmCirc(b, 1, "dm-hub"); },
  // a grip that runs from one hand to the other
  grip: (a, b, over = 3, w = 2.6) => { const v = dmDir(dmAng(b, a)); return DG.rod(dmAdd(a, v, over), dmAdd(b, v, -over), w); },
  wheel: (p, r = 3.6) => dmCirc(p, r, "dm-pulley") + dmFillPath(dmCirc(p, r, ""), dmBallGrad(p, r)) + dmCirc(p, dmF(r * .62), "dm-groove") + dmCirc(p, dmF(r * .22), "dm-hub"),
  cable: (p, a) => `<line x1="${dmF(p[0])}" y1="${dmF(p[1])}" x2="${dmF(a[0])}" y2="${dmF(a[1])}" class="dm-cable"/>` + DG.wheel(a),
  // a frame tube with light on it; a short upright leg stands on the floor twice, near and far
  tube: (x1, y1, x2, y2, w = 3) => {
    const L = (a, b) => (Math.max(a[1], b[1]) > 105 && Math.abs(a[1] - b[1]) > 4 ? dmSoft(a[1] > b[1] ? a[0] : b[0], Math.max(a[1], b[1]) + .6, 5, 1.4, .8) : "") + DG.rod(a, b, w);
    if (Math.abs(x1 - x2) < .1 && y2 >= 107 && y1 > 48 && dmDepth[0]) return L(dmZ([x1, y1], 6.5), dmZ([x2, y2], 6.5)) + L(dmZ([x1, y1], -6.5), dmZ([x2, y2], -6.5));
    return L([x1, y1], [x2, y2]);
  },
  // the column of a cable station: a wide upright with a foot
  tower: (x, z = 0) => { if (z){ const [a, b] = dmZ([0, 0], z); return `<g transform="translate(0 ${dmF(b)})">${DG.tower(x)}</g>`; }
    const o = `<rect x="${dmF(x - 2.4)}" y="-40" width="4.8" height="148.5" class="dm-post"/>`, d = dmZ([0, 0], 6), b = dmPoly([[x - 6, 106.4], [x + 6, 106.4], [x + 6, 109], [x - 6, 109]], "dm-post");
    return dmSoft(x, 109.4, 13, 3, .8) + dmPoly([[x + 2.4 * Math.sign(d[0] || 1), -40], [x + 2.4 * Math.sign(d[0] || 1) + d[0], -40 + d[1]], [x + 2.4 * Math.sign(d[0] || 1) + d[0], 108.5 + d[1]], [x + 2.4 * Math.sign(d[0] || 1), 108.5]], "dm-post-d") + o + dmFillPath(o, dmGrad([x, 40], [1, 0], 3)) + b + dmFillPath(b, dmGrad([x, 107.7], [0, 1], 1.6)); },
  // a padded box: front, top and side; zw is half its depth
  rect: (x, y, w, h, zw = 8, cls = "dm-pad") => {
    const n = p => dmPt(dmZ(p, -zw)), g = p => dmPt(dmZ(p, zw)), r = dmDepth[0] >= 0 ? x + w : x, [fx, fy] = dmZ([x, y], -zw);
    const top = `<path d="M${n([x, y])}L${g([x, y])}L${g([x + w, y])}L${n([x + w, y])}Z" class="${cls} dm-top"/>`, side = dmDepth[0] ? `<path d="M${n([r, y])}L${g([r, y])}L${g([r, y + h])}L${n([r, y + h])}Z" class="${cls} dm-side"/>` : "";
    const o = `<rect x="${dmF(fx)}" y="${dmF(fy)}" width="${dmF(w)}" height="${dmF(h)}" rx="${h < 12 ? 1.4 : .8}" class="${cls}"/>`;
    return (y + h > 104 && h > 5 ? dmSoft(x + w / 2 + 2, 109.8, w / 2 + 9, 4.4, .9) : "") + side + top + o + dmFillPath(o, dmGrad([fx + w / 2, fy + h / 2], [0, 1], h / 2 * 1.3));
  },
  box: (x, y, w, h, zw = 13) => DG.rect(x, y, w, h, zw, "dm-wood"),
  // a thick line: thin ones are bars, thick ones pads that are as wide as the back
  line: (a, b, w = 5, zw = 8) => {
    if (w < 4.5) return DG.rod(a, b, w);
    const v = dmDir(dmAng(a, b)), n = [-v[1], v[0]], A = dmZ(a, -zw), C = dmZ(b, -zw), e = n[0] * dmDepth[0] + n[1] * dmDepth[1] > 0 ? w / 2 : -w / 2;
    const q = p => [dmAdd(dmZ(p, -zw), n, e), dmAdd(dmZ(p, zw), n, e)], [a1, a2] = q(a), [b1, b2] = q(b), o = dmLimb(A, C, w / 2, w / 2, "dm-pad", 1);
    return dmLimb(dmZ(a, zw), dmZ(b, zw), w / 2, w / 2, "dm-pad dm-side", 1) + `<path d="M${dmPt(a1)}L${dmPt(a2)}L${dmPt(b2)}L${dmPt(b1)}Z" class="dm-pad dm-top"/>` + o + dmFillPath(o, dmGrad(dmMix(A, C, .5), n, w / 2));
  },
  bench: (x1, x2, y) => DG.tube(x1 + 6, y + 5, x1 + 6, 108) + DG.tube(x2 - 6, y + 5, x2 - 6, 108) + DG.rect(x1, y, x2 - x1, 5),
  // a pad along the back of the torso (bench, incline bench, chair back)
  back: (J, ext = 6, off = 7.5) => { const b = dmDir(J.t - 90), a = dmAdd(dmAdd(J.H, b, off), dmDir(J.t), -ext), c = dmAdd(dmAdd(J.S, b, off), dmDir(J.t), ext); return DG.line(a, c, 5); },
  // a pull-up bar: it runs in the depth, from an arm on a post
  bar: (x, y) => DG.rod(dmZ([x + 34, y], 17), dmZ([x + 34, 108], 17), 3) + DG.rod(dmZ([x, y], 17), dmZ([x + 34, y], 17), 3) + DG.rod(dmZ([x, y], 20), dmZ([x, y], -20), 2.6),
  // a wall that runs into the depth: you see the side the figure faces
  wall: x => { const n = dmZ([x, 0], -30), g = dmZ([x, 0], 66), fy = 108.5; const c = dmDepth[0] > 0 ? 1 : -1;
    return `<path d="M${dmF(n[0])} -60L${dmF(g[0])} -60L${dmF(g[0])} ${dmF(fy - .17 * 66)}L${dmF(n[0])} ${dmF(fy + .17 * 30)}Z" class="dm-wall"/><path d="M${dmF(n[0])} -60L${dmF(n[0] - c * 60)} -60L${dmF(n[0] - c * 60)} ${dmF(fy + .17 * 30)}L${dmF(n[0])} ${dmF(fy + .17 * 30)}Z" class="dm-wall dm-side"/>`; },
  // a low bar in a rack (inverted row) and a training cone
  rackBar: (x, y) => [15, -15].map(z => DG.rod(dmZ([x - 30, 108], z), dmZ([x - 30, y], z), 3) + DG.rod(dmZ([x - 30, y], z), dmZ([x, y], z), 3)).join("") + DG.rod(dmZ([x, y], 19), dmZ([x, y], -19), 2.6),
  cone: x => { const o = dmPoly([[x - 5.4, 107.6], [x - 1, 92], [x + 1, 92], [x + 5.4, 107.6]], "dm-cone"), b = dmPoly([[x - 7.4, 107.4], [x + 7.4, 107.4], [x + 6.6, 109.4], [x - 6.6, 109.4]], "dm-cone");
    return dmSoft(x + 1, 109.8, 12, 3, .8) + b + o + `<path d="M${x - 3.6} 101.2L${x - 2.3} 96.6H${x + 2.3}L${x + 3.6} 101.2Z" class="dm-cone-w"/>` + dmFillPath(o, dmGrad([x, 100], [1, 0], 4.6)); },
  // parallel bars: they run along the body, one on each side
  dip: (x, y, z) => { const a = dmZ([x - 13, y], z), b = dmZ([x + 17, y], z), g = 108.5 + dmDepth[1] * z; return DG.rod([a[0] + 4, a[1]], [a[0] + 4, g], 2.6) + DG.rod([b[0] - 4, b[1]], [b[0] - 4, g], 2.6) + DG.rod(a, b, 2.8); },
  mat: (x1, x2) => { const a = -13, b = 13, P = (x, z, y = 107.6) => dmPt(dmZ([x, y], z));
    return dmSoft((x1 + x2) / 2, 110.4, (x2 - x1) / 2 + 8, 5, .5) + `<path d="M${P(x1, a)}L${P(x1, b)}L${P(x2, b)}L${P(x2, a)}Z" class="dm-mat"/><path d="M${P(x1, a)}L${P(x2, a)}L${P(x2, a, 109.2)}L${P(x1, a, 109.2)}Z" class="dm-mat dm-side"/>`; },
};
