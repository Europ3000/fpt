// ---------- FPT Pro: the parts that will be paid for later. Nothing is locked yet. ----------
// Each of them carries the label "Pro · nu gratis", so nobody is surprised when it becomes paid: proTag(part) here,
// <span class="pro-tag" data-pro="part"> in the page. Parts: trainer (Stel een vraag, Mijn voorstel), race (the running
// schedule beyond this week), balance (Spierbalans, Balans en voorstellen), run (running form and run coach),
// watch (ticking off sets on your watch), stats (Statistiek under the graph in Lichaam), year (Jaaroverzicht in Planning; not the Jouw FPT-jaar card), muscle (Kies per spier in the exercise picker;
// search and categories stay free). Everything else stays free.
// proOk(part) is the one place that decides who may use a part (everyone, for now). Someone having paid must come from the
// server, never from prefs. So far only the trainer asks it; the other parts need their lock when Pro starts.
const proOk = part => true;
const proTag = part => `<span class="pro-tag" data-pro="${part}">Pro · nu gratis</span>`;
