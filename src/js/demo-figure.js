// ---------- Exercise demos: an animated figure per movement pattern ----------
// A pose is a hip position, a torso angle and per limb either angles (ua/fa, th/sh) or a target for the
// hand/foot (solved with two-bone IK). Angles in degrees: 0 = right, 90 = down. Side view faces right;
// front view mirrors the far limbs. Patterns move between key poses with a lifting tempo (e.g. 1 s up, 2 s down).
// The figure has depth: near limbs lie a bit to the front, far limbs a bit to the back (dmDepth, dmDeep), and every
// part is lit from one lamp (dmLamp, dmGrad). Extra keys of a pose:
//   n neck, cv bend of the spine, tw twist of shoulders against hips, pt tilt of the pelvis, el shoulders pulled up,
//   as/us/us2/fs/ts/ts2/sl/sl2 arm, upper arm, forearm, thigh, shin seen shorter (they point towards you),
//   hr hand as a spot next to the shoulder, wf/wf2 the same with the elbow free, hw bend of the wrist, hd direction of a hand on the floor,
//   hz arms swing in the horizontal plane (front view: 0 = out to the side, 90 = straight at you), hb bend of those elbows,
//   h3/h32 hands as a spot in three dimensions [x, y, how far in front of the body] (front view), yw the shoulders turn to the right (degrees),
//   hc/hc2 how far the fingers are bent (0 flat, 1 fist), gz/ez/fz depth of hands, elbows, feet, ko how far the knees point out (front), lb which leg is behind, lf legs in front of the body.
const DM_LEN = { t: 32, ua: 19, fa: 18, th: 24, sh: 23 };
const DM_ANG = new Set(["t", "n", "ua", "fa", "ub", "fb", "th", "sh", "tb", "sb", "fd", "fd2", "hz", "hz2", "yw"]);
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
    if (Array.isArray(a)) P[k] = a.map((x, i) => x + (b[i] - x) * u);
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
  // the shoulders turn (front view): they come closer together, one in front of the body and one behind
  if (front && P.yw){ const w = side[0] * .93, c = Math.cos(P.yw * Math.PI / 180), z = Math.sin(P.yw * Math.PI / 180) * w; J.S1 = dmAdd(J.S1, perp, w * (c - 1)); J.S2 = dmAdd(J.S2, perp, w * (1 - c)); J.D = { S1: -z, S2: z }; }
  // two-bone IK in three dimensions: the elbow points down and out
  const arm3d = (root, q, n) => {
    const z = (J.D || {})["S" + n] || 0, a = DM_LEN.ua, b = DM_LEN.fa, v = [q[0] - root[0], q[1] - root[1], q[2] - z], d = Math.min(a + b - .01, Math.max(4, Math.hypot(...v))), x = v.map(c => c / (Math.hypot(...v) || 1)), out = [(n === "1" ? 1 : -1) * .7, .7, -.1];
    const k = out[0] * x[0] + out[1] * x[1] + out[2] * x[2], p = out.map((c, i) => c - x[i] * k), l = Math.hypot(...p) || 1, ca = (a * a + d * d - b * b) / (2 * a * d), sa = Math.sqrt(1 - ca * ca);
    const e = x.map((c, i) => c * a * ca + p[i] / l * a * sa), w = x.map(c => c * d);
    J.D = J.D || {}; J.D["E" + n] = z + e[2]; J.D["W" + n] = z + w[2];
    return [dmAdd(root, e), dmAdd(root, w)];
  };
  const rel = (r, root) => dmAdd(dmAdd(root, fwd, r[0]), down, r[1]);
  const arm = (root, ua, fa, hand, hr, s, hz, mirror, us = P.us === undefined ? 1 : P.us) => {
    const sc = P.as || 1;
    if (hz !== undefined){        // front view, arm swinging in the horizontal plane (flyes)
      // hb: how far the forearm turns in further than the upper arm (a bent elbow). J.D keeps how far elbow and hand are in front of the body.
      const hb = P.hb || 0, pr = (a, L, h) => { const v = dmDir(a), q = dmDir(h); return [v[0] * q[0] * L * (mirror ? -1 : 1), v[1] * L, v[0] * q[1] * L]; };
      const u = pr(ua, DM_LEN.ua, hz), f = pr(fa, DM_LEN.fa, hz + hb), e = dmAdd(root, u), n = mirror ? "2" : "1";
      J.D = J.D || {}; J.D["E" + n] = u[2]; J.D["W" + n] = u[2] + f[2];
      return [e, dmAdd(e, f)];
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
  if (front && P.h3){ [J.E1, J.W1] = arm3d(J.S1, P.h3, "1"); [J.E2, J.W2] = arm3d(J.S2, P.h32 || [2 * P.x - P.h3[0], P.h3[1], P.h3[2]], "2"); }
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

// Front and back view: you look from a bit above, so what is in front of the body (J.D) is a bit lower on the picture (from behind: higher).
function dmTilt(J, view){
  if (J.D) Object.entries(J.D).forEach(([k, z]) => { J[k] = [J[k][0], J[k][1] + (view === "b" ? -.2 : .2) * z]; });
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
  ua: [[0, 4.4, 4.6], [.16, 4.3, 4.7], [.34, 3.5, 4.2], [.54, 3.8, 3.9], [.72, 3.4, 3.3], [.9, 2.6, 2.8], [1, 2.5, 2.7]],
  fa: [[0, 2.6, 2.7], [.14, 3.2, 3], [.32, 3.2, 2.8], [.55, 2.5, 2.3], [.8, 1.8, 1.8], [1, 1.65, 1.6]],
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
  fa: { s: [[[.02, .55], [.2, .2], [.42, .1], [.62, .3]]], f: [[[.03, .1], [.25, -.12], [.5, .02]]], b: [[[.03, .1], [.25, -.12], [.5, .02]]] },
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
      // lying down the ponytail rests on the floor instead of hanging through it
      const low = Math.max(0, e[1] - 105.5); if (low){ e[1] = 105.5; e[0] += (back[0] < 0 || a[0] < J.S[0] ? -1 : 1) * low * .8; c[1] = Math.min(c[1], 105.5); }
      s += `<path d="M${dmPt(a)}Q${dmPt(c)} ${dmPt(e)}" stroke-width="4" class="dm-hair"/>`;
    }
    const skull = poly(face, "dm-body");
    s += skull;
    s += poly([[-1.9, .9], [-.4, 1.1], [.2, -.6], [-.4, -2.3], [-1.6, -2.4], [-2.2, -.7]], "dm-body dm-ear");
    s += dmCirc(L([4.3, .7]), .55, "dm-eye") + dmOpen([L([3.3, 1.9]), L([4.5, 2.2]), L([5.6, 1.8])], "dm-def");
    s += f ? poly([[5.2, 4.6], [4, 6.7], [.4, 7.8], [-3.4, 7.3], [-6.1, 5], [-7, 1.4], [-6.7, -2], [-5.6, -.4], [-3.4, 1.8], [-1, 2.4], [1.2, 1.6], [1.8, 4.2], [4, 5]], "dm-hairf")
      : poly([[5, 4.9], [4.2, 6.6], [.6, 7.6], [-3.2, 7.1], [-5.8, 4.9], [-6.7, 1.6], [-6.4, -.8], [-5.1, .2], [-3.2, 1.6], [-1, 2.2], [.8, 1.4], [1.5, 3.7], [3.9, 4.7]], "dm-hairf");
    s += dmOpen([[5.4, -4.5], [4.2, -4.6]].map(L), "dm-def") + dmOpen([[2.9, -5.6], [.6, -4.3], [-.9, -2.7]].map(L), "dm-def");
    if (J.nb) s += dmOpen([[3.1, 2.1], [4.4, 2.6], [5.7, 2]].map(L), "db-brow") + dmOpen([[5.7, -3.6], [4.9, -3.4], [4.4, -3.5]].map(L), "db-lip") + dmOpen([[5.4, .9], [4.5, 1.2], [3.7, .8]].map(L), "dm-def") + dmOpen([[-1.3, .5], [-.7, .3], [-.8, -1.2], [-1.5, -1.7]].map(L), "dm-def");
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
  const face2 = !J.nb ? "" : [-2.1, 2.1].map(x => { const c = x + hy * 3, o = Math.sign(x); return dmSmooth([[c - 1.15, .3], [c, .95], [c + 1.15, .3], [c, -.2]].map(L), "db-white") + dmCirc(L([c, .38]), .55, "dm-eye") + dmOpen([[c - 1.25, .35], [c, 1.05], [c + 1.25, .35]].map(L), "db-lid") + dmOpen([[c - 1.3 * o, 2.1], [c + .2 * o, 2.45], [c + 1.5 * o, 1.9]].map(L), "db-brow"); }).join("")
    + dmOpen(turn([[-1.6, -3.9], [-.8, -4.2], [0, -4.3], [.8, -4.2], [1.6, -3.9]]).map(L), "db-lip") + dmOpen(turn([[-.9, -4.95], [0, -5.1], [.9, -4.95]]).map(L), "dm-def") + dmOpen(turn([[-.9, -2.3], [0, -2.65], [.9, -2.3]]).map(L), "dm-def");
  return s + lit(skull) + face2 + (o => o + lit(o, 7.8))(poly(f ? [[0, 7.6], [4.6, 6.2], [6.1, 2.4], [5.2, 1.6], [3.4, 4.6], [0, 4.4], [-3.4, 4.6], [-5.2, 1.6], [-6.1, 2.4], [-4.6, 6.2]]
    : [[0, 7.6], [4.5, 6.1], [5.9, 2.6], [5.1, 2.2], [3.2, 4.8], [0, 5], [-3.2, 4.8], [-5.1, 2.2], [-5.9, 2.6], [-4.5, 6.1]], "dm-hairf"));
}
// ---------- the hands ----------
// A hand is a small model in three dimensions: a palm, four fingers of three bones and a thumb, seen from wherever the
// forearm turns it. Points are [x, y, z] with z towards you. v: from the wrist to the knuckles, r: to the side of the thumb,
// p: the way the palm looks. right: a right hand (that decides p). o: { c: how far the fingers are bent (0 flat, 1 a fist),
// spread, z: size, dim: extra shade, patch: outline that hides the seam at the wrist }.
const dmV3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dmDot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const dmCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dmUnit3 = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
const dmHull = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = Q => { const h = []; Q.forEach(q => { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(q); }); h.pop(); return h; };
  return half(P).concat(half(P.reverse())); };
// Front view: which way the thumb of an open hand points for an arm in direction e (sx: the side of the middle of the body):
// forwards and a bit in when the arm hangs, palms down with the arm out, palms forward overhead. t: a turn of its own (degrees).
const dmThumb = (e, sx, back, t) => { const up = (1 - e[1]) / 2, a = (t === undefined ? -32 + 122 * up * up : t) * Math.PI / 180; return [-Math.sin(a) * sx * e[1], Math.sin(a) * sx * e[0], Math.cos(a) * back]; };
const DM_FINGERS = [[4.5, 1.6, 4.5, 1.06], [4.75, .55, 5, 1.1], [4.55, -.5, 4.6, 1.06], [4.1, -1.5, 3.7, .92]];   // [along the hand, across, length, thickness], index finger first
function dmHand3(W, v, r, right, o){
  const z = o.z || 1, c = o.c === undefined ? .25 : o.c, D = dmDepth, dg = Math.PI / 180;
  r = dmUnit3(dmV3(r, v, -dmDot3(r, v)));
  const p = right ? dmCross(v, r) : dmCross(r, v), of = o.off || [0, 0];
  const at = (a, x, q) => { const k = [0, 1, 2].map(i => (v[i] * (a + of[0]) + r[i] * x + p[i] * (q + of[1])) * z); return [W[0] + k[0] - D[0] * k[2], W[1] + k[1] - D[1] * k[2], k[2]]; };
  const items = [], tube = (pts, w, back = 0) => { const d = "M" + pts.map(dmPt).join("L"), k = dmF(w * z * 10) / 10;
    items.push([pts.reduce((s, q) => s + q[2], 0) / pts.length - back, `<path d="${d}" stroke-width="${dmF((k + .66) * 10) / 10}" class="dm-fo"/><path d="${d}" stroke-width="${k}" class="dm-fi"/>` + (o.dim ? `<path d="${d}" stroke-width="${k}" class="dm-fs"/>` : "")]); };
  DM_FINGERS.forEach(([a, x, L, w], i) => {
    const pts = [[a - .5, x * .97, 0]], b = [c * 62 + (i - 1) * c * (1 - c) * 14, c * 95, c * 62], sp = (o.spread === undefined ? .05 : o.spread) * (1.3 - i) * (1 - c);
    let f = 0, q = pts[0]; [.46, .31, .23].forEach((k, j) => { f += b[j]; const l = L * k + (j ? 0 : .5); q = [q[0] + Math.cos(f * dg) * l, q[1] + sp * l - (c > .7 ? x * .02 : 0), q[2] + Math.sin(f * dg) * l]; pts.push(q); });
    tube(pts.map(q => at(...q)), w);
  });
  const T = c > .7 ? [[1.3, 1.5, .5], [3.1, 2.1, 1.7], [4.3, 1.2, 2.9], [4.5, -.3, 3]] : [[1, 1.3, .3], [2.7, 2.6, .8 + c], [4.3, 3 - c, 1 + c * 1.6], [5.5, 3 - c * 1.6, 1 + c * 2.2]];
  tube(T.map(q => at(...q)), 1.18);
  // the palm: the outline around three ovals, at the wrist, the ball of the thumb and the knuckles
  const pts = []; [[-.2, 1.5, 1.2, 0], [1.9, 2, 1.15, .1], [4.3, 2.1, .82, 0]].forEach(([a, rx, rp, x0]) => { for (let i = 0; i < 10; i++){ const t = i * 36 * dg; pts.push(at(a, x0 + rx * Math.cos(t), rp * Math.sin(t))); } });
  const h = dmHull(pts), d = "M" + h.map(dmPt).join("L") + "Z", m = at(2, 0, 0), u = Math.hypot(v[0], v[1]) > .2 ? dmDir(Math.atan2(v[1], v[0]) / dg + 90) : [1, 0], hw = Math.max(...h.map(q => Math.abs((q[0] - m[0]) * u[0] + (q[1] - m[1]) * u[1])));
  items.push([m[2], `<path d="${d}" class="dm-body"/><path d="${d}" ${dmGrad(m, u, hw, o.dim || 0)}/>` + (o.patch ? o.patch(hw) : "")]);
  return items.sort((a, b) => a[0] - b[0]).map(q => q[1]).join("");
}
// An arm in three dimensions (front and back view): muscles as [from, to along the bone, middle, half width in degrees round it], where 0 is
// the side the elbow bends to and 90 the outside of the shoulder. dmNear: what is closer (z) is a bit larger.
const DM_MUS3 = { ua: { bi: [.3, .95, 0, 52], tri: [.08, .92, 180, 62], rdelt: [-.06, .42, 150, 42], sdelt: [-.08, .46, 95, 42], fdelt: [-.06, .44, 38, 46] }, fa: { fore: [.03, .75, 0, 80] } };
const dmNear = z => 1 + Math.max(-20, z) * .007;
const dmInHull = (p, h) => h.every((a, i) => { const b = h[(i + 1) % h.length]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -.05; });
// The hands and feet of a figure (k: build, SC: thickness per limb).
function dmEnds(J, k, SC, view){
  const f = dmBody.f, DIM = .15;
  // How a hand is turned. A closed hand lies along what it holds (J.hold: "over", "sup" = palms up, "side" = neutral;
  // J.ax: the direction per hand); flat on the floor or a wall the palm looks that way; else it hangs relaxed, turning with the arm.
  // hw: the hand bends in the wrist (degrees, clockwise), hc (hc2: the far hand): how far the fingers are bent.
  const GRIP = 3.1, holds = near => J.grip && !(J.one && !near) && !(J.ax && !J.ax[near ? 0 : 1]) && (near || !J.front ? J.P.hw : undefined) === undefined;
  const hand = (E, W, far) => {
    const dim = far ? DIM : 0, near = !J.front || W === J.W1 ? !far : false, hw = near || !J.front ? J.P.hw : undefined, a = dmAng(E, W), z = (f ? .88 : 1) * (1 + (k - 1) * .5), e = dmDir(a);
    const back = view === "b" ? -1 : 1, right = J.front ? near === (view === "b") : near, mid = J.front ? [Math.sign(J.S[0] - (near ? J.S1 : J.S2)[0]) || 1, 0, 0] : [0, 0, near ? -1 : 1];   // mid: towards the middle of the body
    const n = J.front ? null : [e[1], -e[0], 0], side = u => right ? dmCross(u, v) : dmCross(v, u);
    // seen from the front a forearm that is shorter than it should be points towards you (seen from behind: away from you)
    const fl = J.front && !J.P.hand ? Math.min(1, Math.hypot(W[0] - E[0], W[1] - E[1]) / DM_LEN.fa) : 1, vz = fl < .97 ? Math.sqrt(1 - fl * fl) * back : 0, q1 = vz ? fl : 1;
    let v = [e[0] * q1, e[1] * q1, vz], r, o = { z, dim }, W0 = W;
    const D3 = J.D && J.D[near ? "W1" : "W2"] !== undefined, n3 = near ? "1" : "2";   // an arm with depth: the hand follows it, thumb up
    if (D3){ v = dmUnit3([W[0] - E[0], W[1] - E[1], (J.D["W" + n3] - J.D["E" + n3]) * back]); o.z = z * dmNear(J.D["W" + n3] * back); }
    if (holds(near)){
      const h = J.hold;
      o.c = 1; o.off = [0, -1.15]; W0 = D3 ? [W[0] - v[0] * GRIP * z, W[1] - v[1] * GRIP * z] : dmAdd(W, e, -GRIP * z * q1);
      if (J.ax) r = J.ax[near ? 0 : 1];
      else if (D3) r = [0, -1, .45 * back];
      else if (h === "side") r = n || [0, 0, back];
      else r = mid.map(x => h === "sup" ? -x : x);
      r = dmV3(r, v, .001);
    }
    else {
      if (hw !== undefined) v = dmDir(a + hw).concat(0);
      if (hw !== undefined && Math.abs(hw) > 15){ r = side([e[0], e[1], 0]); o.c = .06; o.spread = .1; }
      else if (n) r = [n[0] * .88, n[1] * .88, mid[2] * .48];
      else if (D3) r = [0, -1, .45 * back];
      else r = dmThumb(e, mid[0], back);
    }
    // flat on the floor (or a bench); the hand turns there while it comes down
    const g = J.front || hw !== undefined || holds(near) ? 0 : J.flat ? 1 : Math.max(0, Math.min(1, (W[1] - 95) / 7));
    if (g){
      const v0 = v, r0 = r, h = dmDir(J.P.hd === undefined ? 2 : J.P.hd).concat(0); v = h; const r1 = side([0, 1, 0]);
      v = dmUnit3(dmV3(v0.map(x => x * (1 - g)), h, g)); r = dmV3(r0.map(x => x * (1 - g)), r1, g); W0 = dmAdd(W, [0, 1], .6 * g); o.c = (o.c === undefined ? .25 : o.c) * (1 - g) + .04 * g; o.spread = .1;
    }
    const hc = !near && J.P.hc2 !== undefined ? J.P.hc2 : J.P.hc;
    if (hc !== undefined && !holds(near)) o.c = hc;
    const fr = (J.nb ? 1.42 : 1.52) * SC.fa;
    o.patch = D3 && v[2] * v[2] > .5 ? undefined : w => { const x = Math.min(fr, w - .1) - .12, l = dmLimb(dmAdd(W0, e, -1.5), [W0[0] + v[0] * 1.2 + .01, W0[1] + v[1] * 1.2], fr - .1, x, "", 1); return dmFillPath(l, `class="dm-fill"`) + dmFillPath(l, dmGrad(W0, [-e[1], e[0]], fr, dim)); };
    return dmHand3(W0, v, r, right, o);
  };
  // A running shoe with a short sock: drawn over the end of the shin, so the ankle disappears into the collar. Points are
  // [along the foot, up] from the ankle; the sole is 3.5 below it. Seen from the front: tongue and laces, from behind: the heel.
  const shoe = (K, A, T, far) => {
    const z = f ? .92 : 1, dim = far ? DIM : 0, shade = o => far ? dmFillPath(o, `fill="#24120c" opacity=".22"`) : "";
    const sock = (w, up) => { const o = dmLimb(dmMix(A, K, up), dmAdd(A, [0, 0]), w * z, w * z, "dm-sock", 1.02), v = dmDir(dmAng(K, A) + 90); return o + dmFillPath(o, dmGrad(A, v, w * z, dim)); };
    if (J.front){
      const lat = Math.sign(A[0] - J.H[0]) || 1, P = ([x, y]) => [A[0] + x * lat * z, A[1] + y * z], S = (pts, c) => dmSmooth(pts.map(P), c), L = (pts, c) => dmOpen(pts.map(P), c);
      const leg = Math.hypot(A[0] - K[0], A[1] - K[1]) > 7 ? sock(2.25, .2) : "";
      if (view === "b"){
        const up = S([[-2.2, -2.5], [0, -2.9], [2.2, -2.5], [2.6, -.4], [2.9, 1.6], [2.8, 2.5], [-2.7, 2.5], [-2.7, 1.6], [-2.5, -.4]], "dm-shoe"), so = S([[-3, 1.7], [0, 1.9], [3.1, 1.7], [3.4, 2.7], [3, 3.6], [0, 3.7], [-2.9, 3.6], [-3.3, 2.7]], "dm-sole");
        return leg + up + S([[-1.1, -2.6], [1.1, -2.6], [1.3, 1.7], [-1.3, 1.7]], "dm-shoe2") + dmFillPath(up, dmGrad(P([0, 1]), [1, 0], 3 * z, dim)) + so + L([[-2.9, 3.3], [0, 3.5], [2.9, 3.3]], "dm-out");
      }
      const up = S([[-2.2, -2.3], [0, -2.7], [2.3, -2.3], [2.7, -.6], [3.6, 1], [3.9, 2.4], [.4, 3], [-3, 2.4], [-3, 1], [-2.5, -.6]], "dm-shoe"), so = S([[-3.2, 1.8], [-1.6, 2.5], [.5, 2.7], [2.6, 2.4], [4.1, 1.8], [4.3, 2.9], [3.2, 3.8], [.4, 4], [-2.4, 3.8], [-3.5, 2.9]], "dm-sole");
      return leg + up + S([[-1.2, -2.9], [1.3, -2.9], [1.5, .2], [.2, .8], [-1.1, .2]], "dm-sock") + S([[-2.3, 1.5], [.4, .7], [3.2, 1.5], [3.3, 2.5], [.4, 2.9], [-2.5, 2.5]], "dm-shoe2")
        + [-1.7, -.8, .1].map((y, i) => L([[-1.5 - i * .1, y], [.1, y + .35], [1.7 + i * .1, y]], "dm-lace")).join("") + dmFillPath(up, dmGrad(P([.3, 1]), [1, 0], 3.7 * z, dim)) + so + L([[-3.2, 3.5], [.4, 3.8], [4, 3.5]], "dm-out");
    }
    const v = dmDir(dmAng(A, T));
    let up = [-v[1], v[0]]; if ((K[0] - A[0]) * up[0] + (K[1] - A[1]) * up[1] < 0) up = [-up[0], -up[1]];
    const P = ([x, y]) => [A[0] + (v[0] * x + up[0] * y) * z, A[1] + (v[1] * x + up[1] * y) * z], S = (pts, c) => dmSmooth(pts.map(P), c), L = (pts, c) => dmOpen(pts.map(P), c);
    const o = S([[-3.6, 3.6], [-2.9, 3.1], [-1.4, 2.3], [.6, 2.2], [2.1, 3.6], [3, 3.3], [4.2, 1.9], [6, .7], [8.2, -.05], [10, -.5], [11, -1.3], [10.9, -2.1], [4, -2.1], [-4.1, -2], [-4.4, -.8], [-3.9, 1.2]], "dm-shoe");
    const sole = S([[-4.5, -1.1], [-2, -1.25], [2, -1.6], [6, -2], [9, -1.9], [11.1, -1.4], [11.7, -2], [10.6, -3.1], [8.4, -3.5], [4, -3.4], [1.6, -3.3], [-1, -3.5], [-3.9, -3.5], [-4.9, -2.5]], "dm-sole");
    return sock(2.2, .22) + o + S([[-3.7, 3.3], [-2.9, 2.9], [-2.3, .9], [-1.5, -1.3], [-4.1, -1.3], [-4.2, -.4], [-3.8, 1.2]], "dm-shoe2") + S([[7.9, 0], [10, -.6], [10.9, -1.4], [10.7, -1.9], [7.4, -2], [7.2, -1]], "dm-shoe2")
      + L([[1.1, 1.7], [2.6, -1.6]], "dm-stripe") + L([[2.6, 1.6], [4.2, -1.8]], "dm-stripe") + [[2.7, 2.6], [3.8, 1.7], [5, .9], [6.2, .3]].map(([x, y]) => L([[x + .5, y + .35], [x - .5, y - .75]], "dm-lace")).join("")
      + dmFillPath(o, dmGrad(P([2.5, .6]), up, 3.2 * z, dim)) + sole + L([[-4.3, -3.2], [-1, -3.25], [1.6, -3.05], [4, -3.15], [8.4, -3.2], [10.6, -2.8]], "dm-out") + L([[-4.1, -2.2], [0, -2.35], [4, -2.6]], "dm-foam") + shade(sole);
  };
  return { GRIP, holds, hand, shoe };
}
// The figure: body parts back to front, each with worked muscles, contour lines and light. mid: gear between the far arm
// and the body (or over the body when pat puts it in front of it).
function dmFigure(J, mus, gearBack, gearFront, mid = "", midOver = false){
  if (J.nb) return dbFigure(J, mus, gearBack, gearFront, mid, midOver);   // the new body (demo-body.js)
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
    const top = J.front && s1 === "ua" && !delts ? .72 : 1;
    const body = dmSmooth(dmLimbOutline(F1, F2, top), "dm-body") + muscles(F2, s2) + defs(F2, s2) + (cl ? cloth(F1, cl) + hem(F1, cl) : "") + muscles(F1, s1) + defs(F1, s1) + light(F1, F2, dim, top);
    return body + end;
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
  const { GRIP, holds, hand, shoe } = dmEnds(J, k, SC, view);
  const arm = (S, E, W, far) => {
    const U = dmFrame(S, E, "ua", J, SC.ua), w = holds(W === J.W1 && !far) ? dmMix(W, E, GRIP * (f ? .88 : 1) / DM_LEN.fa) : W, Fo = dmFrame(E, w, "fa", J, SC.fa, J.front ? Math.sign(U.d[0] * U.n[1] - U.d[1] * U.n[0]) : 0);
    return limb(U, "ua", Fo, "fa", far, 0, hand(E, W, far));
  };
  // from the front: the outside of a leg stays the outside, also when it crosses the other
  const leg = (H, K, A, T, far) => { const o = J.front ? -(Math.sign(H[0] - J.H[0]) || 1) : 0; return limb(dmFrame(H, K, "th", J, SC.th, o), "th", dmFrame(K, A, "sh", J, SC.sh, o), "sh", far, shorts, shoe(K, A, T, far)); };
  const T = dmTorsoFrame(J);
  // An arm out to the side goes behind the chest; the shoulder is then drawn over the edge of the chest, from the top
  // of the shoulder round the deltoid into the arm, so arm and body are one shape.
  const behindArm = (S, E, W, out) => { delts = out ? 0 : 1; const a = arm(S, E, W, false); delts = 1; return a; };
  // an arm lifted above the shoulder: the slope of the neck runs straight on into the arm
  const lifted = (U, a, b, c) => {
    const ud = dmDir(J.t), g = U.n[0] * ud[0] + U.n[1] * ud[1] < 0 ? -1 : 1, e = U.at(.34, g), m = dmAdd(dmMix(a, e, .5), U.n, -g), rim = [a, m, e, U.at(.5, g)], o = dmSmooth(rim.concat([U.at(.5, .1 * g), U.at(.3, -.7 * g), b, c]), "dm-fill");
    delts = 2; const s = muscles(U, "ua"); delts = 1;
    return o + dmFillPath(o, dmGrad(U.at(.3, 0), U.n, U.r(.3, 1))) + s + dmOpen(rim, "dm-rim");
  };
  const shoulder = (S, E) => {
    const U = dmFrame(S, E, "ua", J, SC.ua), e1 = T.at(.92, 1), c1 = T.ax(.92);
    const kk = Math.sign((e1[0] - c1[0]) * (S[0] - J.S[0]) + (e1[1] - c1[1]) * (S[1] - J.S[1])) || 1;
    // the round of the deltoid: an arc around the shoulder joint, from the slope of the shoulder to the side of the arm
    if ((E[0] - S[0]) * dmDir(J.t)[0] + (E[1] - S[1]) * dmDir(J.t)[1] > 1.5) return lifted(U, T.at(1.09, kk * .3), T.at(.8, kk * .8), T.at(.98, kk * .4));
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
  // An arm that comes towards you (J.D: flyes, rotations): upper arm and forearm are swept outlines of round slices, a bit larger
  // when they are closer, so every in-between of long and end-on is one smooth shape. The muscles lie on the surface in three dimensions.
  const arm3 = n => {
    const bk = view === "b" ? -1 : 1, i = +n, S = J["S" + n], E = J["E" + n], W0 = J["W" + n], zS = (J.D["S" + n] || 0) * bk, zE = J.D["E" + n] * bk, zW = J.D["W" + n] * bk, g = holds(i === 1) ? GRIP / DM_LEN.fa : 0, W = dmMix(W0, E, g), zw = zW + (zE - zW) * g;
    const du = dmUnit3([E[0] - S[0], E[1] - S[1], zE - zS]), df = dmUnit3([W[0] - E[0], W[1] - E[1], zw - zE]);
    // A: the side the elbow bends to (the biceps), B: from there round over the outside of the shoulder
    const k = dmDot3(du, df), A = dmUnit3(dmV3(dmV3(df, du, -k), dmV3([0, 0, bk], du, -du[2] * bk), .12)), B = dmCross(du, A).map(x => x * (i === 1 ? 1 : -1) * bk), Af = dmUnit3(dmV3(A, df, -dmDot3(A, df))), Bf = dmCross(df, Af);
    const seg = (a, b, za, zb, key, A, B) => {
      const rr = u => (dmInterp(DM_PROF[key], u, 1) + dmInterp(DM_PROF[key], u, 2)) / 2 * SC[key] * dmNear(za + (zb - za) * u), at = u => dmMix(a, b, u), pts = [];
      for (let j = 0; j <= 8; j++){ const u = j / 8, c = at(u), r = rr(u) * (key === "ua" && !j ? .94 : 1); for (let t = 0; t < 20; t++) pts.push(dmAdd(c, dmDir(t * 18), r)); }
      const hull = dmHull(pts), d = `M${hull.map(dmPt).join("L")}Z`, L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.max(0, Math.min(1, 1.25 - L / 9)), nn = L > .05 ? [-(b[1] - a[1]) / L, (b[0] - a[0]) / L] : [1, 0], m = at(.42), R = Math.max(rr(.2), rr(.45));
      let mu = "";
      Object.entries(DM_MUS3[key]).forEach(([name, [u0, u1, c, h]]) => {
        const cls = mus.p.has(name) ? "dm-m1" : mus.s.has(name) ? "dm-m2" : ""; if (!cls) return;
        const see = Math.atan2(B[2], A[2]) * 180 / Math.PI, up = [], lo = [], fb = [[], [], []];
        for (let j = 0; j <= 10; j++){
          const t = j / 10, u = u0 + (u1 - u0) * t, w = h * Math.pow(Math.sin(Math.PI * t), .55) + .5, off = ((c - see) % 360 + 540) % 360 - 180, x0 = Math.max(off - w, -86), x1 = Math.min(off + w, 86);
          if (x1 <= x0) continue;
          const P = x => { const f = (see + x) * Math.PI / 180, r = rr(Math.max(0, Math.min(1, u))) * .97, o = at(u); return [o[0] + r * (Math.cos(f) * A[0] + Math.sin(f) * B[0]), o[1] + r * (Math.cos(f) * A[1] + Math.sin(f) * B[1])]; };
          up.push(P(x0)); lo.push(P(x1)); [.29, .5, .71].forEach((e, y) => fb[y].push(P(x0 + (x1 - x0) * e)));
        }
        if (up.length > 3) mu += dmSmooth(up.concat(lo.reverse()), cls) + (L > 8 ? fb.map(l => dmOpen(l.slice(1, -1), "dm-fib")).join("") : "");
      });
      const fill = `<path d="${d}" class="dm-fill"/>` + mu + `<path d="${d}" ${dmGrad(m, nn, R)} opacity="${dmF((1 - q) * 10) / 10}"/>` + (q ? `<path d="${d}" ${dmBallGrad(dmMix(m, b, q * .5), R * 1.05)} opacity="${dmF(q * 10) / 10}"/>` : "");
      return { hull, d, fill };
    };
    const U = seg(S, E, zS, zE, "ua", A, B), Fo = seg(E, W, zE, zw, "fa", Af, Bf), T = dmTorsoFrame(J), ud = dmDir(J.t), Lt = DM_LEN.t * (J.tl || 1);
    // where the arm grows out of the chest it has no outline, unless it points at you
    const inside = p => { const s = ((p[0] - J.H[0]) * ud[0] + (p[1] - J.H[1]) * ud[1]) / Lt, c = T.ax(s); return s < 1.06 && Math.hypot(p[0] - c[0], p[1] - c[1]) < T.r(s, 1) - .1; };
    let rim = "", seam = ""; U.hull.forEach((p, j) => { const q = U.hull[(j + 1) % U.hull.length], l = `M${dmPt(p)}L${dmPt(q)}`; if (inside(dmMix(p, q, .5))) seam += l; else rim += l; });
    const near = Math.max(0, Math.min(1, Math.abs(zE) / 15 - .15)), over = Math.max(0, Math.min(1, Math.abs(zw - zE) / 12 - .2));
    const line = p => `<path d="${p.d}" class="dm-rim"/>`, faint = (d, o) => o > .04 && d ? `<path d="${d}" class="dm-rim" opacity="${dmF(o * 10) / 10}"/>` : "", h = hand(E, W0, false);
    if (bk > 0) return { after: line(Fo) + U.fill + `<path d="${rim}" class="dm-rim"/>` + faint(seam, near * .8) + Fo.fill + faint(Fo.d, over) + h };
    // from behind the forearm is on the other side: it goes under the body and the upper arm over it
    const joint = U.hull.map((p, j) => { const q = U.hull[(j + 1) % U.hull.length], m = dmMix(p, q, .5); return inside(m) ? "" : [`M${dmPt(p)}L${dmPt(q)}`, dmInHull(m, Fo.hull)]; }).filter(Boolean);
    return { before: h + line(U) + Fo.fill + line(Fo), after: U.fill + `<path d="${joint.filter(x => !x[1]).map(x => x[0]).join("")}" class="dm-rim"/>` + faint(joint.filter(x => x[1]).map(x => x[0]).join(""), over) + faint(seam, near * .6) };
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
  const d3 = n => J.D && J.D["W" + n] !== undefined;
  J.fists = () => (J.front && holds(false) ? hand(J.E2, J.W2, false) : "") + (holds(true) ? hand(J.E1, J.W1, false) : "");
  if (J.front && view === "b"){
    // seen from behind, what the hands hold and arms reaching forward are behind the body
    const fwd = (S, E, W) => Math.hypot(E[0] - S[0], E[1] - S[1]) < 7;
    const o2 = !fwd(J.S2, J.E2, J.W2) && dmArmOut(J, J.S2, J.E2, J.W2), o1 = !fwd(J.S1, J.E1, J.W1) && dmArmOut(J, J.S1, J.E1, J.W1);
    const a2 = behindArm(J.S2, J.E2, J.W2, o2), a1 = behindArm(J.S1, J.E1, J.W1, o1);
    // an arm across the chest is in front of the body too
    const across = (S, E) => (E[0] - S[0]) * (Math.sign(S[0] - J.H[0]) || 1) < -2;
    const b2 = J.hf || fwd(J.S2, J.E2, J.W2) || o2 || across(J.S2, J.E2), b1 = J.hf || fwd(J.S1, J.E1, J.W1) || o1 || across(J.S1, J.E1);
    const t2 = d3("2") && arm3("2"), t1 = d3("1") && arm3("1");
    s += (gearFront || "") + (t2 ? t2.before : b2 ? a2 : "") + (t1 ? t1.before : b1 ? a1 : "");
    s += leg(J.H2, J.K2, J.A2, J.T2, false) + leg(J.H1, J.K1, J.A1, J.T1, false);
    s += neck + torso() + (t2 ? t2.after : o2 ? shoulder(J.S2, J.E2) : "") + (t1 ? t1.after : o1 ? shoulder(J.S1, J.E1) : "") + dmHead(J, view);
    return s + (b2 || t2 ? "" : a2) + (b1 || t1 ? "" : a1) + (J.overTop || "");
  }
  if (J.front){
    // an arm out to the side goes behind the edge of the chest, so the shoulder has no round seam over the chest
    const o2 = dmArmOut(J, J.S2, J.E2, J.W2), o1 = dmArmOut(J, J.S1, J.E1, J.W1);
    // an arm stretched overhead (or under the head, lying on your side) is behind the head and the top of the chest
    const ud = dmDir(J.t), raised = (S, E, o) => !o && (E[0] - S[0]) * ud[0] + (E[1] - S[1]) * ud[1] > 9, u2 = raised(J.S2, J.E2, o2), u1 = raised(J.S1, J.E1, o1);
    const root = (S, u) => u ? dmAdd(dmMix(S, J.S, .14), ud, 3.2) : S;   // the shoulder blade turns along: the arm starts higher and further in
    const a2 = behindArm(root(J.S2, u2), J.E2, J.W2, o2), a1 = behindArm(root(J.S1, u1), J.E1, J.W1, o1);
    const l2 = leg(J.H2, J.K2, J.A2, J.T2, false), l1 = leg(J.H1, J.K1, J.A1, J.T1, false);
    const lean = Math.abs(J.t + 90) > 45 && !J.P.wf2 || J.P.lf, legs = J.P.lb > .5 ? l1 + l2 : l2 + l1;
    if (!lean) s += legs;   // lb: which leg is behind the other
    const t2 = d3("2"), t1 = d3("1");
    s += ((o2 || u2) && !t2 ? a2 : "") + ((o1 || u1) && !t1 ? a1 : "") + neck + torso() + (lean ? legs : "");   // bent far to the side, or sitting with the knees up (lf), the legs are in front
    s += (t2 ? "" : o2 ? shoulder(J.S2, J.E2) : u2 ? "" : a2) + (t1 ? "" : o1 ? shoulder(J.S1, J.E1) : u1 ? "" : a1) + dmHead(J, view) + (t2 ? arm3("2").after : "") + (t1 ? arm3("1").after : "");
  } else {
    const far = J.grip && mid ? hand(J.E2, J.W2, true) + (J.midTop || "") : "";
    s += arm(J.S2, J.E2, J.W2, true) + (midOver ? "" : mid + far) + leg(J.H2, J.K2, J.A2, J.T2, true);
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
  // the fingers close around what is held, so a closed hand is drawn over it (a barbell plate stays in front)
  const fist = !J.grip || !gearFront || J.eq === "bb" && !J.front ? "" : J.fists();
  return s + (gearFront || "") + fist + (J.overTop || "");
}
