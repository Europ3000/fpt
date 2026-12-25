// ---------- The four mascots of the trainer: Vinnie (fox, the default), Bruno (silverback), Kiki (crane), Otto (owl) ----------
// prefs.mascot holds the key (synced, Instellingen → Weergave); a key that is not in MASCOTS falls back to the fox. Never rename a key.
// Every figure is drawn in a box of 120 × 126 and knows three moods: "hi" (waves), "yay" (both arms up, eyes shut with joy), "" (at rest).
// Each wears the green headband with a small red FPT. No ids or gradients: the same figure stands on the page more than once.
const MC_BAND = "#15803d", MC_BAND_D = "#0f5c30", MC_RED = "#cf3a1d", MC_CREAM = "#fdf3e0";
// a filled shape with an outline / a line without fill / a limb: a thick line with an outline around it
const mcS = (d, fill, ink, w = 2) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const mcF = (d, fill, o = 1) => `<path d="${d}" fill="${fill}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
const mcL = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mcLimb = (d, c, ink, w) => mcL(d, ink, w + 3.5) + mcL(d, c, w);
const mcO = (x, y, rx, ry, fill, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const mcFlip = s => `<g transform="translate(120 0) scale(-1 1)">${s}</g>`;
const mcArm = s => `<g class="trainer-arm">${s}</g>`;
// The headband: the band itself, a stitched edge, and FPT woven in: small and red with a thin light edge, so it stays readable on the green.
const mcBand = (d, stitch, x, y, size = 7.2) => mcS(d, MC_BAND, MC_BAND_D, 1.6) + `<path d="${stitch}" fill="none" stroke="#5fbf83" stroke-width=".8" stroke-dasharray="2 1.800"/>`
  + `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Cooper Black',Georgia,serif" font-weight="900" font-size="${size}" letter-spacing=".5" fill="${MC_RED}" stroke="${MC_CREAM}" stroke-width="1.100" stroke-linejoin="round" paint-order="stroke">FPT</text>`;
// Two eyes: open with a light in them, or shut with joy.
const mcEyes = (x1, x2, y, r, joy, ink = "#1b1512") => joy ? [x1, x2].map(x => mcL(`M${x - r} ${y + 1.5}Q${x} ${y - r - 1} ${x + r} ${y + 1.5}`, ink, 2.6)).join("")
  : `<g class="mc-eyes">${[x1, x2].map(x => mcO(x, y, r * .85, r, ink) + mcO(x + r * .3, y - r * .4, r * .32, r * .32, "#fff")).join("")}</g>`;

function mcFox(up, hi){
  const O = "#f07a24", D = "#7a2e0b", S = "#5b2410";
  const arm = raised => raised ? mcLimb("M45 84Q22 80 10 55", O, D, 7) + mcLimb("M10.500 57L8.500 50", S, D, 8) + mcL("M17 62.500L11 66", "#fff", 4)
    : mcLimb("M45 84Q31 89 33 101", O, D, 7) + mcLimb("M33 100L35 105", S, D, 8);
  return mcS("M50 102C28 114 6 102 8 82C9 76 12 72 14 68C20 82 34 88 50 88Z", O, D) + mcS("M14 68C12 72 9 76 8 82C7.500 89 10 95 14 99C17 96 17 93 19 91C22 90 22 87 24 84C19 79 16 74 14 68Z", MC_CREAM, D)
    + mcLimb("M52 104L50 115M68 104L70 115", S, D, 7)
    + mcS("M36 122Q35 114 45 113.500L55.500 113L56.500 122Z", MC_RED, "#7f1d10") + mcS("M84 122Q85 114 75 113.500L64.500 113L63.500 122Z", MC_RED, "#7f1d10") + mcL("M37 122.500H56M64 122.500H83", "#7f1d10", 4.4) + mcL("M37 122.500H56M64 122.500H83", "#fff", 2.2) + mcL("M44 117.500L49 116M76 117.500L71 116", "#fff", 1.8)
    + arm(up) + mcArm(mcFlip(arm(up || hi)))
    + mcS("M43 78Q60 70 77 78L81 97Q79 109 60 109Q41 109 39 97Z", O, D) + mcF("M50 77Q60 74 70 77Q74 96 60 104Q46 96 50 77Z", MC_CREAM)
    + mcS("M40 96Q60 103 80 96L80 103Q77 110 66 110L60 106L54 110Q43 110 40 103Z", MC_BAND, MC_BAND_D, 1.6)
    + [s => s, mcFlip].map(f => f(mcS("M27 44L27 9Q28 4 33 8L55 28Z", O, D) + mcF("M32 34L32 14L46 28Z", S))).join("")
    + mcS("M60 80C50 80 45 74 38 69L18 60Q22 40 34 29Q46 21 60 21Q74 21 86 29Q98 40 102 60L82 69C75 74 70 80 60 80Z", O, D)
    + mcF("M60 78.800C50.500 78.800 45.500 73 38.500 68L20 59.500Q36 49 47 56Q56 61 60 49Q64 61 73 56Q84 49 100 59.500L81.500 68C74.500 73 69.500 78.800 60 78.800Z", MC_CREAM)
    + mcL("M57 23L60 19L63 23", D, 1.6)
    + mcBand("M34 29Q60 18.500 86 29Q90 33.500 92 39Q60 28.500 28 39Q30 33.500 34 29Z", "M31.500 36.500Q60 26.500 88.500 36.500M36 31Q60 21.500 84 31", 60, 32.300)
    + mcEyes(44, 76, 50, 5.2, up) + mcL("M38 42.500Q43 39.500 48 42M72 42Q77 39.500 82 42.500", D, 2.2)
    + (up ? mcS("M51 68Q60 71 69 68Q67 77 60 77Q53 77 51 68Z", "#7f1d1d", D, 1.6) + mcF("M55.500 74.500Q60 71.500 64.500 74.500Q62.500 76.400 60 76.400Q57.500 76.400 55.500 74.500Z", "#f28b82") : mcL("M60 66V69Q55 74 50.500 69.500M60 69Q65 74 70.500 68.500", D, 2.2))
    + mcO(60, 63, 5.5, 4, "#1b1512") + mcO(58.500, 61.600, 1.6, 1, "#fff", 'opacity=".7"');
}
function mcGorilla(up, hi){
  const G = "#4a5261", D = "#1d232e", F = "#a39a94", L = "#c9d1dc";
  const arm = raised => raised ? mcLimb("M27 80Q9 74 13 50", G, D, 14) + mcL("M6.500 57.500L20 59", "#fff", 4.5) + mcS("M5 48Q4 38 13 37Q22 38 21.500 48Q20 54 13 54Q6 54 5 48Z", F, D) + mcL("M9.500 38.500V43M13.500 38V43M17.500 39V43.500", D, 1.4)
    : mcLimb("M26 80Q11 90 16 106", G, D, 14) + mcL("M9.500 102L23 100", "#fff", 4.5) + mcS("M8.500 110Q9 103.500 17 103.500Q25 103.500 25.500 110Q26 118.500 17 119Q8.500 118.500 8.500 110Z", F, D) + mcL("M13 118V113.500M17 118.500V113.500M21 118V113.500", D, 1.4);
  return mcLimb("M44 106L42 114M76 106L78 114", G, D, 14) + mcS("M30 122Q30 114.500 41 114.500Q53 114.500 53 122Z", F, D) + mcS("M90 122Q90 114.500 79 114.500Q67 114.500 67 122Z", F, D)
    + mcS("M20 82Q24 60 60 60Q96 60 100 82Q97 104 84 112Q60 117 36 112Q23 104 20 82Z", G, D)
    + mcF("M21.500 80Q26 61.500 60 61.500Q94 61.500 98.500 80Q92 74 86 77L82 72L76 76L60 73L44 76L38 72L34 77Q28 74 21.500 80Z", L)
    + mcF("M35 82Q47 74.500 58.500 81Q59 95 47 95Q35 95 35 82ZM85 82Q73 74.500 61.500 81Q61 95 73 95Q85 95 85 82Z", F) + mcL("M60 82V93", D, 1.6)
    + arm(up) + mcArm(mcFlip(arm(up || hi)))
    + mcS("M30 98Q60 105 90 98L87 108Q60 114.500 33 108Z", "#8a5226", "#4a2a10", 1.8) + mcS("M53 101Q60 102 67 101V110Q60 111 53 110Z", "#f2b134", "#8a5a00", 1.6) + mcL("M60 104V108", "#8a5a00", 1.8)
    + mcS("M35 42Q24 38 25 48Q27 56 36 53ZM85 42Q96 38 95 48Q93 56 84 53Z", F, D)
    + mcS("M33 50Q30 28 42 16Q50 7 60 7Q70 7 78 16Q90 28 87 50Q86 76 60 77Q34 76 33 50Z", G, D) + mcF("M47 13Q60 3.500 73 13Q66 10.500 60 14Q54 10.500 47 13Z", L)
    + mcF("M60 39Q50 31 41 38Q36 46 42 53Q33 74 60 75Q87 74 78 53Q84 46 79 38Q70 31 60 39Z", F) + mcF("M44 60Q60 50 76 60Q80 73 60 74Q40 73 44 60Z", "#bdb4ad")
    + mcBand("M41 18.500Q60 10.500 79 18.500Q84 24 86.500 31Q60 22 33.500 31Q36 24 41 18.500Z", "M37 28.300Q60 20 83 28.300M43 20.500Q60 13.500 77 20.500", 60, 24.500)
    + mcEyes(50, 70, 46, 4.3, up) + mcL("M42 39.500Q49 36 55.500 40M78 39.500Q71 36 64.500 40", D, 3.4)
    + mcL("M55.500 57Q57.500 55 58.500 58M64.500 57Q62.500 55 61.500 58", D, 2.4)
    + (up ? mcS("M48 63.500Q60 66.500 72 63.500Q70 73 60 73Q50 73 48 63.500Z", "#7f1d1d", D, 1.6) + mcF("M50 64.800Q60 67.200 70 64.800L69 67.500Q60 69.500 51 67.500Z", "#fff") : mcL("M48.500 65Q60 72 71.500 64", D, 2.4));
}
function mcCrane(up, hi){
  const W = "#f7f9fb", D = "#46546a", K = "#27303f";
  const wing = raised => raised ? mcS("M48 74Q32 66 24 42Q20 48 16 44Q15 53 9 52Q10 61 5 62Q12 76 24 82Q36 90 48 88Z", W, D) + mcF("M24 42Q20 48 16 44Q15 53 9 52Q10 61 5 62Q8 68.500 13 73.500Q17 70 17.500 65Q22 63 22.500 57.500Q27 55.500 27.800 51.500Q25.500 47 24 42Z", K) + mcL("M22 71Q30 77 40 78M29 64Q35 71 44 73", "#b8c3d1", 1.8)
    : mcS("M44 74Q29 80 30 96Q30 104 26 109Q34 110 39 105Q51 98 52 82Z", W, D) + mcF("M30.500 97Q30 104 26 109Q34 110 39 105Q42 103 44 100.500Q37 101 30.500 97Z", K) + mcL("M37 84Q35 91 37 96M43 83Q41 90 43 95", "#b8c3d1", 1.8);
  return mcS("M80 88Q98 88 105 106Q97 102 94 106Q90 100 86 103Q82 97 74 98Z", K, "#141a24")
    + mcL("M61 100V119M52 122L61 119L71 122M61 119V122", "#5f6b7c", 3.6) + mcL("M66 100L80 107L64 111.500", "#5f6b7c", 3.6) + mcL("M58 110H64", MC_BAND, 4.5)
    + mcLimb("M58 46C48 56 68 60 61 76", K, "#141a24", 9)
    + mcS("M36 84Q38 67 60 67Q83 67 85 84Q83 103 60 104Q38 103 36 84Z", W, D) + mcL("M52 93Q56 97 60 93Q64 97 68 93M56 86Q60 90 64 86", "#b8c3d1", 1.8)
    + mcFlip(wing(up)) + mcArm(wing(up || hi)).replace("trainer-arm", "trainer-arm left")
    + mcS("M39 31Q39 10 59 10Q79 10 79 31Q79 50 59 50Q39 50 39 31Z", W, D) + mcF("M40.500 38Q46 45 59 45Q72 45 77.500 38Q75 48.800 59 48.800Q43 48.800 40.500 38Z", K)
    + mcS("M43.500 15.500Q42 8 50 8Q53 2.500 59 5.500Q66 2.500 68.500 8Q76 8 74.500 15.500Q59 8.500 43.500 15.500Z", MC_RED, "#7f1d10", 1.8)
    + mcS("M63 34.500Q68 31.500 74 34L103 42.500Q104 44 102 44.300L72 45Q64 43 63 34.500Z", "#e8a33a", "#8a5a00", 1.8) + (up ? mcF("M72 40.500L93 42.500L73 44Z", "#7f1d1d") : mcL("M69 40.500Q80 43 92 42.600", "#8a5a00", 1.5))
    + mcBand("M43 15.500Q59 8.500 75 15.500Q78 20 79 26Q59 18.500 39 26Q40 20 43 15.500Z", "M42 23.500Q59 16.500 76 23.500M45 17.500Q59 11.500 73 17.500", 59, 21.300)
    + mcEyes(50, 69, 31, 4.2, up) + mcO(45.500, 38, 3.2, 1.9, "#f3a6a0", 'opacity=".8"');
}
function mcOwl(up, hi){
  const B = "#a0682f", D = "#4f2d12", T = "#6f4320", C = "#f6dfb8";
  const wing = raised => raised ? mcS("M33 66Q16 64 8 38Q13 42 16 37Q19 43 24 40Q32 50 41 54Z", T, D) + mcL("M17 46Q22 54 31 58", B, 2) : mcS("M31 60Q14 74 20 96Q22 103 27 104Q37 96 40 76Z", T, D) + mcL("M25 80Q24 88 27 95M31 78Q30 86 32 90", B, 2);
  const board = mcS("M5 79L27 75.500L32 104L10 107.500Z", "#fff", "#8a5226", 2.4) + mcS("M11.500 76L20.500 74.500L21.300 79L12.300 80.500Z", "#64748b", "#334155", 1.4) + mcL("M11.500 87L13.300 89L16 85M13 95L14.800 97L17.500 93", MC_BAND, 1.8) + mcL("M19.500 87L25 86M21 95L26.500 94M15.500 102.500L27.500 100.500", "#94a3b8", 1.6) + mcS("M26 87Q33 85 34 90Q34 96 27.500 95.500Z", T, D, 1.8);
  return mcL("M48 111V120M41 122L48 119L55 122M72 111V120M65 122L72 119L79 122M48 119V122.500M72 119V122.500", "#e8a33a", 4)
    + mcS("M24 48Q22 112 60 114Q98 112 96 48Q96 20 60 20Q24 20 24 48Z", B, D) + mcF("M40 76Q60 66 80 76Q86 108 60 112Q34 108 40 76Z", C) + mcL("M48 90Q51.500 94 55 90M65 90Q68.500 94 72 90M56.500 98Q60 102 63.500 98M47 99Q49.500 102 52 99.500M68 99.500Q70.500 102 73 99", "#c79a5b", 2)
    + [s => s, mcFlip].map(f => f(mcS("M25 42Q18 24 20 6Q21 3 25 5Q40 12 52 25Z", B, D) + mcF("M27 27Q24 17 25 10Q34 15 41 22Z", T))).join("")
    + mcF("M26 40Q34 22 60 22Q86 22 94 40Q80 30 60 34Q40 30 26 40Z", B)
    + mcF("M60 46Q52 34 41 36Q27 39 27 53Q28 69 43 70Q55 70 60 60Q65 70 77 70Q92 69 93 53Q93 39 79 36Q68 34 60 46Z", C)
    + mcL("M42 72Q48 84 61 88Q72 84 78 72", MC_RED, 2.2) + mcS("M56 86H71V91H66Q65.500 97.500 59.500 97.500Q53.500 97 53.500 91.500Q53.500 87 56 86Z", "#f2b134", "#8a5a00", 1.6) + mcO(59.500, 91.500, 2, 2, "#8a5a00")
    + wing(up) + (up ? "" : board) + mcArm(mcFlip(wing(up || hi)))
    + mcO(44, 52, 13, 13, "#fff", `stroke="${D}" stroke-width="3"`) + mcO(76, 52, 13, 13, "#fff", `stroke="${D}" stroke-width="3"`) + mcL("M57 50Q60 47 63 50", D, 3)
    + mcEyes(45.500, 74.500, 52, 6.4, up)
    + mcBand("M33 27.500Q60 18 87 27.500Q92 32 94 38.500Q60 27.500 26 38.500Q28 32 33 27.500Z", "M29.500 35.800Q60 25.500 90.500 35.800M35 29.700Q60 21 85 29.700", 60, 31.700)
    + (up ? mcS("M54 59.500Q60 56 66 59.500L60 66Z", "#e8a33a", "#8a5a00", 1.8) + mcS("M56 66.500Q60 68 64 66.500Q63 72 60 72Q57 72 56 66.500Z", "#7f1d1d", D, 1.4) : mcS("M54 59.500Q60 56 66 59.500L60 70Z", "#e8a33a", "#8a5a00", 1.8));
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
