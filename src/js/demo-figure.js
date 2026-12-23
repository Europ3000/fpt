// ---------- Exercise demos: an animated figure per movement pattern ----------
// A pose is a hip position, a torso angle and per limb either angles (ua/fa, th/sh) or a target for the
// hand/foot (solved with two-bone IK). Angles in degrees: 0 = right, 90 = down. Side view faces right;
// front view mirrors the far limbs. Patterns move between key poses with a lifting tempo (e.g. 1 s up, 2 s down).
// The figure has depth: near limbs lie a bit to the front, far limbs a bit to the back (dmDepth, dmDeep), and every
// part is lit from one lamp (dmLamp, dmGrad). Extra keys of a pose:
//   n neck, cv bend of the spine, tw twist of shoulders against hips, pt tilt of the pelvis, el shoulders pulled up,
//   as/us/us2/fs/ts/ts2/sl/sl2 arm, upper arm, forearm, thigh, shin seen shorter (they point towards you),
//   hr hand as a spot next to the shoulder, wf/wf2 the same with the elbow free, hw bend of the wrist, hd direction of a hand on the floor,
//   gz/ez/fz depth of hands, elbows, feet, ko how far the knees point out (front), lb which leg is behind, lf legs in front of the body.
const DM_LEN = { t: 32, ua: 19, fa: 18, th: 24, sh: 23 };
const DM_ANG = new Set(["t", "n", "ua", "fa", "ub", "fb", "th", "sh", "tb", "sb", "fd", "fd2", "hz", "hz2"]);
const dmDir = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
const dmAdd = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
function dmIk(root, target, a, b, s){
  const dx = target[0] - root[0], dy = target[1] - root[1], base = Math.atan2(dy, dx);
  const d = Math.min(a + b - .01, Math.max(Math.abs(a - b) + .01, Math.hypot(dx, dy)));
  const al = Math.acos((a * a + d * d - b * b) / (2 * a * d));
  return [[root[0] + a * Math.cos(base + s * al), root[1] + a * Math.sin(base + s * al)], [root[0] + d * Math.cos(base), root[1] + d * Math.sin(base)]];
}
function dmLerp(A, B, u){
  const P = {};
  new Set(Object.keys(A).concat(Object.keys(B))).forEach(k => {
    const a = A[k] !== undefined ? A[k] : B[k], b = B[k] !== undefined ? B[k] : A[k];
    if (Array.isArray(a)) P[k] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    else if (typeof a !== "number") P[k] = u < .5 ? a : b;
    else if (DM_ANG.has(k)){ const d = ((b - a) % 360 + 540) % 360 - 180; P[k] = a + d * u; }
    else P[k] = a + (b - a) * u;
  });
  return P;
}
// The figure follows the profile: a woman for "vrouw", else a man; build (BMI) sets the thickness of torso and limbs
// (w, 0.85–1.25) and height the overall size (k, ±6 %, scaled around the floor so the gear stays in place).
let dmBody = { f: false, w: 1, k: 1 };
function dmBodyFit(){
  const f = sexOf() === "vrouw", cm = (prefs.profile || {}).height, kg = latestBw(), cl = (v, a, b) => Math.min(b, Math.max(a, v));
  const bmi = cm && kg ? kg / Math.pow(cm / 100, 2) : 22.5;
  dmBody = { f, w: cl(1 + (bmi - 22.5) * .04, .85, 1.25), k: cl((cm || (f ? 166 : 178)) / 175, .94, 1.06) };
}
// Solve all joints of a pose.
function dmSolve(P, front){
  const H = [P.x, P.y], t = P.t, tl = P.tl || 1, S = dmAdd(H, dmDir(t), DM_LEN.t * tl), fwd = dmDir(t + 90), down = dmDir(t + 180);
  const J = { H, S, front, t, tl };
  // Without a neck angle of its own the head does not follow the torso all the way: bending forward you keep
  // looking ahead (squat, row), leaning back a little the chin comes forward.
  let n = P.n;
  if (n === undefined){
    const lean = ((t + 90) % 360 + 540) % 360 - 180, cl = v => Math.max(0, Math.min(1, v));
    n = front ? 0 : lean > 0 ? -Math.min(lean * .45, 16) * cl((100 - lean) / 40) : -lean * .4 * cl((50 + lean) / 25);
  }
  J.n = n;
  J.head = dmAdd(S, dmDir(t + n), 12.5);
  const mirA = a => 180 - a, mirP = p => [2 * P.x - p[0], p[1]], B = dmBody;
  const side = front ? [11 * (B.f ? .86 : 1) * (1 + (B.w - 1) * .5), (B.f ? 5.6 : 4.9) * B.w] : [0, 0], perp = dmDir(t + 90);   // shoulder / hip half-widths in front view
  const el = P.el || 0;
  J.S1 = dmAdd(dmAdd(S, perp, side[0]), [0, -el]); J.S2 = dmAdd(dmAdd(S, perp, -side[0]), [0, -el]);
  J.H1 = dmAdd(H, perp, side[1] * (front ? 1 : 0)); J.H2 = dmAdd(H, perp, -side[1] * (front ? 1 : 0));
  if (front){ const sh = s => dmAdd(dmAdd(S, perp, s * side[0] * .93), down, 2.6 - el); J.S1 = sh(1); J.S2 = sh(-1); J.H1 = [H[0] + side[1], H[1] - (P.pt || 0)]; J.H2 = [H[0] - side[1], H[1] + (P.pt || 0)]; }   // pt: the pelvis tilts
  const rel = (r, root) => dmAdd(dmAdd(root, fwd, r[0]), down, r[1]);
  const arm = (root, ua, fa, hand, hr, s, hz, mirror, us = P.us === undefined ? 1 : P.us) => {
    const sc = P.as || 1;
    if (hz !== undefined){        // front view, arm swinging in the horizontal plane (flyes)
      const pr = (a, L) => { const v = dmDir(a); return [v[0] * Math.cos(hz * Math.PI / 180) * L * (mirror ? -1 : 1), v[1] * L]; };
      const e = dmAdd(root, pr(ua, DM_LEN.ua)); return [e, dmAdd(e, pr(fa, DM_LEN.fa))];
    }
    if (hand || hr){ const tg = hand || rel(hr, root); return dmIk(root, tg, DM_LEN.ua * sc, DM_LEN.fa * sc, s); }
    // us: the upper arm seen shorter because it points partly towards you (front view, elbows up and forward)
    const e = dmAdd(root, dmDir(ua), DM_LEN.ua * sc * us); return [e, dmAdd(e, dmDir(fa), DM_LEN.fa * sc * (P.fs || 1))];   // fs: the same for the forearm
  };
  const leg = (root, th, sh, foot, s, ts, sl) => {
    if (foot) return dmIk(root, foot, DM_LEN.th * ts, DM_LEN.sh, s);
    const k = dmAdd(root, dmDir(th), DM_LEN.th * ts); return [k, dmAdd(k, dmDir(sh), DM_LEN.sh * (sl || 1))];   // sl: the shin seen shorter
  };
  const eb = P.eb || 1, kb = P.kb || -1, ts = P.ts || 1;
  [J.E1, J.W1] = arm(J.S1, P.ua, P.fa, P.hand, P.hr, eb, P.hz, false);
  const farArm = P.ub !== undefined || P.hand2 || P.hr2 || P.hz2 !== undefined;
  if (farArm) [J.E2, J.W2] = arm(J.S2, P.ub, P.fb, P.hand2, P.hr2, P.eb2 || eb, P.hz2, front, P.us2);   // us2: the far arm its own
  else if (front && P.hz !== undefined) [J.E2, J.W2] = arm(J.S2, P.ua, P.fa, undefined, undefined, -eb, P.hz, true);
  else if (front) [J.E2, J.W2] = arm(J.S2, P.ua !== undefined ? mirA(P.ua) : undefined, P.fa !== undefined ? mirA(P.fa) : undefined,
    P.hand ? mirP(P.hand) : undefined, P.hr ? [P.hr[0], P.hr[1]] : undefined, -eb, P.hz, true);
  else { J.E2 = J.E1; J.W2 = J.W1; }
  if (front && P.hr && !farArm){ const tg = mirP(rel(P.hr, J.S1)); [J.E2, J.W2] = dmIk(J.S2, tg, DM_LEN.ua, DM_LEN.fa, -eb); }
  // wf: the hand stays at a spot next to the shoulder [forward, down] and the forearm follows the elbow (hand behind the head)
  if (P.wf) J.W1 = rel(P.wf, J.S1);
  if (P.wf2) J.W2 = rel(P.wf2, J.S2);
  [J.K1, J.A1] = leg(J.H1, P.th, P.sh, P.foot, kb, ts, P.sl);
  const farLeg = P.tb !== undefined || P.foot2;
  if (farLeg) [J.K2, J.A2] = leg(J.H2, P.tb, P.sb, P.foot2, P.kb2 || kb, P.ts2 || ts, P.sl2 || P.sl);
  else if (front) [J.K2, J.A2] = leg(J.H2, P.th !== undefined ? mirA(P.th) : undefined, P.sh !== undefined ? mirA(P.sh) : undefined, P.foot ? mirP(P.foot) : undefined, -kb, ts, P.sl);
  else { J.K2 = J.K1; J.A2 = J.A1; }
  // Seen from the front a bent knee comes towards you, it does not fold inwards: a knee that the solver puts on the
  // inside of the line hip–ankle goes back on that line (shortened by perspective). Knees pointing out stay.
  if (front) [["H1", "K1", "A1", P.foot], ["H2", "K2", "A2", farLeg ? P.foot2 : P.foot]].forEach(([h, k, a, ik]) => {
    if (!ik) return;
    const Hh = J[h], K = J[k], A = J[a], v = [A[0] - Hh[0], A[1] - Hh[1]], L2 = v[0] * v[0] + v[1] * v[1] || 1;
    const t = ((K[0] - Hh[0]) * v[0] + (K[1] - Hh[1]) * v[1]) / L2, off = K[0] - (Hh[0] + v[0] * t), lat = Math.sign(Hh[0] - P.x) || 1;
    // the bend itself is depth: with the feet under the hips the knees stay over them, with the feet wide they follow the toes
    const u = DM_LEN.th / (DM_LEN.th + DM_LEN.sh), out = P.ko !== undefined ? P.ko : P.ts ? 1 : Math.max(.12, Math.min(1, (Math.abs(A[0] - Hh[0]) - 3) / 13));
    if (off * lat < 0) J[k] = dmAdd(Hh, v, u);
    else if (P.foot && out < 1) J[k] = dmMix(dmAdd(Hh, v, u), K, out);
  });
  // Feet: fr is the ankle angle (foot against shin: 90 = right angle, 0 = toes pointed along the shin), fd an absolute
  // direction. Without either the foot stands flat when it is on the floor and hangs relaxed in the air. Whatever
  // the pose asks, the ankle stays within its range (-10 to 120), so a foot never turns round.
  const foot = (K, A, fr, fd) => {
    const s = Math.atan2(A[1] - K[1], A[0] - K[0]) * 180 / Math.PI, g = Math.max(0, Math.min(1, (A[1] - 93) / 10));
    let r = fr !== undefined ? fr : fd !== undefined ? s - fd : g * s + (1 - g) * 65;
    r = 55 + Math.max(-65, Math.min(65, ((r - 55) % 360 + 540) % 360 - 180));
    let f = s - r;
    // the toes stop at the floor (as far as the ankle allows)
    if (A[1] + 8 * Math.sin(f * Math.PI / 180) > 107.5 && A[1] < 107.5){
      // turn towards the nearer way out; a foot pointing straight down gives in less, so it never flips sides
      const a = Math.asin((107.5 - A[1]) / 8) * 180 / Math.PI, d = x => ((x - f) % 360 + 540) % 360 - 180;
      const to = Math.abs(d(a)) < Math.abs(d(180 - a)) ? a : 180 - a, w = Math.max(0, Math.min(1, (Math.abs(d(90)) - 15) / 30));
      f += d(to) * w;
      f = s - (55 + Math.max(-65, Math.min(65, ((s - f - 55) % 360 + 540) % 360 - 180)));
    }
    return dmAdd(A, dmDir(f), 8);
  };
  const far2 = P.fr2 !== undefined || P.fd2 !== undefined;
  if (front){ J.T1 = [J.A1[0] + 4, J.A1[1] + 2]; J.T2 = [J.A2[0] - 4, J.A2[1] + 2]; }
  else { J.T1 = foot(J.K1, J.A1, P.fr, P.fd); J.T2 = foot(J.K2, J.A2, far2 ? P.fr2 : P.fr, far2 ? P.fd2 : P.fd); }
  J.cv = P.cv || 0;
  J.P = P;
  return J;
}

// ---------- drawing ----------
const dmF = n => Math.round(n * 10) / 10;
const dmCirc = (p, r, cls) => `<circle cx="${dmF(p[0])}" cy="${dmF(p[1])}" r="${r}" class="${cls}"/>`;
const dmMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const dmPt = p => dmF(p[0]) + " " + dmF(p[1]);
// A limb as a tapered capsule with a muscle bulge: half-width ra at a, rb at b, rounded at both joints.
function dmLimb(a, b, ra, rb, cls, bulge = 1.1){
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < .6) return dmCirc(a, dmF(Math.max(ra, rb)), cls);
  const d = [dx / L, dy / L], n = [-d[1], d[0]], c = (4 * (ra + rb) / 2 * bulge - ra - rb) / 2;
  const P = (p, r, s) => dmAdd(p, n, r * s), C = s => dmAdd(dmAdd(a, d, L * .42), n, c * s);
  return `<path d="M${dmPt(P(a, ra, 1))}Q${dmPt(C(1))} ${dmPt(P(b, rb, 1))}A${dmF(rb)} ${dmF(rb)} 0 0 0 ${dmPt(P(b, rb, -1))}`
    + `Q${dmPt(C(-1))} ${dmPt(P(a, ra, -1))}A${dmF(ra)} ${dmF(ra)} 0 0 0 ${dmPt(P(a, ra, 1))}Z" class="${cls}"/>`;
}
// A smooth closed outline through points (Catmull-Rom as cubic curves).
function dmSmooth(pts, cls){
  const n = pts.length;
  let s = `M${dmPt(pts[0])}`;
  for (let i = 0; i < n; i++){
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    s += `C${dmPt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${dmPt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${dmPt(p2)}`;
  }
  return `<path d="${s}Z" class="${cls}"/>`;
}
// ---------- depth and light ----------
// The figure is flat geometry with depth on top. Side view: the left and right limbs lie in planes in front of and behind
// the middle of the body, and a point z units further away moves by dmDepth × z on the picture, as if you look at it a bit
// from the front (dx > 0) or from behind (dx < 0) and from above. Gear is built with the same shift, so hands stay on bars.
// Every round part gets a gradient across its axis, worked out from one lamp (upper left, in front).
let dmDepth = [.34, -.17], dmLamp = [-.42, -.68, .6], dmDefs = [], dmGid = 0;
const DM_LAMP = [-.42, -.68, .6];
const dmZ = (p, z) => [p[0] + dmDepth[0] * z, p[1] + dmDepth[1] * z];
// light on a round surface: how white or how dark a point is whose surface points in direction (nx, ny, nz)
const dmTone = I => I > .6 ? ["#fff", Math.min(.42, (I - .6) * .95)] : ["#24120c", Math.min(.5, (.6 - I) * .5)];
function dmStops(at, dim){
  return at.map(([o, I]) => { let [c, a] = dmTone(I); if (dim) [c, a] = c === "#fff" ? (a > dim ? [c, a - dim] : ["#24120c", dim - a]) : [c, Math.min(.62, a + dim)];
    return `<stop offset="${o}" stop-color="${c}" stop-opacity="${Math.round(a * 100) / 100}"/>`; }).join("");
}
// a gradient across a round part: centre c, sideways direction n (unit), half-width r; dim: extra shade for the far side
function dmGrad(c, n, r, dim = 0){
  const id = "dg" + (++dmGid), L = dmLamp, a = dmAdd(c, n, -r), b = dmAdd(c, n, r), nl = n[0] * L[0] + n[1] * L[1];
  const at = [-1, -.82, -.5, -.15, .2, .55, .82, 1].map(x => { const I = x * nl + Math.sqrt(1 - x * x) * L[2]; return [Math.round((x + 1) * 50) / 100, I < 0 && Math.abs(x) === 1 ? I + .22 : I]; });   // the shaded edge catches some light back
  dmDefs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${dmF(a[0])}" y1="${dmF(a[1])}" x2="${dmF(b[0])}" y2="${dmF(b[1])}">${dmStops(at, dim)}</linearGradient>`);
  return `fill="url(#${id})"`;
}
// a ball (head, end of a limb that points at you)
function dmBallGrad(c, r, dim = 0){
  const id = "dg" + (++dmGid), f = dmAdd(c, dmLamp, r * .55);
  dmDefs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${dmF(c[0])}" cy="${dmF(c[1])}" r="${dmF(r * 1.08)}" fx="${dmF(f[0])}" fy="${dmF(f[1])}">${dmStops([[0, .98], [.35, .8], [.65, .52], [.88, .1], [1, .2]], dim)}</radialGradient>`);
  return `fill="url(#${id})"`;
}
const dmFillPath = (d, fill) => d.replace(/class="[^"]*"/, fill);   // the same shape with a gradient
// a soft shadow on the floor
function dmSoft(x, y, rx, ry, o = 1){
  const id = "dg" + (++dmGid);
  dmDefs.push(`<radialGradient id="${id}"><stop offset="0" class="dm-sh0"/><stop offset=".45" class="dm-sh1"/><stop offset="1" class="dm-sh2"/></radialGradient>`);
  return `<ellipse cx="${dmF(x)}" cy="${dmF(y)}" rx="${dmF(rx)}" ry="${dmF(ry)}" fill="url(#${id})" opacity="${dmF(o * 10) / 10}"/>`;
}
// Put the limbs of a side view at their depth: the near side in front (z < 0), the far side behind.
function dmDeep(J, pat){
  if (J.front) return J;
  const Q = J.P, one = Q.gz !== undefined ? Q.gz : pat.gz !== undefined ? pat.gz : ["db1", "kb", "ball"].includes(pat.eq) ? 1.8 : null, k = dmBody.f ? .88 : 1, sh = 9.6 * k, hip = 5 * k, w = one === null ? 10.5 * k : one, fz = Q.fz !== undefined ? Q.fz : pat.fz === undefined ? 6 * k : pat.fz, ez = Q.ez !== undefined ? Q.ez : (sh + w) / 2 + 1.5;
  const tw = J.P.tw || 0, mv = (k, x) => { J[k] = [J[k][0] + x, J[k][1]]; };   // tw: shoulders and hips turn against each other (walking, running)
  [[-1, "1"], [1, "2"]].forEach(([s, n]) => {
    J["S" + n] = dmZ(J["S" + n], s * sh); J["E" + n] = dmZ(J["E" + n], s * ez); J["W" + n] = dmZ(J["W" + n], s * w);
    J["H" + n] = dmZ(J["H" + n], s * hip); J["K" + n] = dmZ(J["K" + n], s * (hip + fz) / 2 + s * .5); J["A" + n] = dmZ(J["A" + n], s * fz); J["T" + n] = dmZ(J["T" + n], s * (fz + .8));
    if (tw){ ["S", "E", "W"].forEach(q => mv(q + n, -s * tw)); mv("H" + n, s * tw * .5); mv("K" + n, s * tw * .25); }
  });
  return J;
}
// ---------- the body ----------
// An anatomical figure: every body part is an outline around its bone, with a profile of half-widths along the bone
// ([u 0–1, front, back]; "front" is the anatomical front: biceps, quadriceps, shin, chest). Muscles are shapes in the
// same coordinates (u along the bone, x across: +1 the front edge, -1 the back edge), so they follow every pose.
// The working muscles of the exercise are orange (primary) or light orange (secondary).
const DM_PROF = {
  ua: [[0, 4.5, 4.6], [.16, 4.4, 4.6], [.36, 3.5, 3.9], [.56, 3.5, 3.5], [.8, 3, 2.9], [1, 2.5, 2.5]],
  fa: [[0, 2.6, 2.6], [.18, 3, 2.8], [.45, 2.5, 2.3], [.8, 1.8, 1.8], [1, 1.6, 1.6]],
  th: [[0, 5.5, 5.8], [.2, 5.8, 5.4], [.45, 5.3, 4.9], [.7, 4.5, 4.2], [.9, 3.8, 3.5], [1, 3.4, 3.2]],
  sh: [[0, 3.2, 3.3], [.16, 2.9, 4.2], [.34, 2.7, 4.3], [.58, 2.3, 2.8], [.82, 1.9, 1.9], [1, 1.8, 1.9]],
};
// Torso, side view: [level along the spine, front, back] for a man and a woman.
const DM_TORSO_M = [[-.08, 4.4, 5.4], [.04, 5, 6.6], [.18, 5.2, 6.3], [.34, 5.1, 4.9], [.5, 5.3, 5], [.64, 6, 5.6], [.77, 6.8, 6.1], [.9, 5.9, 5.9], [1, 4.5, 4.7], [1.07, 3, 3.4]];
const DM_TORSO_F = [[-.08, 4.8, 6], [.06, 5.3, 7.4], [.2, 5.5, 7], [.4, 4.4, 4.5], [.55, 4.7, 4.6], [.68, 6.4, 5], [.79, 6.1, 5], [.92, 4.9, 4.9], [1.04, 3.2, 3.6]];
const DM_TORSO_W = [[-.08, 10], [.04, 10], [.22, 8.8], [.42, 8.4], [.6, 9.4], [.78, 10.4], [.92, 9.6], [1, 7], [1.08, 3.4]];   // half the width, for the depth
const dmInterp = (prof, u, col) => {
  if (u <= prof[0][0]) return prof[0][col];
  for (let i = 1; i < prof.length; i++) if (u <= prof[i][0]){ const a = prof[i - 1], b = prof[i], f = (u - a[0]) / (b[0] - a[0]); return a[col] + (b[col] - a[col]) * f; }
  return prof[prof.length - 1][col];
};
// A smooth open line through points.
function dmOpen(pts, cls){
  const n = pts.length, P = i => pts[Math.max(0, Math.min(n - 1, i))];
  let s = `M${dmPt(pts[0])}`;
  for (let i = 0; i < n - 1; i++){
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    s += `C${dmPt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${dmPt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${dmPt(p2)}`;
  }
  return `<path d="${s}" class="${cls}"/>`;
}
// The frame of a limb: at(u, x) is a point on it. In the front view the normal points away from the midline (lateral).
// hd: which side of the bone that is (1 or -1), to give a forearm the same outside as its upper arm: else a bent elbow twists.
function dmFrame(a, b, seg, J, sc, hd){
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || .01, d = [dx / L, dy / L], P = DM_PROF[seg];
  let n = [d[1], -d[0]];
  if (hd) n = [-d[1] * hd, d[0] * hd];
  else if (J.front){
    n = [-d[1], d[0]];
    if (seg === "ua" || seg === "fa"){
      // an arm: the outside is away from the middle of the chest (on top of an arm held out sideways)
      const c = [(J.S[0] + J.H[0]) / 2, J.S[1] + 6], m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]];
      if (n[0] * m[0] + n[1] * m[1] < 0) n = [-n[0], -n[1]];
    }
  }
  const r = (u, x) => sc * (J.front ? (dmInterp(P, u, 1) + dmInterp(P, u, 2)) / 2 : dmInterp(P, u, x >= 0 ? 1 : 2));
  return { a, b, d, n, L, r, at: (u, x) => dmAdd(dmAdd(a, d, L * u), n, x * r(u, x)) };
}
// The frame of the torso, from the hips (s 0) to the shoulders (s 1), bending with the spine.
function dmTorsoFrame(J){
  const B = dmBody, w = 1 + (B.w - 1) * .9, belly = Math.pow(B.w, 1.8), u = dmDir(J.t), p = dmDir(J.t + 90), Lt = DM_LEN.t * (J.tl || 1);
  const ax = s => { const c = Math.max(0, Math.min(1, s)); return dmAdd(dmAdd(J.H, u, Lt * s), p, 2 * c * (1 - c) * (J.cv || 0)); };
  const bel = s => 1 + (belly - 1) * Math.max(0, 1 - Math.abs(s - .42) / .25);
  let r;
  if (J.front){
    const hw = Math.abs(J.H1[0] - J.H2[0]) / 2 || 6, sw = Math.abs(J.S1[0] - J.S2[0]) / 2 / .93 || 11, f = B.f;
    const prof = f ? [[-.14, hw + 5.4], [.04, hw + 5.8], [.22, hw + 3.6], [.42, sw * .66 * belly], [.6, sw * .78], [.78, sw * .86], [.92, sw * .9], [1, sw * .78], [1.08, sw * .4]]
      : [[-.14, hw + 5.2], [.04, hw + 5.4], [.22, hw + 3.4], [.42, sw * .76 * belly], [.6, sw * .86], [.78, sw * .95], [.92, sw * 1], [1, sw * .86], [1.08, sw * .42]];
    r = s => dmInterp(prof.map(([a, v]) => [a, v, v]), s, 1);
  } else {
    const prof = B.f ? DM_TORSO_F : DM_TORSO_M;
    // the chest is an oval: seen a bit from the front or from behind its width counts too
    const air = s => 1 + .03 * (J.P.br || 0) * Math.max(0, 1 - Math.abs(s - .66) / .34);   // breathing
    const turn = Math.abs(dmDepth[0] * p[0] + dmDepth[1] * p[1]) * (B.f ? .88 : 1);
    r = (s, x) => Math.hypot(dmInterp(prof, s, x >= 0 ? 1 : 2) * (x >= 0 ? bel(s) * air(s) : 1), dmInterp(DM_TORSO_W, s, 1) * turn) * w;
  }
  const side = dmDepth[0] * p[0] + dmDepth[1] * p[1];   // > 0: the front of the body is turned towards you
  return { ax, p, r, at: (s, x) => dmAdd(ax(s), p, x * r(s, x)), az: Math.sign(side), turn: J.front ? 0 : Math.abs(side) };
}
// Outline of a body part between u0 and u1, with a round cap where it ends at the joint.
// A round end: points on a half circle around the end of the bone (sg 1: the far end, -1: the near end).
function dmCap(F, u, k, sg){
  const c = F.at(u, 0), rf = F.r(u, 1) * k, rb = F.r(u, -1) * k, rm = (rf + rb) / 2 * .92;
  return [60, 30, 0, -30, -60].map(a => { const r = a > 0 ? rf : rb; return dmAdd(dmAdd(c, F.n, r * Math.sin(a * Math.PI / 180) * sg), F.d, rm * Math.cos(a * Math.PI / 180) * sg); });
}
// One outline for a whole arm or leg (upper and lower part), so elbow and knee bend without a seam: round on the
// outside of the bend, a crease on the inside.
// Front and back view: does the arm hang or reach out to its own side (not across the body, hand not bent inwards)?
function dmArmOut(J, S, E, W){
  const p = dmDir(J.t + 90), x = (a, b) => (a[0] - b[0]) * p[0] + (a[1] - b[1]) * p[1], sd = Math.sign(x(S, J.S)) || 1;   // across the torso, also when it leans
  return x(E, S) * sd > -.5 && x(W, S) * sd > -.5 && x(W, E) * sd > -5;
}
function dmLimbOutline(F1, F2, top = 1){
  const B = F1.b, inner = Math.sign(F1.n[0] * F2.d[0] + F1.n[1] * F2.d[1]) || 1;
  const side = x => {
    const out = [], n1 = [F1.n[0] * x, F1.n[1] * x], n2 = [F2.n[0] * x, F2.n[1] * x], r = (F1.r(1, x) + F2.r(0, x)) / 2, isIn = x === inner;
    [0, .15, .3, .45, .6, .75].forEach(u => { if (!isIn || u <= .7) out.push(F1.at(u, x)); });
    if (isIn){
      const m = [n1[0] + n2[0], n1[1] + n2[1]], ml = Math.hypot(m[0], m[1]);
      if (ml > .5){ const c = ml / 2; out.push(dmAdd(B, [m[0] / ml, m[1] / ml], r * Math.min(1 / c, 1.4) * .96)); }
      else out.push(dmAdd(B, n1, r * .5));
    } else {
      // the outside of the joint: an arc from one normal to the other
      const a1 = Math.atan2(n1[1], n1[0]), a2 = Math.atan2(n2[1], n2[0]); let da = ((a2 - a1) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
      [.12, .5, .88].forEach(t => { const a = a1 + da * t; out.push(dmAdd(B, [Math.cos(a), Math.sin(a)], r * 1.02)); });
    }
    [.25, .4, .55, .7, .85, 1].forEach(u => { if (!isIn || u >= .3) out.push(F2.at(u, x)); });
    return out;
  };
  return side(1).concat(dmCap(F2, 1, 1, 1), side(-1).reverse(), dmCap(F1, 0, top, -1));
}
function dmPart(F, u0, u1, k = 1, cap0 = true, cap1 = true){
  const us = [u0]; for (let u = Math.ceil(u0 * 8) / 8; u < u1; u += 1 / 8) if (u > u0 + .02) us.push(u); us.push(u1);
  const pts = us.map(u => F.at(u, k));
  const cap = (u, sg) => dmCap(F, u, k, sg);
  if (cap1) pts.push(...cap(u1, 1)); else pts.push(F.at(u1, 0));
  us.slice().reverse().forEach(u => pts.push(F.at(u, -k)));
  if (cap0) pts.push(...cap(u0, -1)); else pts.push(F.at(u0, 0));
  return pts;
}
// A muscle: a spindle between u0 and u1 and across from x0 to x1, or an explicit outline of [u, x] points.
function dmSpin(F, m, cls){
  if (typeof m[0] !== "number") return dmSmooth(m.map(([u, x]) => F.at(u, x)), cls);
  const [u0, u1, x0, x1, pw = .55] = m, n = 8, mid = (x0 + x1) / 2, h = (x1 - x0) / 2, pts = [];
  for (let i = 0; i <= n; i++){ const e = Math.pow(Math.sin(Math.PI * i / n), pw); pts.push(F.at(u0 + (u1 - u0) * i / n, mid + h * e)); }
  for (let i = n - 1; i >= 1; i--){ const e = Math.pow(Math.sin(Math.PI * i / n), pw); pts.push(F.at(u0 + (u1 - u0) * i / n, mid - h * e)); }
  return dmSmooth(pts, cls);
}
const dmPoly = (pts, cls) => `<path d="M${pts.map(dmPt).join("L")}Z" class="${cls}"/>`;
const dmMirror = m => typeof m[0] === "number" ? [m[0], m[1], -m[3], -m[2], m[4]] : m.map(([u, x]) => [u, -x]);

// Muscles per body part and view: side (s), front (f) and back (b). In front and back view torso shapes are drawn on
// both sides of the midline; limb shapes use x +1 = lateral.
const DM_MUS = {
  ua: {
    s: { fdelt: [-.12, .42, .04, .96], sdelt: [-.14, .44, -.55, .55], rdelt: [-.12, .4, -.96, -.04], bi: [.3, .93, .02, .95], tri: [.08, .9, -.96, -.04] },
    f: { fdelt: [-.1, .42, -.7, .6], sdelt: [-.1, .42, .2, .96], bi: [.3, .92, -.6, .55] },
    b: { rdelt: [-.1, .42, -.6, .7], sdelt: [-.1, .42, .2, .96], tri: [.08, .9, -.7, .7] } },
  fa: { s: { fore: [.02, .75, -.92, .92] }, f: { fore: [.02, .75, -.9, .9] }, b: { fore: [.02, .75, -.9, .9] } },
  th: {
    s: { quads: [.05, .94, .04, .96], hams: [.1, .9, -.96, -.08] },
    f: { quads: [.06, .93, -.55, .9], adds: [.02, .55, -.98, -.3] },
    b: { hams: [.1, .9, -.75, .8], adds: [.04, .5, -.98, -.45] } },
  sh: {
    s: { calves: [.04, .62, -.96, -.04], tib: [.08, .72, .1, .85] },
    f: { tib: [.08, .72, -.1, .75], calves: [.08, .5, -.98, -.45] },
    b: { calves: [.04, .6, -.88, .88] } },
  t: {
    s: { chest: [.58, .97, .08, .98], abs: [.1, .6, .36, .97], obl: [.14, .58, -.25, .45], lats: [.4, .9, -.92, .1], upback: [.68, .98, -.97, -.42],
      traps: [.82, 1.12, -.95, -.12], lowback: [.04, .5, -.97, -.48], glutes: [-.17, .24, -1.02, -.15], abd: [-.1, .2, -.35, .35], hipflex: [-.14, .12, .3, .96] },
    f: { chest: [[.6, .05], [.66, .7], [.8, .95], [.95, .7], [.93, .1], [.8, .04]], abs: { multi: [[.46, .6, .05, .44, .3], [.31, .44, .05, .45, .3], [.15, .29, .05, .43, .3], [.01, .14, .06, .34, .3]] },
      obl: [.1, .56, .48, .98], lats: [.5, .8, .8, 1.02], traps: [.92, 1.12, .18, .78], hipflex: [-.12, .1, .3, .8], abd: [-.12, .14, .82, 1.04] },
    b: { traps: [[1.12, 0], [1.08, .3], [.98, .86], [.9, .5], [.72, .14], [.5, 0]], upback: [.62, .9, .1, .55], lats: [[.86, .96], [.68, 1], [.45, .74], [.28, .3], [.3, .06], [.52, .14], [.74, .5]],
      lowback: [.06, .46, .05, .32], glutes: [-.2, .16, .03, .98], abd: [-.04, .2, .7, 1.02] } },
};
// Lines that show the shape of the body (muscle borders, knee, spine), drawn on every figure.
const DM_DEF = {
  ua: { s: [[[.06, .97], [.26, .62], [.44, .08], [.26, -.52], [.06, -.97]]], f: [[[.44, -.3], [.34, .2], [.2, .7]]], b: [[[.44, -.3], [.34, .2], [.2, .7]]] },
  th: { s: [[[.18, .3], [.55, .08], [.88, .2]]], f: [[[.2, .5], [.6, .05], [.86, -.25]]], b: [] },
  sh: { s: [[[.1, -.3], [.38, -.25], [.6, -.62]]], f: [[[.1, .4], [.4, .3], [.75, .25]]], b: [[[.08, 0], [.36, 0]]] },
  t: { s: [[[.6, .22], [.58, .7], [.63, .97]]],
    f: [[[.15, 0], [.62, 0]], [[.6, .05], [.6, .5], [.68, .92]], [[.6, -.05], [.6, -.5], [.68, -.92]], [[.46, -.42], [.46, .42]], [[.31, -.42], [.31, .42]]],
    b: [[[.12, 0], [.98, 0]], [[.9, .22], [.7, .26], [.62, .55]], [[.9, -.22], [.7, -.26], [.62, -.55]], [[-.2, 0], [.04, 0]]] },
};
// Muscle names of the exercise lists → shapes.
function dmMuscleKeys(m){
  const g = muscleGroup(m), r = [];
  const map = { "Borst": "chest", "Voorkant schouders": "fdelt", "Zijkant schouders": "sdelt", "Achterkant schouders": "rdelt", "Triceps": "tri", "Biceps": "bi",
    "Onderarmen": "fore", "Lats": "lats", "Bovenrug": "upback", "Trapezius": "traps", "Onderrug": "lowback", "Buikspieren": "abs", "Schuine buikspieren": "obl",
    "Heupbuigers": "hipflex", "Quadriceps": "quads", "Hamstrings": "hams", "Billen": "glutes", "Abductoren": "abd", "Adductoren": "adds", "Kuiten": "calves",
    "Scheenbeen": "tib", "Rotator cuff": "rdelt", "Nek": "traps", "Serratus": "obl", "Voeten en enkels": "sole", "Voetzool": "sole" };
  if (map[g]) r.push(map[g]);
  else if (/^Schouders/.test(g)) r.push("fdelt", "sdelt", "rdelt");
  else if (/rug/i.test(g)) r.push("upback", "lowback");
  else if (/benen/i.test(g)) r.push("quads", "hams", "calves");
  else if (/armen/i.test(g)) r.push("bi", "tri", "fore");
  else if (/grip/i.test(m)) r.push("fore");
  return r;
}
const DM_HL = { t: ["abs"], ua: ["fdelt", "sdelt", "rdelt"], fa: ["fore"], th: ["quads"], sh: ["calves"] };
function dmMuscles(name, pat){
  const M = typeof MUSCLES !== "undefined" && MUSCLES[name], p = new Set(), s = new Set();
  if (M){ M[0].forEach(m => dmMuscleKeys(m).forEach(k => p.add(k))); M[1].forEach(m => dmMuscleKeys(m).forEach(k => { if (!p.has(k)) s.add(k); })); }
  if (!p.size) (pat.hl || []).forEach(h => (DM_HL[h.replace("2", "")] || []).forEach(k => p.add(k)));
  return { p, s };
}
const DM_BACKSIDE = new Set(["rdelt", "tri", "lats", "upback", "traps", "lowback", "glutes", "hams", "calves", "abd"]);
const DM_FRONTSIDE = new Set(["chest", "fdelt", "bi", "abs", "obl", "quads", "adds", "hipflex", "tib"]);
// Front-view patterns that work the back of the body are shown from behind.
const dmView = (pat, mus) => pat.view || (!pat.front ? "s" : [...mus.p].some(k => DM_BACKSIDE.has(k)) && ![...mus.p].some(k => DM_FRONTSIDE.has(k)) ? "b" : "f");

// The head: skull, face in profile, ear and hair (side view); face or back of the head (front and back view).
function dmHead(J, view){
  const h = J.head, up = dmDir(J.t + J.n), fw = dmDir(J.t + J.n + 90), f = dmBody.f, sc = f ? .95 : 1;
  const L = ([x, y]) => dmAdd(dmAdd(h, fw, x * sc), up, y * sc), poly = (pts, cls) => dmSmooth(pts.map(L), cls);
  let s = "";
  const lit = (o, r = 7) => dmFillPath(o, dmBallGrad(L([0, .5]), r));
  if (view === "s"){
    const face = [[-6, 1.6], [-5.2, 4.4], [-2.8, 6.4], [.6, 6.9], [3.8, 5.9], [5.6, 3.6], [6, 1.2], [5.7, .3], [6.8, -1.5], [5.8, -2.3], [6, -3.3], [5.5, -4.3], [5.5, -5.3], [4.2, -6.3], [1.4, -5.4], [-1, -3.8], [-4.6, -2.8], [-6.1, -.6]];
    if (f){
      const a = L([-5.4, 3.4]), sway = Math.sin(performance.now() / 300) * 1.2, back = dmDir(J.t + J.n - 90), c = dmAdd(a, back, 6.5), e = dmAdd(dmAdd(a, back, 4.5), [sway, 10]);
      s += `<path d="M${dmPt(a)}Q${dmPt(c)} ${dmPt(e)}" stroke-width="4" class="dm-hair"/>`;
    }
    const skull = poly(face, "dm-body");
    s += skull;
    s += poly([[-1.9, .9], [-.4, 1.1], [.2, -.6], [-.4, -2.3], [-1.6, -2.4], [-2.2, -.7]], "dm-body dm-ear");
    s += dmCirc(L([4.3, .7]), .55, "dm-eye") + dmOpen([L([3.3, 1.9]), L([4.5, 2.2]), L([5.6, 1.8])], "dm-def");
    s += f ? poly([[5.2, 4.6], [4, 6.7], [.4, 7.8], [-3.4, 7.3], [-6.1, 5], [-7, 1.4], [-6.7, -2], [-5.6, -.4], [-3.4, 1.8], [-1, 2.4], [1.2, 1.6], [1.8, 4.2], [4, 5]], "dm-hairf")
      : poly([[5, 4.9], [4.2, 6.6], [.6, 7.6], [-3.2, 7.1], [-5.8, 4.9], [-6.7, 1.6], [-6.4, -.8], [-5.1, .2], [-3.2, 1.6], [-1, 2.2], [.8, 1.4], [1.5, 3.7], [3.9, 4.7]], "dm-hairf");
    s += dmOpen([[5.4, -4.5], [4.2, -4.6]].map(L), "dm-def") + dmOpen([[2.9, -5.6], [.6, -4.3], [-.9, -2.7]].map(L), "dm-def");
    return s + lit(poly([[-6.4, 1.2], [-5.4, 4.8], [-2.8, 7], [.6, 7.4], [4.1, 6.3], [5.7, 3.6], [6, 1.2], [5.7, .3], [6.8, -1.5], [5.8, -2.3], [6, -3.3], [5.5, -4.3], [5.5, -5.3], [4.2, -6.3], [1.4, -5.4], [-1, -3.8], [-4.6, -2.8], [-6.3, -.8]], ""), 7.6);
  }
  const face = [[0, 6.9], [3.9, 5.6], [5.5, 2.2], [5.3, -1.8], [4.1, -4.6], [2.1, -6.4], [0, -6.9], [-2.1, -6.4], [-4.1, -4.6], [-5.3, -1.8], [-5.5, 2.2], [-3.9, 5.6]];
  if (f) s += poly([[-6.2, 3], [-6.8, -4], [-5.6, -9.6], [-3.6, -8], [3.6, -8], [5.6, -9.6], [6.8, -4], [6.2, 3]], "dm-hairf");
  const hy = J.P.hy || 0, turn = pts => pts.map(([x, y]) => [x + hy * 3.4, y]);   // hy: the head turns to a side (-1 to 1), the ear on that side disappears
  s += [-1, 1].map(e => poly([[5, .8], [6.4, 1.2], [6.6, -1.2], [5.4, -2.8]].map(([x, y]) => [e * (x - 2.2 * Math.max(0, hy * e)), y]), "dm-body dm-ear")).join("");
  const skull = poly(face, "dm-body");
  s += skull;
  if (view === "b") return s + lit(skull) + (o => o + lit(o, 7.8))(poly(f ? [[0, 7.5], [4.4, 6], [6, 2], [5.8, -3], [3.6, -6.4], [0, -6], [-3.6, -6.4], [-5.8, -3], [-6, 2], [-4.4, 6]]
    : [[0, 7.5], [4.4, 6], [6, 2], [5.6, -2.6], [3.4, -4.8], [0, -5], [-3.4, -4.8], [-5.6, -2.6], [-6, 2], [-4.4, 6]], "dm-hairf"));
  s += [-2.1, 2.1].map(x => dmOpen([[x - 1.1 + hy * 3, 1.7], [x + hy * 3, 2.1], [x + 1.1 + hy * 3, 1.7]].map(L), "dm-def")).join("");
  s += dmCirc(L([-2.1 + hy * 3, .3]), .55, "dm-eye") + dmCirc(L([2.1 + hy * 3, .3]), .55, "dm-eye");
  s += dmOpen(turn([[-.4, -.4], [hy, -2.4], [.6, -2.6]]).map(L), "dm-def") + dmOpen(turn([[-1.5, -4.1], [0, -4.4], [1.5, -4.1]]).map(L), "dm-def");
  return s + lit(skull) + (o => o + lit(o, 7.8))(poly(f ? [[0, 7.6], [4.6, 6.2], [6.1, 2.4], [5.2, 1.6], [3.4, 4.6], [0, 4.4], [-3.4, 4.6], [-5.2, 1.6], [-6.1, 2.4], [-4.6, 6.2]]
    : [[0, 7.6], [4.5, 6.1], [5.9, 2.6], [5.1, 2.2], [3.2, 4.8], [0, 5], [-3.2, 4.8], [-5.1, 2.2], [-5.9, 2.6], [-4.5, 6.1]], "dm-hairf"));
}
// The figure: body parts back to front, each with worked muscles, contour lines and light. mid: gear between the far arm
// and the body (or over the body when pat puts it in front of it).
function dmFigure(J, mus, gearBack, gearFront, mid = "", midOver = false){
  const B = dmBody, f = B.f, view = J.front ? (J.view || "f") : "s", k = 1 + (B.w - 1) * .9;
  const SC = { ua: (f ? .84 : 1) * k, fa: (f ? .86 : 1) * k, th: (f ? 1.02 : 1) * k, sh: (f ? .94 : 1) * k };
  const DIM = .15;
  let delts = 1; // 0: leave out the deltoids (drawn later, over the shoulder), 2: only the deltoids
  // the fibres that run along a muscle from end to end
  const fibres = (F, m) => { if (typeof m[0] !== "number") return ""; const [u0, u1, x0, x1] = m, c = (x0 + x1) / 2, h = (x1 - x0) / 2;
    return [-.42, 0, .42].map(q => dmOpen([.1, .3, .5, .7, .9].map(e => F.at(u0 + (u1 - u0) * e, c + h * q * (.45 + .55 * Math.sin(Math.PI * e)))), "dm-fib")).join(""); };
  const muscles = (F, seg) => {
    const M = DM_MUS[seg][view]; let s = "";
    Object.entries(M).forEach(([key, m]) => {
      const dl = /delt$/.test(key); if ((delts === 0 && dl) || (delts === 2 && !dl)) return;
      const lvl = mus.p.has(key) ? "dm-m1" : mus.s.has(key) ? "dm-m2" : ""; if (!lvl) return;
      const one = x => dmSpin(F, x, lvl) + fibres(F, x);
      (m.multi || [m]).forEach(x => { s += one(x); if (seg === "t" && view !== "s") s += one(dmMirror(x)); });
    });
    return s;
  };
  const defs = (F, seg) => ((DM_DEF[seg] || {})[view] || []).map(l => dmOpen(l.map(([u, x]) => F.at(u, x)), "dm-def")).join("");
  // Light on a bent limb: each part has its own gradient, the two meet in the line that halves the joint.
  const light = (F1, F2, dim, top) => {
    const n = [F1.n[0] + F2.n[0], F1.n[1] + F2.n[1]], l = Math.hypot(n[0], n[1]);
    if (l < .5) return dmFillPath(dmSmooth(dmPart(F1, 0, 1), ""), dmGrad(F1.at(.5, 0), F1.n, F1.r(.4, 1), dim)) + dmFillPath(dmSmooth(dmPart(F2, .06, 1, 1, false), ""), dmGrad(F2.at(.5, 0), F2.n, F2.r(.3, 1), dim));
    const inner = Math.sign(F1.n[0] * F2.d[0] + F1.n[1] * F2.d[1]) || 1, h = [n[0] / l, n[1] / l], kk = Math.min(1.4, 2 / l), jt = x => dmAdd(F1.b, h, x * (F1.r(1, x) + F2.r(0, x)) / 2 * (x === inner ? kk * .96 : 1.02));
    const us = [0, .15, .3, .45, .6, .72], vs = [.28, .4, .55, .7, .85, 1], N = [jt(1), jt(-1)];
    const up = us.map(u => F1.at(u, 1)).concat([N[0], N[1]], us.slice().reverse().map(u => F1.at(u, -1)), dmCap(F1, 0, top, -1));
    const lo = [N[0]].concat(vs.map(u => F2.at(u, 1)), dmCap(F2, 1, 1, 1), vs.slice().reverse().map(u => F2.at(u, -1)), [N[1]]);
    return dmFillPath(dmPoly(up, ""), dmGrad(F1.at(.4, 0), F1.n, Math.max(F1.r(.4, 1), F1.r(.4, -1)), dim)) + dmFillPath(dmPoly(lo, ""), dmGrad(F2.at(.35, 0), F2.n, Math.max(F2.r(.3, 1), F2.r(.3, -1)), dim));
  };
  const cloth = (F, u) => dmSmooth(dmPart(F, -.02, u, 1.07, true, false), "dm-cloth");
  const hem = (F, u) => dmOpen([F.at(u, -1.07), F.at(u + .012, 0), F.at(u, 1.07)], "dm-hem");
  // a whole limb: one outline when both parts are seen from the side, else part by part
  const limb = (F1, s1, F2, s2, far, cl, end) => {
    const short = F => F.L < (F.r(.5, 1) + F.r(.5, -1)) / 2 * 1.6, foot = s1 === "th", dim = far ? DIM : 0;
    // folded all the way (seen from the front): two separate parts, one outline would turn inside out
    const shut = J.front && F1.d[0] * F2.d[0] + F1.d[1] * F2.d[1] < (s1 === "th" ? -.5 : -.86);
    if (short(F1) || short(F2) || shut) return foot ? part(F2, s2, far) + part(F1, s1, far, cl) + end : part(F2, s2, far) + end + part(F1, s1, far, cl);
    // seen from the front or back the top of the upper arm is hidden under the shoulder: a flatter round end
    const top = J.front && s1 === "ua" ? .72 : 1;
    const body = dmSmooth(dmLimbOutline(F1, F2, top), "dm-body") + muscles(F2, s2) + defs(F2, s2) + (cl ? cloth(F1, cl) + hem(F1, cl) : "") + muscles(F1, s1) + defs(F1, s1) + light(F1, F2, dim, top);
    return foot ? body + end : end + body;
  };
  const part = (F, seg, far, cl) => {
    const rr = (F.r(.5, 1) + F.r(.5, -1)) / 2, dim = far ? DIM : 0;
    if (F.L < rr * 1.6){
      // a limb pointing at you: seen end-on, a round shape
      const c = F.at(.5, 0), R = rr + F.L * .3, lv = DM_MUS[seg][view], hot = Object.keys(lv).find(m => mus.p.has(m)) ? "dm-m1" : Object.keys(lv).find(m => mus.s.has(m)) ? "dm-m2" : "";
      return dmCirc(c, dmF(R), "dm-body") + (cl ? dmCirc(c, dmF(R * 1.04), "dm-cloth") : "") + (hot ? dmCirc(c, dmF(R * .62), hot) : "") + dmFillPath(dmCirc(c, dmF(R), ""), dmBallGrad(c, R, dim));
    }
    const o = dmSmooth(dmPart(F, 0, 1), "dm-body");
    return o + (cl ? cloth(F, cl) + hem(F, cl) : "") + muscles(F, seg) + defs(F, seg) + dmFillPath(o, dmGrad(F.at(.4, 0), F.n, Math.max(F.r(.4, 1), F.r(.4, -1)), dim));
  };
  const shorts = f ? .3 : .42;
  // A hand: closed around what it holds, flat on the floor, or open with a thumb. hw: the hand bends in the wrist (degrees, clockwise).
  const hand = (E, W, far) => {
    const dim = far ? DIM : 0, near = !J.front || W === J.W1, hw = near ? J.P.hw : undefined, a = dmAng(E, W), z = (f ? .88 : 1) * (1 + (k - 1) * .5);
    const lit = (p, q, ra, rb, b) => { const o = dmLimb(p, q, ra, rb, "dm-body", b), d = dmDir(dmAng(p, q)); return o + dmFillPath(o, dmGrad(dmMix(p, q, .5), [-d[1], d[0]], Math.max(ra, rb), dim)); };
    if (J.grip && hw === undefined){
      const v = dmDir(a), n = [-v[1], v[0]], c = dmAdd(W, v, .5);
      return lit(dmAdd(W, v, -1.7), dmAdd(W, v, 1.7), 2.1 * z, 2.35 * z, 1.12) + [-.75, .25, 1.2].map(o => dmOpen([dmAdd(dmAdd(c, v, o * z), n, -1.7 * z), dmAdd(dmAdd(c, v, o * z), n, .5 * z)], "dm-def")).join("");
    }
    let v = dmDir(a + (hw || 0)), p = dmAdd(W, v, -.8);
    if (!J.front && hw === undefined && W[1] > 101 && Math.abs(v[1]) > .45){ v = dmDir(J.P.hd === undefined ? 2 : J.P.hd); p = dmAdd(W, [0, 1], .7); }   // flat on the floor
    const n = [-v[1], v[0]], palm = dmAdd(p, v, 3.4 * z), tip = dmAdd(palm, v, 4.4 * z), sd = n[1] < 0 ? 1 : -1;
    const th = lit(dmAdd(p, v, 1.2), dmAdd(dmAdd(p, v, 3.9 * z), n, sd * 2.4 * z), .95 * z, .7 * z, 1);
    return th + lit(palm, tip, 1.6 * z, .9 * z, 1.05) + lit(p, dmAdd(palm, v, .3), 1.8 * z, 1.75 * z, 1.06) + dmOpen([dmAdd(palm, v, .4), dmAdd(tip, v, -.2)], "dm-def");
  };
  // A trainer: drawn over the end of the shin, so the ankle disappears into the collar of the shoe.
  const shoe = (K, A, T, far) => {
    const z = f ? .92 : 1, dim = far ? DIM : 0;
    if (J.front){
      const lat = Math.sign(A[0] - J.H[0]) || 1, P = (x, y) => [A[0] + x * lat * z, A[1] + y * z];
      const up = dmSmooth([P(-2.1, -1.6), P(2.2, -1.6), P(2.7, .4), P(3.4, 2), P(3, 3.1), P(-.4, 3.4), P(-2.5, 3), P(-2.8, 1.8), P(-2.4, .1)], "dm-shoe");
      return dmSmooth([P(-2.9, 2.1), P(3.5, 2.1), P(3.5, 3.3), P(0, 3.9), P(-2.9, 3.3)], "dm-sole") + up + dmFillPath(up, dmGrad(P(.3, 1), [1, 0], 3.2 * z, dim))
        + [-.6, .5, 1.5].map(y => `<path d="M${dmPt(P(-1, y))}L${dmPt(P(1.3, y + .1))}" class="dm-lace"/>`).join("");
    }
    const v = dmDir(dmAng(A, T));
    let up = [-v[1], v[0]]; if ((K[0] - A[0]) * up[0] + (K[1] - A[1]) * up[1] < 0) up = [-up[0], -up[1]];
    const P = (o, x, y) => [o[0] + (v[0] * x + up[0] * y) * z, o[1] + (v[1] * x + up[1] * y) * z];
    const out = [P(A, 1.7, 2), P(A, .5, 2.9), P(A, -2, 2.8), P(A, -2.7, .9), P(A, -3, -.9), P(A, -2.5, -1.7),
      P(T, -.6, -1.15), P(T, 1.7, -1.05), P(T, 2.4, -.1), P(T, 1.6, .85), P(T, -.7, 1.6)];
    const o = dmSmooth(out, "dm-shoe"), sole = dmSmooth([P(A, -3.1, -.95), P(A, .8, -1.1), P(T, -.8, -.75), P(T, 2.4, -.35), P(T, 2.3, -1.25), P(T, -.8, -1.8), P(A, 1.4, -2), P(A, -.2, -2.45), P(A, -2.9, -2.4)], "dm-sole");
    return o + dmFillPath(o, dmGrad(dmMix(A, T, .4), up, 2.9 * z, dim)) + sole + dmOpen([P(A, -1.9, .9), P(A, .4, .2), P(A, 2.6, .5)], "dm-lace")
      + [.18, .36, .54].map(u => { const c = dmMix(A, T, u); return `<path d="M${dmPt(P(c, .4, 2 - u * .9))}L${dmPt(P(c, 1.5, 1.1 - u * .8))}" class="dm-lace"/>`; }).join("") + (far ? dmFillPath(sole, `fill="#24120c" opacity=".25"`) : "");
  };
  const arm = (S, E, W, far) => {
    const U = dmFrame(S, E, "ua", J, SC.ua), Fo = dmFrame(E, W, "fa", J, SC.fa, J.front ? Math.sign(U.d[0] * U.n[1] - U.d[1] * U.n[0]) : 0);
    return limb(U, "ua", Fo, "fa", far, 0, hand(E, W, far));
  };
  // from the front: the outside of a leg stays the outside, also when it crosses the other
  const leg = (H, K, A, T, far) => { const o = J.front ? -(Math.sign(H[0] - J.H[0]) || 1) : 0; return limb(dmFrame(H, K, "th", J, SC.th, o), "th", dmFrame(K, A, "sh", J, SC.sh, o), "sh", far, shorts, shoe(K, A, T, far)); };
  const T = dmTorsoFrame(J);
  // An arm out to the side goes behind the chest; the shoulder is then drawn over the edge of the chest, from the top
  // of the shoulder round the deltoid into the arm, so arm and body are one shape.
  const behindArm = (S, E, W, out) => { delts = out ? 0 : 1; const a = arm(S, E, W, false); delts = 1; return a; };
  const shoulder = (S, E) => {
    const U = dmFrame(S, E, "ua", J, SC.ua), e1 = T.at(.92, 1), c1 = T.ax(.92);
    const kk = Math.sign((e1[0] - c1[0]) * (S[0] - J.S[0]) + (e1[1] - c1[1]) * (S[1] - J.S[1])) || 1;
    // the round of the deltoid: an arc around the shoulder joint, from the slope of the shoulder to the side of the arm
    const t0 = T.at(1.04, kk * .55), C = U.at(.04, 0), R = U.r(.04, 1) * .98;
    const a1 = Math.atan2(t0[1] - C[1], t0[0] - C[0]), a2 = Math.atan2(U.n[1], U.n[0]);
    let da = a2 - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const arc = [.3, .55, .8, 1].map(t => dmAdd(C, [Math.cos(a1 + da * t), Math.sin(a1 + da * t)], R));
    const rim = [t0].concat(arc, [U.at(.25, 1.04), U.at(.45, 1)]);
    const o = dmSmooth(rim.concat([U.at(.5, .1), U.at(.36, -.7), T.at(.8, kk * .82), T.at(.95, kk * .5)]), "dm-fill");
    delts = 2; const m = muscles(U, "ua"); delts = 1;
    // towards the chest the shoulder fades out, so its light runs over into that of the chest
    const id = "dg" + (++dmGid), a = T.at(.86, kk * .52), b = T.at(.86, kk * .98);
    dmDefs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${dmF(a[0])}" y1="${dmF(a[1])}" x2="${dmF(b[0])}" y2="${dmF(b[1])}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-90" y="-60" width="340" height="220"><rect x="-90" y="-60" width="340" height="220" fill="url(#${id})"/></mask>`);
    return `<g mask="url(#${id}m)">${o}</g>` + m + `<g mask="url(#${id}m)">${dmFillPath(o, dmGrad(U.at(.3, 0), U.n, U.r(.3, 1)))}</g>` + dmOpen(rim, "dm-rim");
  };
  let torsoPath = "";
  const torso = () => {
    const ptsAt = (lo, hi, kk) => {
      const us = []; for (let s = lo; s <= hi + 1e-6; s += (hi - lo) / 12) us.push(s);
      return us.map(s => T.at(s, kk)).concat([T.ax(hi + .05)]).concat(us.slice().reverse().map(s => T.at(s, -kk))).concat([T.ax(lo - .06)]);
    };
    const o = dmSmooth(ptsAt(-.08, 1.07, 1), "dm-body"); torsoPath = o;
    let s = o + muscles(T, "t") + defs(T, "t");
    // seen a bit from the front or from behind: the line down the middle of chest and belly, or the spine
    if (view === "s" && T.turn > .06){
      const x = T.az > 0 ? .8 : -.78;
      s += dmOpen((T.az > 0 ? [.12, .3, .46, .6] : [.02, .25, .5, .75, .98]).map(u => T.at(u, x)), "dm-def") + (T.az > 0 ? dmOpen([.62, .76, .92].map(u => T.at(u, .84)), "dm-def") + [.24, .36, .48].map(u => dmOpen([T.at(u, .5), T.at(u + .012, .72), T.at(u, .97)], "dm-def")).join("") : dmOpen([[.9, -.5], [.74, -.38], [.62, -.55]].map(([u, y]) => T.at(u, y)), "dm-def"));
    }
    // shorts, and a sports top for a woman
    const band = (lo, hi, kk) => { const p = ptsAt(lo, hi, kk); return p.slice(0, 13).concat([T.ax(hi)], p.slice(14, 27)); };
    s += dmPoly(band(-.1, .16, 1.04).concat([T.ax(-.17)]), "dm-cloth") + dmOpen([T.at(.15, -1.04), T.at(.14, 0), T.at(.15, 1.04)], "dm-hem");
    if (f) s += dmPoly(band(.6, .88, 1.03).concat([T.ax(.6)]), "dm-cloth");
    return s + dmFillPath(o, dmGrad(T.ax(.6), T.p, Math.max(T.r(.7, 1), T.r(.7, -1))));
  };
  const neckW = (f ? 2.5 : 3.2) * k * (J.front ? 1.15 : 1), nd = dmDir(J.t + (J.front ? 0 : J.n * .6));
  const nk = dmLimb(dmAdd(J.S, nd, -2), dmAdd(J.S, nd, 8.5), neckW * 1.12, neckW * .92, "dm-body", .96), nl = dmFillPath(nk, dmGrad(dmAdd(J.S, nd, 4), [-nd[1], nd[0]], neckW, .1));
  const neck = nk + (view !== "f" && (mus.p.has("traps") || mus.s.has("traps")) ? dmLimb(dmAdd(J.S, nd, 0), dmAdd(J.S, nd, 6), neckW * .7, neckW * .5, mus.p.has("traps") ? "dm-m1" : "dm-m2", 1) : "") + nl;
  let s = gearBack || "";
  if (J.front && view === "b"){
    // seen from behind, what the hands hold and arms reaching forward are behind the body
    const fwd = (S, E, W) => Math.hypot(E[0] - S[0], E[1] - S[1]) < 7;
    const o2 = !fwd(J.S2, J.E2, J.W2) && dmArmOut(J, J.S2, J.E2, J.W2), o1 = !fwd(J.S1, J.E1, J.W1) && dmArmOut(J, J.S1, J.E1, J.W1);
    const a2 = behindArm(J.S2, J.E2, J.W2, o2), a1 = behindArm(J.S1, J.E1, J.W1, o1);
    // an arm across the chest is in front of the body too
    const across = (S, E) => (E[0] - S[0]) * (Math.sign(S[0] - J.H[0]) || 1) < -2;
    const b2 = fwd(J.S2, J.E2, J.W2) || o2 || across(J.S2, J.E2), b1 = fwd(J.S1, J.E1, J.W1) || o1 || across(J.S1, J.E1);
    s += (gearFront || "") + (b2 ? a2 : "") + (b1 ? a1 : "");
    s += leg(J.H2, J.K2, J.A2, J.T2, false) + leg(J.H1, J.K1, J.A1, J.T1, false);
    s += neck + torso() + (o2 ? shoulder(J.S2, J.E2) : "") + (o1 ? shoulder(J.S1, J.E1) : "") + dmHead(J, view);
    return s + (b2 ? "" : a2) + (b1 ? "" : a1);
  }
  if (J.front){
    // an arm out to the side goes behind the edge of the chest, so the shoulder has no round seam over the chest
    const o2 = dmArmOut(J, J.S2, J.E2, J.W2), o1 = dmArmOut(J, J.S1, J.E1, J.W1);
    const a2 = behindArm(J.S2, J.E2, J.W2, o2), a1 = behindArm(J.S1, J.E1, J.W1, o1);
    const l2 = leg(J.H2, J.K2, J.A2, J.T2, false), l1 = leg(J.H1, J.K1, J.A1, J.T1, false);
    const lean = Math.abs(J.t + 90) > 45 && !J.P.wf2 || J.P.lf, legs = J.P.lb > .5 ? l1 + l2 : l2 + l1;
    if (!lean) s += legs;   // lb: which leg is behind the other
    s += (o2 ? a2 : "") + (o1 ? a1 : "") + neck + torso() + (lean ? legs : "");   // bent far to the side, or sitting with the knees up (lf), the legs are in front
    s += (o2 ? shoulder(J.S2, J.E2) : a2) + (o1 ? shoulder(J.S1, J.E1) : a1) + dmHead(J, view);
  } else {
    s += arm(J.S2, J.E2, J.W2, true) + (midOver ? "" : mid) + leg(J.H2, J.K2, J.A2, J.T2, true);
    s += neck + dmHead(J, view) + torso();
    s += leg(J.H1, J.K1, J.A1, J.T1, false);
    // the glutes stay visible over the near thigh
    if (mus.p.has("glutes") || mus.s.has("glutes")) { const g = DM_MUS.t.s.glutes, o = dmSpin(T, g, mus.p.has("glutes") ? "dm-m1" : "dm-m2"); s += o + fibres(T, g) + dmFillPath(o, dmGrad(T.at(.03, -.35), T.p, T.r(.03, -1))); }
    s += midOver ? mid : "";
    // the near arm throws a soft shadow on the body
    const U = dmFrame(J.S1, J.E1, "ua", J, SC.ua), Fo = dmFrame(J.E1, J.W1, "fa", J, SC.fa);
    if (U.L > 6 && Fo.L > 6){ const id = "dg" + (++dmGid); dmDefs.push(`<clipPath id="${id}">${torsoPath.replace(/ class="[^"]*"/, "")}</clipPath>`);
      s += `<g clip-path="url(#${id})"><g transform="translate(1.6 1.4)">${dmSmooth(dmLimbOutline(U, Fo), "dm-cast")}</g></g>`; }
    s += arm(J.S1, J.E1, J.W1, false);
  }
  return s + (gearFront || "");
}
