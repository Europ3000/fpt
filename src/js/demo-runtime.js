// ---------- runtime ----------
// Make the key poses of a side-view pattern fit together, so every in-between is a movement a body can make. A far
// limb that only some poses move is filled in on the others, feet get an ankle angle, and between two poses a limb
// follows its hand/foot target when both poses set one (a hand stays on the floor), else its joints: shoulder,
// elbow, hip and knee each turn within their own range, so a limb never swings round the impossible way.
const DM_LIMBS = [["ua", "fa", ["hand", "hr"], "S1", "E1", "W1"], ["ub", "fb", ["hand2", "hr2"], "S2", "E2", "W2"],
  ["th", "sh", ["foot"], "H1", "K1", "A1"], ["tb", "sb", ["foot2"], "H2", "K2", "A2"]];
// [world key, parent key, joint key, lowest value, sign]: shoulder from -70 (arm past overhead) to 290 (arm behind the
// back), elbow and knee from a bit the wrong way to fully bent, hip from -60 (knee to chest) to 300 (leg far behind).
const DM_JOINTS = [["ua", "t", "js1", -70], ["fa", "ua", "je1", -110, -1], ["ub", "t", "js2", -70], ["fb", "ub", "je2", -110, -1],
  ["th", "t", "jh1", -60], ["sh", "th", "jk1", -100], ["tb", "t", "jh2", -60], ["sb", "tb", "jk2", -100]];
const dmAng = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
function dmPrep(pat){
  if (pat.fn || pat.kj) return;
  const K = pat.k.map(P => Object.assign({}, P)), keys = L => [L[0], L[1]].concat(L[2]), set = (P, L) => keys(L).some(k => P[k] !== undefined);
  if (pat.front){ pat.kj = K; return; }
  [[0, 1], [2, 3]].forEach(([n, f]) => {
    if (K.some(P => set(P, DM_LIMBS[f]))) K.forEach(P => { if (!set(P, DM_LIMBS[f])) keys(DM_LIMBS[n]).forEach((k, i) => { if (P[k] !== undefined) P[keys(DM_LIMBS[f])[i]] = P[k]; }); });
  });
  const feet = K.some(P => ["fd", "fd2", "fr", "fr2"].some(k => P[k] !== undefined)), wrap = (x, lo) => lo + ((x - lo) % 360 + 360) % 360;
  // a foot against something that never turns (the sled of a leg press) keeps its direction
  const still = K.every(P => P.foot && P.fd !== undefined && P.fd === K[0].fd && P.fd2 === K[0].fd2 && P.fr === undefined && P.fr2 === undefined);
  const rel = (Kn, A, T) => ((dmAng(Kn, A) - dmAng(A, T)) % 360 + 540) % 360 - 180;
  pat.ik = K.map(P => DM_LIMBS.map(L => L[2].some(k => P[k] !== undefined)));
  pat.kj = K.map(P => {
    const J = dmSolve(P, false), Q = Object.assign({}, P);
    if (feet && !still){ Q.fr = rel(J.K1, J.A1, J.T1); Q.fr2 = rel(J.K2, J.A2, J.T2); delete Q.fd; delete Q.fd2; }
    // wf: the elbow goes through the plane of the picture, so its angle stays as it is
    DM_LIMBS.forEach((L, i) => { if (set(P, L) && !(P.wf && !i)){ Q[L[0]] = dmAng(J[L[3]], J[L[4]]); Q[L[1]] = dmAng(J[L[4]], J[L[5]]); } });
    DM_JOINTS.forEach(([w, p, j, lo, sg]) => { if (Q[w] !== undefined) Q[j] = wrap(sg ? Q[p] - Q[w] : Q[w] - Q[p], lo); });
    DM_JOINTS.forEach(([w]) => delete Q[w]);
    return Q;
  });
}
// The pose a fraction u of the way from key pose a to key pose b.
// A hand that goes from target to target in a straight line can pass through the head (pressing overhead, a
// thruster, an upright row): then that arm turns its joints instead, so the hand travels in an arc in front of the face.
function dmArc(pat, a, b){
  const key = a + ">" + b; pat.arc = pat.arc || {};
  if (pat.arc[key] !== undefined) return pat.arc[key];
  pat.arc[key] = false;
  // does a hand pass through the face on the way (not where a key pose itself holds it)?
  const face = u => { const J = dmSolve(dmTween(pat, a, b, u), false), f = dmDir(J.t + 90);
    return [J.W1, J.W2].some(p => { const dx = p[0] - J.head[0], dy = p[1] - J.head[1], fw = dx * f[0] + dy * f[1], up = Math.abs(dx * f[1] - dy * f[0]);
      return fw < 9.5 && fw > -6 && up < 8; }); };
  let near = false;
  if (!face(0) && !face(1)) for (let i = 1; i < 8 && !near; i++) near = face(i / 8);
  return pat.arc[key] = near;
}
function dmTween(pat, a, b, u){
  dmPrep(pat);
  if (pat.ik && !pat.front && a !== b && !(pat.arc && (a + ">" + b) in pat.arc)) dmArc(pat, a, b);
  const A = Object.assign({}, pat.kj[a]), B = Object.assign({}, pat.kj[b]);
  const arc = pat.ik && !pat.front && pat.arc && pat.arc[a + ">" + b];
  if (pat.ik) DM_LIMBS.forEach((L, i) => {
    const drop = pat.ik[a][i] && pat.ik[b][i] && !(arc && i < 2) ? DM_JOINTS.filter(j => j[0] === L[0] || j[0] === L[1]).map(j => j[2]) : L[2];
    drop.forEach(k => { delete A[k]; delete B[k]; });
  });
  const P = dmLerp(A, B, u);
  DM_JOINTS.forEach(([w, p, j, , sg]) => { if (P[j] !== undefined) P[w] = sg ? P[p] - P[j] : P[p] + P[j]; });
  return P;
}
// How a movement runs over time. Lifting: a smooth push that starts and stops without a jerk, a bit quicker at the start.
// Lowering: under control, the same speed almost all the way. Quick cycles (running, jumping) swing without stopping.
const dmLift = u => { u = Math.pow(u, .88); return u * u * u * (10 - 15 * u + 6 * u * u); };
const dmLower = (u, a = .22) => { const v = 1 / (1 - a); return u < a ? v * u * u / (2 * a) : u < 1 - a ? v * (u - a / 2) : 1 - v * (1 - u) * (1 - u) / (2 * a); };
const dmWave = u => (1 - Math.cos(Math.PI * u)) / 2;
const dmQuick = pat => !pat.loop && pat.tm[0] <= .7 && pat.tm[1] <= .7;
function demoPose(pat, sec){
  const breath = P => { P.br = Math.sin(sec * 1.75); return P; };   // the chest moves as you breathe
  if (pat.fn) return { P: breath(pat.fn((sec / pat.period) % 1)), ph: 0 };
  const n = pat.k.length, segs = pat.loop ? n : 2, tm = pat.tm, cyc = dmQuick(pat), hold = pat.hold !== undefined ? pat.hold : cyc ? 0 : pat.loop ? .1 : .3;
  const total = tm.slice(0, segs).reduce((a, b) => a + b + hold, 0);
  let x = sec % total, i = 0;
  while (x > tm[i] + hold){ x -= tm[i] + hold; i++; }
  const from = pat.loop ? i : i === 0 ? 0 : 1, to = pat.loop ? (i + 1) % n : i === 0 ? 1 : 0, u = Math.min(1, x / tm[i]);
  const e = cyc ? dmWave(u) : pat.flow ? .7 * u + .3 * dmWave(u) : pat.loop ? dmLower(u, .4) : tm[i] < tm[1 - i] ? dmLift(u) : dmLower(u);
  return { P: breath(dmTween(pat, from, to, e)), ph: i };
}
// From which side you look at a side view: a bit from the front (1) or, when the exercise works the back of the body, a bit from behind (-1).
const dmAz = (pat, mus) => pat.az || ([...mus.p].some(k => DM_BACKSIDE.has(k)) && ![...mus.p].some(k => DM_FRONTSIDE.has(k)) ? -1 : 1);
function demoSvg(pat, P, path = "", over = "", mus = null){
  mus = mus || pat.mus || (pat.mus = dmMuscles("", pat));
  dmDefs = []; dmLamp = DM_LAMP; dmDepth = pat.front ? [0, -.2] : [.34 * dmAz(pat, mus), -.17];
  const s = pat.draw ? pat.draw(P, mus) : demoDraw(pat, P, path, over, mus);   // draw: a close-up of a hand or foot
  return `<defs>${dmDefs.join("")}</defs>${s}`;
}
// The direction of a dumbbell handle in hand i (1 near, 2 far), pointing to the side of the thumb.
function dmHoldAxis(J, i, pat){
  const e = dmDir(dmAng(J["E" + i], J["W" + i]));
  if (pat.turn === "up") return [0, -1, .001];
  if (J.front) return dmThumb(e, Math.sign(J.S[0] - J["S" + i][0]) || 1, J.view === "b" ? -1 : 1, pat.turn);
  const t = (pat.turn || 0) * Math.PI / 180;
  return [e[1] * Math.cos(t), -e[0] * Math.cos(t), (i === 1 ? -1 : 1) * (pat.sup ? -1 : 1) * Math.sin(t)];
}
function demoDraw(pat, P, path, over, mus){
  if (pat.lie) dmLamp = [.68, -.42, .6];   // the figure is turned a quarter, the lamp is not
  const J = dmDeep(dmSolve(P, !!pat.front), pat), eq = pat.eq;
  J.view = dmView(pat, mus); J.nb = pat.nb; dmTilt(J, J.view);
  J.hold = pat.sup ? "sup" : pat.side ? "side" : "over"; J.eq = eq; J.flat = pat.flat; J.one = pat.one; J.hf = pat.hf;
  if (pat.ax) J.ax = pat.ax(J);   // what each hand holds, when it does not follow from the gear
  if (pat.hang){ P = Object.assign({}, P, { hc: .6 }); J.P = P; J.hang = true; }
  J.grip = pat.hang ? false : pat.grip !== undefined ? pat.grip : !!(eq && eq !== "none" && eq !== "ball" || pat.anchor || pat.cables);
  const c = dmMix(J.W1, J.W2, .5);   // between the hands: where a bar or cable is held
  let back = path + (pat.mat ? DG.mat(pat.mat[0], pat.mat[1]) : "") + (pat.back ? pat.back(J) : ""), front = "", mid = "", over_ = false;
  if (pat.anchor) back += DG.cable(J.front || pat.one ? J.W1 : c, pat.anchor);
  // two cables with D-handles: in front of the body, as the hands are
  if (pat.cables) front += [[J.W1, pat.cables[1]], [J.W2, pat.cables[0]]].map(([W, a]) => DG.cable(dmAdd(W, dmDir(dmAng(W, a)), 8.5), a) + DG.dgrip(W, a)).join("");
  const dbA = pat.dbA === "arm" ? dmAng(J.E1, J.W1) + 90 : pat.dbA || 0;
  // Side view: does what both hands hold pass in front of the body, seen from this side? It does on the side you look at.
  const fwd = dmDir(J.t + 90), ahead = Math.sign((c[0] - J.S[0]) * fwd[0] + (c[1] - J.S[1]) * fwd[1]) || 1;
  if (!J.front) over_ = ahead * Math.sign(dmDepth[0] * fwd[0] + dmDepth[1] * fwd[1] || 1) > 0;
  if (eq === "bb"){
    if (J.front) front += DG.barFront(J.W1, J.W2, pat.plateR || 10);
    else {
      const r = pat.plateR || 10, p = z => dmZ(c, z);
      back += DG.rod(p(28), p(20), 1.9) + DG.plate(p(22), r);
      mid = DG.rod(p(22), p(-11), 1.7);
      front += DG.rod(p(-11), p(-27), 1.9) + DG.plate(p(-20), r, "dm-near");
    }
  }
  else if (eq === "db"){
    // the handle lies across the palm, so it follows the forearm: turn 0 = thumbs up (hammer grip), 90 = thumbs in (or out with sup)
    J.ax = [1, 2].map(i => dmHoldAxis(J, i, pat));
    const a = DG.db3(J.W1, J.ax[0]), b = DG.db3(J.W2, J.ax[1]);
    J.overTop = a[1]; front += a[0];
    if (pat.one) J.ax[1] = null;
    else if (J.front){ front += b[0]; J.overTop += b[1]; } else { mid = b[0]; J.midTop = b[1]; over_ = false; }
  }
  // hanging from both palms, under the upper head: between the hands, so the near hand is in front of it
  else if (eq === "db1" && pat.hang) mid = DG.db(dmAdd(dmAdd(c, dmDir(dmAng(dmMix(J.E1, J.E2, .5), c)), 4.2), [pat.hang - 1, 4]), 90);
  else if (eq === "db1") front += DG.db(pat.one ? J.W1 : c, dbA);
  else if (eq === "kb") front += DG.kb(c, dmAng(J.E1, J.W1));
  else if (eq === "ball") front += DG.ball(J.front ? c : dmAdd(c, dmDir(dmAng(J.E1, J.W1)), 4));
  else if (eq === "handle"){ if (pat.cables) ; else if (J.front || pat.one) front += DG.handle(J.W1) + (J.front ? DG.handle(J.W2) : ""); else mid = DG.grip(J.W1, J.W2); }
  if (pat.mid) mid += pat.mid(J);
  if (pat.front_) front += pat.front_(J);
  if (pat.rope){
    const v = dmDir(P.rp * 360 - 90), q = dmAdd(dmMix(J.W1, J.W2, .5), v, v[1] > 0 ? 108 : 122), s = `<path d="M${dmPt(J.W2)}Q${dmPt(q)} ${dmPt(J.W1)}" class="dm-cable dm-rope"/>`;
    if (v[0] > 0) front += s; else back += s;   // in front of you or behind you
  }
  front += over;
  // what is drawn on top of the figure (pat.top) can lie in the hands: then the fingers close over it
  const k = dmBody.k, fig = dmFigure(J, mus, back, front, mid, over_), top = pat.top ? pat.top(J) + (J.grip ? J.fists() : "") : "";
  if (pat.lie) return dmRoom(true) + DG.mat(8, 142) + (pat.under ? pat.under() : "") + dmSoft(80, 108, 66, 5, .9) + `<g transform="matrix(0 -1 1 0 20 173)">${fig}${top}</g>`;
  if (pat.plan) return `<rect x="-90" y="-50" width="340" height="200" class="dm-floor"/>${dmSoft(83, 62, 44, 82, pat.plan === "bench" ? .4 : .8)}${pat.plan === "bench" ? dmSoft(80, 40, 26, 50, .9) + (b => b + dmFillPath(b, dmGrad([80, 40], [1, 0], 14)))('<rect x="67" y="-6" width="26" height="74" rx="3" class="dm-pad"/>') : '<rect x="50" y="-8" width="60" height="140" rx="3" class="dm-mat"/>'}${dmSoft(83, 60, 30, 62, pat.plan === "bench" ? .3 : .8)}${fig}${top}`;
  return dmRoom(J.front) + `<g transform="translate(80 108.5) scale(${dmF(k * 100) / 100}) translate(-80 -108.5)">${dmShadows(J)}${fig}${top}</g>`;
}
const demoLive = new Set(), demoAll = new Set();
// Frame the view to the movement (the top follows the highest point of figure and gear) and trace the path of
// the bar or of the body part that moves most, so the range of motion stays visible.
function demoFit(d){
  const pat = d.pat, n = pat.fn ? 8 : pat.k.length, front = !!pat.front, view = dmView(pat, d.mus || dmMuscles("", pat));
  // a fixed frame: close-ups, lying on the side, seen from above
  const vb = pat.vb || (pat.lie ? "0 24 160 94" : pat.plan ? "0 -6 160 126" : "");
  if (vb){ d.svg.setAttribute("viewBox", vb); d.path = ""; d.track = null; return; }
  let top = pat.hi === undefined ? 108 : pat.hi;   // hi: how high the gear reaches
  for (let i = 0; i < n; i++){
    const P = pat.fn ? pat.fn(i / n) : dmTween(pat, i, i, 0), J = dmTilt(dmSolve(P, front), view);
    top = Math.min(top, J.head[1] - 9, J.W1[1] - 12, J.W2[1] - 12);
    (demoSvg(pat, P).match(/\b(?:y1|y2|y|cy)="-?[\d.]+"/g) || []).forEach(m => { top = Math.min(top, parseFloat(m.split('"')[1]) - 4); });
  }
  const y0 = Math.max(-44, Math.min(18, Math.floor(108.5 - (108.5 - top) * dmBody.k - 3)));
  d.svg.setAttribute("viewBox", `0 ${y0} 160 ${118 - y0}`);
  d.path = ""; d.track = null;
  if (pat.fn || pat.loop || pat.k.length !== 2) return;
  const pts = []; for (let i = 0; i <= 12; i++) pts.push(dmTilt(dmSolve(dmTween(pat, 0, 1, i / 12), front), view));
  let best = null, far = 8;
  // with a weight follow the hand; without, the body part that moves most (hands count a bit less, so a lean
  // shows the shoulders rather than the swinging arms)
  (pat.eq && pat.eq !== "none" ? ["W1"] : ["W1", "S", "H", "K1", "A1"]).forEach(key => {
    const a = pts[0][key], b = pts[12][key], dd = Math.hypot(a[0] - b[0], a[1] - b[1]) * (key === "W1" && !(pat.eq && pat.eq !== "none") ? .7 : 1);
    if (dd > far){ far = dd; best = key; }
  });
  if (!best) return;
  d.path = `<polyline points="${pts.map(J => dmF(J[best][0]) + "," + dmF(J[best][1])).join(" ")}" class="dm-path"/>`;
  // The arrow runs beside the path. Try a few spots (along the path, either side, a few distances) and keep the one
  // that stays clear of body and weight during the whole movement (a few units is enough, closer to the path is
  // better), inside the view and above the floor.
  const t = d.track = pts.map(J => J[best]), L = Math.hypot(t[12][0] - t[0][0], t[12][1] - t[0][1]) || 1, k = dmBody.k;
  const v = [(t[12][0] - t[0][0]) / L, (t[12][1] - t[0][1]) / L], q = [-v[1], v[0]], len = Math.min(18, L * .7), body = [];
  const wr = pat.eq === "bb" ? (pat.plateR || 10) + 1 : pat.eq && pat.eq !== "none" ? 6 : 3;
  pts.forEach(J => {
    [["H", "S", 6], ["S", "head", 0], ["S1", "E1", 4], ["E1", "W1", 3], ["S2", "E2", 4], ["E2", "W2", 3], ["H1", "K1", 5], ["K1", "A1", 3.5], ["H2", "K2", 5], ["K2", "A2", 3.5]]
      .forEach(([a, b, r]) => { for (let i = 0; i <= 4; i++) body.push([dmMix(J[a], J[b], i / 4), r]); });
    body.push([J.head, 8.5], [J.W1, wr], [J.W2, wr]);
  });
  (pat.avoid || []).forEach(q => body.push([[q[0], q[1]], q[2]]));   // gear the arrow must not cover
  const clear = p => Math.min(...body.map(([b, r]) => Math.hypot(p[0] - b[0], p[1] - b[1]) - r));
  const inView = p => { const x = 80 + (p[0] - 80) * k, y = 108.5 - (108.5 - p[1]) * k; return x > 3 && x < 157 && y > y0 + 3 && y < 102; };
  let score = -1e9;
  const shift = len / 2 + 8;
  [6, 3, 9].forEach(at => [1, -1].forEach(sg => [4, 9, 14, 20].forEach(off => [0, shift, -shift, shift * 1.7, -shift * 1.7].forEach(al => {
    const c = dmAdd(dmAdd(t[at], q, sg * off), v, al), ps = [c, dmAdd(c, v, len / 2), dmAdd(c, v, -len / 2)];
    const sc = Math.min(4, ...ps.map(clear)) - off * .12 - Math.abs(at - 6) * .15 - (al ? 1.5 : 0) - (ps.every(inView) ? 0 : 50);
    if (sc > score){ score = sc; d.at = at; d.side = [q[0] * sg, q[1] * sg]; d.off = off; d.al = al; }
  }))));
}
// An arrow beside the traced path that shows where the movement goes now (phase 0: to the end pose, phase 1: back).
function demoArrow(d, ph){
  if (!d.track) return "";
  const t = d.track, a = t[ph === 1 ? 12 : 0], b = t[ph === 1 ? 0 : 12], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-v[1], v[0]];
  const len = Math.min(18, L * .7), c = dmAdd(dmAdd(t[d.at], d.side, d.off), [t[12][0] - t[0][0], t[12][1] - t[0][1]], d.al / (Math.hypot(t[12][0] - t[0][0], t[12][1] - t[0][1]) || 1)), p0 = dmAdd(c, v, -len / 2), p1 = dmAdd(c, v, len / 2), base = dmAdd(p1, v, -4.6);
  return `<path d="M${dmPt(p0)}L${dmPt(base)}" class="dm-arrowl"/><path d="M${dmPt(p1)}L${dmPt(dmAdd(base, n, 3.2))}L${dmPt(dmAdd(base, n, -3.2))}Z" class="dm-arrow"/>`;
}
// Redraw every demo on screen (also paused ones) after the profile changed.
function demoRefit(){
  dmBodyFit();
  demoAll.forEach(d => { if (!d.el.isConnected) demoAll.delete(d); else if (d.P){ demoFit(d); d.g.innerHTML = demoSvg(d.pat, d.P, d.path, demoArrow(d, Math.max(0, d.ph)), d.mus); } });
}
let demoRaf = 0, demoCost = 0, demoLast = 0;
const demoReduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function demoTick(now){
  demoRaf = 0;
  // a slow phone: when drawing takes long, 30 pictures a second instead of 60, so scrolling and tapping stay smooth
  if (demoCost > 7 && now - demoLast < 30){ demoRaf = requestAnimationFrame(demoTick); return; }
  demoLast = now;
  const t0 = performance.now();
  demoLive.forEach(d => {
    if (!d.el.isConnected || (d.details && !d.details.open) || d.el.closest("[hidden]")){ demoLive.delete(d); return; }
    if (d.paused) return;
    const sec = Math.max(0, now - d.t0) / 1000, { P, ph } = demoPose(d.pat, sec);
    d.P = P; d.g.innerHTML = demoSvg(d.pat, P, d.path, demoArrow(d, ph), d.mus);
    if (ph !== d.ph){ d.ph = ph; d.label.textContent = demoLabel(d.pat, ph); }
  });
  demoCost += (performance.now() - t0 - demoCost) * .1;
  if (demoLive.size) demoRaf = requestAnimationFrame(demoTick);
}
function demoLabel(pat, i){
  const t = pat.tm && !pat.loop && pat.ph[1] !== pat.ph[0] && !/adem/i.test(pat.ph[1]) ? ` · ${String(pat.tm[i]).replace(".", ",")} s` : "";
  return (pat.ph[i] || pat.ph[0]) + t;
}
// Build the demo inside a card; it plays while its <details> is open.
// Breathing pacer: a circle that grows while you breathe in, waits while you hold and shrinks while you breathe out.
function mountBreath(box, phases){
  const total = phases.reduce((a, p) => a + p[1], 0);
  box.hidden = false;
  box.innerHTML = `<div class="breath" role="img" aria-label="Ademhalingsbegeleider"><div class="breath-ring"><div class="breath-dot"></div></div>
    <b class="breath-ph" aria-live="off"></b><small class="breath-n"></small></div>
    <div class="demo-cap"><span></span><button type="button" class="demo-play" aria-label="Pauzeren">❚❚</button></div>`;
  const dot = box.querySelector(".breath-dot"), ph = box.querySelector(".breath-ph"), n = box.querySelector(".breath-n"), btn = box.querySelector(".demo-play");
  const details = box.closest("details");
  let t0 = performance.now(), paused = false, pausedAt = 0, last = -1, raf = 0;
  const show = t => {
    let x = t % total, i = 0, from = phases[phases.length - 1][2];
    while (x >= phases[i][1]){ x -= phases[i][1]; from = phases[i][2]; i++; }
    const [label, sec, to] = phases[i], u = x / sec, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    dot.style.transform = `scale(${.35 + .65 * (from + (to - from) * e)})`;
    if (i !== last){ ph.textContent = label; last = i; }
    n.textContent = String(Math.ceil(sec - x));
  };
  const tick = now => {
    if (!box.isConnected || (details && !details.open) || paused){ raf = 0; return; }
    show(Math.max(0, now - t0) / 1000); raf = requestAnimationFrame(tick);
  };
  const start = () => { if (demoReduced() || paused || raf) return; raf = requestAnimationFrame(tick); };
  show(0);
  if (demoReduced()){ btn.hidden = true; ph.textContent = phases.map(p => `${p[0]} ${fmt(p[1])}`).join(" · "); n.textContent = ""; return; }
  btn.onclick = () => {
    paused = !paused; btn.textContent = paused ? "▶" : "❚❚"; btn.setAttribute("aria-label", paused ? "Afspelen" : "Pauzeren");
    if (paused) pausedAt = performance.now(); else { t0 += performance.now() - pausedAt; start(); }
  };
  if (details){ details.addEventListener("toggle", () => { if (details.open) start(); }); if (details.open) start(); }
  else start();
}
function mountDemo(box, name, type){
  if (BREATH[name]) return mountBreath(box, BREATH[name]);
  const key = demoKey(name, type), pat = key && DEMOS[key];
  if (!pat){ box.hidden = true; return; }
  // folded: draw it when it opens (every exercise card has one, and most stay folded)
  const fold = box.closest("details");
  if (fold && !fold.open) return void fold.addEventListener("toggle", () => mountDemo(box, name, type), { once: true });
  dmBodyFit();
  demoAll.forEach(d => { if (!d.el.isConnected || d.el === box) demoAll.delete(d); });
  const mus = dmMuscles(name, pat), st = typeof isStretch === "function" && isStretch(name);
  const keyRow = mus.p.size ? `<div class="demo-key"><span><i class="k1"></i>${st ? "Rekt vooral" : "Sterk aangesproken"}</span>${mus.s.size ? `<span><i class="k2"></i>${st ? "Ook" : "Minder sterk aangesproken"}</span>` : ""}</div>` : "";
  box.innerHTML = `<svg viewBox="0 -36 160 154" role="img" aria-label="Animatie: ${esc(name)}"><g></g></svg>${keyRow}
    <div class="demo-cap"><span class="demo-ph" aria-live="off"></span><button type="button" class="demo-play" aria-label="Pauzeren">❚❚</button></div>`;
  const d = { el: box, pat, svg: box.querySelector("svg"), g: box.querySelector("g"), label: box.querySelector(".demo-ph"), details: box.closest("details"), t0: performance.now(), ph: -1, paused: false, mus };
  demoFit(d);
  const still = () => { const { P } = demoPose(pat, pat.fn ? .25 * pat.period : (pat.tm[0] + .3)); d.P = P; d.g.innerHTML = demoSvg(pat, P, d.path, demoArrow(d, 0), d.mus); d.label.textContent = demoLabel(pat, 0); };
  still();
  demoAll.add(d);
  const btn = box.querySelector(".demo-play");
  const start = () => { if (demoReduced() || d.paused) return; d.t0 = performance.now(); demoLive.add(d); if (!demoRaf) demoRaf = requestAnimationFrame(demoTick); };
  btn.onclick = () => { d.paused = !d.paused; btn.textContent = d.paused ? "▶" : "❚❚"; btn.setAttribute("aria-label", d.paused ? "Afspelen" : "Pauzeren"); if (!d.paused){ d.t0 = performance.now(); start(); } };
  if (demoReduced()){ btn.hidden = true; }
  if (d.details){ d.details.addEventListener("toggle", () => { if (d.details.open) start(); }); if (d.details.open) start(); }
  else start();
}


