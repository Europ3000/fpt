"use strict";
// The feet of the exercise figure: a sole on the right side, an ankle within its range, no shoe through the floor.
// A file of its own, so it runs next to demo.test.js.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadApp } = require("./harness.js");

test("voeten: zool aan de goede kant, enkel binnen zijn bereik, niet door de vloer", async () => {
  const { ev } = await loadApp();
  const bad = ev(`(() => { const out = new Set(), nm = x => ((x % 360) + 540) % 360 - 180;
    dmBody = { f: false, w: 1, k: 1 };
    for (const [key, pat] of Object.entries(DEMOS)){
      if (pat.draw || pat.front) continue;   // from the side: there you see which way the sole looks
      const T = pat.fn ? pat.period : (pat.loop ? pat.tm : pat.tm.slice(0, 2)).reduce((a, b) => a + b + .3, 0);
      for (let i = 0; i <= 12; i++){
        const { P } = demoPose(pat, i / 12 * T * .9999), flat = dmSolve(P, false);
        for (const n of ["1", "2"]){
          const ankle = nm(dmAng(flat["K" + n], flat["A" + n]) - dmAng(flat["A" + n], flat["T" + n]));
          if (ankle < 17 || ankle > 121) out.add(key + ": enkel " + n + " " + Math.round(ankle));
        }
        if (i % 2) continue;   // drawing takes the time: every other moment is enough
        const soles = [...demoSvg(pat, P).matchAll(/<path d="([^"]+)" class="dm-sole"/g)].map(m => m[1].match(/-?[\\d.]+/g).map(Number)), J = dmDeep(flat, pat);   // after the drawing: that sets from where you look
        if (soles.length !== 2){ out.add(key + ": " + soles.length + " zolen"); continue; }
        ["2", "1"].forEach((n, j) => {   // the far leg is drawn first
          const A = J["A" + n], v = dmDir(dmAng(A, J["T" + n])), q = soles[j]; let sum = 0, N = 0, low = -99;
          for (let k = 0; k < q.length; k += 2){   // measured at the heel and the arch: the toes bend up when the heel is raised
            const x = q[k] - A[0], y = q[k + 1] - A[1]; low = Math.max(low, q[k + 1]);
            if (x * v[0] + y * v[1] < 4){ sum += y * v[0] - x * v[1]; N++; } }
          if (!N || sum / N < 1.5) out.add(key + ": zool " + n + " aan de verkeerde kant " + Math.round(sum / N * 10) / 10);
          if (low > 113.5) out.add(key + ": voet " + n + " door de vloer " + Math.round(low));
        });
      }
    }
    return [...out].join("\\n"); })()`);
  assert.equal(bad, "");
});
