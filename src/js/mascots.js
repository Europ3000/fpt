// ---------- The four mascots of the trainer: Vinnie (fox, the default), Bruno (silverback), Kiki (crane), Otto (owl) ----------
// prefs.mascot holds the key (synced, Instellingen → Weergave); a key that is not in MASCOTS falls back to the fox. Never rename a key.
// Every figure is drawn in a box of 120 × 126 and knows three moods: "hi" (waves), "yay" (both arms up, eyes shut with joy), "" (at rest).
// Each wears the green headband with a small red FPT. No ids or gradients: the same figure stands on the page more than once.
// The light comes from the upper left: a shape is filled, then gets its shade and markings, and its outline is drawn last, over their edges (mcP).
const MC_BAND = "#15803d", MC_BAND_D = "#0b4a26", MC_RED = "#cf3a1d", MC_CREAM = "#fdf3e0";
// a filled shape with an outline / a shape with markings under its outline / a line without fill / a limb: a thick line with an outline around it
const mcS = (d, fill, ink, w = 1.6) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const mcF = (d, fill, o = 1) => `<path d="${d}" fill="${fill}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
const mcL = (d, c, w = 1.6, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""}/>`;
const mcP = (d, fill, ink, inner, w = 1.7, edge = d) => mcF(d, fill) + inner + mcL(edge, ink, w); // edge: an outline that stays open where a wing joins the body
const mcLimb = (d, c, ink, w, o = 3.2) => mcL(d, ink, w + o) + mcL(d, c, w);
const mcO = (x, y, rx, ry, fill, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const mcDots = (list, r, c) => list.map(([x, y]) => mcO(x, y, r, r, c)).join("");
const mcFlip = s => `<g transform="translate(120 0) scale(-1 1)">${s}</g>`;
const mcBoth = s => s + mcFlip(s);
const mcArm = s => `<g class="trainer-arm">${s}</g>`;
const mcGround = rx => mcO(60, 123.6, rx, 2.4, "#000", 'opacity=".13"');
// One feather: from (x, y) in the direction a (degrees, 0 = right, 90 = down), l long and w to each side of its shaft.
const mcFeather = (x, y, a, l, w, fill, ink, shaft) => `<g transform="translate(${x} ${y}) rotate(${a})">${mcS(`M0 0C${l * .3} ${-w} ${l * .85} ${-w} ${l} 0C${l * .85} ${w} ${l * .3} ${w} 0 0Z`, fill, ink, 1.3)}${shaft ? mcL(`M${l * .35} 0H${l * .8}`, shaft, .8) : ""}</g>`;
// The headband: the ends of its knot, the band with a fold of shade and a light edge, stitching, and FPT woven in: small and red with a thin light
// edge, so it stays readable on the green. knot = where the ends hang (left of the head).
const mcKnot = (x, y) => mcP(`M${x} ${y}Q${x - 6} ${y - 3.5} ${x - 11.5} ${y - .5}L${x - 9.5} ${y + 1.6}L${x - 11} ${y + 4.2}Q${x - 5} ${y + 3.5} ${x} ${y + 3}Z`, MC_BAND, MC_BAND_D, "", 1.4)
  + mcP(`M${x} ${y + 1}Q${x - 5} ${y + 3.5} ${x - 8.5} ${y + 9}L${x - 5.6} ${y + 8.6}L${x - 4} ${y + 11}Q${x - 2} ${y + 6} ${x + 2} ${y + 3}Z`, "#1a9549", MC_BAND_D, "", 1.4);
const mcBand = (d, shade, light, stitch, x, y, size = 7.2) => mcP(d, MC_BAND, MC_BAND_D, mcF(shade, "#0f6630") + mcL(light, "#35a862", 1.5), 1.5) + `<path d="${stitch}" fill="none" stroke="#7fd3a0" stroke-width=".7" stroke-dasharray="1.8 1.6"/>`
  + `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Cooper Black',Georgia,serif" font-weight="900" font-size="${size}" letter-spacing=".5" fill="${MC_RED}" stroke="${MC_CREAM}" stroke-width="1.1" stroke-linejoin="round" paint-order="stroke">FPT</text>`;
// Two eyes: open with a coloured iris and two lights in them, or shut with joy.
const mcEyes = (x1, x2, y, r, joy, iris = "#8a4b1c", ink = "#1b1512") => joy ? [x1, x2].map(x => mcL(`M${x - r} ${y + 1.5}Q${x} ${y - r - 1} ${x + r} ${y + 1.5}`, ink, 2.3)).join("")
  : `<g class="mc-eyes">${[x1, x2].map(x => mcO(x, y, r * .86, r, ink) + mcO(x, y + r * .22, r * .64, r * .68, iris) + mcO(x, y + r * .06, r * .42, r * .5, ink)
    + mcO(x + r * .28, y - r * .4, r * .32, r * .34, "#fff") + mcO(x - r * .32, y + r * .46, r * .15, r * .15, "#fff", 'opacity=".85"')).join("")}</g>`;
// A sweatband around a wrist, from a to b.
const mcCuff = (x1, y1, x2, y2, stripe) => mcLimb(`M${x1} ${y1}L${x2} ${y2}`, "#fff", "#8b8f99", 3.8, 1.8) + mcL(`M${x1} ${y1}L${x2} ${y2}`, stripe, 1.1);

function mcFox(up, hi){
  const O = "#f07a24", OD = "#d65f14", OL = "#ffa552", D = "#6b2809", S = "#57230f", SL = "#8a4526", CD = "#efd2a8";
  const arm = raised => raised
    ? mcLimb("M45 84Q22 80 12 58", O, D, 7) + mcL("M41 85.5Q25 82 15.5 67", OD, 2) + mcL("M38 80.5Q27 77 20 69", OL, 1.2)
      + mcP("M6 58.5Q3 50 5 46.8Q7 44.6 8.6 46.4Q9.2 43 11.8 43.2Q14.2 43.6 14 46.4Q16.4 45.2 17.4 47.6Q18.6 52 16.6 58.5Z", S, D, mcO(11.2, 53.6, 3.3, 2.5, "#c98468") + mcDots([[7.3, 49.3], [11.3, 47.2], [15, 49.2]], 1.25, "#c98468"))
      + mcCuff(16.6, 60.6, 8.2, 63.6, MC_BAND)
    : mcLimb("M45 84Q31 89 33 101", O, D, 7) + mcL("M37.5 88Q34 93 35.6 98", OD, 1.8) + mcL("M39 84.5Q32.5 88 31 93", OL, 1.2)
      + mcP("M29 100L37.5 98.5Q41 104 39 108.5Q36 111 32.5 109.5Q28.5 106 29 100Z", S, D, mcL("M33.6 109V106M36.6 109.3L36.4 106.3", SL, 1.1)) + mcCuff(29.3, 98.8, 36.9, 97.5, MC_BAND);
  const shoe = mcLimb("M52 104L50.5 114", S, D, 6) + mcLimb("M48 112.3H54", "#fff", "#8b8f99", 2, 1.6)
    + mcP("M36 121.5Q35 115.5 42 114.5Q45 113.5 47 112.8L55.5 113Q56.8 117 56.5 121.5Z", MC_RED, "#7f1d10", mcF("M36 121.5Q35.2 116 41 114.7Q44 117.5 43.5 121.5Z", "#f6e3d0") + mcF("M52.5 113L55.5 113Q56.8 117 56.5 121.5H51.5Q53.5 117 52.5 113Z", "#a82a12") + mcL("M45.5 115.2L49 116.6M47.8 114.2L51 115.6M44.8 117.2L47.6 118.3", "#fff", 1.1), 1.5)
    + mcLimb("M37 122.3H56", "#fff", "#7f1d10", 1.8, 2) ;
  return mcGround(33)
    + mcP("M50 102C28 114 6 102 8 82C9 76 12 72 14 67C20 82 34 88 50 88Z", O, D, mcF("M50 102C36 109.6 22 107.5 14 99Q30 104 50 94Z", OD) + mcL("M24 85Q32 91 43 91.5M27.5 92Q33 95.5 40 96", OL, 1.2)
      + mcF("M14 67C12 72 9 76 8 82C7.5 89 10 95 14 99C17 96.5 16 94 19 92C21.5 91 20.5 88.5 24 85C19 79.5 16 74 14 67Z", MC_CREAM) + mcF("M8 82C7.5 89 10 95 14 99C16.5 96.8 16 94.5 18 92.7Q11 90 8 82Z", CD) + mcL("M14 99C17 96.5 16 94 19 92C21.5 91 20.5 88.5 24 85", D, 1.3) + mcL("M13 76Q14 81 17 85", CD, 1.2))
    + mcBoth(shoe) + arm(up) + mcArm(mcFlip(arm(up || hi)))
    + mcP("M43 78Q60 70 77 78L81 97Q79 109 60 109Q41 109 39 97Z", O, D, mcF("M77 78L81 97Q80.5 101 78 103.5Q77 90 71 76Z", OD) + mcL("M44.5 82L42.5 93", OL, 1.4)
      + mcF("M49.5 76Q60 72 70.5 76Q74 87 69.5 94L67 92L65.2 97.5L62 95L60 101L58 95L54.8 97.5L53 92L50.5 94Q46 87 49.5 76Z", MC_CREAM) + mcF("M45 76Q60 71 75 76Q70 85 60 85Q50 85 45 76Z", "#7a3410", .28) + mcL("M56 88.5L57.2 91M64 88.5L62.8 91", CD, 1.2))
    + mcP("M40 96Q60 103 80 96L80.5 103Q77 110 66 110L60 106L54 110Q43 110 39.5 103Z", MC_BAND, MC_BAND_D, mcF("M80 96L80.5 103Q77 110 66 110L61.5 107Q73 106 75 97.5Z", "#0f6630") + mcL("M40 98.8Q60 105.8 80 98.8", "#35a862", 1) + mcL("M43.8 100.8Q43.6 105 46.5 108.5M76.2 100.8Q76.4 105 73.5 108.5", "#fff", 1.3) + mcL("M59 103.5L57.4 106.3M61 103.5L62.4 105.8", "#fff", .9), 1.5)
    + mcBoth(mcP("M27 44L26.5 9Q27.5 4 32.5 7.5L55 28Z", O, D, mcF("M31.5 36L31.5 14Q40 21 46 28Z", "#7d351a") + mcF("M32 36L32.3 21L35 26.5L36.8 21.5L39.5 27L42.5 24.8L46 30Z", "#f8dfbd") + mcF("M26.7 18L26.5 9Q27.5 4 32.5 7.5L39 13.4L35.5 13.2L34 15.8L31.2 14.6L29.5 18.2Z", S)))
    + mcKnot(27.5, 34.5)
    + mcP("M60 80.5C51 80.5 45.5 75.5 39.5 71L33 71.2L34 67.8L25.5 66.8L27 63.8L17.5 59.5Q22 40 34 29Q46 21 60 21Q74 21 86 29Q98 40 102.5 59.5L93 63.8L94.5 66.8L86 67.8L87 71.2L80.5 71C74.5 75.5 69 80.5 60 80.5Z", O, D,
      mcF("M86 29Q98 40 102.5 59.5Q97 55.5 91 53.5Q92 43 84 34Z", OD) + mcL("M25.5 51Q27.5 45 31 41", OL, 1.6)
      + mcF("M60 80.5C51 80.5 45.5 75.5 39.5 71L33 71.2L34 67.8L25.5 66.8L27 63.8L17.5 59.5Q36 49 47 56Q56 61 60 48Q64 61 73 56Q84 49 102.5 59.5L93 63.8L94.5 66.8L86 67.8L87 71.2L80.5 71C74.5 75.5 69 80.5 60 80.5Z", MC_CREAM)
      + mcF("M39.5 71C45.5 75.5 51 80.5 60 80.5C69 80.5 74.5 75.5 80.5 71L87 71.2L86 67.8L94.5 66.8L93 63.8L102.5 59.5Q95 60 88 64Q78 71 71 75Q60 80 49 75Q45 72.5 39.5 71Z", CD))
    + mcL("M57 44L58 47.5M60 42.5V46.5M63 44L62 47.5", OD, 1.2) + mcL("M24.5 60.5L30 61M31 65L36 64.6M95.5 60.5L90 61M89 65L84 64.6", "#d9b283", 1.1)
    + mcF("M57 24L59 17.5L60.5 21L63.5 18.5L64 24Z", OD) + mcL("M57 23L59 17.5L60.5 21L63.5 18.5L64 23", D, 1.4)
    + mcBand("M34 29Q60 18.5 86 29Q90 33.5 92 39Q60 28.5 28 39Q30 33.5 34 29Z", "M92 39Q60 28.5 28 39L29.2 36Q60 26 90.8 36Z", "M36 29.9Q60 20.6 84 29.9", "M32 34.5Q60 25.2 88 34.5", 60, 32.3)
    + mcEyes(44, 76, 50.5, 5.4, up) + (up ? "" : mcL("M39.2 47.2Q42.5 43.6 48.2 45.6M80.8 47.2Q77.5 43.6 71.8 45.6", "#1b1512", 1.5)) + mcL("M38 42.2Q43 39 48 41.3M72 41.3Q77 39 82 42.2", D, 2)
    + mcO(36, 62, 4, 2.2, "#f59b7a", 'opacity=".45"') + mcO(84, 62, 4, 2.2, "#f59b7a", 'opacity=".45"') + mcDots([[47, 65.5], [44.5, 68], [48.5, 69], [73, 65.5], [75.5, 68], [71.5, 69]], .7, "#a8703c")
    + (up ? mcP("M50.5 68.5Q60 71.5 69.5 68.5Q67.5 78 60 78Q52.5 78 50.5 68.5Z", "#7f1d1d", D, mcF("M52.5 69.2Q60 71.5 67.5 69.2L66.8 71.3Q60 73 53.2 71.3Z", "#fff") + mcF("M54.5 76Q60 71.8 65.5 76Q63 78 60 78Q57 78 54.5 76Z", "#f28b82"), 1.5)
      : mcF("M64.2 71.4L65.6 74L67.4 71.2Z", "#fff") + mcL("M64.2 71.6L65.6 74L67.4 71.2", D, .8) + mcL("M60 66V69Q55 74 50.5 69.5M60 69Q65 74 70.5 68.5", D, 1.8))
    + mcF("M54.5 61.5Q55 59 60 59Q65 59 65.5 61.5Q65 65 60 67Q55 65 54.5 61.5Z", "#1b1512") + mcO(58.2, 61, 2, .95, "#fff", 'opacity=".75"') + mcL("M57.5 65Q60 66 62.5 65", "#5a4a44", .8);
}
function mcGorilla(up, hi){
  const G = "#4d5665", GD = "#394150", GL = "#6d7889", D = "#191f29", F = "#a59b95", FD = "#867c77", FL = "#c3bab3", L = "#ccd4df", LD = "#a3aebd";
  const arm = raised => raised
    ? mcLimb("M27 80Q9 74 13 50", G, D, 14) + mcL("M28 84.5Q13 80.5 9.5 66", GD, 4) + mcL("M27 74.5Q19 71 17.5 63", GL, 1.6) + mcL("M22 80L18.5 78.5M17 75L14 72.5M13.5 69L11.5 66", D, 1, .6)
      + mcS("M19 48Q23 45 25.2 46.8Q27 49.5 19.5 54.5Z", F, D)
      + mcP("M5 50Q3.8 46 4.3 41.5Q4.8 39 6.8 39.2Q8.6 39.4 8.8 41Q9 36.6 11.3 36.6Q13.6 36.8 13.8 39.5Q14.4 37 16.5 37.4Q18.6 37.8 18.5 41Q19.2 39.5 20.8 40.2Q22.4 41 21.9 44.5Q21.5 50 19.5 53Q16.5 56.5 12.5 56Q6.5 55.5 5 50Z", F, D, mcF("M7 50Q8 46.5 13 47Q18.5 47 19 49.5Q17.5 54.5 12.8 54.5Q8.5 54 7 50Z", FL) + mcL("M8.8 41L8.7 45M13.8 39.5L13.6 44.5M18.5 41L18.1 45.5", D, 1.1) + mcL("M9.5 51.5Q13 49.5 16.5 51", FD, 1))
      + mcCuff(5.8, 59, 20.6, 60.2, MC_RED)
    : mcLimb("M26 80Q11 90 16 106", G, D, 14) + mcL("M20.5 91.5Q18.5 97 20 101.5", GD, 4) + mcL("M23 77.5Q13 83 11 93", GL, 1.8) + mcL("M17 86L15.5 89M19.5 90L17.5 93M14.5 93L13.8 96.5", D, 1, .6)
      + mcP("M8.5 110Q9 103.5 17 103.5Q25 103.5 25.5 110Q26 118.5 17 119Q8.5 118.5 8.5 110Z", F, D, mcF("M25.5 110Q26 118.5 17 119Q12 118.8 10 116Q20 117 21.5 104.6Q25 106 25.5 110Z", FD) + mcL("M11 108.5Q12.5 107 14 108.3M15.5 108Q17 106.6 18.5 108", FL, 1.2) + mcL("M12.8 118V113.2M17 118.7V113.2M21.2 117.8V113.2", D, 1.2)) + mcCuff(9.2, 102.6, 23.2, 100.8, MC_RED);
  const foot = mcLimb("M44 106L42 114", G, D, 14) + mcP("M30 122Q29.5 114.5 41 114.5Q53 114.5 53 122Z", F, D, mcF("M53 122Q53 114.5 41 114.5Q47.5 116.5 47 122Z", FD) + mcL("M34.5 121.5V118.6M38.5 121.5V118M42.5 121.5V118M46.5 121.5V118.6", D, 1.1));
  return mcGround(42) + mcBoth(foot)
    + mcP("M20 82Q24 60 60 60Q96 60 100 82Q97 104 84 112Q60 117 36 112Q23 104 20 82Z", G, D, mcF("M100 82Q97 104 84 112Q60 117 36 112Q32 109.5 29 106Q80 114 88 78Z", GD)
      + mcF("M20 82Q24 60 60 60Q96 60 100 82L94 78.5L91 82L86 76.5L82 79L77 74L60 73L43 74L38 79L34 76.5L29 82L26 78.5Z", L) + mcF("M100 82Q97.5 68 82 63Q90 70 89.5 80L91 82L94 78.5Z", LD) + mcL("M30 71L28.5 74.5M35 68.5L33.5 72.5M85 68.5L86.5 72.5M90 71L91.5 74.5", "#8c98a9", 1.1))
    + mcF("M35 82Q47 74.5 58.8 81Q59.5 95 47 95Q35 95 35 82ZM85 82Q73 74.5 61.2 81Q60.5 95 73 95Q85 95 85 82Z", F) + mcF("M35.4 87Q37 95 47 95Q58 95 58.8 84Q55 91.5 47 91.5Q39 91.5 35.4 87ZM84.6 87Q83 95 73 95Q62 95 61.2 84Q65 91.5 73 91.5Q81 91.5 84.6 87Z", FD) + mcL("M39.5 81.5Q44 79 49 79.3M66 80Q71 78.5 76 80", FL, 1.6) + mcL("M60 81V96.5", D, 1.5)
    + arm(up) + mcArm(mcFlip(arm(up || hi)))
    + mcP("M30 98Q60 105 90 98L87 108Q60 114.5 33 108Z", "#8a5226", "#3f230c", mcF("M31.8 104Q60 110.5 88.2 104L87 108Q60 114.5 33 108Z", "#6d3d18") + mcL("M32.5 100.3Q60 106.3 87.5 100.3", "#b87b45", 1) + `<path d="M35 107Q60 112.5 85 107" fill="none" stroke="#d9a670" stroke-width=".7" stroke-dasharray="1.8 1.6"/>` + mcDots([[41, 104.2], [46, 105], [74, 105], [79, 104.2]], .9, "#3f230c"), 1.6)
    + mcP("M52 100.5Q60 102 68 100.5V110.5Q60 112 52 110.5Z", "#f2b134", "#7a4b00", mcF("M65 101V111L68 110.5V100.5ZM52 108.5Q60 110 68 108.5V110.5Q60 112 52 110.5Z", "#d08d17") + mcL("M54 102.8V107", "#ffe08a", 1.2) + mcS("M56.5 103.7Q60 104.2 63.5 103.7V108.2Q60 108.7 56.5 108.2Z", "#8a5226", "#7a4b00", 1.1), 1.4) + mcL("M60 106H66.5", "#fff2c4", 1.4)
    + mcBoth(mcP("M35 42Q24 38 25 48Q27 56 36 53Z", F, D, mcF("M34.5 45Q28.5 43 29 48Q30 52 35 51Z", FD) + mcL("M33 46.5Q30.5 47 32.5 50", D, 1)))
    + mcKnot(35.5, 26)
    + mcP("M33 50Q30 28 42 16Q50 7 60 7Q70 7 78 16Q90 28 87 50L88.5 60L85 60.5L85.5 66.5L81 67Q75 77 60 77Q45 77 39 67L34.5 66.5L35 60.5L31.5 60Z", G, D, mcF("M78 16Q90 28 87 50L88.5 60L85 60.5L85.5 66.5L81 67Q76 76 64 77Q82 66 80 46Q80 26 72 11Z", GD) + mcF("M46 12.5Q53 7 60 7Q67 7 74 12.5L69.5 12L67.5 15.5L63.5 12.5L60 16.5L56.5 12.5L52.5 15.5L50.5 12Z", L) + mcL("M35.5 45Q35 40 36.5 36", GL, 1.6) + mcL("M35 54L37 57.5M36.5 60L38.8 63M85 54L83 57.5M83.5 60L81.2 63", D, 1.1, .7))
    + mcF("M60 39Q50 31 41 38Q36 46 42 53Q33 74.5 60 75.5Q87 74.5 78 53Q84 46 79 38Q70 31 60 39Z", F) + mcF("M60 39Q50 31 41 38Q39 41 38.8 44Q50 39 58 45H62Q70 39 81.2 44Q81 41 79 38Q70 31 60 39Z", FD, .8) + mcF("M78 53Q87 74.5 60 75.5Q50 75 45 72Q74 74 74 53Z", FD, .55)
    + mcF("M44 61Q50 54.5 60 54.5Q70 54.5 76 61Q80 73.5 60 74.5Q40 73.5 44 61Z", FL) + mcL("M43.5 53Q47 54.8 51 53.5M76.5 53Q73 54.8 69 53.5", FD, 1.2)
    + mcBand("M41 18.5Q60 10.5 79 18.5Q84 24 86.5 31Q60 22 33.5 31Q36 24 41 18.5Z", "M86.5 31Q60 22 33.5 31L34.8 28Q60 19.3 85.2 28Z", "M42.5 19.3Q60 12.4 77.5 19.3", "M38 26.3Q60 18.2 82 26.3", 60, 24.5)
    + mcEyes(50, 70, 47, 4.4, up, "#94561f") + mcP("M40.5 41Q42 36 49 36.2Q54 36.8 56.5 41.5Q48.5 38.8 40.5 41ZM79.5 41Q78 36 71 36.2Q66 36.8 63.5 41.5Q71.5 38.8 79.5 41Z", "#2a313d", D, "", 1.2) + mcL("M59 42V44.5M61.5 42V44.5", FD, 1)
    + mcF("M52.5 58.5Q52 54.3 56.5 55Q60 52.8 63.5 55Q68 54.3 67.5 58.5Q64.5 61 60 59.8Q55.5 61 52.5 58.5Z", FD) + mcO(56.3, 57.8, 2.1, 1.4, D) + mcO(63.7, 57.8, 2.1, 1.4, D) + mcL("M58.5 55.3Q60 54.5 61.5 55.3", FL, 1)
    + (up ? mcP("M47.5 63.5Q60 66.5 72.5 63.5Q70.5 73.8 60 73.8Q49.5 73.8 47.5 63.5Z", "#7f1d1d", D, mcF("M48.5 64Q60 67 71.5 64L70.3 67.8Q60 70 49.7 67.8Z", "#fff") + mcF("M54 72.5Q60 69.5 66 72.5Q63.5 73.8 60 73.8Q56.5 73.8 54 72.5Z", "#e0706a") + mcL("M54 65.3L54.3 68.5M60 65.9V69.2M66 65.3L65.7 68.5", "#cfc9c2", .8), 1.5)
      : mcL("M48.5 65Q60 72 71.5 64.3M47.3 64.2Q48.6 64.3 49.2 65.9M72.7 63.5Q71.3 63.6 70.8 65.2", D, 1.9) + mcL("M56 71.5Q60 72.7 64 71.5", FD, 1.1));
}
function mcCrane(up, hi){
  const W = "#fbfcfe", WD = "#dde4ed", D = "#3f4c61", K = "#27303f", KL = "#53617a", KD = "#10151e", B = "#e8a33a", BD = "#c67f1c", BI = "#7a4b00", G = "#68758a", GI = "#364152";
  const wing = raised => raised
    ? [-94, -112, -130, -148, -166].map((a, i) => mcFeather(23, 63, a, 25 - i, 3.6, K, KD, KL)).join("") + [[26, 67, 178], [30.5, 71, 172], [35, 75, 166], [40, 79, 160]].map(([x, y, a]) => mcFeather(x, y, a, 18, 3.8, W, D, "#b8c3d1")).join("")
      + mcP("M50 71Q38 66 29 57Q22 53.5 18.5 58.5Q17.5 65 24 70Q34 82 48 89Z", W, D, mcF("M48 89Q34 82 24 70Q20.5 67 19 63.5Q32 71 49 80Z", WD) + mcL("M25 60.5Q26 63.5 29 63M30.5 65Q31.5 68 34.5 67.5M36.5 69.5Q37.5 72.5 40.5 72M28 69Q29.5 71.5 32 70.5M35 75Q36.5 77.5 39 76.5", "#a9b6c6", 1.1), 1.7, "M47 69.6Q38 66 29 57Q22 53.5 18.5 58.5Q17.5 65 24 70Q32 80 42 85.8")
    : [[36, 90, 118], [38.5, 91, 106], [41, 91, 94]].map(([x, y, a]) => mcFeather(x, y, a, 21, 3.6, K, KD, KL)).join("") + [[33, 85, 104], [37, 87, 98], [41.5, 88, 92], [45.5, 86, 88]].map(([x, y, a]) => mcFeather(x, y, a, 15, 3.4, W, D, "#b8c3d1")).join("")
      + mcP("M45 73Q31 77 29 90Q30.5 94 33.5 91.5Q36 95 39 92Q42 95 44.5 91.5Q48 93 49 89Q52 81 45 73Z", W, D, mcF("M45 73Q52 81 49 89Q48 93 44.5 91.5Q42 95 39 92Q47 86 45 73Z", WD) + mcL("M34 83Q35.5 85.5 38 83.5M39.5 80Q41 82.5 43.5 80.5M39 87.5Q40.5 89.5 43 88", "#a9b6c6", 1.1));
  const leg = d => mcLimb(d, G, GI, 2.4, 1.8);
  return mcGround(20)
    + [[76, 86, 62, 22], [78, 86, 48, 25], [79, 85, 34, 27], [79, 83, 20, 26]].map(([x, y, a, l]) => mcFeather(x, y, a, l, 4.6, K, KD, KL)).join("")
    + leg("M65 99L80 106L65.5 112.5M65.5 112.5L61.5 115.5M65.5 112.5L66 116.5") + mcO(80, 106, 2.3, 2.1, G, `stroke="${GI}" stroke-width=".9"`)
    + leg("M60.5 100V119M51.5 122L60.5 119L70 122M60.5 119V122.3") + mcO(60.5, 109.5, 2.5, 2.2, G, `stroke="${GI}" stroke-width=".9"`) + mcL("M59.3 113V113.1M61.7 115V115.1", GI, .9) + mcLimb("M58.8 105.6H62.3", "#22a055", MC_BAND_D, 2.6, 1.6)
    + mcLimb("M58 46C48 56 68 60 61 76", K, KD, 9, 2.8) + mcL("M55.5 49C49.5 57 63.5 60 60 70", KL, 1.6)
    + mcP("M36 84Q38 67 52 69L54 72.5L57.5 70L60.5 74.5L63.5 70L67 72.5L69 69Q83 68 85 84Q83 103 60 104Q38 103 36 84Z", W, D, mcF("M85 84Q83 103 60 104Q46 103.5 40 96Q74 101 77 72.5Q84 76 85 84Z", WD) + mcL("M52.5 82Q55 85 57.5 82M62.5 82Q65 85 67.5 82M57.5 88Q60 91 62.5 88M52.5 93.5Q55 96.5 57.5 93.5M62.5 93.5Q65 96.5 67.5 93.5", "#a9b6c6", 1.2))
    + mcFlip(wing(up)) + mcArm(wing(up || hi)).replace("trainer-arm", "trainer-arm left")
    + mcKnot(40.5, 21)
    + mcP("M39 31Q39 10 59 10Q79 10 79 31Q79 50 59 50Q39 50 39 31Z", W, D, mcF("M79 31Q79 50 59 50Q70 44 73 34Q74 25 72 14Q79 20 79 31Z", WD) + mcF("M40.3 37.5L43.5 41L45 39.5L48.5 43.5L51 41.5L54.5 45L60 43.5Q72 44 78 36Q76 50 59 50Q43.5 50 40.3 37.5Z", K) + mcL("M47 46Q52 48.2 58 48", KL, 1.2))
    + mcP("M43.5 15.5Q42 8 50 8Q53 2.5 59 5.5Q66 2.5 68.5 8Q76 8 74.5 15.5Q59 8.5 43.5 15.5Z", MC_RED, "#7f1d10", mcF("M68.5 8Q76 8 74.5 15.5Q68 12 62 11.5Q68 11 68.5 8Z", "#a82a12") + mcL("M48.5 11.5Q48.5 10 50.5 9.8M55 8.5Q56 7 58 7.3", "#f47a5c", 1.3) + mcL("M52.5 10.8L52 8.8M59.5 9.8V7.5M66 10.8L66.7 8.8", "#7f1d10", 1), 1.5)
    + (up ? mcS("M66 43L96 47Q97 48.5 95 48.8L72 49Q66.5 47.5 66 43Z", BD, BI, 1.4) + mcF("M67 41.5L95 45L74 46.8Z", "#7f1d1d") : "")
    + mcP("M64.5 39Q68 35 74 36.5L103 43Q104.5 44.4 102.5 44.8" + (up ? "L73 44.5Q66 44 64.5 39Z" : "L73 47.5Q65.5 45.8 64.5 39Z"), B, BI, (up ? "" : mcF("M65.5 42.3Q80 44.5 103 43.8L102.5 44.8L73 47.5Q67.5 46.5 65.5 42.3Z", BD) + mcL("M65.5 42.3Q78 44.5 97 43.6", BI, 1)) + mcL("M70 38.3Q74 37.6 84 40.3", "#ffd27a", 1.3) + mcL("M73.5 40.6L77 41.3", BI, 1.1), 1.4)
    + mcBand("M43 15.5Q59 8.5 75 15.5Q78 20 79 26Q59 18.5 39 26Q40 20 43 15.5Z", "M79 26Q59 18.5 39 26L39.8 23.2Q59 15.9 78.2 23.2Z", "M44.5 16.3Q59 10.2 73.5 16.3", "M41.5 21.9Q59 15 76.5 21.9", 59, 21.3, 6.9)
    + mcEyes(48.5, 66, 31.2, 4.2, up, "#a8461d") + (up ? "" : mcL("M44.6 29.8Q48 25.6 52.2 28.4M44.6 29.8L42.6 28.6M45.7 28L44.2 26.2M69.9 29.8Q66.5 25.6 62.3 28.4M69.9 29.8L71.9 28.6M68.8 28L70.3 26.2", "#1b1512", 1.2)) + mcO(43.8, 37, 2.9, 1.6, "#f3968f", 'opacity=".75"') + mcO(72.5, 34.4, 2.3, 1.3, "#f3968f", 'opacity=".65"');
}
function mcOwl(up, hi){
  const B = "#a66d33", BL = "#c78f52", BD = "#855224", D = "#46260e", T = "#74461f", TL = "#99642f", C = "#f8e4c0", CD = "#e3c391", Y = "#e8a33a", YD = "#7a4b00";
  const wing = raised => raised
    ? [[17, 56, -112], [20, 58, -132], [23, 61, -152], [27, 64, -170]].map(([x, y, a], i) => mcFeather(x, y, a, 21 - i * 1.5, 4, T, D, BL)).join("") + mcP("M42 58Q30 50 20 48.5Q13 50 16 57Q23 68 38 72Z", B, D, mcF("M38 72Q23 68 16 57Q15 55 15 53Q26 62 40 65Z", BD) + mcL("M20 53Q21.5 55.5 24 54M26.5 55.5Q28 58 30.5 56.5M33 59Q34.5 61.5 37 60", BL, 1.2), 1.7, "M39.5 56Q30 50 20 48.5Q13 50 16 57Q23 68 35.5 71.3")
    : [[25, 84, 84], [29, 86, 82], [33, 85, 86]].map(([x, y, a], i) => mcFeather(x, y, a, 21 - i * 2, 4.2, T, D, BL)).join("") + mcP("M33 61Q17 70 20 88Q22.5 92 25.5 89Q28.5 92.5 31 89Q34.5 91.5 36.5 87.5Q40 76 39 66Z", B, D, mcF("M39 66Q40 76 36.5 87.5Q34.5 91.5 31 89Q36 78 35 63Z", BD) + mcL("M25 74Q26.5 76.5 29 75M24 81Q25.5 83.5 28 82M30.5 79.5Q32 82 34.5 80.5M30.5 69.5Q32 72 34.5 70.5", BL, 1.2));
  const board = mcP("M5 79L27 75.5L32 104L10 107.5Z", "#a86a34", "#5a3212", mcF("M7.5 81.2L25.5 78.3L29.6 102L11.8 104.9Z", "#fff") + mcF("M29.6 102L11.8 104.9L11.5 103Q24 101.5 27.5 90Z", "#e6eaf0"), 1.6)
    + mcL("M10.5 86.8L12.2 88.7L15 84.8M11.8 93L13.5 94.9L16.3 91", MC_BAND, 1.6) + mcS("M13.3 98.4L16.2 97.9L16.7 100.8L13.8 101.3Z", "#fff", "#64748b", .9) + mcL("M18 86.8L24.5 85.7M18 88.8L22 88.1M19.3 93L25 92.1M19.3 95L23.5 94.3M19.5 99.3L26 98.2", "#94a3b8", 1.1)
    + mcP("M11 76.6L14 76L14.5 74.5Q16.5 72.8 18 74L18.7 75.3L21.5 74.9L22.3 79.3L11.8 81Z", "#7b8ba1", "#334155", mcL("M12.8 78.2L20.8 76.9", "#c5d0de", 1), 1.2) + mcS("M27 86.5Q33 84.5 34.5 88Q34.5 90 32.5 90.3Q35 91.5 34 93.5Q33 95.5 28.5 95Z", T, D, 1.4) + mcL("M29 90.6L32.5 90.3", D, 1);
  const pen = mcL("M80 24.5L95 14.5", D, 4.2) + mcL("M81 23.8L94 15.2", "#f2b134", 2.4) + mcL("M94 15.2L95 14.5", "#f28b82", 2.4);
  const foot = mcLimb("M48 111V118.5M41.5 121.5L48 118.5L54.5 121.5M48 118.5V122", Y, YD, 3, 1.8) + mcL("M41 121.8L40 122.8M48 122.3V123.3M55 121.8L56 122.8", D, 1.5);
  return mcGround(30) + mcBoth(foot)
    + mcP("M24 48Q22 112 60 114Q98 112 96 48Q96 20 60 20Q24 20 24 48Z", B, D, mcF("M96 48Q98 112 60 114Q45 113.2 36.5 103Q88 112 86 40Q90 32 88 29Q96 36 96 48Z", BD) + mcL("M30 86Q31.5 89 34 87.5M32 94Q33.5 97 36 95.5M84 87.5Q86.5 89 88 86M81 96Q83.5 97.5 85 94.5", BL, 1.2)
      + mcF("M39 76Q60 66 81 76Q87 108 60 112Q33 108 39 76Z", C) + mcF("M81 76Q87 108 60 112Q50 111 44.5 106Q74 108 74 73.5Z", CD, .8) + mcF("M37 71Q60 82 83 71Q80 82 60 83Q40 82 37 71Z", "#8a5a25", .25)
      + mcL("M42.5 88.5Q45 91.5 47.5 88.5M73 88.5Q75.5 91.5 78 88.5M44.5 95.5Q47 98.5 49.5 95.5M70.5 95.5Q73 98.5 75.5 95.5M48 102Q50.5 105 53 102M57.5 101.5Q60 104.5 62.5 101.5M67 102Q69.5 105 72 102M55 107.5Q57 109.8 59 107.5M62 107.5Q64 109.8 66 107.5", "#bf8d4c", 1.3))
    + mcBoth(mcP("M25 42Q18 24 19.5 6Q20.5 2.5 24.5 5L28 10.5L30.5 8.5L34 14.5L37.5 13L52 25Z", B, D, mcF("M26 30Q23 18 23.5 10L28 16L29.8 14L33.2 19.5L35.5 18L43 24Z", T) + mcL("M27.5 17.5L29.5 23M32.5 21L35 25", TL, 1.2)))
    + mcF("M25.5 41Q30 22 60 21Q90 22 94.5 41Q80 30 60 34Q40 30 25.5 41Z", B)
    + mcKnot(29.5, 34)
    + mcF("M60 46Q52 34 41 36Q27 39 26.5 53L28.5 56L27.5 59L31 61.5L31.5 65.5L35.5 66L38 70L42 69L46 71.5L49.5 68.5L54 68.5L60 60L66 68.5L70.5 68.5L74 71.5L78 69L82 70L84.5 66L88.5 65.5L89 61.5L92.5 59L91.5 56L93.5 53Q93 39 79 36Q68 34 60 46Z", C) + mcL("M33.5 62.5L31.8 63.5M37.5 66.3L36.3 68M43.5 68L43.3 70M50 66.3L51 68M86.5 62.5L88.2 63.5M82.5 66.3L83.7 68M76.5 68L76.7 70M70 66.3L69 68", "#bf8d4c", 1.2)
    + mcL("M42 72Q48 84 61 88Q72 84 78 72", "#7f1d10", 2.8) + mcL("M42 72Q48 84 61 88Q72 84 78 72", "#e0522f", 1.4) + mcO(61.5, 86.5, 1.8, 1.8, "none", `stroke="${YD}" stroke-width="1.2"`)
    + mcP("M56 87.5H71.5V92H66Q65.5 98.5 59.5 98.5Q53.5 98 53.5 92.5Q53.5 88 56 87.5Z", "#f2b134", YD, mcF("M71.5 90.3V92H66Q65.5 98.5 59.5 98.5Q56 98.3 54.5 96Q63 97.5 64 90.3Z", "#d08d17") + mcL("M56.5 89.3H63", "#ffe08a", 1.1), 1.4) + mcO(59.3, 93, 2.1, 2.1, YD) + mcO(59.8, 93.5, 1.1, 1.1, MC_RED)
    + wing(up) + (up ? "" : board) + mcArm(mcFlip(wing(up || hi)))
    + [44, 76].map(x => mcO(x, 52, 13, 13, "#fffdf7", `stroke="${D}" stroke-width="3"`) + mcO(x, 52, 13.2, 13.2, "none", `stroke="${TL}" stroke-width=".8"`)).join("") + mcL("M57 50Q60 47 63 50", D, 2.8)
    + (up ? "" : [45, 75].map(x => mcO(x, 52.5, 8.6, 8.9, "#f3ad2f", `stroke="#a8660f" stroke-width="1.2"`) + mcL(`M${x - 6} 56.5Q${x} 62 ${x + 6} 56.5`, "#ffd877", 1.3)).join("")) + mcEyes(45, 75, 52.5, up ? 6.4 : 5.8, up, "#3a2314")
    + mcL("M35 47.5Q36.5 44.5 39 43M67 47.5Q68.5 44.5 71 43", "#cfe3ee", 1.6)
    + pen + mcBand("M33 27.5Q60 18 87 27.5Q92 32 94 38.5Q60 27.5 26 38.5Q28 32 33 27.5Z", "M94 38.5Q60 27.5 26 38.5L27.2 35.6Q60 25 92.8 35.6Z", "M34.5 28.3Q60 19.9 85.5 28.3", "M30.5 33.8Q60 24.2 89.5 33.8", 60, 31.7)
    + (up ? mcP("M56 66Q60 68 64 66Q63.3 72.8 60 72.8Q56.7 72.8 56 66Z", "#7f1d1d", D, mcO(60, 71.3, 2, 1.2, "#f28b82"), 1.2) + mcP("M54 59.5Q60 55.5 66 59.5L60 67Z", Y, YD, mcF("M66 59.5L60 67L59.5 62.5Q64 62 66 59.5Z", "#c67f1c") + mcL("M57 59.5Q58.5 58.5 60 58.5", "#ffd27a", 1.2), 1.4)
      : mcP("M54 59.5Q60 55.5 66 59.5Q65 66 60 71Q55 66 54 59.5Z", Y, YD, mcF("M66 59.5Q65 66 60 71L58.5 69.3Q63 65 63 58.2Z", "#c67f1c") + mcL("M56.8 60Q57.5 58.9 59 58.6", "#ffd27a", 1.3) + mcL("M58 62V62.1M62 62V62.1", YD, 1.1), 1.4));
}
const MASCOTS = { fox: { name: "Vinnie", kind: "Vos", draw: mcFox }, gorilla: { name: "Bruno", kind: "Gorilla", draw: mcGorilla }, crane: { name: "Kiki", kind: "Kraanvogel", draw: mcCrane }, owl: { name: "Otto", kind: "Uil", draw: mcOwl } };
// How each one talks: Vinnie quick and playful, Bruno calm and strong, Kiki about balance and breath, Otto with his clipboard. The keys are the rules
// of trainerSay (go2 = the other line for "on track", every other day); less and deload follow a sentence with the facts, which is the same for all.
const MASCOT_SAY = {
  fox: {
    light: "Lichtere week: we lopen op halve kracht. Slimme vossen sparen hun poten.",
    deload: "Even gas terug, dan kom je sneller vooruit.",
    less: "Een dag minder die je wel haalt, is slimmer. Zullen we je week herschikken?",
    done: "Week rond! Mijn staart staat niet stil. Rust nu maar lekker uit.",
    late: "Een training gemist? Niet erg. Haal hem in op een vrije dag of pik gewoon de draad weer op.",
    go: "Je ligt op schema. Mooi tempo, hou dit vast!",
    go2: "Lekker bezig, je ligt op schema. Slim verdelen wint van te hard starten.",
  },
  gorilla: {
    light: "Lichtere week. Ook de sterkste gorilla ligt graag in het gras.",
    deload: "Sterk word je in de rust.",
    less: "Liever minder dagen die staan als een rots. Zullen we je week aanpassen?",
    done: "Week rond. Ik klop op mijn borst voor jou! Rust nu, dan word je sterker.",
    late: "Een training gemist, geen ramp. Haal hem in op een vrije dag of ga rustig verder.",
    go: "Je ligt op schema. Rustig en sterk, zo bouw je iets op.",
    go2: "Je ligt op schema. Steen voor steen, dat is hoe bergen ontstaan.",
  },
  crane: {
    light: "Dit is je lichtere week. Adem rustig en laat je lichaam bijkomen.",
    deload: "Balans is ook op tijd vertragen.",
    less: "Met een dag minder sta je steviger. Zullen we je week weer in balans brengen?",
    done: "Je week is rond, mooi in balans. Strek je vleugels en geniet van je rust.",
    late: "Je miste een training. Wiebelen mag: haal hem in op een vrije dag of ga gewoon verder.",
    go: "Je ligt op schema. Mooi in evenwicht!",
    go2: "Je ligt op schema. Rustig ademen en zo doorgaan.",
  },
  owl: {
    light: "Op mijn klembord staat: lichtere week. Rustig aan, daar word je sterker van.",
    deload: "Wie op tijd rust, haalt meer uit zijn training.",
    less: "Mijn advies: een dag minder, maar wel een die je haalt. Zullen we je week aanpassen?",
    done: "Alles afgevinkt, je week is rond! Rust hoort ook bij het plan.",
    late: "Er staat nog een vakje open. Geen probleem: haal de training in op een vrije dag of ga gewoon verder.",
    go: "Alles volgens plan: je ligt op schema.",
    go2: "Ik heb het nagekeken: je ligt op schema. Oehoe!",
  },
};
const mascotKey = () => Object.hasOwn(MASCOTS, prefs.mascot || "") ? prefs.mascot : "fox";
function trainerSvg(mood, key = mascotKey()){
  return `<svg class="trainer-fig${mood === "hi" ? " hi" : ""}" viewBox="0 0 120 126" aria-hidden="true" focusable="false">${MASCOTS[key].draw(mood === "yay", mood === "hi")}</svg>`;
}
// One line in the voice of your mascot, already translated: trainerSay glues sentences together.
const mascotSay = k => tr(MASCOT_SAY[mascotKey()][k]);
const mascotHi = () => tr(`Hoi, ik ben ${MASCOTS[mascotKey()].name}, je FPT-trainer.`);
