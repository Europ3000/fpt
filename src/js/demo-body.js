// ---------- the body of the exercise figure ----------
// Poses, hands and shoes come from demo-figure.js. The body is built the way muscles lie on a body:
//   - one silhouette for trunk, neck and arms (dbSil under dbSkin), so an arm grows out of the trunk and has no seam of its own;
//   - the chest runs under the shoulder to the upper arm, the deltoid lies over both: from collarbone and shoulder blade to
//     halfway down the outside of the arm. Both have an end on the trunk and an end on the arm, so they stretch with it;
//   - every muscle is there as soft relief; the ones that work get the colour.
// Shapes are drawn by hand after looking at an anatomical model; nothing is copied from it.
// Limbs: [u along the bone, x across], x +1 = the outside (front and back view) or the front of the body (side view).
// Trunk, front and back: [s from hips (0) to shoulders (1), X from the middle in units]; side view: [s, x -1 back … +1 front].
const DB_PROF = {
  s: { ua: [[0, 3.5, 3.7], [.16, 3.4, 3.8], [.34, 3.1, 3.7], [.54, 3.5, 3.3], [.72, 3, 2.9], [.9, 2.3, 2.6], [1, 2.2, 2.5]],
    fa: [[0, 2.4, 2.5], [.14, 3, 2.7], [.3, 2.9, 2.5], [.55, 2.2, 2], [.8, 1.6, 1.55], [1, 1.45, 1.4]],
    th: [[0, 5.5, 5.9], [.2, 5.9, 5.4], [.45, 5.4, 4.8], [.7, 4.4, 3.9], [.88, 3.6, 3.4], [1, 3.4, 3.1]],
    sh: [[0, 3.1, 3.2], [.14, 2.7, 4], [.3, 2.6, 4.4], [.5, 2.3, 3.3], [.7, 1.9, 2.2], [.86, 1.7, 1.8], [1, 1.7, 1.9]] },
  f: { ua: [[0, 3.1, 3], [.2, 3.1, 3], [.4, 2.9, 3.1], [.6, 2.8, 2.9], [.8, 2.35, 2.4], [1, 2.3, 2.1]],
    fa: [[0, 2.4, 2.1], [.16, 3, 2.5], [.34, 2.8, 2.4], [.6, 2, 1.85], [.84, 1.5, 1.45], [1, 1.45, 1.4]],
    th: [[0, 5.3, 4.9], [.2, 5.3, 4.9], [.45, 4.9, 4.4], [.7, 4, 3.8], [.88, 3.2, 3.6], [1, 3, 3.2]],
    sh: [[0, 2.9, 3], [.14, 3, 3.2], [.3, 3.2, 3.5], [.52, 2.6, 2.8], [.78, 1.8, 1.8], [1, 1.7, 1.75]] },
};
// Muscles of the limbs: [name, outline]. rot: a thigh turned out, so you look at the inside of it.
const DB_LIMB = {
  s: {
    ua: [["tri", [[.1, -.3], [.24, -.9], [.5, -1], [.7, -.88], [.88, -.55], [.72, -.22], [.45, -.12]]], ["bi", [[.2, .5], [.38, .92], [.58, 1], [.8, .85], [.97, .4], [.82, .1], [.55, .02], [.34, .1]]]],
    fa: [["fore", [[.02, -.15], [.14, -.9], [.34, -.97], [.58, -.75], [.8, -.4], [.5, -.05], [.2, .05]]], ["fore", [[-.08, .45], [.1, .92], [.3, .97], [.56, .7], [.78, .35], [.45, .14], [.14, .12]]]],
    th: [["hams", [[.14, -.4], [.32, -.9], [.6, -1], [.84, -.92], [1, -.75], [.82, -.5], [.52, -.3], [.28, -.24]]], ["quads", [[.05, .62], [.22, .97], [.5, 1], [.74, .95], [.92, .62], [.76, .55], [.5, .5], [.24, .42]]],
      ["quads", [[.12, .05], [.28, .36], [.52, .46], [.78, .5], [.92, .25], [.78, -.12], [.52, -.24], [.26, -.16]]]],
    sh: [["calves", [[.42, -.35], [.54, -.72], [.72, -.75], [.88, -.55], [.72, -.25], [.52, -.12]]], ["calves", [[.01, -.5], [.12, -.95], [.3, -1], [.48, -.9], [.6, -.55], [.44, -.22], [.22, -.06], [.06, -.18]]], ["tib", [[.1, .35], [.25, .88], [.5, .84], [.78, .4], [.55, .2], [.3, .14]]]] },
  f: {
    ua: [["tri", [[.34, .72], [.52, 1], [.74, .95], [.88, .72], [.7, .6], [.5, .58]]], ["tri", [[.26, -.72], [.46, -1], [.68, -.95], [.78, -.7], [.6, -.62]]], ["bi", [[.2, 0], [.34, .55], [.54, .72], [.76, .58], [.96, .05], [.8, -.5], [.56, -.72], [.34, -.6]]]],
    fa: [["fore", [[.04, -.05], [.16, -.85], [.36, -.97], [.6, -.75], [.82, -.35], [.5, 0], [.2, .1]]], ["fore", [[-.12, .45], [.08, .97], [.3, 1], [.58, .65], [.8, .3], [.45, .16], [.12, .16]]]],
    th: [["adds", [[.02, -.35], [.08, -.9], [.3, -1], [.56, -.9], [.44, -.5], [.22, -.2]]], ["quads", [[.16, .6], [.36, .98], [.62, 1], [.86, .72], [.74, .42], [.46, .55]]], ["quads", [[.46, -.3], [.6, -.24], [.8, -.1], [.95, -.3], [.9, -.82], [.74, -.92], [.58, -.66]]],
      ["quads", [[.04, .25], [.2, .56], [.46, .58], [.7, .4], [.88, .08], [.7, -.14], [.44, -.24], [.18, -.1]]]],
    rot: [["quads", [[.1, .55], [.3, .98], [.6, 1], [.86, .8], [.96, .45], [.7, .4], [.4, .42]]], ["adds", [[-.02, .1], [.14, .36], [.4, .36], [.66, .26], [.9, .1], [.74, -.2], [.46, -.42], [.16, -.5], [0, -.4]]], ["adds", [[.02, -.5], [.2, -.6], [.5, -.54], [.8, -.32], [.96, -.2], [.9, -.62], [.6, -.92], [.25, -.98], [.05, -.85]]]],
    sh: [["calves", [[.05, -.5], [.18, -.97], [.34, -1], [.56, -.75], [.42, -.55], [.2, -.4]]], ["calves", [[.1, .7], [.24, 1], [.44, .97], [.62, .7], [.4, .66]]], ["tib", [[.08, .2], [.22, .62], [.46, .6], [.76, .15], [.5, .04], [.24, 0]]]] },
  b: {
    ua: [["tri", [[.12, -.25], [.28, -.9], [.52, -1], [.72, -.7], [.62, -.14], [.36, .02]]], ["tri", [[.16, .12], [.3, .8], [.52, 1], [.72, .8], [.66, .32], [.42, .1]]], ["bi", [[.42, -.84], [.56, -1.02], [.8, -1], [.94, -.7], [.72, -.76]]]],
    fa: [["fore", [[.04, -.25], [.2, -.92], [.44, -.9], [.76, -.45], [.42, -.14]]], ["fore", [[-.04, .3], [.14, .97], [.34, 1], [.64, .6], [.82, .22], [.45, .02], [.14, -.08]]]],
    th: [["adds", [[.05, -.5], [.14, -.97], [.4, -1], [.6, -.86], [.36, -.6]]], ["hams", [[.14, -.08], [.3, -.7], [.6, -.84], [.88, -.86], [1, -.66], [.82, -.3], [.5, -.04]]], ["hams", [[.12, .1], [.3, .68], [.6, .84], [.88, .9], [1, .68], [.82, .32], [.5, .04]]]],
    sh: [["calves", [[.5, -.62], [.62, -.72], [.8, -.5], [.9, 0], [.8, .5], [.6, .7], [.48, .6], [.6, 0]]], ["calves", [[.01, -.1], [.1, -.75], [.28, -1], [.48, -.88], [.56, -.42], [.4, -.05]]], ["calves", [[.01, .1], [.1, .8], [.26, 1], [.44, .85], [.51, .4], [.38, .05]]]] },
};
// Muscles of the trunk. Front and back: one half, drawn on both sides.
const DB_TRUNK = {
  s: [["lowback", [[.5, -.75], [.34, -.55], [.14, -.6], [.03, -.8], [.12, -.98], [.34, -1], [.48, -.98]]], ["lats", [[.84, -.2], [.72, .02], [.56, -.14], [.4, -.42], [.24, -.76], [.4, -.95], [.6, -1], [.76, -.95], [.84, -.6]]],
    ["upback", [[.94, -.35], [.9, -.75], [.8, -.95], [.7, -.8], [.72, -.4], [.84, -.2]]], ["traps", [[1.1, -.6], [1.03, -.82], [.94, -.93], [.8, -.99], [.88, -.72], [.96, -.35], [1.05, -.1]]],
    ["obl", [[.56, .12], [.55, .42], [.4, .5], [.2, .56], [.13, .2], [.2, -.2], [.4, -.24], [.52, -.1]]],
    ["abs", [[.6, .6], [.6, .95], [.5, .98], [.48, .56]]], ["abs", [[.47, .56], [.485, .97], [.38, .98], [.365, .55]]], ["abs", [[.355, .55], [.37, .97], [.26, .97], [.25, .56]]], ["abs", [[.24, .58], [.25, .97], [.1, .96], [.1, .6]]],
    ["chest", [[.985, .4], [.95, .74], [.86, .95], [.74, 1], [.64, .96], [.585, .72], [.6, .42], [.68, .18], [.8, .1], [.92, .16]]]],
  f: [["traps", [[1.14, 3.3], [1.075, 4.7], [1.03, 7.2], [1.01, 8.2], [1.006, 5.6], [1.02, 3.6], [1.07, 2.9]]], ["obl", [[.62, 5], [.6, 7.9], [.5, 7.7], [.38, 7.5], [.24, 7.9], [.13, 7.2], [.16, 4.8], [.3, 4.1], [.46, 4.3]]],
    ["abs", [[.6, .3], [.595, 3.2], [.56, 3.9], [.49, 3.9], [.475, 2.4], [.48, .3]]], ["abs", [[.465, .3], [.46, 2.6], [.475, 3.8], [.38, 3.9], [.37, 2.2], [.37, .3]]], ["abs", [[.36, .3], [.36, 2.4], [.37, 3.8], [.25, 3.6], [.24, 2], [.24, .3]]], ["abs", [[.23, .3], [.235, 2.2], [.24, 3.5], [.1, 2.8], [.02, .3]]]],
  b: [["lats", [[.72, 1.8], [.71, 5], [.72, 8.4], "arm", [.63, 9.8], [.46, 8.1], [.33, 6.4], [.22, 3.8], [.1, .8], [.3, .4], [.55, .4]]], ["upback", [[.88, 5], [.8, 3.4], [.71, 4.4], [.7, 7.4], [.77, 9.6], [.87, 8.2]]],
    ["lowback", [[.48, .35], [.44, 1.7], [.28, 2.7], [.12, 3], [.05, 1.6], [.05, .35]]],
    ["upback", [[1, .3], [1, 5.6], [.965, 8.4], [.89, 5.2], [.8, 3.3], [.64, 1.7], [.5, .3]]], ["traps", [[1.17, .3], [1.15, 2.4], [1.07, 4.6], [1.02, 8.6], [.985, 7.6], [1, 4], [1, .3]]]],
};
// An arm in three dimensions: half widths along the bone, and muscles as [from, to along the bone, middle, half width in degrees round it],
// where 0 is the side the elbow bends to and 90 the outside of the shoulder.
const DB_ROUND = { ua: [[0, 3.75], [.2, 3.7], [.36, 3.3], [.55, 3.05], [.8, 2.45], [1, 2.25]], fa: [[0, 2.3], [.16, 2.8], [.34, 2.65], [.6, 1.95], [.84, 1.5], [1, 1.45]] };
const DB_MUS3 = { ua: { bi: [.3, .97, 0, 50], tri: [.12, .92, 180, 60], rdelt: [-.06, .5, 148, 42], fdelt: [-.06, .5, 36, 44], sdelt: [-.08, .55, 92, 40] }, fa: { fore: [.03, .8, 0, 82] } };
// What works under the shorts: the outside of the hip and the hip flexors.
const DB_HIP = {
  s: { abd: [[.2, -.4], [.2, .1], [.1, .42], [-.05, .34], [-.12, 0], [-.02, -.36], [.1, -.52]], hipflex: [[.17, .5], [.16, .88], [.02, .99], [-.12, .92], [-.13, .52], [.02, .4]] },
  f: { abd: [[.15, 7.2], [.1, 8.9], [0, 9.9], [-.1, 9.6], [-.05, 7.9], [.05, 6.6]], hipflex: [[.12, 3.4], [.1, 6.2], [-.03, 6.8], [-.15, 5.2], [-.1, 3.4], [.02, 2.8]] },
  b: { abd: [[.17, 5], [.13, 8.4], [.02, 9.9], [-.08, 9.5], [-.03, 7.6], [.07, 5.4]] },
};
const dbD = (pts, open) => (open ? dmOpen(pts, "") : dmSmooth(pts, "")).match(/ d="([^"]*)"/)[1];
// a limb: u along the bone, x across it; sg: which side of the picture the limb is on (front and back view)
function dbFrame(a, b, seg, view, sc, sg = 1){
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || .01, d = [dx / L, dy / L], P = DB_PROF[view === "s" ? "s" : "f"][seg], n = [d[1] * sg, -d[0] * sg];
  const r = (u, x) => sc * dmInterp(P, u, x >= 0 ? 1 : 2);
  return { a, b, d, n, L, r, at: (u, x) => dmAdd(dmAdd(a, d, L * u), n, x * r(u, x)) };
}
// the two long edges of a bent limb, without the round ends
function dbEdges(F1, F2, top){
  const all = dmLimbOutline(F1, F2, top), m = all.length - 5, h = all.slice(0, m), inner = Math.sign(F1.n[0] * F2.d[0] + F1.n[1] * F2.d[1]) || 1;
  // the first side holds 6 or 5 points of the upper part, the joint (1 or 3) and 6 or 5 of the lower part
  const n = x => x === inner ? [0, .15, .3, .45, .6].length + 1 + 5 : 6 + 3 + 6, a = h.slice(0, n(1)), b = h.slice(n(1) + 5).reverse();
  return { all, a, b };
}
// evenly spaced points round a hull, for a smooth muscle that follows every pose
function dbRound(pts, n = 16){
  const h = dmHull(pts), L = h.map((p, i) => Math.hypot(p[0] - h[(i + 1) % h.length][0], p[1] - h[(i + 1) % h.length][1])), T = L.reduce((a, b) => a + b, 0), out = [];
  for (let k = 0, i = 0, at = 0; k < n; k++){ const g = T * k / n; while (i < L.length - 1 && at + L[i] < g) at += L[i++]; out.push(dmMix(h[i], h[(i + 1) % h.length], L[i] ? (g - at) / L[i] : 0)); }
  return out;
}
// fibres: lines from end to end between the edges of a muscle given as [u, x]
function dbFibres(poly){
  const us = poly.map(p => p[0]), lo = Math.min(...us), hi = Math.max(...us), span = u => { const xs = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; if ((p[0] - u) * (q[0] - u) <= 0 && p[0] !== q[0]) xs.push(p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0])); }); return [Math.min(...xs), Math.max(...xs)]; };
  return [.27, .5, .73].map(k => [.1, .3, .5, .7, .9].map(e => { const u = lo + (hi - lo) * e, [a, b] = span(u); return [u, a + (b - a) * k]; }));
}
// A foot with its sole against the other one (sitting with the knees out): you look at the toes; the soles meet in the middle.
function dbSoleFoot(A, sg, z){
  const P = ([x, y]) => [A[0] + x * sg * z, A[1] + y * z], S = (p, c) => dmSmooth(p.map(P), c), L = (p, c) => dmOpen(p.map(P), c);
  const o = S([[-6.6, -3.1], [-4.6, -3.7], [-2, -3.1], [.4, -2.6], [1.6, -.8], [1, 1.2], [-1.4, 2.2], [-4, 2.6], [-6.4, 2.2], [-7, -.4]], "dm-shoe");
  return S([[-.4, -2.5], [2.2, -2.7], [3.2, -.7], [2, 1.2], [-.2, 1.3]], "dm-sock") + o + S([[-6.6, -2.7], [-5, -3.2], [-3.9, -1.6], [-3.8, .6], [-4.6, 2.2], [-6.4, 1.9]], "dm-shoe2") + [[-3.2, -3], [-2.2, -2.8], [-1.2, -2.6]].map(([x, y]) => L([[x, y], [x + .5, y + 1.5]], "dm-lace")).join("")
    + dmFillPath(o, dmGrad(P([-2.6, -.4]), [0, 1], 3.3 * z)) + S([[-7.5, -2.8], [-6.6, -3.4], [-6, -1.6], [-6, .8], [-6.4, 2.5], [-7.4, 2.2], [-7.7, -.4]], "dm-sole");
}
// ---------- head and neck ----------
// Points are [x, y] from the middle of the head, y up; side view: x towards the face. The head is 13 high and hangs a bit in front of the
// trunk, on a neck that leans forward; the neck itself is part of the outline of the trunk (dbFigure), so it has no seam.
const DB_FACE = {
  // from the hairline down the profile to the chin, along the jaw and round the skull
  s: [[4.2, 4.3], [5, 2.7], [5.2, 1.6], [4.8, .8], [5.45, -.4], [6.35, -1.45], [5.95, -1.95], [5.15, -2.1], [5.4, -2.75], [5.12, -3.1], [5.28, -3.5], [4.82, -4.05], [5.1, -4.9], [4.5, -5.85], [3, -5.9], [1, -5], [-.8, -3.8], [-2.6, -3], [-4.6, -2.4], [-5.8, -.6], [-6, 1.6], [-5.2, 4.1], [-3, 5.9], [0, 6.5], [2.6, 5.8]],
  sf: [[4.2, 4.3], [5, 2.8], [5.05, 1.7], [4.6, .8], [5.25, -.4], [6.1, -1.3], [5.7, -1.85], [4.95, -2.05], [5.35, -2.7], [4.98, -3.1], [5.2, -3.55], [4.6, -4.1], [4.75, -4.9], [4.1, -5.7], [2.7, -5.6], [.9, -4.7], [-.7, -3.6], [-2.6, -2.9], [-4.5, -2.2], [-5.7, -.5], [-5.9, 1.6], [-5.1, 4.1], [-3, 5.9], [0, 6.5], [2.6, 5.8]],
  f: [[0, 6.5], [2.3, 6], [4, 4.7], [4.75, 2.6], [4.8, .6], [4.6, -1.3], [4.15, -3.1], [3.2, -4.7], [1.8, -5.95], [0, -6.4]],
  ff: [[0, 6.5], [2.3, 6], [3.95, 4.7], [4.65, 2.6], [4.65, .6], [4.4, -1.3], [3.75, -3.1], [2.6, -4.75], [1.35, -5.9], [0, -6.3]],
};
const dbBoth = h => h.concat(h.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
function dbHeadAt(J, view){
  const up = dmDir(J.t + J.n), fw = dmDir(J.t + J.n + 90), sc = dmBody.f ? .95 : 1;
  // lying on your back the head rests in line with the trunk
  const c = view === "s" ? dmAdd(dmAdd(J.head, fw, 1.7 * Math.max(0, Math.min(1, (fw[1] + 1) * 2))), up, dmBody.f ? -1.6 : -1.5) : dmAdd(J.head, up, dmBody.f ? -1.4 : -1);
  return ([x, y]) => dmAdd(dmAdd(c, fw, x * sc), up, y * sc);
}
function dbHead(J, view){
  const f = dmBody.f, L = dbHeadAt(J, view), sid = "dg" + (++dmGid), pts = p => p.map(L), S = (p, c) => dmSmooth(pts(p), c), O = (p, c) => dmOpen(pts(p), c), id = "dg" + (++dmGid), hid = "dg" + (++dmGid), c = L([0, .3]), hl = dmAdd(c, dmLamp, 4.2);
  // soft light: a head is not a shiny ball
  dmDefs.push(`<radialGradient id="${sid}"><stop offset="0" stop-color="#5a2c18"/><stop offset=".45" stop-color="#5a2c18" stop-opacity=".62"/><stop offset="1" stop-color="#5a2c18" stop-opacity="0"/></radialGradient>`, `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${dmF(hl[0])}" cy="${dmF(hl[1])}" r="11.5"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".4" stop-color="#fff" stop-opacity=".04"/><stop offset=".62" stop-color="#5a2c18" stop-opacity=".06"/><stop offset="1" stop-color="#4a2212" stop-opacity=".36"/></radialGradient>`,
    `<radialGradient id="${hid}" gradientUnits="userSpaceOnUse" cx="${dmF(hl[0])}" cy="${dmF(hl[1])}" r="10"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>`);
  const skin = (p, line) => { const o = S(p, line || "dm-fill"); return o + dmFillPath(o, `fill="url(#${id})"`); }, hair = p => { const o = S(p, "dm-hairf"); return o + dmFillPath(o, `fill="url(#${hid})"`); }, strands = list => list.map(l => O(l, "db-strand")).join("");
  const shade = (p, o) => `<path d="${dbD(pts(p))}" fill="url(#${sid})" opacity="${dmF(o * 1.9)}"/>`;
  // a ponytail, thick in the middle and running to a point; lying down it rests on the floor
  const tail = (a, v, len, w) => {
    const sway = Math.sin(performance.now() / 300) * .9, m = dmAdd(dmAdd(a, v, len * .3), [0, 1], len * .22), e = dmAdd(dmAdd(a, v, len * .3), [sway, len]), low = Math.max(0, e[1] - 105.5);
    if (low){ e[1] = 105.5; e[0] += (v[0] < 0 || a[0] < J.S[0] ? -1 : 1) * low * .8; m[1] = Math.min(m[1], 105); }
    const q = u => dmMix(dmMix(a, m, u), dmMix(m, e, u), u), us = [0, .2, .42, .64, .84, 1], wd = [.8, 1.35, 1.6, 1.4, .85, .1], side = sg => us.map((u, i) => { const b = q(Math.min(1, u + .05)), d = q(Math.max(0, u - .05)), l = Math.hypot(b[0] - d[0], b[1] - d[1]) || 1; return dmAdd(q(u), [-(b[1] - d[1]) / l, (b[0] - d[0]) / l], sg * w * wd[i]); });
    const o = dmSmooth(side(1).concat(side(-1).reverse()), "dm-hairf"); return o + dmFillPath(o, `fill="url(#${hid})"`) + dmOpen(us.map(q), "db-strand") + dmOpen(us.slice(0, 5).map((u, i) => dmAdd(q(u), v, w * wd[i] * .45)), "db-strand") + dmCirc(a, .95, "db-tie");
  };
  if (view === "s"){
    const face = f ? DB_FACE.sf : DB_FACE.s, back = dmDir(J.t + J.n - 90);
    let s = f ? tail(L([-5.6, 3]), back, 11, 1.25) : "";
    s += skin(face);
    // cheek, temple and the hollow of the eye
    s += shade([[3.1, 1.3], [4.7, 1.1], [4.9, .3], [4, -.4], [2.9, .1]], .1) + shade([[1, -1.4], [3.6, -2.2], [3.4, -4], [1.4, -4.4], [-.2, -3]], f ? .03 : .055);
    s += O([[5.35, -.5], [5.1, -1.3], [5.05, -1.75], [5.35, -1.95], [5.7, -1.7]], "db-soft") + O([[4.6, -2.1], [4.3, -2.9]], "db-soft");
    // eye: white, iris, lids
    s += S([[3.35, .3], [4.1, .78], [4.62, .5], [4.5, .05], [3.9, 0]], "db-white") + `<g>${dmCirc(L([4.28, .38]), f ? .43 : .4, "dm-eye")}</g>` + O([[3.05, .2], [3.7, .74], [4.35, .85], [4.75, .5]], "db-lid") + O([[3.5, .05], [4.1, -.12], [4.6, .02]], "db-soft") + O([[3.2, .95], [3.9, 1.28], [4.6, 1.15]], "db-soft");
    s += S(f ? [[2.7, 1.55], [3.7, 2.15], [4.9, 1.85], [4.8, 1.65], [3.7, 1.85]] : [[2.6, 1.35], [3.6, 2.05], [5.05, 1.75], [4.95, 1.4], [3.7, 1.6]], "db-browf");
    // lips
    s += S([[4.1, -3.05], [4.75, -2.75], [f ? 5.3 : 5.35, -2.7], [5.1, -3.08]], "db-lipf") + S([[4.2, -3.12], [5.08, -3.14], [5.2, -3.5], [4.8, -3.72]], "db-lipf db-lip2") + O([[4, -3.02], [4.55, -3.12], [5.1, -3.09]], "db-mouth");
    // jaw, softer towards the ear
    s += O(face.slice(13, 16), "db-jaw") + O([[1, -5], [-.4, -4], [-1.1, -2.8]].map(p => f ? [p[0], p[1] + .3] : p), "db-soft");
    const cap = f ? [[4.35, 4.2], [3.6, 5.8], [1, 7], [-2.4, 6.7], [-5.1, 4.9], [-6.4, 2.2], [-6.2, -.2], [-5.2, -1.9], [-4.1, -2], [-3, -.7], [-2.2, .8], [-.6, 1.6], [.3, .6], [.5, -.5], [1, .9], [1.7, 2.4], [3, 3.5]]
      : [[4.5, 4], [4.4, 5.5], [2.8, 6.8], [0, 7.2], [-3, 6.6], [-5.4, 4.7], [-6.4, 2.2], [-6, .3], [-4.4, .9], [-2.4, 1.9], [-.4, 2.3], [.9, 2.4], [1.9, 3], [2.8, 3.8], [3.7, 3.9]];
    // short sides: the skin shows through
    if (!f) s += `<g opacity=".62">${S([[-6.1, .9], [-5.75, -.9], [-4.7, -2.3], [-3.5, -2.1], [-2.8, -.4], [-2, .9], [-.7, 1.2], [-.1, .2], [.2, -1.1], [.75, -1], [1, .8], [1.5, 2.2], [2.2, 3.2], [-1, 3.6], [-4, 2.4]], "db-fade")}</g>`;
    s += hair(cap) + strands(f ? [[[4, 4.4], [1.4, 5.4], [-2.2, 5], [-5.5, 3.2]], [[3, 3.8], [.6, 4.3], [-2.6, 3.9], [-5.6, 2.8]], [[1.6, 2.7], [-.8, 3], [-3.4, 2.7], [-5.6, 2.4]], [[-4.4, -1.4], [-5.2, .6], [-5.7, 2]]]
      : [[[4.2, 4.6], [3.4, 5.8], [1.8, 6.4]], [[3, 4.2], [1.8, 5.4], [-.2, 6.1]], [[1.6, 3.4], [-.2, 4.6], [-2.4, 5.2]], [[-.6, 2.9], [-2.6, 3.6], [-4.4, 3.7]], [[-3, 2.1], [-4.6, 2.3], [-5.6, 1.9]]]);
    // the ear, tilted back a little
    s += skin([[-1.5, 1], [-.5, 1.3], [.1, .7], [0, -.4], [-.35, -1.2], [-.75, -1.9], [-1.25, -1.75], [-1.65, -.8], [-1.95, .1]], "dm-body dm-ear") + O([[-.15, .5], [-.7, .9], [-1.35, .6], [-1.5, -.2], [-1.15, -.9]], "db-soft") + O([[-.35, .1], [-.85, .1], [-.95, -.6], [-.55, -.9]], "db-soft");
    return { out: pts(face), svg: s };
  }
  const half = f ? DB_FACE.ff : DB_FACE.f, face = dbBoth(half), hy = J.P.hy || 0, turn = p => p.map(([x, y]) => [x + hy * 3.2 * (1 - Math.abs(x) / 12), y]);
  const ears = [-1, 1].map(e => { const p = q => q.map(([x, y]) => [e * (x - 2.2 * Math.max(0, hy * e)), y]); return S(p([[4.4, .9], [5.3, 1.1], [5.65, .3], [5.4, -1], [4.95, -2], [4.3, -1.7]]), "dm-body dm-ear") + O(p([[4.85, .5], [5.25, .5], [5.15, -.5], [4.85, -1.1]]), "db-soft"); }).join("");
  if (view === "b"){
    let s = ears + skin(face) + shade([[-3, -3.4], [0, -4], [3, -3.4], [2.4, -5.4], [0, -6], [-2.4, -5.4]], .1);
    if (f) return { out: pts(face), svg: s + hair(dbBoth([[0, 7], [2.7, 6.4], [4.5, 4.8], [5.05, 2.4], [4.8, 0], [4, -2.4], [2.4, -4], [0, -4.4]])) + strands([-3.6, -2.3, -1, 1, 2.3, 3.6].flatMap(x => [[[x * .9, -3], [x * 1.1, -.6], [x * .5, 1.7]], [[x * .8, 6], [x * .8, 4.4], [x * .35, 2.9]]])) + tail(L([0, 2.2]), [0, 0], 13.5, 1.35) };
    s += `<g opacity=".62">${S(dbBoth([[0, 3], [3, 3], [4.75, 2.6], [4.85, .4], [4.4, -1.8], [3.4, -3.7], [1.6, -4.5], [0, -4.4]]), "db-fade")}</g>`;
    return { out: pts(face), svg: s + hair(dbBoth([[0, 7.1], [2.7, 6.5], [4.5, 4.9], [5, 2.7], [4.6, .8], [3.2, -.9], [1.4, -1.7], [0, -1.8]])) + strands([[[.6, 5], [2.2, 4.4], [3.2, 3]], [[.4, 5], [-1.6, 4.6], [-3, 3.2]], [[.6, 4], [1.6, 2.6], [1.8, .8]], [[.2, 4], [-1.4, 2.4], [-1.8, .6]], [[.4, 3.4], [.3, 1.6], [0, -.4]], [[3.4, 2.6], [3.6, 1.2], [3.2, .2]], [[-3.4, 2.6], [-3.6, 1.2], [-3.2, .2]]]) };
  }
  const clipId = "dg" + (++dmGid); dmDefs.push(`<clipPath id="${clipId}"><path d="${dbD(pts(face))}"/></clipPath>`);
  let s = ears + skin(face) + `<g clip-path="url(#${clipId})">`;
  s += shade(turn([[2.6, -.7], [4.5, -.4], [4.1, -3.1], [3, -4.6], [2.3, -2.8]]), .09) + shade(turn([[-2.9, -1.2], [-4.4, -.6], [-4, -3.1], [-3.1, -4.4], [-2.6, -2.8]]), .05);
  [-1, 1].forEach(e => { const p = q => turn(q.map(([x, y]) => [x * e, y]));
    s += shade(p([[.8, 1.2], [2.1, 1.5], [3.3, .9], [3.1, -.1], [2, -.5], [1, 0]]), .1);
    s += S(p([[1.15, .3], [1.75, .72], [2.45, .7], [3, .38], [2.4, .02], [1.7, .02]]), "db-white") + dmCirc(L(p([[2.08, .4]])[0]), f ? .43 : .4, "dm-eye") + O(p([[1.08, .28], [1.7, .8], [2.45, .8], [f ? 3.3 : 3.1, f ? .52 : .36]]), "db-lid") + O(p([[1.4, .02], [2.1, -.16], [2.8, .12]]), "db-soft");
    s += S(p(f ? [[.95, 1.45], [2.2, 2.05], [3.35, 1.55], [2.2, 1.8]] : [[.85, 1.3], [.95, 1.7], [2.3, 2.05], [3.45, 1.45], [2.2, 1.62]]), "db-browf"); });
  // nose: the shaded side of the bridge, the wings and the shadow under the tip
  s += shade(turn([[.45, .6], [.75, -.8], [1.1, -1.8], [.3, -2], [.25, -.6]]), .13) + O(turn([[-1, -1.55], [-1.05, -1.95], [-.6, -2.1]]), "db-soft") + O(turn([[1, -1.55], [1.05, -1.95], [.6, -2.1]]), "db-soft") + O(turn([[-.5, -2.12], [0, -2.32], [.5, -2.12]]), "db-nose");
  const w = f ? 1.35 : 1.45;
  s += S(turn([[-w, -3.5], [-.5, -3.12], [0, -3.22], [.5, -3.12], [w, -3.5], [0, -3.56]]), "db-lipf") + S(turn([[-w + .2, -3.56], [0, -3.62], [w - .2, -3.56], [.6, -4.05], [-.6, -4.05]]), "db-lipf db-lip2") + O(turn([[-w - .1, -3.44], [-.6, -3.55], [0, -3.52], [.6, -3.55], [w + .1, -3.44]]), "db-mouth") + shade(turn([[-.9, -4.4], [0, -4.6], [.9, -4.4], [0, -4.25]]), .16);
  s += "</g>" + O(face.filter(([, y]) => y < -1).sort((a, b) => a[0] - b[0]), "db-jaw");
  if (f) return { out: pts(face), svg: s + hair(dbBoth([[0, 7], [2.5, 6.6], [4.2, 5.2], [4.95, 3], [4.95, .9], [4.55, .8], [4.2, 2.5], [2.9, 3.9], [1.1, 4.7], [0, 5]])) + strands([1, -1].flatMap(e => [[[0, 6.4], [1.6 * e, 5.6], [3.4 * e, 4], [4.5 * e, 2]], [[0, 5.7], [1.4 * e, 5], [3 * e, 3.9], [4.3 * e, 2.6]], [[.3 * e, 6.8], [2.4 * e, 6], [4 * e, 4.6], [4.75 * e, 2.6]]]).concat([[[0, 6.9], [0, 5.1]]])) };
  s += `<g opacity=".62">${[1, -1].map(e => S([[3.4, 4.6], [4.7, 4.2], [5, 2.6], [4.9, .4], [4.6, -.4], [4.45, .8], [4.3, 2.6]].map(([x, y]) => [x * e, y]), "db-fade")).join("")}</g>`;
  s += hair([[-4.75, 2.9], [-4.7, 4.6], [-3.5, 6.3], [-1.2, 7.2], [1.6, 7.2], [3.8, 6.2], [4.8, 4.5], [4.75, 2.9], [4.35, 3.3], [3.7, 4.2], [2.2, 4.7], [.2, 4.6], [-1.6, 4.9], [-3, 4.5], [-4.1, 3.7]]) + strands([[[-2.6, 4.9], [-1.4, 5.9], [.6, 6.5]], [[-.8, 4.9], [.6, 5.7], [2.4, 6]], [[1, 4.8], [2.2, 5.3], [3.6, 5.1]], [[-3.8, 4.4], [-3, 5.5], [-1.6, 6.4]], [[2.8, 4.6], [3.7, 4.6], [4.4, 3.9]]]);
  return { out: pts(face), svg: s };
}
function dbFigure(J, mus, gearBack, gearFront, mid = "", midOver = false){
  const B = dmBody, f = B.f, view = J.front ? (J.view || "f") : "s", k = 1 + (B.w - 1) * .9, DIM = .15, ud = dmDir(J.t);
  const SC = { ua: (f ? .82 : 1) * k, fa: (f ? .84 : 1) * k, th: (f ? 1.02 : 1) * k, sh: (f ? .93 : 1) * k };
  const { GRIP, holds, hand, shoe } = dmEnds(J, k, SC, view);
  // relief: light from the upper left on every muscle, whatever its size
  const rel = "dg" + (++dmGid);
  dmDefs.push(`<radialGradient id="${rel}" cx=".46" cy=".44" r=".62" fx=".34" fy=".26"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity=".07"/><stop offset=".72" stop-color="#5a2c18" stop-opacity=".04"/><stop offset="1" stop-color="#5a2c18" stop-opacity=".26"/></radialGradient>`);
  const lvl = key => mus.p.has(key) ? "dm-m1" : mus.s.has(key) ? "dm-m2" : "", soft = f ? .55 : .9;
  // a muscle: points on the picture, its name and the fibres (also points on the picture)
  const muscle = (pts, key, fib, quiet = 1) => { const c = key && lvl(key), d = dbD(pts);
    return c ? `<path d="${d}" class="${c}"/>` + fib.map(l => dmOpen(l, "dm-fib")).join("") + `<path d="${d}" fill="url(#${rel})"/>` : `<g opacity="${dmF(soft * quiet * (f && key === "abs" ? .6 : 1) * 10) / 10}"><path d="${d}" fill="url(#${rel})" class="db-rel"/></g>`; };
  const within = (pts, inner, more = []) => { if (!inner) return ""; const id = "dg" + (++dmGid); dmDefs.push(`<clipPath id="${id}">${[pts, ...more].map(q => `<path d="${dbD(q)}"/>`).join("")}</clipPath>`); return `<g clip-path="url(#${id})">${inner}</g>`; };
  const onLimb = (F, list) => list.map(([key, poly]) => muscle(poly.map(p => F.at(...p)), key, lvl(key) ? dbFibres(poly).map(l => l.map(p => F.at(...p))) : [])).join("");
  // a limb that points at you is a round shape: the muscle that works is a spot on it
  const hotEnd = (c, R, list) => { const k = list.map(m => lvl(m[0])).filter(Boolean).sort()[0]; return k ? dmCirc(c, dmF(R * .62), k) : ""; };
  const line = (pts, c = "dm-rim") => dmOpen(pts, c), skin = (pts, grad) => { const d = dbD(pts); return `<path d="${d}" class="dm-fill"/>` + (grad ? `<path d="${d}" ${grad}/>` : ""); }, sil = pts => `<path d="${dbD(pts)}" class="db-sil"/>`;
  const gradOf = (F, dim) => dmGrad(F.at(.4, 0), F.n, Math.max(F.r(.4, 1), F.r(.4, -1)), dim);
  // light on a bent limb: both parts have their own, they meet in the line that halves the joint
  const light = (F1, F2, dim, top) => {
    const n = [F1.n[0] + F2.n[0], F1.n[1] + F2.n[1]], l = Math.hypot(n[0], n[1]);
    if (l < .5) return dmFillPath(dmSmooth(dmPart(F1, 0, 1), ""), gradOf(F1, dim)) + dmFillPath(dmSmooth(dmPart(F2, .06, 1, 1, false), ""), gradOf(F2, dim));
    const inner = Math.sign(F1.n[0] * F2.d[0] + F1.n[1] * F2.d[1]) || 1, h = [n[0] / l, n[1] / l], kk = Math.min(1.4, 2 / l), jt = x => dmAdd(F1.b, h, x * (F1.r(1, x) + F2.r(0, x)) / 2 * (x === inner ? kk * .96 : 1.02));
    const us = [0, .15, .3, .45, .6, .72], vs = [.28, .4, .55, .7, .85, 1], N = [jt(1), jt(-1)];
    return dmFillPath(dmPoly(us.map(u => F1.at(u, 1)).concat(N, us.slice().reverse().map(u => F1.at(u, -1)), dmCap(F1, 0, top, -1)), ""), gradOf(F1, dim))
      + dmFillPath(dmPoly([N[0]].concat(vs.map(u => F2.at(u, 1)), dmCap(F2, 1, 1, 1), vs.slice().reverse().map(u => F2.at(u, -1)), [N[1]]), ""), gradOf(F2, dim));
  };
  // ---------- legs ----------
  const shorts = J.P.rot ? .26 : f ? .3 : .42, clothOn = F => { const o = dmSmooth(dmPart(F, -.02, shorts, 1.08, true, false), "dm-cloth"); return o + dmFillPath(o, `fill="url(#${rel})" opacity=".5"`) + dmOpen([F.at(shorts - .035, -1.08), F.at(shorts - .02, 0), F.at(shorts - .035, 1.08)], "dm-hem"); };
  const leg = n => {
    const H = J["H" + n], K = J["K" + n], A = J["A" + n], sg = n === "1" ? 1 : -1, far = !J.front && n === "2", dim = far ? DIM : 0, rot = J.P.rot, M = DB_LIMB[view];
    const F1 = dbFrame(H, K, "th", view, SC.th, J.front ? sg : 1), F2 = dbFrame(K, A, "sh", view, SC.sh, J.front ? sg : 1), end = rot ? dbSoleFoot(A, sg, f ? .92 : 1) : shoe(K, A, J["T" + n], far);
    const short = F => F.L < F.r(.5, 1) * 1.6, shut = J.front && F1.d[0] * F2.d[0] + F1.d[1] * F2.d[1] < -.5;
    // the inside of the thigh lies under the shorts: when it works it shows on top of them, as the glutes do
    const inner = F => rot || !lvl("adds") ? "" : M.th.filter(m => m[0] === "adds").map(([, poly]) => { const q = poly.map(([u, x]) => [u * 1.25, x * .97]); return muscle(q.map(p => F.at(...p)), "adds", dbFibres(q).map(l => l.map(p => F.at(...p)))); }).join("");
    const piece = (F, seg, cl) => {
      if (short(F)){ const c = F.at(.5, 0), R = F.r(.5, 1) + F.L * .3, o = dmCirc(c, dmF(R), cl ? "dm-cloth" : "dm-body"); return o + hotEnd(c, R, M[seg]) + dmFillPath(o, dmBallGrad(c, R, dim)); }
      const o = dmSmooth(dmPart(F, 0, 1), "dm-body"); return o + dmFillPath(o, gradOf(F, dim)) + onLimb(F, M[rot && seg === "th" ? "rot" : seg]) + (cl ? clothOn(F) + inner(F) : "");
    };
    // knees out: the lower legs lie in front of the thighs; else a folded leg shows its thigh
    if (rot) return { back: piece(F1, "th", true), front: piece(F2, "sh") + end };
    if (short(F1) || short(F2) || shut) return { back: piece(F2, "sh") + piece(F1, "th", true) + end, front: "" };
    const o = dmLimbOutline(F1, F2, 1), knee = view === "f" ? [[[-.07, .62], [-.02, .1], [-.07, -.55]], [[.1, .5], [.13, 0], [.1, -.45]]] : view === "s" ? [[[-.06, .5], [.02, .28], [.1, .55]]] : [[[.02, -.6], [.03, 0], [.02, .6]]];
    return { back: dmSmooth(o, "dm-body") + light(F1, F2, dim, 1) + within(o, onLimb(F2, M.sh) + onLimb(F1, M.th)) + (K === A ? "" : knee.map(l => dmOpen(l.map(p => F2.at(...p)), "dm-def")).join("")) + clothOn(F1) + inner(F1) + end, front: "" };
  };
  // ---------- the trunk ----------
  const T = dmTorsoFrame(J), p = T.p, sw = Math.abs((J.S1[0] - J.S2[0]) * p[0] + (J.S1[1] - J.S2[1]) * p[1]) / 2 || 10.2, qx = J.front ? sw / 10.23 : 1, fat = (x, e) => x * (1 + (B.w - 1) * e);   // fat: a heavier build is wider at the waist, less so at hips and ribs
  const at = J.front ? (s, X) => dmAdd(T.ax(s), p, X * qx) : (s, x) => T.at(s, x), hw = J.front ? Math.abs(J.H1[0] - J.H2[0]) / 2 / qx || 6 : 0;
  const lift = n => J.front ? dmAdd(J["S" + n], at(.92, n === "1" ? 10.23 : -10.23), -1) : [0, 0];   // shoulders pulled up
  const Hd = dbHead(J, view), HL = dbHeadAt(J, view), nk = f ? .84 : 1;   // the neck of a woman is slimmer
  const trunk = () => {
    if (!J.front){
      const us = Array.from({ length: 11 }, (_, i) => -.08 + i * .097), fr = T.at(1.005, .68), bk = T.at(1.045, -.86), thr = HL([1.9 * nk, -4.8]), nape = HL([f ? -3.5 : -4.1, -2.5]), fw = dmDir(J.t + 90);
      return us.map(s => T.at(s, 1)).concat([T.at(.96, .86), fr, dmAdd(dmMix(fr, thr, .5), fw, -.25), thr, HL([1, -2]), HL([-3.6, -1]), nape, dmAdd(dmMix(nape, bk, .55), fw, f ? .75 : .5), bk, T.at(.97, -.92)], us.slice().reverse().map(s => T.at(s, -1)), [T.ax(-.14)]);
    }
    const prof = f ? [[-.14, hw + 4.4], [.02, hw + 5.4], [.18, fat(hw + 3.4, .5)], [.4, fat(6.9, 1.25)], [.56, fat(7.7, .9)], [.7, fat(8.8, .45)], [.82, 9.3], [.93, 9.3]] : [[-.14, hw + 4], [.02, hw + 5], [.18, fat(hw + 3.4, .5)], [.38, fat(7.8, 1.15)], [.54, fat(8.5, .9)], [.7, fat(9.6, .45)], [.82, 9.9], [.93, 9.7]];
    // the slope of the trapezius runs up in one hollow curve to behind the ear
    const slope = view === "b" ? f ? [[1.012, 8.7], [1.04, 6.6], [1.08, 4.9], [1.13, 3.85]] : [[1.014, 8.9], [1.048, 7], [1.09, 5.4], [1.135, 4.2]] : f ? [[1.01, 8.7], [1.034, 6.7], [1.068, 5], [1.115, 3.85]] : [[1.012, 8.9], [1.042, 7], [1.08, 5.3], [1.12, 4.15]], half = sg => prof.map(([s, X]) => at(s, X * sg)).concat(slope.map(([s, X], i) => dmAdd(at(s, (i > 1 ? X * (nk + (1 - nk) * (3 - i) * .4) : X) * sg), lift(sg > 0 ? "1" : "2"), [1, .75, .4, .1][i])), [HL([3.15 * nk * sg, -4.6]), HL([3.2 * nk * sg, -2])]);
    return half(1).concat([HL([0, -1])], half(-1).reverse(), [at(-.2, 0)]);
  };
  const tr = trunk(), tGrad = dmGrad(T.ax(.6), p, J.front ? 10 * qx : Math.max(T.r(.7, 1), T.r(.7, -1))), tSkin = pts => { const d = dbD(pts); return `<path d="${d}" class="dm-fill"/><path d="${d}" ${tGrad}/>`; };
  const jaw = pts => `<path d="${dbD(pts)}" fill="#5a2c18" opacity=".13"/>`;
  const neck = () => { const N = (list, q = 1) => list.map(p => muscle(p, "", [], q)).join("");
    if (view === "s") return jaw([HL([4.2, -5.7]), HL([1, -4.8]), HL([-1, -3.4]), HL([-1.7, -4.6]), HL([.4, -6.6]), HL([2.4, -7])]) + N([[HL([-1.5, -2.4]), HL([-.4, -3.6]), dmMix(HL([.6, -4.6]), T.at(1, .6), .5), T.at(1, .62), T.at(1.01, .36), dmMix(HL([-1.8, -4]), T.at(1.01, .2), .5), HL([-2.4, -3])]], .9);
    if (view === "b") return jaw([HL([-3.1, -4]), HL([0, -4.6]), HL([3.1, -4]), HL([2.8, -6.2]), HL([0, -6.6]), HL([-2.8, -6.2])]);
    return jaw([HL([-3.4, -3.8]), HL([0, -5.8]), HL([3.4, -3.8]), HL([3.1, -6]), HL([1.6, -8.1]), HL([-1, -8.1]), HL([-3.1, -6])]) + N([1, -1].map(sg => [HL([3 * nk * sg, -4]), dmMix(HL([2.9 * nk * sg, -5]), at(1, 1.7 * sg), .5), at(1.012, 1.6 * sg), at(.995, .75 * sg), dmMix(HL([1.8 * nk * sg, -5]), at(1, .7 * sg), .55), HL([2.1 * nk * sg, -4.6])]), .9) + dmOpen([at(1.03, -.5), at(1.005, 0), at(1.03, .5)], "db-soft");
  };
  // ---------- arms ----------
  const mkArm = n => {
    const S = J["S" + n], E = J["E" + n], W = J["W" + n], sg = n === "1" ? 1 : -1, far = !J.front && n === "2", w = holds(!far && W === J.W1) ? dmMix(W, E, GRIP * (f ? .88 : 1) / DM_LEN.fa) : W;
    const U = dbFrame(S, E, "ua", view, SC.ua, J.front ? sg : 1), Fo = dbFrame(E, w, "fa", view, SC.fa, J.front ? sg : 1), dim = far ? DIM : 0, X = (s, x) => dmAdd(at(s, x * sg), lift(n));
    const short = F => F.L < F.r(.5, 1) * 1.6, end = short(U) || short(Fo), e = end ? null : dbEdges(U, Fo, .8), M = DB_LIMB[view];
    const up = (E[0] - S[0]) * ud[0] + (E[1] - S[1]) * ud[1], raise = Math.max(0, Math.min(1, (up + 15) / 22));   // 0 hanging, 1 lifted to the side and higher
    // the deltoid: a cap round the joint, tied to the trunk and to the outside of the arm
    const R = 3.95 * SC.ua, C = U.at(.05, 0), arc = [], a1 = Math.atan2(ud[1], ud[0]);
    let delt, parts;
    if (J.front){
      const a2 = Math.atan2(U.n[1], U.n[0]); let da = a2 - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      for (let i = 0; i <= 5; i++) arc.push(dmAdd(C, [Math.cos(a1 + da * i / 5), Math.sin(a1 + da * i / 5)], R * (.86 + .14 * i / 5)));
      const O = view === "b" ? [X(.885, 6), X(.985, 8.6)] : [X(.985, 7), X(.93, 7.3)], tip = U.at(.56, .5);
      delt = dbRound(O.concat(arc, [U.at(.2, 1.14), U.at(.34, 1.08), U.at(.46, .92), tip, U.at(.36, view === "b" ? -.1 : .05), U.at(.2, view === "b" ? -.45 : -.3)]));
      parts = [[O[0], tip], [dmMix(O[0], arc[0], .5), dmMix(tip, U.at(.46, .92), .5)], [arc[1], U.at(.46, .92)]];
    } else {
      const fr = T.at(.955, .34), bk = T.at(.92, -.5), near = q => { const v = [q[0] - S[0], q[1] - S[1]], l = Math.hypot(...v); return l > 5.4 ? dmAdd(S, v, 5.4 / l) : q; }, g = far ? .8 : 1;
      for (let i = 0; i < 10; i++) arc.push(dmAdd(C, dmDir(i * 36), R * .9));
      delt = dbRound((far ? [] : [near(fr), near(bk)]).concat(arc, [dmAdd(S, ud, 3.5 * SC.ua), U.at(.3, .96 * g), U.at(.3, -.96 * g), U.at(.44, .62), U.at(.44, -.62), U.at(.57, .02)]));
      parts = [[near(fr), U.at(.56, .1)], [dmAdd(S, ud, 3), U.at(.56, 0)], [near(bk), U.at(.56, -.1)]];
    }
    const dKeys = view === "s" ? ["fdelt", "sdelt", "rdelt"] : view === "b" ? ["rdelt", "sdelt"] : lvl("rdelt") ? ["fdelt", "sdelt", "rdelt"] : ["fdelt", "sdelt"];
    const dGrad = dmGrad(U.at(.2, 0), U.n, R, dim);
    // three heads: each a strip of the cap; the one that works gets its colour
    const heads = () => {
      const on = dKeys.filter(lvl); if (!on.length) return muscle(delt, "", [], 1);
      const id = "dg" + (++dmGid), tip = U.at(.58, view === "s" ? 0 : .5), top = view === "s" ? dmAdd(S, ud, 4) : C;
      dmDefs.push(`<clipPath id="${id}"><path d="${dbD(delt)}"/></clipPath>`);
      // the lines between the heads run from the top of the shoulder to the point of the muscle
      const far_ = 14, side = view === "s" ? U.n : null;
      const cut = view === "s" ? [[.34, 9], [-.34, .34], [-9, -.34]] : view === "b" ? [[-9, .4], [.4, 9]] : dKeys[2] ? [[-9, .05], [.05, .55], [.55, 9]] : [[-9, .05], [.05, 9]];
      const strip = ([x0, x1]) => { const q = (u, x) => dmAdd(U.at(u, 0), U.n, Math.max(-far_, Math.min(far_, x * R))), a = q(-.45, x0), b = q(-.45, x1), c = q(.2, x1 * 1.05), d = q(.2, x0 * 1.05); return [a, b, c, dmMix(c, tip, Math.abs(x1) > 2 ? .4 : 1), dmMix(d, tip, Math.abs(x0) > 2 ? .4 : 1), d]; };
      const full = `<path d="${dbD(delt)}" `;
      return `<g clip-path="url(#${id})">` + dKeys.map((key, i) => { const c = lvl(key), s = strip(cut[i]); return c ? dmPoly(s, c) : ""; }).join("") + parts.map(([a, b]) => dmOpen([dmMix(a, b, .12), dmAdd(dmMix(a, b, .5), U.n, view === "s" ? 0 : .5), dmMix(a, b, .92)], "dm-fib")).join("") + `</g>` + full + `fill="url(#${rel})" class="db-rel"/>`;
    };
    const deltoid = () => skin(delt, dGrad) + heads();
    const web = J.front ? [X(.56, 7.6), X(.66, 8.9), U.at(.06, -1.25), U.at(.2, -.96), U.at(.1, 0), X(.86, 7)] : null;   // the skin fold of the armpit
    const outline = () => end ? "" : sil(e.all) + sil(delt) + (web && raise > .05 ? sil(web) : "");
    const body = () => {
      if (end){ // a part that points at you
        const ball = (F, seg) => { if (!short(F)){ const o = dmSmooth(dmPart(F, 0, 1), "dm-body"); return o + dmFillPath(o, gradOf(F, dim)) + onLimb(F, M[seg]); } const c = F.at(.5, 0), r = F.r(.5, 1) + F.L * .3, o = dmCirc(c, dmF(r), "dm-body"); return o + hotEnd(c, r, M[seg]) + dmFillPath(o, dmBallGrad(c, r, dim)); };
        return ball(Fo, "fa") + ball(U, "ua");
      }
      return skin(e.all) + light(U, Fo, dim, .8) + within(e.all, onLimb(Fo, M.fa) + onLimb(U, M.ua)) + line(e.a.slice(1)) + line(e.b.slice(1)) + dmOpen(view === "s" ? [Fo.at(-.02, -.9), Fo.at(.03, -.45), Fo.at(-.05, -.2)] : [Fo.at(.02, -.5), Fo.at(.05, 0), Fo.at(.0, .35)], "dm-def");
    };
    // the shadow of the arm on the trunk
    const cast = id => end || raise > .6 ? "" : `<g clip-path="url(#${id})"><g transform="translate(${J.front ? 1.1 : 1.5} 1.3)"><path d="${dbD(e.all)}" class="dm-cast"/></g></g>`;
    return { n, sg, U, Fo, X, web, raise, delt, deltoid, outline, body, cast, far, forward: () => skin(dmPart(Fo, .1, 1, 1, false)) , hand: () => hand(E, W, far) };
  };
  // An arm that comes towards you or goes away from you (J.D: flyes, rotations): upper arm and forearm are swept outlines of round slices,
  // a bit larger when they are closer, with the muscles on the surface in three dimensions, so nothing jumps between long and end-on.
  const mkArm3 = n => {
    const bk = view === "b" ? -1 : 1, sg = n === "1" ? 1 : -1, S = J["S" + n], E = J["E" + n], W0 = J["W" + n], zS = (J.D["S" + n] || 0) * bk, zE = J.D["E" + n] * bk, zW = J.D["W" + n] * bk, g = holds(n === "1") ? GRIP * (f ? .88 : 1) / DM_LEN.fa : 0, w = dmMix(W0, E, g), zw = zW + (zE - zW) * g;
    const du = dmUnit3([E[0] - S[0], E[1] - S[1], zE - zS]), df = dmUnit3([w[0] - E[0], w[1] - E[1], zw - zE]);
    // A: the side the elbow bends to (the biceps), B: from there round over the outside of the shoulder
    const kk = dmDot3(du, df), A = dmUnit3(dmV3(dmV3(df, du, -kk), dmV3([0, 0, bk], du, -du[2] * bk), .12)), B = dmCross(du, A).map(x => x * sg * bk), Af = dmUnit3(dmV3(A, df, -dmDot3(A, df))), Bf = dmCross(df, Af);
    const rf = [ud[0] * .35, ud[1] * .35, bk], Ad = dmUnit3(dmV3(rf, du, -dmDot3(rf, du))), Bd = dmCross(du, Ad).map(x => x * sg * bk);
    const seg = (a, b, za, zb, key, A, B) => {
      const rr = u => dmInterp(DB_ROUND[key], u, 1) * SC[key] * dmNear(za + (zb - za) * u), at = u => dmMix(a, b, u), pts = [];
      for (let j = 0; j <= 8; j++){ const u = j / 8, c = at(u), r = rr(u); for (let t = 0; t < 20; t++) pts.push(dmAdd(c, dmDir(t * 18), r)); }
      const hull = dmHull(pts), d = `M${hull.map(dmPt).join("L")}Z`, L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.max(0, Math.min(1, 1.25 - L / 9)), nn = L > .05 ? [-(b[1] - a[1]) / L, (b[0] - a[0]) / L] : [1, 0], m = at(.42), R = Math.max(rr(.2), rr(.45));
      let mu = "";
      Object.entries(DB_MUS3[key]).forEach(([name, [u0, u1, c, h]]) => {
        const dl = /delt$/.test(name); if (name === "rdelt" && bk > 0 && lvl(name)){ c = 130; h = 90; }   // its edge is what you see from the front
        if (dl && key === "ua"){ A = Ad; B = Bd; }   // the shoulder does not turn along with the elbow
        const see = Math.atan2(B[2], A[2]) * 180 / Math.PI, up = [], lo = [], fb = [[], [], []];
        for (let j = 0; j <= 10; j++){
          const t = j / 10, u = u0 + (u1 - u0) * t, w = h * Math.pow(Math.sin(Math.PI * t), .55) + .5, off = ((c - see) % 360 + 540) % 360 - 180, x0 = Math.max(off - w, -86), x1 = Math.min(off + w, 86);
          if (x1 <= x0) continue;
          const P = x => { const f = (see + x) * Math.PI / 180, r = rr(Math.max(0, Math.min(1, u))) * .97, o = at(u); return [o[0] + r * (Math.cos(f) * A[0] + Math.sin(f) * B[0]), o[1] + r * (Math.cos(f) * A[1] + Math.sin(f) * B[1])]; };
          up.push(P(x0)); lo.push(P(x1)); [.29, .5, .71].forEach((e, y) => fb[y].push(P(x0 + (x1 - x0) * e)));
        }
        if (up.length > 3) mu += muscle(up.concat(lo.reverse()), name, L > 8 ? fb.map(l => l.slice(1, -1)) : [], 1 - q * .7);
      });
      return { hull, d, L, rr, fill: `<path d="${d}" class="dm-fill"/><path d="${d}" ${dmGrad(m, nn, R)} opacity="${dmF((1 - q) * 10) / 10}"/>` + (q ? `<path d="${d}" ${dmBallGrad(dmMix(m, b, q * .5), R * 1.05)} opacity="${dmF(q * 10) / 10}"/>` : "") + mu };
    };
    const u3 = seg(S, E, zS, zE, "ua", A, B), f3 = seg(E, w, zE, zw, "fa", Af, Bf), X = (s, x) => dmAdd(at(s, x * sg), lift(n));
    // the frame that chest and lats hold on to: x +1 = the outside of the shoulder, also when the arm points at you
    const U = { a: S, b: E, L: u3.L, d: [du[0], du[1]], n: [B[0], B[1]], r: (u, x) => dmInterp(DB_PROF.f.ua, u, x >= 0 ? 1 : 2) * SC.ua, at: (u, x) => dmAdd(dmMix(S, E, u), [B[0], B[1]], x * dmInterp(DB_PROF.f.ua, u, x >= 0 ? 1 : 2) * SC.ua) };
    const up = (E[0] - S[0]) * ud[0] + (E[1] - S[1]) * ud[1], raise = Math.max(0, Math.min(1, (up + 15) / 22)), R = 3.95 * SC.ua;
    const O = view === "b" ? [X(.885, 6), X(.985, 8.6)] : [X(.985, 7), X(.93, 7.3)], cap = dbRound(O.concat(Array.from({ length: 12 }, (_, i) => dmAdd(S, dmDir(i * 30), R * .98)))), web = [X(.56, 7.6), X(.66, 8.9), dmAdd(S, ud, -4), dmAdd(S, p, -sg * 2), X(.86, 7)];
    // where the arm grows out of the trunk it has no outline, unless it points at you
    const Lt = DM_LEN.t * (J.tl || 1), inside = q => { const s = ((q[0] - J.H[0]) * ud[0] + (q[1] - J.H[1]) * ud[1]) / Lt, c = T.ax(s); return s < 1.05 && Math.hypot(q[0] - c[0], q[1] - c[1]) < T.r(s, 1) - .3 || dmInHull(q, dmHull(cap)); };
    const near = Math.max(0, Math.min(1, Math.abs(zE) / 15 - .15)), over = Math.max(0, Math.min(1, Math.abs(zw - zE) / 12 - .2)), faint = (d, o) => o > .04 && d ? `<path d="${d}" class="dm-rim" opacity="${dmF(o * 10) / 10}"/>` : "";
    const edge = (H, ok) => { let a = "", b = ""; H.forEach((q, j) => { const e = H[(j + 1) % H.length], l = `M${dmPt(q)}L${dmPt(e)}`; if (ok(dmMix(q, e, .5))) a += l; else b += l; }); return [a, b]; };
    const [rim, seam] = edge(u3.hull, q => !inside(q)), under = `<path d="${f3.d}" class="db-sil"/>`, skinCap = () => skin(cap, dmGrad(S, p, R));
    const upper = () => skinCap() + u3.fill + `<path d="${rim}" class="dm-rim"/>` + faint(seam, near * .8), fore = () => under + f3.fill + faint(edge(f3.hull, q => dmInHull(q, u3.hull))[0], over);
    return { n, sg, U, X, web, raise, d3: true, outline: () => `<path d="${u3.d}" class="db-sil"/>` + sil(cap), cast: () => "", hand: () => hand(E, W0, false),
      // from the front the forearm comes last; from behind it is on the other side of the body
      before: () => bk < 0 ? hand(E, W0, false) + fore() : "", body: () => "", deltoid: () => bk < 0 ? upper() : "", after: () => bk > 0 ? upper() + fore() + hand(E, W0, false) : "" };
  };
  const d3 = n => J.front && J.D && J.D["W" + n] !== undefined, A1 = (d3("1") ? mkArm3 : mkArm)("1"), A2 = (d3("2") ? mkArm3 : mkArm)("2");
  // the chest: from breastbone and collarbone to the upper arm; its outer end moves with the arm
  const pec = a => {
    const I = a.U.at(.24 - .1 * a.raise, -.35 - .3 * a.raise), I0 = a.X(.79, 9.3), v = [I[0] - I0[0], I[1] - I0[1]], q = (s, x, m = 0) => dmAdd(a.X(s, x), v, m), low = f ? .03 : 0;
    const pts = [q(.985, 1), q(1, 3.4), q(.985, 6.6), a.U.at(.02, .1), I, q(.665, 9, .34), q(.6 - low, 7.4, .1), q(.578 - low, 4.8), q(.605 - low, 1.8), q(.68, .75), q(.84, .6)];
    const fib = [[.95, 1.4], [.86, 1.3], [.77, 1.3], [.69, 1.6]].map(([s, x], i) => [q(s, x), dmAdd(dmMix(q(s, x), I, .5), ud, -.9 + i * -.3), dmMix(q(s, x), I, .88)]);
    const c = lvl("chest");
    return within(tr, tSkin(pts) + muscle(pts, "chest", fib, 1), [a.web, dmPart(a.U, 0, .6)]) + (c ? "" : dmOpen([q(.68, .75), q(.605 - low, 1.8), q(.578 - low, 4.8), q(.6 - low, 7.4, .1), q(.665, 9, .34)], "dm-def"));
  };
  // ---------- skin and muscles of the trunk ----------
  const cloth = (lo, hi, kk) => { const us = Array.from({ length: 9 }, (_, i) => lo + (hi - lo) * i / 8), edge = x => us.map(s => { if (!J.front) return T.at(s, x * kk); const q = dbEdgeX(tr, T.ax(s), [p[0] * x, p[1] * x]); return dmAdd(T.ax(s), p, x * q * kk); }); return edge(1).concat(edge(-1).reverse()); };
  const trunkMus = only => {
    const list = DB_TRUNK[view].filter(([key]) => !only || only.includes(key) && lvl(key)).filter(([key]) => view !== "f" || key !== "traps" || lvl(key)); let s = "";
    if (!J.front) return list.map(([key, poly]) => muscle(poly.map(q => T.at(...q)), key, lvl(key) ? dbFibres(poly).map(l => l.map(q => T.at(...q))) : [], key === "obl" || key === "lowback" ? .6 : 1)).join("");
    list.forEach(([key, poly]) => [A1, A2].forEach(a => {
      // the lats reach the upper arm
      const pull = [0, 1].map(i => (a.U.at(.18, -.9)[i] - a.X(.76, 9.2)[i]) * a.raise), pts = poly.map(q => q === "arm" ? dmAdd(a.X(.76, 9.2), pull) : dmAdd(at(q[0], q[1] * a.sg), pull, q[1] < 7 ? 0 : q[0] > .7 ? .7 : q[0] > .58 ? .3 : 0));
      const fib = key === "lats" ? [[.66, 1.6], [.5, 1.2], [.34, 1.2], [.2, 1.4]].map(([u, x]) => [at(u, x * a.sg), dmAdd(dmMix(at(u, x * a.sg), pts[3], .5), p, a.sg * .8), dmMix(at(u, x * a.sg), pts[3], .9)])
        : key === "upback" || key === "traps" ? [.25, .5, .75].map(e => [dmMix(pts[0], pts[pts.length - 1], e), dmMix(dmMix(pts[1], pts[pts.length - 2], e), dmMix(pts[0], pts[pts.length - 1], e), .2)]) : dbFibres(poly).map(l => l.map(q => at(q[0], q[1] * a.sg)));
      s += muscle(pts, key, lvl(key) ? fib : [], key === "obl" || key === "lowback" ? .6 : 1);
    }));
    return s;
  };
  const both = (pts, c = "dm-def") => [1, -1].map(sg => dmOpen(pts.map(([s, X]) => at(s, X * sg)), c)).join("");
  const trunkLines = () => {
    if (view === "f") return dmOpen([at(.97, 0), at(.8, .1), at(.64, 0)], "dm-def") + dmOpen([at(.6, 0), at(.4, 0), at(.17, 0)], "dm-def") + dmOpen([at(.225, -.35), at(.215, 0), at(.225, .35)], "dm-def dm-bold")
      + both([[.68, 8.7], [.65, 7.7], [.62, 8]]) + both([[.63, 8.6], [.595, 7.5], [.565, 7.9]]);
    if (view === "b") return dmOpen([at(1.1, 0), at(.8, 0), at(.4, 0), at(.17, 0)], "dm-def");
    return "";
  };
  const collar = () => view === "f" ? [A1, A2].map(a => dmOpen([a.X(.985, 1), a.X(1.0, 3.2), a.X(1.0, 5.6), a.X(1.005, 7.6)], "dm-def")).join("") : "";
  const drop = J.front ? Math.max(0, Math.min(1, ["1", "2"].reduce((a, n) => a - ((J["K" + n][0] - J["H" + n][0]) * ud[0] + (J["K" + n][1] - J["H" + n][1]) * ud[1]) / 2, 0) / 20)) : 1;   // 1 standing, 0 sitting with the knees up
  const shortsOn = () => { const o = dmPoly(cloth(J.P.rot ? -.2 : -.13, .16, 1.04), "dm-cloth") + (J.front ? "" : ["1", "2"].map(n => { const F = dbFrame(J["H" + n], J["K" + n], "th", view, SC.th); return -F.d[0] * ud[0] - F.d[1] * ud[1] < .6 ? "" : dmPoly(dmHull([T.at(.03, 1), T.at(-.08, 1), T.at(-.08, -1), F.at(.14, 1.06), F.at(.14, -1.06)]), "dm-cloth"); }).join("")) + (J.front ? dmPoly((h => h.concat(h.slice().reverse().map(([s, X]) => [s, -X])))(J.P.rot ? [[.12, hw + 3.9], [.02, hw + 5.2], [-.12, hw + 5], [-.23, hw + 1], [-.25, 2]] : [[.13, hw + 3.9], [.02, hw + (f ? 5.7 : 5.3)], [-.13, hw + 3.2 + 2.5 * drop], [-.23 - .04 * drop, 5], [-.235 - .015 * drop, .4]]).map(q => at(...q)), "dm-cloth") : ""), w = dmPoly(cloth(.13, .165, 1.05), "db-waist"); return o + dmFillPath(dmPoly(cloth(-.13, .16, 1.04), ""), tGrad + ' opacity=".45"') + w + (view === "f" ? dmOpen([at(.13, .35), at(.07, .9)], "db-cord") + dmOpen([at(.13, -.35), at(.075, -.6)], "db-cord") : ""); };
  const top = () => {
    if (!f) return "";
    // a muscle that works shows on the cloth, as the glutes do on the shorts
    const hot = pts => { const m = view === "f" ? lvl("chest") ? [A2, A1].map(pec).join("") : "" : trunkMus(["chest", "lats", "upback", "traps"]); return m && within(pts, `<g opacity=".6">${m}</g>`); };
    if (!J.front){ const c = cloth(.58, .88, 1.03), o = dmPoly(c, "dm-cloth"); return o + dmFillPath(o, tGrad) + hot(c); }
    // a sports top: a band under the chest, straps over the shoulders
    const h = view === "b" ? [[.6, 9.6], [.74, 9.8], [.86, 6.4], [1.03, 6.6], [1.04, 4.6], [.9, 3], [.84, 1]] : [[.575, 9.4], [.74, 9.6], [.86, 7.7], [1.01, 6.9], [1.03, 5], [.92, 4.4], [.845, 2]], half = sg => h.map(([s, X]) => dmAdd(at(s, X * sg), lift(sg > 0 ? "1" : "2"), s > .9 ? 1 : 0));
    const c = half(1).concat(half(-1).reverse()), o = dmPoly(c, "dm-cloth");
    return within(tr, o + dmFillPath(o, tGrad) + dmOpen([at(.61, -9.4), at(.6, 0), at(.61, 9.4)], "dm-hem") + (view === "f" ? [1, -1].map(sg => `<path d="${dbD([[.8, 1.2], [.83, 4.6], [.76, 8.2], [.66, 7.8], [.63, 4.6], [.67, 1.2]].map(([s, X]) => at(s, X * sg)))}" fill="url(#${rel})" opacity=".55"/>`).join("") : "")) + hot(c);
  };
  const hips = () => ["abd", "hipflex"].filter(key => lvl(key) && (key === "abd" || drop > .9 || mus.p.has(key))).map(key => { const poly = key === "hipflex" && drop <= .9 ? [[.11, 3.6], [.09, 6], [0, 6.2], [-.07, 5], [-.05, 3.6]] : (DB_HIP[view] || {})[key]; if (!poly) return "";
    return (J.front ? [1, -1] : [0]).map(sg => { const q = sg ? ([s, X]) => at(s, (X + (hw - 5)) * sg) : ([s, x]) => T.at(s, x); return muscle(poly.map(q), key, dbFibres(poly).map(l => l.map(q))); }).join(""); }).join("");
  const glutes = () => hips() + gluteMax();
  const gluteMax = () => { if (!lvl("glutes")) return ""; if (view === "s"){ const poly = [[.21, -.74], [.17, -.4], [.05, -.12], [-.07, -.04], [-.15, -.3], [-.17, -.72], [-.09, -1.03], [.05, -1.07], [.16, -.97]]; return muscle(poly.map(q => T.at(...q)), "glutes", dbFibres(poly).map(l => l.map(q => T.at(...q)))); }
    if (view !== "b") return ""; const poly = [[.16, 1], [.13, 4.4], [.04, 7.6], [-.08, 8], [-.17, 5], [-.16, 1.4], [-.04, .5]]; return [1, -1].map(sg => muscle(poly.map(([s, X]) => at(s, X * sg)), "glutes", dbFibres(poly).map(l => l.map(([s, X]) => at(s, X * sg))))).join(""); };
  const clip = () => { const id = "dg" + (++dmGid); dmDefs.push(`<clipPath id="${id}"><path d="${dbD(tr)}"/></clipPath>`); return id; };
  J.fists = () => (J.front && holds(false) ? A2.hand() : "") + (holds(true) ? A1.hand() : "");
  const fist = !J.grip || !gearFront || J.eq === "bb" && !J.front ? () => "" : J.fists;
  let s = gearBack || "";
  if (J.front){
    const arms = [A2, A1], legs = J.P.lb > .5 ? [leg("1"), leg("2")] : [leg("2"), leg("1")], bk = view === "b";   // lb: which leg is behind the other
    // bent far to the side, or sitting with the knees up (lf), the legs are in front
    const lean = Math.abs(J.t + 90) > 80 && !J.P.wf2 || J.P.lf, legsB = legs.map(l => l.back).join("") , legsF = legs.map(l => l.front).join("");
    // seen from behind: an arm that reaches forward or across is on the other side of the body, one on the back is over it
    const where = a => { const S = J["S" + a.n], E = J["E" + a.n], W = J["W" + a.n]; return !bk || a.d3 ? "" : J.hf || Math.hypot(E[0] - S[0], E[1] - S[1]) < 7 || (E[0] - S[0]) * p[0] * a.sg + (E[1] - S[1]) * p[1] * a.sg < -2 ? "front" : dmArmOut(J, S, E, W) ? "out" : "back"; };
    arms.forEach(a => { a.w = where(a); a.over = !bk && !a.d3 && over(a); });
    // seen from the front: an upper arm that crosses the chest, or a forearm in front of it
    function over(a){ const x = (q, r) => ((q[0] - r[0]) * p[0] + (q[1] - r[1]) * p[1]) * a.sg, S = J["S" + a.n], E = J["E" + a.n], W = J["W" + a.n], c = at(.8, 0), h = q => (q[0] - c[0]) * ud[0] + (q[1] - c[1]) * ud[1]; return x(E, S) < -2 || x(W, c) < 8 && h(W) > -9 && h(W) < 9; }
    const the = (t, w) => arms.filter(a => w ? w.includes(a.w) : true).map(t).join("");
    if (bk) s += (gearFront || "") + the(a => a.hand(), ["front", "out"]) + arms.map(a => a.d3 ? a.before() : a.w === "front" ? a.outline() + a.body() : "").join("");
    if (!lean) s += legsB;
    s += the(a => a.w === "front" ? "" : a.outline()) + sil(tr) + sil(Hd.out);
    s += tSkin(tr) + the(a => a.raise > .05 ? tSkin(a.web) : "") + within(tr, trunkMus() + trunkLines() + neck(), arms.filter(a => a.raise > .05).map(a => a.web)) + (bk ? top() : "") + shortsOn() + (lean ? legsB : "") + glutes();
    const id = clip(); s += the(a => a.w === "front" ? "" : a.cast(id));
    s += legsF;
    if (!bk) s += the(a => a.over ? "" : a.body()) + (f && !lvl("chest") ? "" : arms.map(pec).join("")) + (f ? the(a => tSkin([a.X(.98, 5), a.X(1, 8), a.U.at(.1, .2), a.U.at(.22, -.5), a.X(.86, 6.6)])) + top() : "") + collar() + the(a => a.over ? a.body() : "") + the(a => a.deltoid()) + the(a => a.d3 ? "" : a.hand());
    else s += the(a => a.w === "front" ? "" : a.body()) + the(a => a.deltoid()) + the(a => a.hand(), ["back"]);
    s += Hd.svg + (bk ? "" : the(a => a.d3 ? a.after() : ""));
    return s + (bk ? "" : (gearFront || "") + fist()) + (J.overTop || "");
  }
  const far = J.grip && mid ? A2.hand() + (J.midTop || "") : "", g2 = leg("2"), g1 = leg("1");
  s += A2.outline() + A2.body() + A2.deltoid() + A2.hand() + (midOver ? "" : mid + far) + g2.back;
  // hands behind the head: the head lies over the near arm, so the face stays in sight
  const hh = HL([0, 0]), hf = dmDir(J.t + J.n + 90), dh = [J.W1[0] - hh[0], J.W1[1] - hh[1]], behind = !J.grip && Math.hypot(...dh) < 11 && dh[0] * hf[0] + dh[1] * hf[1] < 1.5;
  s += A1.outline() + sil(tr) + sil(Hd.out) + tSkin(tr) + within(tr, trunkMus() + neck()) + (behind ? "" : Hd.svg);
  if (T.turn > .06) s += dmOpen((T.az > 0 ? [.12, .3, .46, .6] : [.02, .25, .5, .75, .98]).map(u => T.at(u, T.az > 0 ? .8 : -.78)), "dm-def");
  s += top() + shortsOn() + g1.back + glutes() + (midOver ? mid : "");
  s += A1.cast(clip()) + A1.body() + A1.deltoid() + A1.hand() + (behind ? sil(Hd.out) + Hd.svg : "");
  return s + (gearFront || "") + fist() + (J.overTop || "");
}
// how far the edge of a closed outline is from c in direction v
function dbEdgeX(pts, c, v){
  let best = 0;
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], e = [b[0] - a[0], b[1] - a[1]], den = v[0] * e[1] - v[1] * e[0]; if (Math.abs(den) < 1e-6) return;
    const w = [a[0] - c[0], a[1] - c[1]], t = (w[0] * e[1] - w[1] * e[0]) / den, u = (w[0] * v[1] - w[1] * v[0]) / den; if (u >= 0 && u <= 1 && t > best) best = t; });
  return best;
}
