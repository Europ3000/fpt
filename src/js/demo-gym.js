// ---------- the same movement with other gear: one arm, bands, cables and machines ----------
// Every exercise shows its own gear, as its description says it. A band is a line (DG.band) from where you stand on it or
// hang it to the hands. This file comes after demo-poses.js and demo-kine.js and ends with which exercise uses these patterns.
const dmBandFeet = near => J => { const n = near ? "1" : "2", A = J["A" + n]; return DG.band([A[0] + 2, A[1] + 3], J["W" + n]); };
const dmOver = (key, o) => Object.assign({}, DEMOS[key], o);   // a pattern with other gear
const DMACH = { x: 60, y: 84, t: -88, foot: [86, 105] };         // sitting with the chest against the pad of a machine
// a dumbbell held behind the head by one hand; the other hand rests on the hip
const dmOneArm = { ub: 128, fb: 28 };
// lying on your back, seen from above (plan)
const DPLAN = { x: 80, y: 52, t: -90 };
Object.assign(DEMOS, {
  ohExt1: dmPair(Object.assign({}, DS, dmOneArm, { ua: -98, fa: 122 }), Object.assign({}, DS, dmOneArm, { ua: -95, fa: -92 }),
    { eq: "db", one: true, gz: 9, turn: 40, hl: ["ua"], ph: ["Onderarmen strekken", "Achter je hoofd laten zakken"], tm: [1, 2] }),
  ohExtBand: dmPair(Object.assign({}, DS, { ua: -100, fa: 120 }), Object.assign({}, DS, { ua: -98, fa: -94 }),
    { grip: true, side: true, gz: 4, back: J => DG.band(dmMix(J.W1, J.W2, .5), [J.A2[0] - 4, 107]), hl: ["ua"], ph: ["Onderarmen strekken", "Achter je hoofd laten zakken"], tm: [1, 2] }),
  curlBand: dmOver("curl", { eq: undefined, grip: true, back: dmBandFeet(false), front_: dmBandFeet(true) }),
  curlRope: dmOver("curlCable", { sup: false, side: true, gz: 3 }),
  ohpBand: dmOver("ohp", { eq: undefined, grip: true, back: dmBandFeet(false), front_: dmBandFeet(true) }),
  squatBand: dmPair(Object.assign({}, DS, { hr: [9, -2] }), { x: 66, y: 79, t: -62, foot: [80, 105], hr: [9, -2] },
    { grip: true, back: dmBandFeet(false), front_: dmBandFeet(true), hl: ["th"], ph: ["Zakken: heupen naar achter", "Omhoog duwen"], tm: [2, 1] }),
  chestBand: dmPair(Object.assign({}, DS, { x: 74, foot: [84, 105], foot2: [62, 104], fd2: 8, hr: [7, 9] }), Object.assign({}, DS, { x: 74, foot: [84, 105], foot2: [62, 104], fd2: 8, hr: [35, 6] }),
    { grip: true, back: J => DG.band(J.W2, dmAdd(J.S2, [-3, 9]), dmAdd(J.S1, [-8, 9])), front_: J => DG.band(J.W1, dmAdd(J.S1, [4, 7])), hl: ["t", "ua"], ph: ["Uitduwen", "Gecontroleerd terug"], tm: [1, 2] }),
  rowBand: dmPair({ x: 54, y: 100, t: -84, foot: [99, 101], fd: -80, hand: [88, 80] }, { x: 54, y: 100, t: -95, foot: [99, 101], fd: -80, hand: [62, 84] },
    { mat: [30, 124], grip: true, side: true, gz: 8, back: J => DG.band(J.W2, [J.A2[0] + 5, J.A2[1] - 4]), front_: J => DG.band(J.W1, [J.A1[0] + 5, J.A1[1] - 4]), hl: ["t", "ua"], ph: ["Naar je buik trekken", "Armen gecontroleerd strekken"], tm: [1, 2] }),
  // from the front, so you see the band open in front of the chest
  pullApart: dmPair(Object.assign({}, DFRONT, { foot: [84, 105], ua: 4, fa: 2, hz: 80, hb: 6 }), Object.assign({}, DFRONT, { foot: [84, 105], ua: 2, fa: 0, hz: 4, hb: 6 }),
    { front: true, view: "f", grip: true, front_: J => DG.band(J.W1, J.W2), hl: ["ua"], ph: ["Armen naar achter openen", "Gecontroleerd terug"], tm: [1.2, 2] }),
  revFlyCable: dmPair(Object.assign({}, DFRONT, { foot: [84, 105], ua: 2, fa: 1, hz: 98, hb: 12 }), Object.assign({}, DFRONT, { foot: [84, 105], ua: 0, fa: -1, hz: -2, hb: 10 }),
    { front: true, view: "b", grip: true, cables: [[151, 26], [9, 26]], back: () => DG.tower(5) + DG.tower(155), hl: ["ua"], ph: ["Armen naar achter openen", "Gecontroleerd terug"], tm: [1.2, 2] }),
  uprightCable: dmOver("uprightRow", { eq: undefined, grip: true, front_: J => DG.cable(dmMix(J.W1, J.W2, .5), [80, 105]) + DG.grip(J.W1, J.W2, 5, 2.2) }),
  rowMachine: dmPair(Object.assign({}, DMACH, { hand: [95, 61] }), Object.assign({}, DMACH, { hand: [69, 65] }),
    { eq: "handle", side: true, hi: 4, back: J => DG.tube(120, 108, 120, 12) + DG.rod([120, 13], [84, 14], 3.4) + dmLever(J, [84, 14]) + dmSeatGear(J) + DG.rod([73, 72], [120, 84], 3) + DG.line([71, 56], [73, 76], 6), front_: J => dmLever(J, [84, 14], true) + DG.handle(J.W1), hl: ["t", "ua"], ph: ["Naar je borst roeien", "Armen gecontroleerd strekken"], tm: [1, 2] }),
  row1: dmOver("cableRow", { k: DEMOS.cableRow.k.map(P => Object.assign({}, P, { hand2: [81, 76] })), one: true, gz: 8, side: true, ph: ["Elleboog naar je heup trekken", "Armen gecontroleerd strekken"] }),
  shoulderMachine: dmPair(Object.assign({}, DSEAT, { hr: [10, 0] }), Object.assign({}, DSEAT, { hr: [5, -35] }),
    { eq: "handle", hi: 2, back: J => DG.tube(38, 108, 38, 34) + dmLever(J, [38, 36]) + dmLever(J, [38, 36], true) + DG.back(J, 6, 7.5) + dmSeatGear(J), front_: J => DG.handle(J.W1), hl: ["ua"], ph: ["Uitduwen", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  // the bar of a Smith machine runs straight up between two rails
  smithIncline: dmPair({ x: 92, y: 78, t: -150, foot: [114, 105], hand: [76, 56] }, { x: 92, y: 78, t: -150, foot: [114, 105], hand: [76, 29.5] },
    { eq: "bb", hi: 2, back: J => DG.rod(dmZ([76, 108], 15), dmZ([76, 2], 15), 3) + DG.rod(dmZ([76, 2], 15), dmZ([76, 2], -15), 3) + DEMOS.incline.back(J), front_: () => DG.rod(dmZ([76, 108], -15), dmZ([76, 2], -15), 2.2), hl: ["t", "ua"], ph: ["Uitduwen", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  pullupAssist: dmPair({ x: 79, y: 52, t: -92, th: 88, sh: 176, fd: 180, hand: [84, -16] }, { x: 76, y: 24, t: -98, th: 88, sh: 176, fd: 180, hand: [84, -16] },
    { grip: true, gz: 12, back: J => { const y = (J.K1[1] + J.K2[1]) / 2 + 3.6; return DG.bar(84, -16) + DG.rod([118, y + 5], [80, y + 3], 3.4) + DG.rect(56, y, 30, 5, 10); }, hl: ["ua", "t"], ph: ["Optrekken tot je kin boven de stang", "Gecontroleerd laten zakken"], tm: [1, 2] }),
  declineSitup: dmPair({ x: 86, y: 76, t: 162, foot: [112, 87], kb: -1, fd: 60, hr: [-4, -13] }, { x: 86, y: 76, t: -100, foot: [112, 87], kb: -1, fd: 60, hr: [-4, -13] },
    { back: () => DG.tube(56, 97, 56, 108) + DG.tube(98, 84, 98, 108) + DG.rod([98, 84], [116, 96], 3) + DG.line([44, 97], [94, 81], 5) + DG.roller([102, 72], 3.4), front_: () => DG.roller([116.5, 82.5], 3.2), hl: ["t"], ph: ["Helemaal tot zit komen", "Langzaam terugrollen"], tm: [1.2, 2] }),
  // standing on the disc, hands on the bar: hips and knees turn, the chest stays where it is
  twister: { k: [-1, 1].map(s => ({ x: 80 + s, y: 57, t: -90 - s * 1.8, th: 90 - s * 8, sh: 90 + s * 8, tb: 90 - s * 8, sb: 90 + s * 8, pt: s * 1.2, h3: [95, 50, 24], h32: [65, 50, 24], dk: s })),
    front: true, view: "f", grip: true, back: () => DG.rod([80, 108], [80, 104], 6) + `<ellipse cx="80" cy="106" rx="19" ry="4.4" class="dm-pad dm-top"/>`, front_: J => { const y = J.W1[1]; return DG.rod([60, y], [100, y], 2.6); },
    hl: ["t"], ph: ["Draaien naar links en rechts", "Rug recht, buik aan"], tm: [.9, .9] },
  // seen from above, a bit from the head end: the legs point up (short) and swing from side to side
  wipers: { k: [[90, .6], [24, .92], [90, .6], [156, .92]].map(([a, l]) => Object.assign({}, DPLAN, { ua: 6, fa: 2, th: a, sh: a, tb: a, sb: a, ts: l, sl: l })),
    loop: true, front: true, view: "f", plan: true, tm: [1.3, 1, 1.3, 1], hl: ["t"], ph: ["Gecontroleerd laten zakken", "En terug", "Gecontroleerd laten zakken", "En terug"] },
  heelTouch: { k: [0, 1, 0, -1].map(s => ({ x: 80, y: 54, t: -90 + s * 19, n: -s * 6, ua: 74 - Math.max(0, s) * 4, fa: 84 - Math.max(0, s) * 4, ub: 106 + Math.max(0, -s) * 4, fb: 96 + Math.max(0, -s) * 4, th: 72, sh: 98, tb: 108, sb: 82, ts: .6, sl: .36 })),
    loop: true, front: true, view: "f", plan: true, tm: [.7, .7, .7, .7], hl: ["t"], ph: ["Wisselen", "Terug en wisselen", "Wisselen", "Terug en wisselen"] },
  legStretch: dmPair({ x: 72, y: 101, t: -150, hand: [76, 78], th: -84, sh: 14, tb: -14, sb: -12 }, { x: 72, y: 101, t: -150, hand: [76, 78], th: -14, sh: -12, tb: -84, sb: 14 },
    { mat: [20, 140], gz: 6, hl: ["t"], ph: ["Knieën om beurten naar je borst", "Wisselen"], tm: [.8, .8] }),
  proneY: dmPair({ x: 70, y: 102, t: -3, n: -6, th: 180, sh: 180, fd: 180, ua: -2, fa: -2 }, { x: 70, y: 102, t: -9, n: -4, cv: 2, th: 180, sh: 180, fd: 180, ua: -24, fa: -24 },
    { mat: [20, 140], gz: 17, az: -1, hl: ["t"], ph: ["Armen omhoog", "Langzaam laten zakken"], tm: [1, 1.5] }),
  // one leg steps behind the other
  curtsy: dmPair({ x: 80, y: 60, t: -90, foot: [87, 105], foot2: [73, 105], kb2: 1, ts2: 1, hr: [-8.6, 11], eb: -1, lb: 0 }, { x: 78, y: 78, t: -90, foot: [87, 105], foot2: [106, 101], kb2: -1, ts2: .72, hr: [-8.6, 11], eb: -1, lb: 0 },
    { front: true, view: "f", hl: ["th"], ph: ["Zakken op je voorste been", "Omhoog duwen"], tm: [1.6, 1.1] }),
  squatPulse: dmPair({ x: 65, y: 80, t: -57, foot: [80, 105], ua: -4, fa: -4 }, { x: 66.5, y: 74, t: -61, foot: [80, 105], ua: -3, fa: -3 },
    { hl: ["th"], ph: ["Omhoog duwen", "Zakken"], tm: [.45, .45] }),
  // the sandbag lies across the shoulders, the hands hold it on both sides
  lungeBag: dmPair({ x: 77, y: 63, t: -88, foot: [100, 105], foot2: [52, 100], fd2: 30, hr: [4, -7.5] }, { x: 76, y: 80, t: -86, foot: [100, 105], foot2: [52, 100], fd2: 30, hr: [4, -7.5] },
    { grip: true, gz: 15, avoid: [[70, 28, 9], [70, 34, 9], [70, 42, 9], [70, 50, 9]], back: J => dmBag(J, 17, 0), front_: J => dmBag(J, 0, -17), hl: ["th"], ph: ["Achterste knie naar de vloer", "Omhoog duwen"], tm: [2, 1] }),
  seatedCat: dmPair({ x: 68, y: 98, t: -98, cv: -6, n: 34, th: 5, ts: .8, sh: 160, sl: .5, fd: 150, hand: [79, 97] }, { x: 68, y: 98, t: -84, cv: 5, n: -18, th: 5, ts: .8, sh: 160, sl: .5, fd: 150, hand: [79, 97] },
    { mat: [30, 120], az: 1, hl: ["t"], ph: ["Rug bol, kin naar je borst", "Rug hol, blik vooruit"], tm: [1, 1] }),
  // the same push or pull with the hands closer together or wider
  benchClose: dmOver("bench", { gz: 5.5 }), pushClose: dmOver("pushup", { gz: 5 }), pushDiamond: dmOver("pushup", { gz: 1.8 }), pushWide: dmOver("pushup", { gz: 19, ez: 21 }),
  pulldownClose: dmOver("pulldown", { gz: 3, side: true }),
  pushdownRope: dmOver("pushdown", { eq: undefined, grip: true, side: true, gz: 5, front_: J => { const c = dmMix(J.W1, J.W2, .5), e = dmAdd(c, dmDir(dmAng(c, [94, -14])), 9); return `<path d="M${dmPt(J.W2)}L${dmPt(e)}L${dmPt(J.W1)}" class="dm-cable dm-thick"/>`; } }),
});
const dmBag = (J, a, b) => { const c = dmAdd(dmAdd(J.S, dmDir(J.t - 90), 5), dmDir(J.t), 4), o = dmLimb(dmZ(c, a), dmZ(c, b), 5.6, 5.6, "dm-sand", 1.06); return o + dmFillPath(o, dmGrad(c, [0, 1], 5.8)) + dmOpen([dmAdd(dmZ(c, (a + b) / 2), [-2.4, -5]), dmZ(c, (a + b) / 2), dmAdd(dmZ(c, (a + b) / 2), [2.2, 5])], "dm-def"); };
["curlBand"].forEach(k => { DEMOS[k].sup = true; });
Object.assign(DEMO_OF, {
  "One-Arm Dumbbell Overhead Extension": "ohExt1", "Band Triceps Extension": "ohExtBand", "Band Biceps Curl": "curlBand", "Rope Hammer Curl": "curlRope", "Band Overhead Press": "ohpBand",
  "Band Squat": "squatBand", "Band Chest Press": "chestBand", "Band Row": "rowBand", "Band Pull-Apart": "pullApart", "Reverse Cable Fly": "revFlyCable", "Cable Upright Row": "uprightCable",
  "Machine Row": "rowMachine", "Single-Arm Cable Row": "row1", "Machine Shoulder Press": "shoulderMachine", "Smith Machine Incline Press": "smithIncline", "Assisted Pull-up": "pullupAssist",
  "Decline Sit-up": "declineSitup", "Waist Twister": "twister", "Windshield Wipers": "wipers", "Heel Touch": "heelTouch", "Single Leg Stretch": "legStretch", "Prone Y Raise": "proneY",
  "Curtsy Lunge": "curtsy", "Squat Pulse": "squatPulse", "Sandbag Lunge": "lungeBag", "Hyrox sandbag lunges (100 m)": "lungeBag", "Spinal Flex": "seatedCat",
  "Close-Grip Bench Press": "benchClose", "Close-Grip Push-up": "pushClose", "Diamond Push-up": "pushDiamond", "Wide Push-up": "pushWide", "Close-Grip Lat Pulldown": "pulldownClose", "Rope Triceps Pushdown": "pushdownRope",
});
// The new body (demo-body.js): five patterns to look at first. Last, so that patterns copied from these keep the old one.
["butterfly", "latRaise", "curl", "squat", "pullupBack"].forEach(n => { DEMOS[n].nb = 1; });
