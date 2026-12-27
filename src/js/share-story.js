// ---------- Instagram story: animated styles, recording, sharing ----------
// Instagram: an animated retro story (1080×1920) in one of three styles, shared as a video or a photo.
const STORY_W = 1080, STORY_H = 1920, STORY_DUR = 6, STORY_HOLD = 1.5;
const clamp01 = v => Math.max(0, Math.min(1, v));
const easeOut = u => 1 - Math.pow(1 - clamp01(u), 3);
const phase = (t, a, b) => clamp01((t - a) / (b - a));
const popIn = u => { u = clamp01(u); return u === 0 || u === 1 ? u : Math.pow(2, -10 * u) * Math.sin((u * 10 - .75) * 2 * Math.PI / 3) + 1; };
// Largest font size (down from `size`) at which the text fits in maxW; `font` is like "900 {s}px Fraunces".
function fitFont(x, text, font, size, maxW){ let z = size; x.font = font.replace("{s}", z); while (z > 14 && x.measureText(text).width > maxW){ z -= 2; x.font = font.replace("{s}", z); } return z; }
function storyData(sm){
  const cardioMin = Math.round(sm.cardio.reduce((a, c) => a + (c.min || 0), 0));
  const tiles = [{ lab: tr("Duur"), v: sm.mins, unit: "min" },
    sm.sets ? { lab: tr("Sets"), v: sm.sets, unit: "" } : { lab: tr("Cardio"), v: cardioMin, unit: "min" },
    sm.volume ? { lab: tr("Volume"), v: Math.round(toU(sm.volume)), unit: U() } : sm.km ? { lab: tr("Afstand"), v: Math.round(unitShown("km", sm.km) * 10) / 10, unit: unitName("km"), dec: true } : { lab: tr("Calorieën"), v: sm.kcal || 0, unit: "kcal" }];
  const rows = sm.exs.map(e => [e.name, tr(setText(topSet(e.sets))), tr(`${e.sets.length} ${e.sets.length === 1 ? "set" : "sets"}`)])
    .concat(sm.cardio.map(c => { const [n, v] = cardioParts(c); return [n, v, ""]; }));
  return { title: tr("Training klaar"), date: longDate(sm.date), sub: [sm.scheme, sm.title].filter(Boolean).join(" · "), tiles, rows,
    pr: sm.prs.join(", "), prLabel: tr("Nieuw record"), rtl: document.documentElement.dir === "rtl" };
}
const countText = (tile, u) => { const v = tile.v * easeOut(u); return tile.dec ? fmt(Math.round(v * 10) / 10) : fmt(Math.round(v)); };
async function storyAssets(){
  if (storyAssets.cache) return storyAssets.cache;
  try { await Promise.all(["900 80px Fraunces", "700 40px Inter", "500 34px Inter", "italic 800 80px 'Barlow Condensed'", "32px 'Press Start 2P'", "800 60px Orbitron"].map(f => document.fonts.load(f))); } catch {}
  let logo = null; try { logo = await logoImage(); } catch {}
  const layer = draw => { const c = document.createElement("canvas"); c.width = STORY_W; c.height = STORY_H; draw(c.getContext("2d")); return c; };
  const grain = layer(x => { for (let i = 0; i < 2600; i++){ x.fillStyle = `rgba(60,40,20,${Math.random() * .05})`; x.fillRect(Math.random() * STORY_W, Math.random() * STORY_H, 2, 2); } });
  const scan = layer(x => { x.fillStyle = "rgba(0,0,0,.22)"; for (let y = 0; y < STORY_H; y += 6) x.fillRect(0, y, STORY_W, 2); });
  const stars = Array.from({ length: 90 }, () => [Math.random() * STORY_W, Math.random() * STORY_H, 1 + Math.floor(Math.random() * 3), 40 + Math.random() * 160]);
  return storyAssets.cache = { logo, grain, scan, stars };
}
// A halftone sunburst (the "photo" in the newspaper style), made once per size.
function halftone(A, w, h){
  const cache = A.half || (A.half = {}), key = w + "x" + h; if (cache[key]) return cache[key];
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
  x.fillStyle = "#ebe1c9"; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(35,26,18,.78)";
  const cx = w / 2, cy = h / 2, md = Math.hypot(cx, cy);
  for (let y = 8, row = 0; y < h; y += 15, row++) for (let X = 8 + (row % 2) * 7; X < w; X += 15){
    const ray = .5 + .5 * Math.sin(Math.atan2(y - cy, X - cx) * 12), r = .6 + 6.8 * ray * Math.hypot(X - cx, y - cy) / md;
    x.beginPath(); x.arc(X, y, r, 0, Math.PI * 2); x.fill();
  }
  return cache[key] = c;
}
// Each style draws one frame at time t (seconds); the last frame is the photo. Three families (fam, like the
// app's own styles), each with two light and two dark ones.
const STORY_STYLES = {
  poster: { name: "Retro", sub: "Jaren 70", fam: "retro", draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, INK = "#2a1d14", MUTED = "#7b6552", EMBER = "#cf3f1f", MUST = "#d9971c", TEAL = "#157a6e", CARD = "#fffaf0";
    x.fillStyle = "#f3e8d2"; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, 360); x.rotate(t * .12);
    for (let i = 0; i < 24; i++){ x.fillStyle = i % 2 ? "rgba(217,151,28,.16)" : "rgba(207,63,31,.09)"; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 1500, i * Math.PI / 12, (i + 1) * Math.PI / 12); x.closePath(); x.fill(); }
    x.restore();
    x.drawImage(A.grain, 0, 0);
    const stripes = (y, u) => [[EMBER, 0], [MUST, 14], [TEAL, 28]].forEach(([col, dy], i) => { x.fillStyle = col; x.fillRect(70, y + dy, Math.max(0, (W - 140) * easeOut(u - i * .12)), 9); });
    stripes(110, phase(t, 0, 1));
    const lp = popIn(phase(t, .15, 1.2));
    if (A.logo && lp > 0){ const z = 300 * lp; x.drawImage(A.logo, W / 2 - z / 2, 360 - z / 2, z, z); }
    x.textAlign = "center"; x.direction = d.rtl ? "rtl" : "ltr";
    const tp = easeOut(phase(t, .7, 1.4));
    x.globalAlpha = tp;
    x.fillStyle = INK; fitFont(x, d.title, "900 {s}px Fraunces", 96, W - 140); x.fillText(d.title, W / 2, 640 - (1 - tp) * 60);
    x.fillStyle = MUTED; x.font = "500 38px Inter"; x.fillText(d.date, W / 2, 705);
    x.fillStyle = EMBER; fitFont(x, d.sub, "700 {s}px Inter", 44, W - 160); x.fillText(d.sub, W / 2, 770);
    x.globalAlpha = 1;
    const tw = (W - 200) / 3;
    d.tiles.forEach((tl, i) => {
      const u = phase(t, 1.2 + i * .2, 1.8 + i * .2); if (!u) return;
      const k = popIn(u), tx = 70 + i * (tw + 30), ty = 830, cx = tx + tw / 2;
      x.save(); x.translate(cx, ty + 110); x.scale(k, k); x.translate(-cx, -(ty + 110));
      x.fillStyle = "rgba(42,29,20,.14)"; roundRect(x, tx + 8, ty + 8, tw, 220, 28); x.fill();
      x.fillStyle = CARD; roundRect(x, tx, ty, tw, 220, 28); x.fill();
      const lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, phase(t, 1.3 + i * .2, 2.8 + i * .2));
      x.fillStyle = MUTED; fitFont(x, lab, "700 {s}px Inter", 30, tw - 24); x.fillText(lab, cx, ty + 60);
      x.fillStyle = i === 2 ? TEAL : INK; fitFont(x, val, "900 {s}px Fraunces", 84, tw - 24); x.fillText(val, cx, ty + 155);
      x.fillStyle = MUTED; x.font = "500 30px Inter"; x.fillText(tl.unit, cx, ty + 198);
      x.restore();
    });
    const max = d.pr ? 5 : 6, lx = d.rtl ? W - 90 : 90, rx = d.rtl ? 90 : W - 90;
    d.rows.slice(0, max).forEach(([n, v, sets], i) => {
      const u = easeOut(phase(t, 2.4 + i * .18, 2.9 + i * .18)); if (!u) return;
      const y = 1140 + i * 80, off = (1 - u) * 120 * (d.rtl ? -1 : 1), vv = [v, sets].filter(Boolean).join("  ·  ");
      x.globalAlpha = u;
      x.fillStyle = INK; x.textAlign = d.rtl ? "right" : "left"; fitFont(x, n, "700 {s}px Inter", 40, 540); x.fillText(n, lx + off, y);
      x.fillStyle = MUTED; x.textAlign = d.rtl ? "left" : "right"; fitFont(x, vv, "500 {s}px Inter", 34, 360); x.fillText(vv, rx + off, y);
      x.fillStyle = "rgba(42,29,20,.12)"; x.fillRect(90, y + 26, W - 180, 2);
      x.globalAlpha = 1;
    });
    x.textAlign = "center";
    if (d.rows.length > max && t > 3.4){ x.fillStyle = MUTED; x.font = "500 32px Inter"; x.fillText(`+${d.rows.length - max}`, W / 2, 1140 + max * 80); }
    if (d.pr && t > 3.6){
      const k = 1 + .03 * Math.sin((t - 3.6) * 6) * (1 - phase(t, 5, 6)), y = 1140 + max * 80 + 40;
      x.save(); x.translate(W / 2, y + 48); x.scale(k * popIn(phase(t, 3.6, 4.2)), k * popIn(phase(t, 3.6, 4.2))); x.translate(-W / 2, -(y + 48));
      x.fillStyle = EMBER; roundRect(x, 90, y, W - 180, 96, 48); x.fill();
      const txt = `▲ ${d.prLabel}: ${d.pr}`; x.fillStyle = "#fff"; fitFont(x, txt, "800 {s}px Inter", 40, W - 240); x.fillText(txt, W / 2, y + 62);
      x.restore();
    }
    stripes(H - 230, phase(t, .3, 1.3));
    x.globalAlpha = easeOut(phase(t, .5, 1.5));
    x.fillStyle = INK; x.font = "900 54px Fraunces"; x.fillText("Fitness Progress Tracker", W / 2, H - 120);
    x.fillStyle = MUTED; x.font = "500 32px Inter"; x.fillText(APP_HOST, W / 2, H - 70);
    x.globalAlpha = 1;
  } },
  plain: { name: "Standaard", sub: "Strak en sportief", fam: "plain", draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, INK = "#0f172a", MUTED = "#64748b", ORANGE = "#ff4d17", BLUE = "#1d64f2", LINE = "#dde3ea";
    const rtl = d.rtl, lx = rtl ? W - 80 : 80, al = rtl ? "right" : "left", ar = rtl ? "left" : "right", sx = rtl ? -1 : 1;
    x.fillStyle = "#eef2f6"; x.fillRect(0, 0, W, H);
    const bp = easeOut(phase(t, 0, .9));
    x.fillStyle = ORANGE; x.beginPath(); x.moveTo(0, 0); x.lineTo(W * 1.2 * bp, 0); x.lineTo(W * 1.2 * bp - 300, 600); x.lineTo(0, 660); x.closePath(); x.fill();
    x.fillStyle = BLUE; x.beginPath(); x.moveTo(W, H); x.lineTo(W - W * .6 * bp, H); x.lineTo(W, H - 380 * bp); x.closePath(); x.fill();
    x.direction = rtl ? "rtl" : "ltr";
    const lp = popIn(phase(t, .1, 1));
    if (A.logo && lp > 0){ const z = 140 * lp, lx0 = rtl ? W - 80 - 140 : 80; x.drawImage(A.logo, lx0 + (140 - z) / 2, 90 + (140 - z) / 2, z, z); }
    const tp = easeOut(phase(t, .45, 1.2)), title = d.title.toLocaleUpperCase(LOC());
    x.globalAlpha = tp; x.textAlign = al; x.fillStyle = "#fff";
    fitFont(x, title, "italic 800 {s}px 'Barlow Condensed'", 170, W - 160); x.fillText(title, lx - (1 - tp) * 90 * sx, 420);
    x.font = "600 40px Inter"; x.fillText(d.date, lx, 490);
    x.fillStyle = INK; fitFont(x, d.sub, "800 {s}px Inter", 46, W - 160); x.fillText(d.sub, lx, 730);
    x.globalAlpha = 1;
    const tw = (W - 200) / 3;
    d.tiles.forEach((tl, i) => {
      const u = easeOut(phase(t, 1.1 + i * .18, 1.7 + i * .18)); if (!u) return;
      const tx = rtl ? W - 70 - (i + 1) * tw - i * 30 : 70 + i * (tw + 30), ty = 790 + (1 - u) * 80, cx = tx + tw / 2;
      x.globalAlpha = u; x.save(); x.shadowColor = "rgba(15,23,42,.12)"; x.shadowBlur = 36; x.shadowOffsetY = 14;
      x.fillStyle = "#fff"; roundRect(x, tx, ty, tw, 230, 26); x.fill(); x.restore();
      x.fillStyle = i === 0 ? ORANGE : i === 1 ? BLUE : INK; x.fillRect(tx + 26, ty + 26, 46, 8);
      x.textAlign = "center";
      const lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, phase(t, 1.2 + i * .18, 2.7 + i * .18));
      x.fillStyle = MUTED; fitFont(x, lab, "700 {s}px Inter", 28, tw - 30); x.fillText(lab, cx, ty + 80);
      x.fillStyle = INK; fitFont(x, val, "italic 800 {s}px 'Barlow Condensed'", 112, tw - 30); x.fillText(val, cx, ty + 175);
      x.fillStyle = MUTED; x.font = "600 28px Inter"; x.fillText(tl.unit, cx, ty + 212);
      x.globalAlpha = 1;
    });
    const max = d.pr ? 5 : 6;
    d.rows.slice(0, max).forEach(([n, v, sets], i) => {
      const u = easeOut(phase(t, 2.3 + i * .16, 2.8 + i * .16)); if (!u) return;
      const y = 1150 + i * 84, off = (1 - u) * 100 * sx, vv = [v, sets].filter(Boolean).join("  ·  ");
      x.globalAlpha = u;
      x.fillStyle = i % 2 ? BLUE : ORANGE; x.beginPath(); x.arc(lx + off + 8 * sx, y - 13, 8, 0, Math.PI * 2); x.fill();
      x.fillStyle = INK; x.textAlign = al; fitFont(x, n, "700 {s}px Inter", 40, 520); x.fillText(n, lx + off + 34 * sx, y);
      x.fillStyle = MUTED; x.textAlign = ar; fitFont(x, vv, "600 {s}px Inter", 34, 360); x.fillText(vv, (rtl ? 80 : W - 80) + off, y);
      x.fillStyle = LINE; x.fillRect(80, y + 28, W - 160, 3);
      x.globalAlpha = 1;
    });
    x.textAlign = "center";
    if (d.rows.length > max && t > 3.3){ x.fillStyle = MUTED; x.font = "600 32px Inter"; x.fillText(`+${d.rows.length - max}`, W / 2, 1150 + max * 84); }
    if (d.pr && t > 3.5){
      const k = popIn(phase(t, 3.5, 4.1)), y = 1150 + max * 84 + 40;
      x.save(); x.translate(W / 2, y + 48); x.scale(k, k); x.translate(-W / 2, -(y + 48));
      x.fillStyle = BLUE; roundRect(x, 80, y, W - 160, 96, 20); x.fill();
      const txt = `▲ ${d.prLabel}: ${d.pr}`; x.fillStyle = "#fff"; fitFont(x, txt, "800 {s}px Inter", 40, W - 220); x.fillText(txt, W / 2, y + 62);
      x.restore();
    }
    x.globalAlpha = easeOut(phase(t, .5, 1.5)); x.textAlign = al;
    x.fillStyle = INK; x.font = "italic 800 64px 'Barlow Condensed'"; x.fillText("FITNESS PROGRESS TRACKER", lx, H - 130);
    x.fillStyle = MUTED; x.font = "600 32px Inter"; x.fillText(APP_HOST, lx, H - 80);
    x.globalAlpha = 1;
  } },
  future: { name: "Future", sub: "Neon", fam: "future", dark: true, draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, CY = "#22d3ee", VI = "#8b5cf6", PK = "#f472b6", INK = "#e8ecff", MUTED = "#9aa3c7";
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#060818"); bg.addColorStop(.55, "#120a2e"); bg.addColorStop(1, "#1b0b3a");
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    A.stars.forEach(([sx0, sy, sz, sp], i) => { x.fillStyle = `rgba(200,220,255,${.25 + .25 * Math.sin(t * 2 + i)})`; x.fillRect(sx0, sy * .7, sz, sz); });
    // neon grid floor moving towards you
    const hz = 1480;
    x.save(); x.beginPath(); x.rect(0, hz, W, H - hz); x.clip();
    x.strokeStyle = "rgba(139,92,246,.55)"; x.lineWidth = 2; x.shadowColor = VI; x.shadowBlur = 12;
    for (let i = -12; i <= 12; i++){ x.beginPath(); x.moveTo(W / 2, hz); x.lineTo(W / 2 + i * 180, H); x.stroke(); }
    for (let j = 0; j < 14; j++){ const z = ((j + (t * .8) % 1) / 14), y = hz + (H - hz) * z * z; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    x.restore();
    const glow = (col, b) => { x.shadowColor = col; x.shadowBlur = b; };
    x.textAlign = "center"; x.direction = d.rtl ? "rtl" : "ltr";
    // logo in a turning neon ring
    const lp = popIn(phase(t, .1, 1.1));
    x.save(); x.translate(W / 2, 330); x.rotate(t * .8);
    const rg = x.createLinearGradient(-170, 0, 170, 0); rg.addColorStop(0, CY); rg.addColorStop(1, PK);
    x.strokeStyle = rg; x.lineWidth = 8; x.setLineDash([60, 26]); glow(CY, 24); x.beginPath(); x.arc(0, 0, 170 * Math.max(.01, lp), 0, Math.PI * 2); x.stroke();
    x.restore(); x.shadowBlur = 0;
    if (A.logo && lp > 0){ const z = 230 * lp; x.drawImage(A.logo, W / 2 - z / 2, 330 - z / 2, z, z); }
    const tp = easeOut(phase(t, .6, 1.3)), title = d.title.toLocaleUpperCase(LOC());
    x.globalAlpha = tp;
    const tg = x.createLinearGradient(140, 0, W - 140, 0); tg.addColorStop(0, CY); tg.addColorStop(.5, VI); tg.addColorStop(1, PK);
    x.fillStyle = tg; glow(VI, 30); fitFont(x, title, "800 {s}px Orbitron", 88, W - 140); x.fillText(title, W / 2, 640 + (1 - tp) * 40);
    x.shadowBlur = 0; x.fillStyle = MUTED; x.font = "500 36px Inter"; x.fillText(d.date, W / 2, 705);
    x.fillStyle = CY; glow(CY, 14); fitFont(x, d.sub, "700 {s}px Inter", 42, W - 160); x.fillText(d.sub, W / 2, 768); x.shadowBlur = 0;
    x.globalAlpha = 1;
    const tw = (W - 200) / 3;
    d.tiles.forEach((tl, i) => {
      const u = phase(t, 1.2 + i * .2, 1.8 + i * .2); if (!u) return;
      const k = popIn(u), tx = 70 + i * (tw + 30), ty = 830, cx = tx + tw / 2;
      x.save(); x.translate(cx, ty + 110); x.scale(k, k); x.translate(-cx, -(ty + 110));
      x.fillStyle = "rgba(255,255,255,.06)"; roundRect(x, tx, ty, tw, 220, 26); x.fill();
      const bg2 = x.createLinearGradient(tx, ty, tx + tw, ty + 220); bg2.addColorStop(0, CY); bg2.addColorStop(1, PK);
      x.strokeStyle = bg2; x.lineWidth = 3; glow(i === 1 ? VI : CY, 18); roundRect(x, tx, ty, tw, 220, 26); x.stroke(); x.shadowBlur = 0;
      const lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, phase(t, 1.3 + i * .2, 2.8 + i * .2));
      x.fillStyle = MUTED; fitFont(x, lab, "700 {s}px Inter", 28, tw - 24); x.fillText(lab, cx, ty + 60);
      x.fillStyle = INK; glow(CY, 16); fitFont(x, val, "800 {s}px Orbitron", 70, tw - 30); x.fillText(val, cx, ty + 150); x.shadowBlur = 0;
      x.fillStyle = MUTED; x.font = "500 28px Inter"; x.fillText(tl.unit, cx, ty + 195);
      x.restore();
    });
    const max = d.pr ? 5 : 6, lx = d.rtl ? W - 90 : 90, rx = d.rtl ? 90 : W - 90;
    d.rows.slice(0, max).forEach(([n, v, sets], i) => {
      const u = easeOut(phase(t, 2.4 + i * .18, 2.9 + i * .18)); if (!u) return;
      const y = 1140 + i * 80, vv = [v, sets].filter(Boolean).join("  ·  ");
      x.globalAlpha = u;
      x.fillStyle = INK; x.textAlign = d.rtl ? "right" : "left"; fitFont(x, n, "700 {s}px Inter", 38, 540); x.fillText(n, lx, y);
      x.fillStyle = CY; x.textAlign = d.rtl ? "left" : "right"; fitFont(x, vv, "600 {s}px Inter", 34, 360); x.fillText(vv, rx, y);
      const lg = x.createLinearGradient(90, 0, (W - 180) * u + 90, 0); lg.addColorStop(0, "rgba(34,211,238,.5)"); lg.addColorStop(1, "rgba(244,114,182,0)");
      x.fillStyle = lg; x.fillRect(90, y + 24, (W - 180) * u, 2);
      x.globalAlpha = 1;
    });
    x.textAlign = "center";
    if (d.rows.length > max && t > 3.4){ x.fillStyle = MUTED; x.font = "500 32px Inter"; x.fillText(`+${d.rows.length - max}`, W / 2, 1140 + max * 80); }
    if (d.pr && t > 3.6){
      const k = (1 + .03 * Math.sin((t - 3.6) * 6) * (1 - phase(t, 5, 6))) * popIn(phase(t, 3.6, 4.2)), y = 1140 + max * 80 + 40;
      x.save(); x.translate(W / 2, y + 48); x.scale(k, k); x.translate(-W / 2, -(y + 48));
      const pg = x.createLinearGradient(90, 0, W - 90, 0); pg.addColorStop(0, VI); pg.addColorStop(1, PK);
      x.fillStyle = pg; glow(PK, 30); roundRect(x, 90, y, W - 180, 96, 48); x.fill(); x.shadowBlur = 0;
      const txt = `▲ ${d.prLabel}: ${d.pr}`; x.fillStyle = "#fff"; fitFont(x, txt, "800 {s}px Inter", 40, W - 240); x.fillText(txt, W / 2, y + 62);
      x.restore();
    }
    // scan line
    const sy = (t * 420) % H; x.fillStyle = "rgba(34,211,238,.07)"; x.fillRect(0, sy, W, 60);
    x.globalAlpha = easeOut(phase(t, .5, 1.5));
    x.fillStyle = INK; glow(VI, 22); x.font = "800 44px Orbitron"; fitFont(x, "FITNESS PROGRESS TRACKER", "800 {s}px Orbitron", 44, W - 140); x.fillText("FITNESS PROGRESS TRACKER", W / 2, H - 120); x.shadowBlur = 0;
    x.fillStyle = MUTED; x.font = "500 32px Inter"; x.fillText(APP_HOST, W / 2, H - 70);
    x.globalAlpha = 1;
  } },
  arcade: { name: "Arcade", sub: "8-bit", fam: "retro", dark: true, draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, PINK = "#ff3ea5", CYAN = "#29e6ff", YEL = "#ffe14d", GRN = "#3dff7a", PX = "'Press Start 2P', 'Courier New', monospace";
    const blink = (hz, from = 0) => t >= from && Math.floor((t - from) * hz * 2) % 2 === 0;
    x.fillStyle = "#0b0b2a"; x.fillRect(0, 0, W, H);
    A.stars.forEach(([sx, sy, sz, sp]) => { const yy = (sy + t * sp) % H; x.fillStyle = sz > 2 ? "#ffffff" : "rgba(255,255,255,.5)"; x.fillRect(Math.round(sx / 4) * 4, Math.round(yy / 4) * 4, sz * 3, sz * 3); });
    const tick = Math.floor(t * 6);
    for (let i = 0; i < W; i += 24){ x.fillStyle = (i / 24 + tick) % 2 ? PINK : CYAN; x.fillRect(i, 0, 24, 24); x.fillRect(W - 24 - i, H - 24, 24, 24); }
    for (let j = 24; j < H - 24; j += 24){ x.fillStyle = (j / 24 + tick) % 2 ? CYAN : PINK; x.fillRect(0, j, 24, 24); x.fillRect(W - 24, H - 24 - j, 24, 24); }
    x.textAlign = "center"; x.direction = d.rtl ? "rtl" : "ltr";
    const score = d.tiles[2];
    x.font = `26px ${PX}`; x.fillStyle = PINK; x.fillText("1UP", 170, 100); x.fillStyle = "#fff"; x.fillText("HI-SCORE", W / 2, 100); x.fillStyle = PINK; x.fillText("FPT", W - 170, 100);
    x.fillStyle = YEL; x.font = `34px ${PX}`; x.fillText(countText(score, phase(t, .5, 2.6)), W / 2, 152);
    // bouncing pixel dumbbell
    const DB = ["..XX........XX..", ".XXXX......XXXX.", ".XXXXOOOOOOXXXX.", ".XXXX......XXXX.", "..XX........XX.."];
    const bob = Math.round(Math.abs(Math.sin(t * 3)) * -30 / 6) * 6, px = 22, ox = W / 2 - 8 * px, oy = 230 + bob;
    DB.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === ".") return; x.fillStyle = ch === "X" ? (r === 0 || r === 4 ? "#c21f7e" : PINK) : "#d8d8e8"; x.fillRect(ox + c * px, oy + r * px, px, px); }));
    // the red FPT of the logo, in pixels
    x.font = `44px ${PX}`; x.lineWidth = 10; x.strokeStyle = "#fdf3dc"; x.fillStyle = "#7a1818"; x.fillText("FPT", W / 2 + 6, oy + 174);
    x.strokeText("FPT", W / 2, oy + 168); x.fillStyle = "#e03131"; x.fillText("FPT", W / 2, oy + 168);
    // title, typed letter by letter
    const title = d.title.toLocaleUpperCase(LOC()), shown = title.slice(0, Math.ceil(title.length * phase(t, .4, 1.4)));
    const z = fitFont(x, title, `{s}px ${PX}`, 64, W - 140);
    x.font = `${z}px ${PX}`; x.fillStyle = PINK; x.fillText(shown, W / 2 + 7, 487); x.fillStyle = "#fff"; x.fillText(shown, W / 2, 480);
    if (t > 1.5 && (blink(2, 1.5) || t > 4)){ x.fillStyle = YEL; x.font = `40px ${PX}`; x.fillText("STAGE CLEAR!", W / 2, 570); }
    x.globalAlpha = easeOut(phase(t, 1, 1.6));
    x.fillStyle = CYAN; fitFont(x, d.sub.toLocaleUpperCase(LOC()), `{s}px ${PX}`, 26, W - 160); x.fillText(d.sub.toLocaleUpperCase(LOC()), W / 2, 640);
    x.fillStyle = "rgba(255,255,255,.75)"; fitFont(x, d.date.toLocaleUpperCase(LOC()), `{s}px ${PX}`, 20, W - 160); x.fillText(d.date.toLocaleUpperCase(LOC()), W / 2, 690);
    x.globalAlpha = 1;
    const tw = (W - 200) / 3;
    d.tiles.forEach((tl, i) => {
      if (t < 1.4 + i * .25) return;
      const tx = 70 + i * (tw + 30), ty = 760, cx = tx + tw / 2;
      x.fillStyle = "rgba(41,230,255,.08)"; x.fillRect(tx, ty, tw, 200);
      x.strokeStyle = CYAN; x.lineWidth = 6; x.strokeRect(tx + 3, ty + 3, tw - 6, 194);
      const lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, phase(t, 1.5 + i * .25, 3 + i * .25));
      x.fillStyle = PINK; fitFont(x, lab, `{s}px ${PX}`, 20, tw - 30); x.fillText(lab, cx, ty + 50);
      x.fillStyle = YEL; fitFont(x, val, `{s}px ${PX}`, 44, tw - 30); x.fillText(val, cx, ty + 125);
      x.fillStyle = "#fff"; x.font = `18px ${PX}`; x.fillText(tl.unit.toLocaleUpperCase(LOC()), cx, ty + 170);
    });
    // experience bar
    const xp = easeOut(phase(t, 2.6, 3.6)), bx = 100, by = 1010, bw = W - 200;
    x.fillStyle = "#fff"; x.font = `22px ${PX}`; x.textAlign = d.rtl ? "right" : "left"; x.fillText("EXP", d.rtl ? W - bx : bx, by - 16);
    x.fillStyle = "#1c1c4a"; x.fillRect(bx, by, bw, 40);
    for (let k = 0; k < 20; k++){ if (k / 20 < xp){ x.fillStyle = k % 2 ? GRN : "#2bd965"; x.fillRect(bx + 4 + k * (bw - 8) / 20, by + 4, (bw - 8) / 20 - 4, 32); } }
    x.textAlign = "center";
    if (xp >= 1 && blink(2.5, 3.6)){ x.fillStyle = GRN; x.font = `30px ${PX}`; x.fillText("LEVEL UP!", W / 2, by + 100); }
    // exercises, typed in like a high-score list
    const max = d.pr ? 6 : 7, lx = d.rtl ? W - 100 : 100, rx = d.rtl ? 100 : W - 100;
    d.rows.slice(0, max).forEach(([n, v], i) => {
      const u = phase(t, 3 + i * .2, 3.4 + i * .2); if (!u) return;
      const y = 1200 + i * 62, name = n.toLocaleUpperCase(LOC()), val = v.toLocaleUpperCase(LOC());
      x.textAlign = d.rtl ? "right" : "left"; x.fillStyle = i % 2 ? CYAN : "#fff";
      fitFont(x, name, `{s}px ${PX}`, 22, 560); x.fillText(name.slice(0, Math.ceil(name.length * u)), lx, y);
      x.textAlign = d.rtl ? "left" : "right"; x.fillStyle = YEL; fitFont(x, val, `{s}px ${PX}`, 22, 330); if (u >= 1) x.fillText(val, rx, y);
    });
    x.textAlign = "center";
    if (d.pr && t > 4.2 && blink(2, 4.2)){
      const y = 1200 + max * 62 + 40, txt = `★ ${d.prLabel.toLocaleUpperCase(LOC())} ★`;
      x.fillStyle = YEL; fitFont(x, txt, `{s}px ${PX}`, 34, W - 140); x.fillText(txt, W / 2, y);
      x.fillStyle = "#fff"; fitFont(x, d.pr.toLocaleUpperCase(LOC()), `{s}px ${PX}`, 20, W - 160); x.fillText(d.pr.toLocaleUpperCase(LOC()), W / 2, y + 48);
    }
    x.fillStyle = CYAN; x.font = `22px ${PX}`; x.fillText("FITNESS PROGRESS TRACKER", W / 2, H - 120);
    if (blink(1.2)){ x.fillStyle = "#fff"; x.font = `18px ${PX}`; x.fillText("INSERT COIN TO CONTINUE", W / 2, H - 72); }
    x.globalAlpha = .45; x.drawImage(A.scan, 0, 0); x.globalAlpha = 1;
  } },
  vhs: { name: "VHS", sub: "Jaren 80", fam: "retro", dark: true, draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, HZ = 1180, PINK = "#ff2fd0", CYAN = "#3ef0ff", MONO = "'Courier New', monospace";
    const sky = x.createLinearGradient(0, 0, 0, HZ); sky.addColorStop(0, "#0e0221"); sky.addColorStop(.55, "#3b0a5c"); sky.addColorStop(1, "#ff3c78");
    x.fillStyle = sky; x.fillRect(0, 0, W, HZ);
    A.stars.slice(0, 50).forEach(([sx, sy, sz]) => { if (sy < HZ - 300){ x.fillStyle = `rgba(255,255,255,${.3 + .3 * Math.sin(t * 3 + sx)})`; x.fillRect(sx, sy * .6, sz * 2, sz * 2); } });
    // sun rising behind the horizon, with moving cut-outs
    const R = 300, sunY = HZ - 60 + (1 - easeOut(phase(t, 0, 1.8))) * 380;
    x.save(); x.beginPath(); x.rect(0, 0, W, HZ); x.clip();
    const sg = x.createLinearGradient(0, sunY - R, 0, sunY + R); sg.addColorStop(0, "#ffe45c"); sg.addColorStop(.55, "#ff8a3c"); sg.addColorStop(1, "#ff2d7a");
    x.shadowColor = "#ff5e9a"; x.shadowBlur = 60; x.fillStyle = sg; x.beginPath(); x.arc(W / 2, sunY, R, 0, Math.PI * 2); x.fill(); x.shadowBlur = 0;
    x.fillStyle = sky; for (let i = 0; i < 8; i++){ const yy = sunY + 10 + i * 38 + (t * 24) % 38; x.fillRect(W / 2 - R, yy, 2 * R, 3 + i * 2.5); }
    x.restore();
    // neon floor grid rushing towards you
    x.fillStyle = "#12011d"; x.fillRect(0, HZ, W, H - HZ);
    x.strokeStyle = PINK; x.lineWidth = 3; x.shadowColor = PINK; x.shadowBlur = 16;
    x.beginPath();
    for (let k = -14; k <= 14; k++){ x.moveTo(W / 2 + k * 36, HZ); x.lineTo(W / 2 + k * 300, H); }
    for (let i = 0; i < 16; i++){ const z = (i + (t * 1.4) % 1) / 16, y = HZ + (H - HZ) * z * z; x.moveTo(0, y); x.lineTo(W, y); }
    x.stroke(); x.shadowBlur = 0;
    x.fillStyle = "#ffd1f3"; x.fillRect(0, HZ - 2, W, 4);
    // chrome title with a glitch now and then
    const glitch = Math.floor(t * 12) % 29 === 0 ? 14 : 0, tp = easeOut(phase(t, .3, 1.1));
    x.textAlign = "center"; x.direction = d.rtl ? "rtl" : "ltr";
    const title = d.title.toLocaleUpperCase(LOC()), z = fitFont(x, title, "italic 800 {s}px 'Barlow Condensed', Inter, sans-serif", 150, W - 120);
    const ty = 330 - (1 - tp) * 200;
    x.globalAlpha = tp;
    const chrome = x.createLinearGradient(0, ty - z * .8, 0, ty + 10); chrome.addColorStop(0, "#ffffff"); chrome.addColorStop(.45, CYAN); chrome.addColorStop(.5, "#1b1464"); chrome.addColorStop(.75, "#ff8ee8"); chrome.addColorStop(1, "#ffffff");
    if (glitch){ x.fillStyle = "rgba(62,240,255,.7)"; x.fillText(title, W / 2 - glitch, ty); x.fillStyle = "rgba(255,47,208,.7)"; x.fillText(title, W / 2 + glitch, ty); }
    x.lineWidth = 10; x.strokeStyle = "#2a0845"; x.strokeText(title, W / 2, ty);
    x.shadowColor = PINK; x.shadowBlur = 30; x.fillStyle = chrome; x.fillText(title, W / 2, ty); x.shadowBlur = 0;
    x.fillStyle = CYAN; fitFont(x, d.sub, "italic 800 {s}px 'Barlow Condensed', Inter, sans-serif", 56, W - 160); x.fillText(d.sub, W / 2, 420);
    x.globalAlpha = 1;
    // VHS overlay text
    x.font = `bold 40px ${MONO}`; x.textAlign = "left"; x.fillStyle = "#fff"; x.shadowColor = "#000"; x.shadowBlur = 6;
    if (Math.floor(t * 2) % 2 === 0) x.fillText("▶ PLAY", 70, 110);
    x.textAlign = "right"; x.fillText("SP", W - 70, 110);
    x.textAlign = "left"; x.font = `bold 34px ${MONO}`;
    const sec = Math.floor(Math.min(t, STORY_DUR + STORY_HOLD)), stamp = `00:00:${String(sec).padStart(2, "0")}`;
    x.fillText(stamp, 70, H - 110); x.font = `bold 28px ${MONO}`; x.fillText(d.date.toLocaleUpperCase(LOC()).slice(0, 30), 70, H - 66);
    x.shadowBlur = 0;
    // neon tiles
    const tw = (W - 200) / 3;
    d.tiles.forEach((tl, i) => {
      const u = easeOut(phase(t, 1.2 + i * .2, 1.7 + i * .2)); if (!u) return;
      const tx = 70 + i * (tw + 30), tyy = 500 + (1 - u) * 60, cx = tx + tw / 2;
      x.globalAlpha = u;
      x.fillStyle = "rgba(14,2,33,.55)"; roundRect(x, tx, tyy, tw, 210, 24); x.fill();
      x.strokeStyle = CYAN; x.lineWidth = 4; x.shadowColor = CYAN; x.shadowBlur = 18; roundRect(x, tx, tyy, tw, 210, 24); x.stroke(); x.shadowBlur = 0;
      const lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, phase(t, 1.3 + i * .2, 2.8 + i * .2));
      x.textAlign = "center"; x.fillStyle = "#ff8ee8"; fitFont(x, lab, "700 {s}px Inter", 28, tw - 24); x.fillText(lab, cx, tyy + 55);
      x.fillStyle = "#fff"; fitFont(x, val, "italic 800 {s}px 'Barlow Condensed', Inter, sans-serif", 92, tw - 24); x.fillText(val, cx, tyy + 150);
      x.fillStyle = CYAN; x.font = "600 28px Inter"; x.fillText(tl.unit, cx, tyy + 192);
      x.globalAlpha = 1;
    });
    // exercise list on a dark panel over the grid
    const max = d.pr ? 4 : 5, rows = d.rows.slice(0, max);
    if (rows.length && t > 2.3){
      const pu = easeOut(phase(t, 2.3, 2.8)), py = 1240, ph = rows.length * 76 + 40;
      x.globalAlpha = pu; x.fillStyle = "rgba(10,0,25,.72)"; roundRect(x, 70, py, W - 140, ph, 24); x.fill(); x.globalAlpha = 1;
      const lx = d.rtl ? W - 110 : 110, rx = d.rtl ? 110 : W - 110;
      rows.forEach(([n, v], i) => {
        const u = easeOut(phase(t, 2.5 + i * .18, 2.9 + i * .18)); if (!u) return;
        const y = py + 66 + i * 76; x.globalAlpha = u;
        x.textAlign = d.rtl ? "right" : "left"; x.fillStyle = "#fff"; fitFont(x, n, "700 {s}px Inter", 38, 520); x.fillText(n, lx, y);
        x.textAlign = d.rtl ? "left" : "right"; x.fillStyle = CYAN; fitFont(x, v, "600 {s}px Inter", 34, 340); x.fillText(v, rx, y);
        x.globalAlpha = 1;
      });
      if (d.pr && t > 3.8){
        const y = py + ph + 30, txt = `★ ${d.prLabel}: ${d.pr}`;
        x.globalAlpha = easeOut(phase(t, 3.8, 4.3)); x.textAlign = "center"; x.shadowColor = PINK; x.shadowBlur = 24;
        x.fillStyle = "#ffe45c"; fitFont(x, txt, "italic 800 {s}px 'Barlow Condensed', Inter, sans-serif", 60, W - 160); x.fillText(txt, W / 2, y + 40);
        x.shadowBlur = 0; x.globalAlpha = 1;
      }
    }
    x.textAlign = "right"; x.fillStyle = "#fff"; x.font = "italic 800 40px 'Barlow Condensed', Inter, sans-serif"; x.shadowColor = PINK; x.shadowBlur = 16;
    x.fillText("FITNESS PROGRESS TRACKER", W - 70, H - 72); x.shadowBlur = 0;
    // tape artefacts: scanlines and a tracking band rolling down
    x.globalAlpha = .5; x.drawImage(A.scan, 0, 0); x.globalAlpha = 1;
    const band = (t * 520) % (H + 200) - 100; x.fillStyle = "rgba(255,255,255,.06)"; x.fillRect(0, band, W, 40); x.fillStyle = "rgba(255,255,255,.1)"; x.fillRect(0, band + 18, W, 3);
  } },
  // Retro, light: an old sports paper that spins in like in the movies, with a rubber stamp for a record
  paper: { name: "Sportkrant", sub: "Voorpagina", fam: "retro", draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, INK = "#231a12", MUTED = "#6d5b49", RED = "#b8321c", PW = 960, PH = 1720;
    const bg = x.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1200); bg.addColorStop(0, "#ead9b6"); bg.addColorStop(1, "#b48f60");
    x.fillStyle = bg; x.fillRect(0, 0, W, H); x.drawImage(A.grain, 0, 0);
    const sp = easeOut(phase(t, 0, 1.4)), sc = .06 + .94 * sp;
    x.save(); x.translate(W / 2, H / 2); x.rotate((1 - sp) * Math.PI * 6 - .025); x.scale(sc, sc); x.translate(-PW / 2, -PH / 2);
    x.shadowColor = "rgba(40,25,10,.45)"; x.shadowBlur = 40; x.shadowOffsetY = 18; x.fillStyle = "#f6f0e1"; x.fillRect(0, 0, PW, PH);
    x.shadowBlur = 0; x.shadowOffsetY = 0; x.globalAlpha = .6; x.drawImage(A.grain, 0, 0, PW, PH); x.globalAlpha = 1;
    const rtl = d.rtl, L = 50, R = PW - 50, al = rtl ? "right" : "left", ar = rtl ? "left" : "right", lx = rtl ? R : L, rx = rtl ? L : R;
    x.direction = rtl ? "rtl" : "ltr";
    // masthead
    x.fillStyle = INK; x.fillRect(L, 50, R - L, 6); x.fillRect(L, 64, R - L, 2);
    x.textAlign = "center"; fitFont(x, "Fitness Progress Tracker", "900 {s}px Fraunces", 88, R - L); x.fillText("Fitness Progress Tracker", PW / 2, 160);
    x.fillRect(L, 186, R - L, 2);
    x.font = "600 26px Inter"; x.textAlign = al; x.fillText(d.date, lx, 224); x.textAlign = ar; x.fillText(tr("Extra editie"), rx, 224);
    x.fillRect(L, 242, R - L, 2); x.fillRect(L, 248, R - L, 6);
    // headline
    const head = d.title.toLocaleUpperCase(LOC()); x.textAlign = "center";
    fitFont(x, head, "900 {s}px Fraunces", 150, R - L); x.fillText(head, PW / 2, 400);
    if (d.sub){ x.fillStyle = RED; fitFont(x, d.sub, "italic 700 {s}px Fraunces", 52, R - L - 40); x.fillText(d.sub, PW / 2, 466); }
    // the "photo": a halftone sunburst with the badge
    const py = 505, ph = 380;
    x.drawImage(halftone(A, R - L, ph), L, py);
    if (A.logo){ const z = 270; x.drawImage(A.logo, PW / 2 - z / 2, py + ph / 2 - z / 2, z, z); }
    x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(L, py, R - L, ph);
    x.fillStyle = MUTED; x.font = "italic 500 26px Fraunces"; x.fillText(APP_HOST, PW / 2, py + ph + 38);
    // the numbers in three columns
    const cy = 975, cw = (R - L) / 3;
    d.tiles.forEach((tl, i) => {
      const cx = L + cw * (rtl ? 2 - i : i) + cw / 2, lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, phase(t, 1.4 + i * .2, 2.8 + i * .2));
      if (i){ x.fillStyle = INK; x.fillRect(L + cw * i, cy - 12, 2, 175); }
      x.fillStyle = MUTED; fitFont(x, lab, "700 {s}px Inter", 26, cw - 30); x.fillText(lab, cx, cy + 20);
      x.fillStyle = i === 2 ? RED : INK; fitFont(x, val, "900 {s}px Fraunces", 96, cw - 30); x.fillText(val, cx, cy + 118);
      x.fillStyle = MUTED; x.font = "italic 500 28px Fraunces"; x.fillText(tl.unit, cx, cy + 156);
    });
    x.fillStyle = INK; x.fillRect(L, cy + 185, R - L, 2); x.fillRect(L, cy + 191, R - L, 2);
    // exercises with dotted leaders, like the results page
    const max = 6, ry = cy + 262;
    d.rows.slice(0, max).forEach(([n, v, sets], i) => {
      const u = easeOut(phase(t, 2.3 + i * .15, 2.7 + i * .15)); if (!u) return;
      const y = ry + i * 64, vv = [v, sets].filter(Boolean).join(" · ");
      x.globalAlpha = u; x.fillStyle = INK;
      x.textAlign = al; fitFont(x, n, "700 {s}px Fraunces", 38, 470); const nw = Math.min(470, x.measureText(n).width); x.fillText(n, lx, y);
      x.textAlign = ar; fitFont(x, vv, "500 {s}px Inter", 30, 320); const vw = Math.min(320, x.measureText(vv).width); x.fillText(vv, rx, y);
      x.fillStyle = MUTED; const a = L + (rtl ? vw : nw) + 16, b = R - (rtl ? nw : vw) - 16;
      for (let p = a; p < b; p += 14) x.fillRect(p, y - 5, 4, 4);
      x.globalAlpha = 1;
    });
    x.textAlign = "center";
    if (d.rows.length > max && t > 3.3){ x.fillStyle = MUTED; x.font = "italic 500 30px Fraunces"; x.fillText(`+${d.rows.length - max}`, PW / 2, ry + max * 64); }
    x.fillStyle = INK; x.fillRect(L, PH - 96, R - L, 2);
    x.font = "700 26px Inter"; x.fillText("FPT", PW / 2, PH - 52);
    // a record gets slammed on with a rubber stamp
    if (d.pr && t > 3.6){
      const u = phase(t, 3.6, 3.85), k = 2.4 - 1.4 * easeOut(u);
      x.save(); x.translate(PW - 250, py + ph - 20); x.rotate(-.16); x.scale(k, k); x.globalAlpha = .9 * Math.min(1, u * 3);
      x.strokeStyle = RED; x.lineWidth = 7; roundRect(x, -210, -80, 420, 160, 16); x.stroke(); x.lineWidth = 3; roundRect(x, -194, -64, 388, 128, 10); x.stroke();
      x.fillStyle = RED; x.textAlign = "center"; const lab = d.prLabel.toLocaleUpperCase(LOC());
      fitFont(x, lab, "900 {s}px Fraunces", 50, 350); x.fillText(lab, 0, -2);
      fitFont(x, d.pr, "700 {s}px Inter", 28, 350); x.fillText(d.pr, 0, 40);
      x.restore();
    }
    x.restore();
  } },
  // Standard, light: a receipt that rolls out of a printer, line by line
  bon: { name: "Kassabon", sub: "Afgerekend", fam: "plain", draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, INK = "#1b1f27", MUTED = "#6b7280", ORANGE = "#ff4d17", BLUE = "#1d64f2", MONO = "'Courier New', Courier, monospace";
    const rtl = d.rtl, RW = 780, RX = (W - RW) / 2, lx = rtl ? RX + RW - 50 : RX + 50, rx = rtl ? RX + 50 : RX + RW - 50, al = rtl ? "right" : "left", ar = rtl ? "left" : "right";
    x.fillStyle = "#eef2f6"; x.fillRect(0, 0, W, H);
    const bp = easeOut(phase(t, 0, .9));
    x.fillStyle = ORANGE; x.beginPath(); x.arc(W / 2, 720, 560 * bp, 0, Math.PI * 2); x.fill();
    x.strokeStyle = BLUE; x.lineWidth = 26; x.beginPath(); x.arc(W / 2, 720, 640 * bp, Math.PI * .9 + t * .3, Math.PI * 1.5 + t * .3); x.stroke();
    x.direction = rtl ? "rtl" : "ltr";
    // the receipt's lines, top to bottom: [height, draw(y)]
    const max = d.pr ? 6 : 7, rows = d.rows.slice(0, max), lines = [];
    const dash = y => { x.fillStyle = MUTED; for (let p = RX + 40; p < RX + RW - 40; p += 22) x.fillRect(p, y, 12, 3); };
    lines.push([170, y => { if (A.logo) x.drawImage(A.logo, W / 2 - 60, y + 30, 120, 120); }]);
    lines.push([96, y => { const s = d.title.toLocaleUpperCase(LOC()); x.fillStyle = INK; x.textAlign = "center"; fitFont(x, s, "italic 800 {s}px 'Barlow Condensed', Inter, sans-serif", 84, RW - 80); x.fillText(s, W / 2, y + 74); }]);
    lines.push([46, y => { x.fillStyle = INK; x.textAlign = "center"; fitFont(x, d.date.toLocaleUpperCase(LOC()), `bold {s}px ${MONO}`, 28, RW - 80); x.fillText(d.date.toLocaleUpperCase(LOC()), W / 2, y + 32); }]);
    if (d.sub) lines.push([46, y => { x.fillStyle = MUTED; x.textAlign = "center"; fitFont(x, d.sub, `bold {s}px ${MONO}`, 28, RW - 80); x.fillText(d.sub, W / 2, y + 32); }]);
    lines.push([40, y => dash(y + 22)]);
    rows.forEach(([n, v]) => lines.push([54, y => {
      x.fillStyle = INK; x.textAlign = al; fitFont(x, n, `bold {s}px ${MONO}`, 32, 400); x.fillText(n, lx, y + 38);
      x.textAlign = ar; fitFont(x, v, `bold {s}px ${MONO}`, 30, 270); x.fillText(v, rx, y + 38);
    }]));
    if (d.rows.length > max) lines.push([50, y => { x.fillStyle = MUTED; x.textAlign = al; x.font = `bold 28px ${MONO}`; x.fillText(`+${d.rows.length - max}`, lx, y + 36); }]);
    lines.push([40, y => dash(y + 22)]);
    d.tiles.forEach((tl, i) => lines.push([i === 2 ? 84 : 50, y => {
      const big = i === 2, val = `${countText(tl, phase(t, 1.6 + i * .3, 3.2 + i * .2))} ${tl.unit}`.trim(), lab = (big ? tr("Totaal") + " · " + tl.lab : tl.lab).toLocaleUpperCase(LOC());
      x.fillStyle = INK; x.textAlign = al; fitFont(x, lab, `bold {s}px ${MONO}`, big ? 34 : 30, 380); x.fillText(lab, lx, y + (big ? 56 : 36));
      x.textAlign = ar; fitFont(x, val, big ? "italic 800 {s}px 'Barlow Condensed', Inter, sans-serif" : `bold {s}px ${MONO}`, big ? 70 : 30, 300); if (big) x.fillStyle = ORANGE; x.fillText(val, rx, y + (big ? 62 : 36));
    }]));
    if (d.pr) lines.push([120, y => {
      x.fillStyle = BLUE; roundRect(x, RX + 40, y + 16, RW - 80, 92, 14); x.fill();
      x.fillStyle = "#fff"; x.textAlign = "center"; const lab = `*** ${d.prLabel.toLocaleUpperCase(LOC())} ***`;
      fitFont(x, lab, `bold {s}px ${MONO}`, 30, RW - 120); x.fillText(lab, W / 2, y + 54); fitFont(x, d.pr, `bold {s}px ${MONO}`, 26, RW - 120); x.fillText(d.pr, W / 2, y + 92);
    }]);
    lines.push([150, y => {
      // barcode made from the date, so the same workout always gets the same code
      let seed = [...d.date].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7); const rnd = () => (seed = seed * 1103515245 + 12345 >>> 0) / 4294967296;
      x.fillStyle = INK; for (let p = RX + 120; p < RX + RW - 120;){ const w = 3 + Math.floor(rnd() * 3) * 3; x.fillRect(p, y + 26, w, 90); p += w + 3 + Math.floor(rnd() * 3) * 3; }
      x.textAlign = "center"; x.font = `bold 22px ${MONO}`; x.fillText(APP_HOST, W / 2, y + 142);
    }]);
    lines.push([80, y => { const s = tr("Bedankt, tot de volgende training!"); x.fillStyle = INK; x.textAlign = "center"; fitFont(x, s, `bold {s}px ${MONO}`, 28, RW - 80); x.fillText(s, W / 2, y + 44); }]);
    const RL = lines.reduce((a, l) => a + l[0], 0) + 30, slot = H - 250;
    // printing: the paper comes up out of the slot with a small stutter
    const pr = phase(t, .4, 3.4), shown = RL * pr - (pr < 1 && pr > 0 ? 5 * Math.abs(Math.sin(t * 38)) : 0), top = slot - shown;
    if (shown > 0){
      x.save(); x.beginPath(); x.rect(0, 0, W, slot); x.clip();
      x.save(); x.shadowColor = "rgba(15,23,42,.25)"; x.shadowBlur = 40; x.shadowOffsetY = 10; x.fillStyle = "#fff";
      x.beginPath(); x.moveTo(RX, top + RL); x.lineTo(RX, top + 14);
      for (let p = RX; p < RX + RW; p += 26){ x.lineTo(p + 13, top); x.lineTo(p + 26, top + 14); }
      x.lineTo(RX + RW, top + RL); x.closePath(); x.fill(); x.restore();
      let y = top + 14; lines.forEach(([h, fn]) => { if (y + h > top - 10 && y < slot) fn(y); y += h; });
      x.restore();
    }
    // the printer
    x.fillStyle = INK; roundRect(x, 90, slot - 26, W - 180, 230, 36); x.fill();
    x.fillStyle = "#000"; roundRect(x, RX - 20, slot - 8, RW + 40, 16, 8); x.fill();
    const on = pr < 1 ? Math.floor(t * 6) % 2 === 0 : true;
    x.fillStyle = pr < 1 ? (on ? ORANGE : "#5b2a1c") : "#22c55e"; x.beginPath(); x.arc(W - 150, slot + 50, 13, 0, Math.PI * 2); x.fill();
    x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "italic 800 60px 'Barlow Condensed', Inter, sans-serif"; x.fillText("FITNESS PROGRESS TRACKER", W / 2, slot + 110);
    x.fillStyle = "#9aa3b2"; x.font = "600 30px Inter"; x.fillText(APP_HOST, W / 2, slot + 160);
  } },
  // Standard, dark: a live sports broadcast with stadium lights, a scoreboard and a news ticker
  tv: { name: "Sport-tv", sub: "Live", fam: "plain", dark: true, draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, ORANGE = "#ff4d17", BLUE = "#1d64f2", YEL = "#ffd60a", MUTED = "#94a3b8", COND = "italic 800 {s}px 'Barlow Condensed', Inter, sans-serif";
    const rtl = d.rtl, al = rtl ? "right" : "left", ar = rtl ? "left" : "right", lx = rtl ? W - 70 : 70, rx = rtl ? 70 : W - 70, sx = rtl ? -1 : 1;
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0b1226"); bg.addColorStop(1, "#04060c"); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    // stadium lights sweeping slowly, and a blurry crowd
    x.save(); x.globalCompositeOperation = "lighter";
    [[0, BLUE, 1.05], [W, ORANGE, Math.PI - 1.05]].forEach(([bx, col, a0], i) => {
      const a = a0 + .14 * Math.sin(t * .9 + i * 2), g = x.createRadialGradient(bx, -40, 0, bx, -40, 1900); g.addColorStop(0, col + "70"); g.addColorStop(1, col + "00");
      x.fillStyle = g; x.beginPath(); x.moveTo(bx, -40); x.lineTo(bx + Math.cos(a - .16) * 2400, -40 + Math.sin(a - .16) * 2400); x.lineTo(bx + Math.cos(a + .16) * 2400, -40 + Math.sin(a + .16) * 2400); x.closePath(); x.fill();
    });
    A.stars.slice(0, 46).forEach(([bx, by, bz], i) => { x.fillStyle = i % 3 ? `rgba(255,214,10,${.05 + .04 * Math.sin(t * 2 + i)})` : `rgba(29,100,242,${.08 + .05 * Math.sin(t * 2 + i)})`; x.beginPath(); x.arc(bx, 560 + by * .35, 12 + bz * 9, 0, Math.PI * 2); x.fill(); });
    x.restore();
    x.direction = rtl ? "rtl" : "ltr";
    const skew = (x0, y0, w, h, s) => { x.beginPath(); x.moveTo(x0 + s, y0); x.lineTo(x0 + w, y0); x.lineTo(x0 + w - s, y0 + h); x.lineTo(x0, y0 + h); x.closePath(); };
    // LIVE bug and the channel logo
    x.fillStyle = "#e11d48"; roundRect(x, rtl ? W - 70 - 170 : 70, 70, 170, 60, 10); x.fill();
    x.fillStyle = "#fff"; if (Math.floor(t * 2) % 2 === 0){ x.beginPath(); x.arc(rtl ? W - 70 - 30 : 100, 100, 10, 0, Math.PI * 2); x.fill(); }
    x.textAlign = "center"; x.font = "800 32px Inter"; x.fillText("LIVE", rtl ? W - 70 - 98 : 168, 112);
    if (A.logo){ x.globalAlpha = .9; x.drawImage(A.logo, rtl ? 70 : W - 70 - 96, 52, 96, 96); x.globalAlpha = 1; }
    // title on a skewed orange bar, sub and date on a blue one, both sliding in
    const tp = easeOut(phase(t, .25, .9)), sp2 = easeOut(phase(t, .5, 1.15)), title = d.title.toLocaleUpperCase(LOC());
    x.save(); x.translate(-(1 - tp) * W * sx, 0); x.fillStyle = ORANGE; skew(40, 250, W - 100, 190, 50); x.fill();
    x.fillStyle = "#fff"; x.textAlign = al; fitFont(x, title, COND, 160, W - 220); x.fillText(title, lx + 30 * sx, 400); x.restore();
    x.save(); x.translate((1 - sp2) * W * sx, 0); x.fillStyle = BLUE; skew(100, 450, W - 160, 84, 30); x.fill();
    const line = [d.sub, d.date].filter(Boolean).join("  ·  "); x.fillStyle = "#fff"; x.textAlign = al; fitFont(x, line, "700 {s}px Inter", 38, W - 300); x.fillText(line, lx + 70 * sx, 506); x.restore();
    // scoreboard: three panels that flip open
    const tw = (W - 200) / 3, ty = 600;
    d.tiles.forEach((tl, i) => {
      const u = easeOut(phase(t, 1.1 + i * .18, 1.5 + i * .18)); if (!u) return;
      const tx = rtl ? W - 70 - (i + 1) * tw - i * 30 : 70 + i * (tw + 30), cx = tx + tw / 2, col = [ORANGE, BLUE, YEL][i];
      x.save(); x.translate(0, ty + 130); x.scale(1, u); x.translate(0, -(ty + 130));
      x.fillStyle = "rgba(255,255,255,.07)"; roundRect(x, tx, ty, tw, 260, 14); x.fill();
      x.fillStyle = col; roundRect(x, tx, ty, tw, 58, 14); x.fill(); x.fillRect(tx, ty + 30, tw, 28);
      const lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, phase(t, 1.2 + i * .18, 2.7 + i * .18));
      x.textAlign = "center"; x.fillStyle = i === 2 ? "#111" : "#fff"; fitFont(x, lab, "800 {s}px Inter", 28, tw - 24); x.fillText(lab, cx, ty + 40);
      x.fillStyle = "#fff"; fitFont(x, val, COND, 130, tw - 24); x.fillText(val, cx, ty + 190);
      x.fillStyle = MUTED; x.font = "700 28px Inter"; x.fillText(tl.unit, cx, ty + 236);
      x.restore();
    });
    // exercises as lower thirds
    const max = d.pr ? 6 : 7, ry = 920;
    d.rows.slice(0, max).forEach(([n, v, sets], i) => {
      const u = easeOut(phase(t, 2.2 + i * .14, 2.6 + i * .14)); if (!u) return;
      const y = ry + i * 86, off = (1 - u) * 160 * sx, vv = [v, sets].filter(Boolean).join("  ·  ");
      x.globalAlpha = u; x.save(); x.translate(-off, 0);
      x.fillStyle = "rgba(255,255,255,.07)"; skew(60, y, W - 120, 72, 16); x.fill();
      x.fillStyle = i % 2 ? BLUE : ORANGE; x.fillRect(rtl ? W - 76 : 60, y, 16, 72);
      x.fillStyle = "#fff"; x.textAlign = al; fitFont(x, n, "800 {s}px Inter", 36, 500); x.fillText(n, lx + 30 * sx, y + 49);
      x.fillStyle = YEL; x.textAlign = ar; fitFont(x, vv, "700 {s}px Inter", 32, 340); x.fillText(vv, rx - 10 * sx, y + 49);
      x.restore(); x.globalAlpha = 1;
    });
    const rEnd = ry + Math.min(max, d.rows.length) * 86;
    x.textAlign = "center";
    if (d.rows.length > max && t > 3.3){ x.fillStyle = MUTED; x.font = "700 30px Inter"; x.fillText(`+${d.rows.length - max}`, W / 2, rEnd + 30); }
    if (d.pr && t > 3.6){
      const u = popIn(phase(t, 3.6, 4.2)), y = rEnd + (d.rows.length > max ? 56 : 24), flash = Math.floor((t - 3.6) * 4) % 2 === 0 && t < 5;
      x.save(); x.translate(W / 2, y + 48); x.scale(u, u); x.translate(-W / 2, -(y + 48));
      x.fillStyle = flash ? "#fff" : YEL; skew(60, y, W - 120, 96, 30); x.fill();
      const txt = `▲ ${d.prLabel.toLocaleUpperCase(LOC())}: ${d.pr}`; x.fillStyle = "#111"; fitFont(x, txt, COND, 60, W - 220); x.fillText(txt, W / 2, y + 70);
      x.restore();
    }
    // news ticker with every exercise, then the channel name
    const ty2 = H - 250; x.fillStyle = "#fff"; x.fillRect(0, ty2, W, 70);
    const tick = d.rows.map(r => r.filter(Boolean).slice(0, 2).join(" ")).join("   •   ") || d.title;
    x.save(); x.beginPath(); x.rect(0, ty2, W, 70); x.clip();
    x.fillStyle = "#111"; x.font = "700 34px Inter"; x.textAlign = "left"; x.direction = "ltr";
    const tw2 = x.measureText(tick + "   •   ").width, o = (t * 220) % tw2;
    for (let p = 200 - o; p < W; p += tw2) x.fillText(tick + "   •   ", p, ty2 + 47);
    x.restore();
    x.fillStyle = ORANGE; x.fillRect(0, ty2, 180, 70); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = COND.replace("{s}", 54); x.fillText("FPT", 90, ty2 + 54);
    x.direction = rtl ? "rtl" : "ltr";
    x.fillStyle = "#fff"; x.font = COND.replace("{s}", 60); x.fillText("FITNESS PROGRESS TRACKER", W / 2, H - 100);
    x.fillStyle = MUTED; x.font = "600 30px Inter"; x.fillText(APP_HOST, W / 2, H - 55);
  } },
  // Standard, dark: black and minimal, a heart-rate line drawing itself across the top
  pulse: { name: "Hartslag", sub: "Minimaal", fam: "plain", dark: true, draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, ORANGE = "#ff4d17", MUTED = "#8a8f98", LINE = "#26282e", COND = "italic 800 {s}px 'Barlow Condensed', Inter, sans-serif";
    const rtl = d.rtl, al = rtl ? "right" : "left", ar = rtl ? "left" : "right", lx = rtl ? W - 80 : 80, rx = rtl ? 80 : W - 80, sx = rtl ? -1 : 1;
    x.fillStyle = "#08090b"; x.fillRect(0, 0, W, H);
    // the heart-rate trace: a monitor sweep that keeps going
    const base = 330, beat = 360, speed = 560;
    const ecg = X => { const p = ((X % beat) + beat) % beat;
      if (p < 120) return 0; if (p < 150) return -Math.sin((p - 120) / 30 * Math.PI) * 18; if (p < 165) return 0;
      if (p < 175) return (p - 165) * 3; if (p < 190) return 30 - (p - 175) * 15.3; if (p < 205) return -200 + (p - 190) * 17.3;
      if (p < 215) return 60 - (p - 205) * 6; if (p < 250) return 0; if (p < 300) return -Math.sin((p - 250) / 50 * Math.PI) * 40; return 0; };
    x.lineWidth = 6; x.lineCap = "round"; x.lineJoin = "round";
    for (let X = 0; X < W; X += 6){
      const age = t * speed - X; if (age < 0) break;
      const a = age % W; if (a > W - 70) continue;
      x.strokeStyle = `rgba(255,77,23,${Math.max(.14, 1 - a / W)})`; x.beginPath(); x.moveTo(X, base + ecg(X)); x.lineTo(X + 6, base + ecg(X + 6)); x.stroke();
    }
    if (t > 0){ const hx = (t * speed) % W; x.save(); x.shadowColor = ORANGE; x.shadowBlur = 30; x.fillStyle = "#fff"; x.beginPath(); x.arc(hx, base + ecg(hx), 11, 0, Math.PI * 2); x.fill(); x.restore(); }
    x.lineCap = "butt";
    x.direction = rtl ? "rtl" : "ltr";
    const hb = 1 + .18 * Math.max(0, Math.sin(t * 7.5)) ** 8;
    x.save(); x.translate(lx + 22 * sx, 100); x.scale(hb, hb); x.fillStyle = ORANGE; x.font = "800 44px Inter"; x.textAlign = "center"; x.fillText("♥", 0, 16); x.restore();
    x.fillStyle = MUTED; x.textAlign = al; x.font = "600 32px Inter"; x.fillText(d.date, lx + 64 * sx, 112);
    if (A.logo) x.drawImage(A.logo, rtl ? 80 : W - 80 - 84, 56, 84, 84);
    // title
    const tp = easeOut(phase(t, .5, 1.2)), title = d.title.toLocaleUpperCase(LOC());
    x.globalAlpha = tp; x.fillStyle = "#fff"; x.textAlign = al; fitFont(x, title, COND, 190, W - 160); x.fillText(title, lx, 640 + (1 - tp) * 50);
    if (d.sub){ x.fillStyle = ORANGE; fitFont(x, d.sub, "700 {s}px Inter", 44, W - 160); x.fillText(d.sub, lx, 708); }
    x.globalAlpha = 1;
    // three big numbers, one per line
    d.tiles.forEach((tl, i) => {
      const u = easeOut(phase(t, 1.1 + i * .2, 1.6 + i * .2)), y = 770 + i * 150; if (!u) return;
      x.fillStyle = LINE; x.fillRect(80, y, (W - 160) * u, 3);
      x.globalAlpha = u;
      const lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, phase(t, 1.2 + i * .2, 2.8 + i * .2));
      x.fillStyle = MUTED; x.textAlign = al; fitFont(x, lab, "700 {s}px Inter", 30, 360); x.fillText(lab, lx, y + 90);
      x.textAlign = ar; x.font = "700 34px Inter"; const uw = tl.unit ? x.measureText(tl.unit).width + 16 : 0;
      x.fillStyle = ORANGE; if (tl.unit) x.fillText(tl.unit, rx, y + 118);
      x.fillStyle = "#fff"; fitFont(x, val, COND, 150, 520); x.fillText(val, rx - uw * sx, y + 125);
      x.globalAlpha = 1;
    });
    x.fillStyle = LINE; if (t > 1.9) x.fillRect(80, 1220, W - 160, 3);
    // exercises, numbered
    const max = d.pr ? 4 : 6;
    d.rows.slice(0, max).forEach(([n, v], i) => {
      const u = easeOut(phase(t, 2.4 + i * .15, 2.8 + i * .15)); if (!u) return;
      const y = 1300 + i * 64; x.globalAlpha = u;
      x.textAlign = al; x.fillStyle = ORANGE; x.font = COND.replace("{s}", 40); x.fillText(String(i + 1).padStart(2, "0"), lx, y);
      x.fillStyle = "#fff"; fitFont(x, n, "700 {s}px Inter", 36, 520); x.fillText(n, lx + 76 * sx, y);
      x.textAlign = ar; x.fillStyle = MUTED; fitFont(x, v, "600 {s}px Inter", 32, 330); x.fillText(v, rx, y);
      x.globalAlpha = 1;
    });
    const rEnd = 1300 + Math.min(max, d.rows.length) * 64;
    if (d.rows.length > max && t > 3.3){ x.textAlign = al; x.fillStyle = MUTED; x.font = "600 30px Inter"; x.fillText(`+${d.rows.length - max}`, lx + 76 * sx, rEnd); }
    if (d.pr && t > 3.6){
      const u = easeOut(phase(t, 3.6, 4.1)), y = rEnd + (d.rows.length > max ? 70 : 30), txt = `▲ ${d.prLabel}: ${d.pr}`;
      x.globalAlpha = u; x.fillStyle = ORANGE; roundRect(x, 80, y, (W - 160) * u, 90, 45); x.fill();
      x.fillStyle = "#fff"; x.textAlign = "center"; fitFont(x, txt, "800 {s}px Inter", 38, W - 240); x.fillText(txt, W / 2, y + 58); x.globalAlpha = 1;
    }
    x.textAlign = al; x.fillStyle = "#fff"; x.font = COND.replace("{s}", 56); x.fillText("FITNESS PROGRESS TRACKER", lx, H - 120);
    x.fillStyle = MUTED; x.font = "600 30px Inter"; x.fillText(APP_HOST, lx, H - 72);
  } },
  // Future, light: frosted glass over drifting pastel light, with a holographic record sticker
  glass: { name: "Glas", sub: "Holografisch", fam: "future", draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, VI = "#5b21b6", CY = "#0e7490", PK = "#be185d", INK = "#1e1b4b", MUTED = "#575b85";
    x.fillStyle = "#f4f2ff"; x.fillRect(0, 0, W, H);
    [[.18, .16, 640, "34,211,238", .55], [.88, .3, 580, "167,139,250", .6], [.25, .62, 620, "244,114,182", .45], [.82, .84, 660, "253,186,116", .5]].forEach(([fx, fy, r, c, a], i) => {
      const cx = W * fx + 110 * Math.sin(t * .7 + i * 1.7), cy = H * fy + 110 * Math.cos(t * .6 + i), g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, W, H);
    });
    const irid = (cx, cy, R, a) => { const g = x.createLinearGradient(cx - Math.cos(a) * R, cy - Math.sin(a) * R, cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      g.addColorStop(0, "#67e8f9"); g.addColorStop(.33, "#a78bfa"); g.addColorStop(.66, "#f9a8d4"); g.addColorStop(1, "#fdba74"); return g; };
    const pane = (px, py, pw, ph, rr) => {
      x.save(); x.shadowColor = "rgba(76,29,149,.16)"; x.shadowBlur = 44; x.shadowOffsetY = 14; x.fillStyle = "rgba(255,255,255,.5)"; roundRect(x, px, py, pw, ph, rr); x.fill(); x.restore();
      const g = x.createLinearGradient(px, py, px, py + ph); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(.5, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(255,255,255,.3)");
      x.fillStyle = g; roundRect(x, px, py, pw, ph, rr); x.fill(); x.strokeStyle = "rgba(255,255,255,.95)"; x.lineWidth = 3; roundRect(x, px, py, pw, ph, rr); x.stroke();
    };
    const spark = (sx0, sy0, r) => { if (r <= 0) return; x.beginPath(); x.moveTo(sx0, sy0 - r); x.quadraticCurveTo(sx0, sy0, sx0 + r, sy0); x.quadraticCurveTo(sx0, sy0, sx0, sy0 + r); x.quadraticCurveTo(sx0, sy0, sx0 - r, sy0); x.quadraticCurveTo(sx0, sy0, sx0, sy0 - r); x.fill(); };
    x.direction = d.rtl ? "rtl" : "ltr"; x.textAlign = "center";
    // badge in a turning holographic ring
    const lp = popIn(phase(t, .1, 1.1));
    x.lineWidth = 16; x.strokeStyle = irid(W / 2, 340, 200, t * 1.2); x.beginPath(); x.arc(W / 2, 340, 196 * Math.max(.01, lp), 0, Math.PI * 2); x.stroke();
    if (A.logo && lp > 0){ const z = 270 * lp; x.drawImage(A.logo, W / 2 - z / 2, 340 - z / 2, z, z); }
    x.fillStyle = "#fff"; [[230, 180, 0], [860, 250, 1.3], [790, 520, 2.6], [170, 470, 3.9]].forEach(([a, b, o]) => spark(a, b, 26 * Math.max(0, Math.sin(t * 2.2 + o)) * lp));
    // title
    const tp = easeOut(phase(t, .6, 1.3)), title = d.title.toLocaleUpperCase(LOC());
    x.globalAlpha = tp; const tg = x.createLinearGradient(140, 0, W - 140, 0); tg.addColorStop(0, VI); tg.addColorStop(.5, PK); tg.addColorStop(1, CY);
    x.fillStyle = tg; fitFont(x, title, "800 {s}px Orbitron", 86, W - 140); x.fillText(title, W / 2, 660 + (1 - tp) * 40);
    x.fillStyle = MUTED; x.font = "500 36px Inter"; x.fillText(d.date, W / 2, 722);
    if (d.sub){ x.fillStyle = VI; fitFont(x, d.sub, "700 {s}px Inter", 42, W - 160); x.fillText(d.sub, W / 2, 782); }
    x.globalAlpha = 1;
    // floating glass tiles
    const tw = (W - 200) / 3;
    d.tiles.forEach((tl, i) => {
      const u = easeOut(phase(t, 1.2 + i * .2, 1.8 + i * .2)); if (!u) return;
      const tx = 70 + i * (tw + 30), ty = 840 + (1 - u) * 80 + 8 * Math.sin(t * 2 + i * 1.4), cx = tx + tw / 2;
      x.globalAlpha = u; pane(tx, ty, tw, 220, 34);
      const lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, phase(t, 1.3 + i * .2, 2.8 + i * .2));
      x.fillStyle = MUTED; fitFont(x, lab, "700 {s}px Inter", 27, tw - 30); x.fillText(lab, cx, ty + 60);
      x.fillStyle = INK; fitFont(x, val, "800 {s}px Orbitron", 66, tw - 30); x.fillText(val, cx, ty + 150);
      x.fillStyle = VI; x.font = "600 28px Inter"; x.fillText(tl.unit, cx, ty + 195);
      x.globalAlpha = 1;
    });
    // one glass sheet with the exercises
    const max = d.pr ? 5 : 7, rows = d.rows.slice(0, max), py = 1120, lx = d.rtl ? W - 120 : 120, rx = d.rtl ? 120 : W - 120;
    if (rows.length && t > 2.1){
      const pu = easeOut(phase(t, 2.1, 2.6)), ph = rows.length * 78 + 46 + (d.rows.length > max ? 50 : 0);
      x.globalAlpha = pu; pane(70, py, W - 140, ph, 40); x.globalAlpha = 1;
      rows.forEach(([n, v], i) => {
        const u = easeOut(phase(t, 2.3 + i * .15, 2.7 + i * .15)); if (!u) return;
        const y = py + 74 + i * 78; x.globalAlpha = u;
        x.textAlign = d.rtl ? "right" : "left"; x.fillStyle = INK; fitFont(x, n, "700 {s}px Inter", 36, 500); x.fillText(n, lx, y);
        x.textAlign = d.rtl ? "left" : "right"; x.fillStyle = VI; fitFont(x, v, "600 {s}px Inter", 33, 330); x.fillText(v, rx, y);
        if (i < rows.length - 1){ x.fillStyle = "rgba(255,255,255,.8)"; x.fillRect(110, y + 30, W - 220, 2); }
        x.globalAlpha = 1;
      });
      x.textAlign = "center";
      if (d.rows.length > max && t > 3.3){ x.fillStyle = MUTED; x.font = "600 30px Inter"; x.fillText(`+${d.rows.length - max}`, W / 2, py + ph - 30); }
      if (d.pr && t > 3.6){
        const y = py + ph + 34, k = popIn(phase(t, 3.6, 4.2)) * (1 + .02 * Math.sin(t * 5));
        x.save(); x.translate(W / 2, y + 50); x.rotate(-.025); x.scale(k, k); x.translate(-W / 2, -(y + 50));
        x.fillStyle = irid(W / 2, y + 50, 460, t * 1.6); roundRect(x, 90, y, W - 180, 100, 50); x.fill();
        roundRect(x, 90, y, W - 180, 100, 50); x.save(); x.clip(); const sh = ((t - 3.6) * 700) % 2200 - 400;
        const sg = x.createLinearGradient(sh - 120, 0, sh + 120, 0); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(.5, "rgba(255,255,255,.85)"); sg.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = sg; x.fillRect(90, y, W - 180, 100); x.restore();
        const txt = `✦ ${d.prLabel}: ${d.pr}`; x.fillStyle = INK; fitFont(x, txt, "800 {s}px Inter", 40, W - 260); x.fillText(txt, W / 2, y + 64);
        x.restore();
      }
    }
    x.textAlign = "center"; x.globalAlpha = easeOut(phase(t, .5, 1.5));
    x.fillStyle = INK; fitFont(x, "FITNESS PROGRESS TRACKER", "800 {s}px Orbitron", 42, W - 160); x.fillText("FITNESS PROGRESS TRACKER", W / 2, H - 120);
    x.fillStyle = MUTED; x.font = "500 32px Inter"; x.fillText(APP_HOST, W / 2, H - 70);
    x.globalAlpha = 1;
  } },
  // Future, light: a clean lab scanner that reads your workout from top to bottom
  lab: { name: "Lab", sub: "Scan voltooid", fam: "future", draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, INK = "#0b1b2b", MUTED = "#5b7083", CY = "#0891b2", VI = "#7c3aed", RED = "#e11d48", MONO = "'Courier New', Courier, monospace";
    const rtl = d.rtl, al = rtl ? "right" : "left", ar = rtl ? "left" : "right", lx = rtl ? W - 90 : 90, rx = rtl ? 90 : W - 90, sx = rtl ? -1 : 1;
    x.fillStyle = "#f6fafc"; x.fillRect(0, 0, W, H);
    // millimetre paper and corner marks
    x.lineWidth = 1.5; [[.08, 45], [.16, 180]].forEach(([a, s]) => { x.strokeStyle = `rgba(8,145,178,${a})`; x.beginPath(); for (let p = 0; p <= W; p += s){ x.moveTo(p, 0); x.lineTo(p, H); } for (let p = 0; p <= H; p += s){ x.moveTo(0, p); x.lineTo(W, p); } x.stroke(); });
    x.strokeStyle = CY; x.lineWidth = 5; [[40, 40, 1, 1], [W - 40, 40, -1, 1], [40, H - 40, 1, -1], [W - 40, H - 40, -1, -1]].forEach(([a, b, u, v]) => { x.beginPath(); x.moveTo(a, b + 70 * v); x.lineTo(a, b); x.lineTo(a + 70 * u, b); x.stroke(); });
    x.direction = rtl ? "rtl" : "ltr";
    x.fillStyle = MUTED; x.font = `bold 26px ${MONO}`; x.textAlign = al; x.fillText("FPT / LAB", lx, 110);
    x.textAlign = ar; fitFont(x, d.date.toLocaleUpperCase(LOC()), `bold {s}px ${MONO}`, 26, 560); x.fillText(d.date.toLocaleUpperCase(LOC()), rx, 110);
    const scan = H * phase(t, .2, 3.4), done = scan >= H;
    x.save(); x.beginPath(); x.rect(0, 0, W, done ? H : scan); x.clip();
    // the dial with a turning sweep
    const DX = W / 2, DY = 400, R = 220;
    x.strokeStyle = "rgba(11,27,43,.25)"; x.lineWidth = 2; [R, R - 40].forEach(r => { x.beginPath(); x.arc(DX, DY, r, 0, Math.PI * 2); x.stroke(); });
    x.strokeStyle = INK; for (let k = 0; k < 60; k++){ const a = k / 60 * Math.PI * 2, l = k % 5 ? 12 : 26; x.lineWidth = k % 5 ? 2 : 4; x.beginPath(); x.moveTo(DX + Math.cos(a) * (R + 14), DY + Math.sin(a) * (R + 14)); x.lineTo(DX + Math.cos(a) * (R + 14 + l), DY + Math.sin(a) * (R + 14 + l)); x.stroke(); }
    const sw = t * 2.2; x.fillStyle = "rgba(8,145,178,.16)"; x.beginPath(); x.moveTo(DX, DY); x.arc(DX, DY, R, sw - .7, sw); x.closePath(); x.fill();
    x.strokeStyle = CY; x.lineWidth = 4; x.beginPath(); x.moveTo(DX, DY); x.lineTo(DX + Math.cos(sw) * R, DY + Math.sin(sw) * R); x.stroke();
    if (A.logo){ const z = 250; x.drawImage(A.logo, DX - z / 2, DY - z / 2, z, z); }
    const pct = Math.round(100 * phase(t, .2, 3.4)); x.textAlign = "center"; x.font = `bold 30px ${MONO}`;
    x.fillStyle = pct < 100 ? CY : "#059669"; x.fillText(pct < 100 ? `${tr("Analyse").toLocaleUpperCase(LOC())} ${pct}%` : `✓ ${tr("Scan voltooid").toLocaleUpperCase(LOC())}`, W / 2, 712);
    // title
    const title = d.title.toLocaleUpperCase(LOC()); x.fillStyle = INK; fitFont(x, title, "800 {s}px Orbitron", 84, W - 160); x.fillText(title, W / 2, 810);
    if (d.sub){ x.fillStyle = VI; fitFont(x, d.sub, "700 {s}px Inter", 40, W - 180); x.fillText(d.sub, W / 2, 868); }
    // read-outs with corner brackets and a gauge
    const tw = (W - 200) / 3, ty = 920;
    d.tiles.forEach((tl, i) => {
      const tx = rtl ? W - 70 - (i + 1) * tw - i * 30 : 70 + i * (tw + 30), cx = tx + tw / 2, u = phase(t, 1.3 + i * .2, 2.8 + i * .2);
      x.strokeStyle = INK; x.lineWidth = 3; [[tx, ty, 1, 1], [tx + tw, ty, -1, 1], [tx, ty + 210, 1, -1], [tx + tw, ty + 210, -1, -1]].forEach(([a, b, p, q]) => { x.beginPath(); x.moveTo(a, b + 26 * q); x.lineTo(a, b); x.lineTo(a + 26 * p, b); x.stroke(); });
      const lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, u);
      x.fillStyle = MUTED; fitFont(x, lab, `bold {s}px ${MONO}`, 24, tw - 30); x.fillText(lab, cx, ty + 52);
      x.fillStyle = INK; fitFont(x, val, "800 {s}px Orbitron", 64, tw - 30); x.fillText(val, cx, ty + 132);
      x.fillStyle = CY; x.font = `bold 24px ${MONO}`; x.fillText(tl.unit.toLocaleUpperCase(LOC()), cx, ty + 168);
      x.fillStyle = "rgba(8,145,178,.15)"; x.fillRect(tx + 24, ty + 186, tw - 48, 6); x.fillStyle = [CY, VI, INK][i]; x.fillRect(tx + 24, ty + 186, (tw - 48) * easeOut(u), 6);
    });
    // the exercises as a numbered table
    const max = d.pr ? 6 : 8, ry = 1210;
    d.rows.slice(0, max).forEach(([n, v], i) => {
      const y = ry + i * 62;
      x.textAlign = al; x.fillStyle = CY; x.font = `bold 26px ${MONO}`; x.fillText(String(i + 1).padStart(2, "0"), lx, y);
      x.fillStyle = INK; fitFont(x, n, "700 {s}px Inter", 34, 500); x.fillText(n, lx + 66 * sx, y);
      x.textAlign = ar; x.fillStyle = MUTED; fitFont(x, v, `bold {s}px ${MONO}`, 28, 320); x.fillText(v, rx, y);
      x.fillStyle = "rgba(11,27,43,.18)"; for (let p = 90; p < W - 90; p += 12) x.fillRect(p, y + 22, 6, 2);
    });
    const rEnd = ry + Math.min(max, d.rows.length) * 62;
    if (d.rows.length > max){ x.textAlign = al; x.fillStyle = MUTED; x.font = `bold 26px ${MONO}`; x.fillText(`+${d.rows.length - max}`, lx + 66 * sx, rEnd); }
    x.restore();
    // the scanning beam
    if (!done){
      const g = x.createLinearGradient(0, scan - 160, 0, scan); g.addColorStop(0, "rgba(8,145,178,0)"); g.addColorStop(1, "rgba(8,145,178,.22)");
      x.fillStyle = g; x.fillRect(0, scan - 160, W, 160); x.save(); x.shadowColor = CY; x.shadowBlur = 24; x.fillStyle = CY; x.fillRect(0, scan - 2, W, 4); x.restore();
    }
    if (d.pr && t > 3.6){
      const y = 1210 + Math.min(max, d.rows.length) * 62 + (d.rows.length > max ? 50 : 16), on = Math.floor((t - 3.6) * 3) % 2 === 0 || t > 5;
      x.globalAlpha = easeOut(phase(t, 3.6, 3.9));
      x.fillStyle = "rgba(225,29,72,.08)"; x.fillRect(80, y, W - 160, 100); x.strokeStyle = RED; x.lineWidth = on ? 4 : 2; x.setLineDash([16, 10]); x.strokeRect(80, y, W - 160, 100); x.setLineDash([]);
      const txt = `▲ ${d.prLabel.toLocaleUpperCase(LOC())}: ${d.pr}`; x.fillStyle = RED; x.textAlign = "center"; fitFont(x, txt, `bold {s}px ${MONO}`, 34, W - 220); x.fillText(txt, W / 2, y + 62);
      x.globalAlpha = 1;
    }
    x.textAlign = "center"; x.fillStyle = INK; fitFont(x, "FITNESS PROGRESS TRACKER", "800 {s}px Orbitron", 40, W - 180); x.fillText("FITNESS PROGRESS TRACKER", W / 2, H - 120);
    x.fillStyle = MUTED; x.font = `bold 28px ${MONO}`; x.fillText(APP_HOST, W / 2, H - 72);
  } },
  // Future, dark: a space mission, a little rocket launches and goes into orbit around the badge
  rocket: { name: "Missie", sub: "Lancering", fam: "future", dark: true, draw(x, t, d, A){
    const W = STORY_W, H = STORY_H, CY = "#22d3ee", OR = "#fb923c", PK = "#f472b6", INK = "#eef2ff", MUTED = "#8b93b8", MONO = "'Courier New', Courier, monospace";
    const rtl = d.rtl, al = rtl ? "right" : "left", ar = rtl ? "left" : "right", lx = rtl ? W - 90 : 90, rx = rtl ? 90 : W - 90, sx = rtl ? -1 : 1;
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#02030b"); bg.addColorStop(.6, "#0b1030"); bg.addColorStop(1, "#1d0f36"); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    A.stars.forEach(([sx0, sy, sz, sp], i) => { x.fillStyle = `rgba(220,230,255,${.3 + .3 * Math.sin(t * 2 + i)})`; x.fillRect(sx0, (sy + t * sp * .2) % H, sz, sz); });
    // planet on the horizon
    x.save(); x.shadowColor = CY; x.shadowBlur = 70; const pg = x.createLinearGradient(0, H - 230, 0, H); pg.addColorStop(0, "#1e40af"); pg.addColorStop(1, "#0b1030");
    x.fillStyle = pg; x.beginPath(); x.arc(W / 2, H + 1000, 1220, 0, Math.PI * 2); x.fill(); x.restore();
    x.strokeStyle = "rgba(34,211,238,.6)"; x.lineWidth = 4; x.beginPath(); x.arc(W / 2, H + 1000, 1222, Math.PI * 1.2, Math.PI * 1.8); x.stroke();
    // the rocket: launch from below, then orbit
    const OX = W / 2, OY = 360, RX = 340, RY = 95, TILT = -.22;
    const orbit = a => [OX + Math.cos(a) * RX * Math.cos(TILT) - Math.sin(a) * RY * Math.sin(TILT), OY + Math.cos(a) * RX * Math.sin(TILT) + Math.sin(a) * RY * Math.cos(TILT)];
    const P = s => { const a = .9 + (s - 1.3) * 1.7; if (s >= 1.3) return [...orbit(a), Math.sin(a)];
      const [ex, ey] = orbit(.9), u = easeOut(clamp01(s / 1.3)), bx = W / 2 + 160, by = H + 120;
      return [bx + (ex - bx) * u + Math.sin(u * Math.PI) * -220, by + (ey - by) * u, 1]; };
    x.save(); x.translate(OX, OY); x.rotate(TILT); x.strokeStyle = "rgba(255,255,255,.22)"; x.lineWidth = 2; x.setLineDash([10, 14]); x.beginPath(); x.ellipse(0, 0, RX, RY, 0, 0, Math.PI * 2); x.stroke(); x.setLineDash([]); x.restore();
    const [px, py, depth] = P(t), [qx, qy] = P(Math.max(0, t - .03)), head = Math.atan2(py - qy, px - qx) || -Math.PI / 2, ship = .75 + .25 * Math.max(0, depth);
    const drawShip = () => {
      for (let k = 18; k >= 1; k--){ const s = t - k * .035; if (s < 0) continue; const [a, b] = P(s); x.fillStyle = k < 6 ? `rgba(251,146,60,${.5 - k * .05})` : `rgba(244,114,182,${.35 - k * .018})`; x.beginPath(); x.arc(a, b, (20 - k) * ship * .9, 0, Math.PI * 2); x.fill(); }
      x.save(); x.translate(px, py); x.rotate(head); x.scale(ship, ship);
      const fl = 30 + 16 * Math.abs(Math.sin(t * 37)); x.fillStyle = "#fde047"; x.beginPath(); x.moveTo(-34, -11); x.lineTo(-34 - fl, 0); x.lineTo(-34, 11); x.fill();
      x.fillStyle = OR; x.beginPath(); x.moveTo(-34, -7); x.lineTo(-34 - fl * .6, 0); x.lineTo(-34, 7); x.fill();
      x.fillStyle = "#ef4444"; x.beginPath(); x.moveTo(-20, -16); x.lineTo(-40, -30); x.lineTo(-34, -10); x.fill(); x.beginPath(); x.moveTo(-20, 16); x.lineTo(-40, 30); x.lineTo(-34, 10); x.fill();
      x.fillStyle = "#f1f5f9"; x.beginPath(); x.moveTo(48, 0); x.quadraticCurveTo(30, -20, -34, -15); x.lineTo(-34, 15); x.quadraticCurveTo(30, 20, 48, 0); x.fill();
      x.fillStyle = CY; x.beginPath(); x.arc(10, 0, 8, 0, Math.PI * 2); x.fill();
      x.restore();
    };
    const lp = popIn(phase(t, .2, 1.2));
    if (depth < 0) drawShip();
    x.save(); x.shadowColor = CY; x.shadowBlur = 60 * lp; x.fillStyle = "rgba(34,211,238,.12)"; x.beginPath(); x.arc(OX, OY, 150 * lp, 0, Math.PI * 2); x.fill(); x.restore();
    if (A.logo && lp > 0){ const z = 240 * lp; x.drawImage(A.logo, OX - z / 2, OY - z / 2, z, z); }
    if (depth >= 0) drawShip();
    // mission clock
    x.direction = rtl ? "rtl" : "ltr"; x.font = `bold 30px ${MONO}`; x.fillStyle = CY; x.textAlign = al;
    const sec = Math.floor(Math.min(t, STORY_DUR + STORY_HOLD)); x.fillText(`T+00:00:${String(sec).padStart(2, "0")}`, lx, 110);
    x.textAlign = ar; x.fillStyle = MUTED; x.fillText("FPT-01", rx, 110);
    // title
    const tp = easeOut(phase(t, .7, 1.4)), title = d.title.toLocaleUpperCase(LOC()); x.textAlign = "center"; x.globalAlpha = tp;
    x.fillStyle = CY; x.font = `bold 30px ${MONO}`; x.fillText(`— ${tr("Missie").toLocaleUpperCase(LOC())} —`, W / 2, 580);
    const tg = x.createLinearGradient(140, 0, W - 140, 0); tg.addColorStop(0, CY); tg.addColorStop(.5, "#a78bfa"); tg.addColorStop(1, PK);
    x.save(); x.shadowColor = "#a78bfa"; x.shadowBlur = 30; x.fillStyle = tg; fitFont(x, title, "800 {s}px Orbitron", 88, W - 140); x.fillText(title, W / 2, 670 + (1 - tp) * 40); x.restore();
    x.fillStyle = MUTED; x.font = "500 34px Inter"; x.fillText(d.date, W / 2, 730);
    if (d.sub){ x.fillStyle = OR; fitFont(x, d.sub, "700 {s}px Inter", 42, W - 160); x.fillText(d.sub, W / 2, 790); }
    x.globalAlpha = 1;
    // telemetry panels
    const tw = (W - 200) / 3;
    d.tiles.forEach((tl, i) => {
      const u = easeOut(phase(t, 1.3 + i * .2, 1.8 + i * .2)); if (!u) return;
      const tx = rtl ? W - 70 - (i + 1) * tw - i * 30 : 70 + i * (tw + 30), ty = 850 + (1 - u) * 90, cx = tx + tw / 2;
      x.globalAlpha = u; x.fillStyle = "rgba(10,16,48,.75)"; roundRect(x, tx, ty, tw, 210, 18); x.fill();
      x.strokeStyle = "rgba(34,211,238,.7)"; x.lineWidth = 2; roundRect(x, tx, ty, tw, 210, 18); x.stroke();
      x.fillStyle = [CY, "#a78bfa", PK][i]; x.fillRect(tx + 20, ty + 20, 34, 6);
      const lab = tl.lab.toLocaleUpperCase(LOC()), val = countText(tl, phase(t, 1.4 + i * .2, 2.9 + i * .2));
      x.textAlign = "center"; x.fillStyle = MUTED; fitFont(x, lab, `bold {s}px ${MONO}`, 24, tw - 30); x.fillText(lab, cx, ty + 66);
      x.fillStyle = INK; fitFont(x, val, "800 {s}px Orbitron", 64, tw - 30); x.fillText(val, cx, ty + 145);
      x.fillStyle = CY; x.font = "600 26px Inter"; x.fillText(tl.unit, cx, ty + 186);
      x.globalAlpha = 1;
    });
    // mission log
    const max = d.pr ? 5 : 6, ry = 1140;
    d.rows.slice(0, max).forEach(([n, v], i) => {
      const u = easeOut(phase(t, 2.4 + i * .16, 2.8 + i * .16)); if (!u) return;
      const y = ry + i * 70; x.globalAlpha = u;
      x.textAlign = al; x.fillStyle = CY; x.font = `bold 26px ${MONO}`; x.fillText(`T+${String(i + 1).padStart(2, "0")}`, lx, y);
      x.fillStyle = INK; fitFont(x, n, "700 {s}px Inter", 36, 480); x.fillText(n, lx + 100 * sx, y);
      x.textAlign = ar; x.fillStyle = OR; fitFont(x, v, "600 {s}px Inter", 32, 320); x.fillText(v, rx, y);
      x.globalAlpha = 1;
    });
    const rEnd = ry + Math.min(max, d.rows.length) * 70;
    x.textAlign = "center";
    if (d.rows.length > max && t > 3.3){ x.fillStyle = MUTED; x.font = "500 30px Inter"; x.fillText(`+${d.rows.length - max}`, W / 2, rEnd); }
    if (d.pr && t > 3.6){
      const k = popIn(phase(t, 3.6, 4.2)), y = rEnd + (d.rows.length > max ? 40 : 10);
      x.save(); x.translate(W / 2, y + 46); x.scale(k, k); x.translate(-W / 2, -(y + 46));
      const g = x.createLinearGradient(90, 0, W - 90, 0); g.addColorStop(0, OR); g.addColorStop(1, PK);
      x.shadowColor = PK; x.shadowBlur = 30; x.fillStyle = g; roundRect(x, 90, y, W - 180, 92, 46); x.fill(); x.shadowBlur = 0;
      const txt = `★ ${d.prLabel}: ${d.pr}`; x.fillStyle = "#fff"; fitFont(x, txt, "800 {s}px Inter", 40, W - 240); x.fillText(txt, W / 2, y + 60);
      x.restore();
    }
    x.textAlign = "center"; x.globalAlpha = easeOut(phase(t, .5, 1.5));
    x.fillStyle = INK; fitFont(x, "FITNESS PROGRESS TRACKER", "800 {s}px Orbitron", 42, W - 160); x.fillText("FITNESS PROGRESS TRACKER", W / 2, H - 110);
    x.fillStyle = MUTED; x.font = "500 30px Inter"; x.fillText(APP_HOST, W / 2, H - 62);
    x.globalAlpha = 1;
  } }
};
const storyMime = () => window.MediaRecorder && MediaRecorder.isTypeSupported ? ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find(m => MediaRecorder.isTypeSupported(m)) : null;
// Instagram: a story fills the screen (9:16); a feed post is at most 4:5, so there the story sits as a card
// on a blurred copy of itself and Instagram never has to crop it.
const STORY_FMTS = { story: [1080, 1920], post: [1080, 1350] };
// Without a choice of your own: the first template of the app's style, light or dark like the app.
const darkNow = () => { const th = document.documentElement.getAttribute("data-theme"); return th ? th === "dark" : !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); };
const storyStyleNow = () => {
  const fam = ["retro", "plain", "future"].includes(styleNow()) ? styleNow() : "retro", dk = darkNow();
  const app = Object.keys(STORY_STYLES).find(k => STORY_STYLES[k].fam === fam && !!STORY_STYLES[k].dark === dk), st = lsGet("ppl.storyStyle", app);
  return STORY_STYLES[st] ? st : app;
};
const STORY_FAMS = [["retro", "Retro"], ["plain", "Standaard"], ["future", "Future"]];
// One frame in either format; k scales it down for the small previews.
// `style` is a key of STORY_STYLES or something with its own draw (the year film, story format only).
function storyFrame(x, fmt, style, t, d, A, k = 1){
  const draw = (style.draw ? style : STORY_STYLES[style]).draw;
  x.setTransform(k, 0, 0, k, 0, 0);
  if (fmt !== "post"){ draw(x, t, d, A); return; }
  const [W, H] = STORY_FMTS.post, sc = (H - 70) / STORY_H, cw = STORY_W * sc, ch = STORY_H * sc, cx = (W - cw) / 2, cy = 35;
  // backdrop: the last frame shrunk to a few pixels and blown up again, a blur that works in every browser
  const bk = d.back || (d.back = {});
  if (!bk[style]){ const c = document.createElement("canvas"); c.width = 27; c.height = 48; const bx = c.getContext("2d"); bx.setTransform(27 / STORY_W, 0, 0, 27 / STORY_W, 0, 0); draw(bx, STORY_DUR, d, A); bk[style] = c; }
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
  const crop = 48 * H / STORY_H;
  x.drawImage(bk[style], 0, (48 - crop) / 2, 27, crop, -60, -60, W + 120, H + 120);
  x.fillStyle = "rgba(0,0,0,.22)"; x.fillRect(0, 0, W, H);
  // the story itself, drawn at the card's size so it stays sharp
  const ow = Math.round(cw * k), oh = Math.round(ch * k), offs = A.offs || (A.offs = {});
  let off = offs[ow]; if (!off){ off = offs[ow] = document.createElement("canvas"); off.width = ow; off.height = oh; }
  const ox = off.getContext("2d"); ox.setTransform(ow / STORY_W, 0, 0, ow / STORY_W, 0, 0); draw(ox, t, d, A);
  x.save(); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 50 * k; x.shadowOffsetY = 16 * k; x.fillStyle = "#000"; roundRect(x, cx, cy, cw, ch, 34); x.fill(); x.restore();
  x.save(); roundRect(x, cx, cy, cw, ch, 34); x.clip(); x.drawImage(off, cx, cy, cw, ch); x.restore();
}
// Plays the animation in real time on a hidden canvas and records it.
async function recordStory(style, fmt, d, A, onTick, dur = STORY_DUR){
  const mime = storyMime(); if (!mime) throw new Error("norec");
  const [W, H] = STORY_FMTS[fmt], c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  storyFrame(x, fmt, style, 0, d, A);
  const stream = c.captureStream(30), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8e6 }), parts = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
  const stopped = new Promise(res => { rec.onstop = res; });
  rec.start(250);
  const total = dur + STORY_HOLD, t0 = performance.now();
  await new Promise(res => {
    const step = () => { const t = (performance.now() - t0) / 1000; storyFrame(x, fmt, style, Math.min(t, dur), d, A); onTick(Math.max(1, Math.ceil(total - t))); if (t < total) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
  rec.stop(); await stopped; stream.getTracks().forEach(k => k.stop());
  const type = mime.split(";")[0];
  return { blob: new Blob(parts, { type }), ext: type === "video/mp4" ? "mp4" : "webm", type };
}
async function storyPhoto(style, fmt, d, A, at = STORY_DUR){
  const [W, H] = STORY_FMTS[fmt], c = document.createElement("canvas"); c.width = W; c.height = H;
  storyFrame(c.getContext("2d"), fmt, style, at, d, A);
  return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error("png")), "image/png"));
}
// In the app "saving" is the phone's share sheet: you already picked where it goes, so no "saved, now open …" after it.
async function saveShare(file, okMsg){ if (await saveFile(file.name, file) && !NATIVE) toast(okMsg); }
// Phone share sheet when it can take the file, otherwise save it.
async function shareOrSave(file, okMsg){
  if (navigator.canShare && navigator.canShare({ files: [file] })){
    try { await navigator.share({ files: [file], text: "#FitnessProgressTracker" }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  await saveShare(file, okMsg);
}
const FMT_NOTE = { story: "Vult het hele scherm in je Instagram-verhaal of op TikTok.", post: "Past zonder bijsnijden in je Instagram-feed. Ook handig als foto bij je Strava-activiteit." };
async function shareStory(out, sm){
  const d = sm.story || storyData(sm), dpr = Math.min(2, window.devicePixelRatio || 1), cwid = Math.round(108 * dpr);
  const chOf = f => Math.round(cwid * STORY_FMTS[f][1] / STORY_FMTS[f][0]);
  let style = storyStyleNow(), fmt = STORY_FMTS[lsGet("ppl.storyFmt", "story")] ? lsGet("ppl.storyFmt", "story") : "story", video = null;
  out.hidden = false;
  out.innerHTML = `<p class="label">Waar deel je het?</p>
    <div class="seg sp-fmt" aria-label="Formaat"><button type="button" data-fmt="story">Verhaal 9:16</button><button type="button" data-fmt="post">Bericht 4:5</button></div>
    <p class="note sp-fmt-note"></p>
    <p class="label">Kies je stijl</p>
    <div class="seg sp-fam" aria-label="Kies je stijl">${STORY_FAMS.map(([f, n]) => `<button type="button" data-fam="${f}">${esc(n)}</button>`).join("")}</div>
    <div class="story-pick" role="radiogroup" aria-label="Stijl van je verhaal"><span class="sp-grp"><span aria-hidden="true">☀ </span>Licht</span><span class="sp-grp"><span aria-hidden="true">☾ </span>Donker</span>${STORY_FAMS.flatMap(([f]) => [false, true].flatMap(dk => Object.entries(STORY_STYLES).filter(([, o]) => o.fam === f && !!o.dark === dk))).map(([k, o]) => `<button type="button" class="sp-opt" role="radio" data-st="${k}" data-fam="${o.fam}" aria-checked="${k === style}"><canvas data-st="${k}" width="${cwid}" height="${chOf(fmt)}" aria-hidden="true"></canvas><b>${esc(o.name)}</b><small>${esc(o.sub)}</small></button>`).join("")}</div>
    <div class="share-row sp-make">${storyMime() ? `<button class="save" type="button" data-mk="video">Maak video</button>` : ""}<button class="share-btn" type="button" data-mk="img">Foto delen</button></div>
    <p class="note sp-status" aria-live="polite">${storyMime() ? "Een video van 7 seconden voor je verhaal, of de foto van het eindbeeld." : "Video maken lukt niet in deze browser; deel de foto."}</p>
    <div class="share-row sp-done" hidden></div>`;
  const A = await storyAssets(), canvases = [...out.querySelectorAll("canvas")], status = out.querySelector(".sp-status"), doneRow = out.querySelector(".sp-done");
  const setFmt = f => {
    fmt = f; video = null; doneRow.hidden = true;
    out.querySelectorAll("[data-fmt]").forEach(b => b.setAttribute("aria-pressed", b.dataset.fmt === f));
    out.querySelector(".sp-fmt-note").textContent = tr(FMT_NOTE[f]);
    out.querySelector(".story-pick").classList.toggle("post", f === "post");
    canvases.forEach(c => { c.height = chOf(f); });
  };
  setFmt(fmt);
  out.querySelectorAll("[data-fmt]").forEach(b => b.onclick = () => { devSet("ppl.storyFmt", b.dataset.fmt); setFmt(b.dataset.fmt); setFam(fam); });
  // one family at a time: four previews (two light, two dark) instead of twelve running at once
  let fam = STORY_STYLES[style].fam, shown = [];
  const setFam = f => {
    fam = f;
    out.querySelectorAll(".sp-fam [data-fam]").forEach(b => b.setAttribute("aria-pressed", b.dataset.fam === f));
    out.querySelectorAll(".sp-opt").forEach(b => { b.hidden = b.dataset.fam !== f; });
    shown = canvases.filter(c => !c.closest(".sp-opt").hidden);
    if (reduceMotion) shown.forEach(c => storyFrame(c.getContext("2d"), fmt, c.dataset.st, STORY_DUR, d, A, c.width / STORY_W));
  };
  out.querySelectorAll(".sp-fam [data-fam]").forEach(b => b.onclick = () => setFam(b.dataset.fam));
  setFam(fam);
  // live previews, about 30 frames a second, looping; one still frame when you prefer less motion
  let last = 0; const t0 = performance.now();
  const frame = now => {
    if (!canvases[0].isConnected || out.hidden) return;
    if (now - last > 33){
      last = now;
      const t = reduceMotion ? STORY_DUR : Math.min(STORY_DUR, ((now - t0) / 1000) % (STORY_DUR + STORY_HOLD));
      shown.forEach(c => storyFrame(c.getContext("2d"), fmt, c.dataset.st, t, d, A, c.width / STORY_W));
    }
    if (!reduceMotion) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  out.querySelectorAll(".sp-opt").forEach(b => b.onclick = () => {
    style = b.dataset.st; devSet("ppl.storyStyle", style); video = null; doneRow.hidden = true;
    out.querySelectorAll(".sp-opt").forEach(o => o.setAttribute("aria-checked", o === b));
  });
  const busy = on => out.querySelectorAll(".sp-make button, .sp-opt, [data-fmt], .sp-fam button").forEach(b => { b.disabled = on; });
  const name = ext => `fpt-${sm.date}${fmt === "post" ? "-post" : ""}.${ext}`;
  const mk = out.querySelector('[data-mk="video"]');
  if (mk) mk.onclick = async () => {
    busy(true); doneRow.hidden = true;
    try { video = await recordStory(style, fmt, d, A, n => { status.textContent = `Video maken… nog ${n} s`; }); }
    catch { status.textContent = "Video maken lukte niet; deel de foto."; busy(false); return; }
    busy(false);
    status.textContent = video.ext === "mp4" ? "Je video is klaar." : "Je video is klaar (.webm). Instagram aanvaardt die niet altijd; lukt het niet, deel dan de foto.";
    doneRow.innerHTML = `<button class="save" type="button" data-v="share">Video delen</button><button class="share-btn" type="button" data-v="save">Video bewaren</button>`;
    doneRow.hidden = false;
    const v = video, file = () => new File([v.blob], name(v.ext), { type: v.type });
    doneRow.querySelector('[data-v="share"]').onclick = () => shareOrSave(file(), "Video bewaard. Open Instagram of TikTok om ze te delen.");
    doneRow.querySelector('[data-v="save"]').onclick = () => saveShare(file(), "Video bewaard. Open Instagram of TikTok om ze te delen.");
  };
  out.querySelector('[data-mk="img"]').onclick = async () => {
    let blob; try { blob = await storyPhoto(style, fmt, d, A); } catch { toast("Afbeelding maken lukte niet."); return; }
    shareOrSave(new File([blob], name("png"), { type: "image/png" }), "Afbeelding bewaard. Open Instagram of TikTok om ze te delen.");
  };
  out.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
}
