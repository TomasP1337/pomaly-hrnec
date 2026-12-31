// Čtení věty a sestavení postupu. Bez DOM, takže se dá testovat v Node.

const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const STOP = /^(chci|chtel\w*|bych|dnes\w*|zitra|vecer\w*|obed\w*|udel\w*|del\w*|var\w*|uvar\w*|dus\w*|podus\w*|peku|pec\w*|upec\w*|mas(o|a|em|u)|nejak\w*|neco|necem|koren\w*|cesne\w*|olej\w*|sul|soli|pepr\w*|kmin\w*|bylin\w*|rozmaryn\w*|tymian\w*|majoran\w*|smetan\w*|maslo\w*|masle\w*|omac\w*|vyvar\w*|vin(o|e|em|a)|piv(o|e|u|em)|bude|budu|budou|mam|mit|mame|treba|proste|vlastne|jako|nebo|take|taky|jeste|trochu|hodne|dva|dve|tri|ctyri|pro|lidi|osob\w*|porc\w*|kus\w*|kous\w*|kostk\w*|cerstv\w*|domac\w*|mrazen\w*|zmraz\w*|ohr\w*|priloh\w*|spolu|dohromady|hrn(ec|ci|ce|cem)|pomal\w*|rodin\w*|deti|kter\w*|tomu|toho|bez|kost\w*|asi|moc|dobr\w*|mekk\w*|kila|kilo|gram\w*|par(a|e|u|ou)|naloz\w*|marin\w*|zbytk\w*|vcerej\w*|jidl\w*|natvrdo|bil(e|a|y|ou)|cerven(e|a|y|ou)|ryz(e|i|i)|testovin\w*|nudl\w*|kuskus\w*|bulgur\w*|udrz\w*|tepl\w*)$/;

function lev(a, b) {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
}
const VOCAB = [...new Set([...DB.flatMap(d => norm(d.n + ' ' + d.a).split(' ')), ...REC.flatMap(r => norm(r.n).split(' ')), 'kureci', 'veprove', 'hovezi', 'gulas', 'segedinsky', 'svickova'].filter(w => w.length > 4))];

function scan(t) {
  const hits = [], recs = [];
  const take = (rx, id, generic) => {
    t = t.replace(new RegExp('\\b(' + rx + ')\\b', 'g'), (m, ...a) => {
      if (!m.trim()) return m;
      hits.push({ id, pos: a[a.length - 2], end: a[a.length - 2] + m.length, generic });
      return '#'.repeat(m.length);
    });
  };
  // celá jídla (guláš, svíčková) mají přednost před surovinami, delší shoda vyhrává
  let m = REC.filter(r => r.rx).map(r => { const x = t.match(new RegExp('\\b(' + r.rx + ')\\b')); return x && x[0].trim() ? { r, s: x[0], pos: x.index } : null; }).filter(Boolean).sort((a, b) => b.s.length - a.s.length);
  while (m.length) {
    const b = m.shift();
    if (!t.includes(b.s)) continue;
    recs.push(b.r.id); t = t.replace(b.s, '#'.repeat(b.s.length));
  }
  const order = [...DB.filter(d => / /.test(d.rx)), ...DB];
  for (const d of new Set(order)) { const x = t.match(new RegExp('\\b(' + d.rx + ')\\b', 'g')); if (x && x.some(y => y.trim().includes(' '))) take(d.rx, d.id); }
  for (const d of new Set(order)) take(d.rx, d.id);
  for (const f in FAM) take(FAM[f].rx, FAM[f].def, 1);
  return { hits: hits.sort((a, b) => a.pos - b.pos), recs, rest: t.split(' ').filter(w => w.length > 3 && !w.includes('#') && !STOP.test(w) && !/^\d+$/.test(w)) };
}

function parse(text) {
  let t = norm(text), r = scan(t);
  if (r.rest.length) { // překlepy
    let fixed = false;
    for (const w of r.rest) {
      if (w.length < 5) continue;
      const best = VOCAB.map(v => [lev(w, v), v]).sort((a, b) => a[0] - b[0])[0];
      if (best[0] <= (w.length > 7 ? 2 : 1)) { t = t.replace(w, best[1]); fixed = true; }
    }
    if (fixed) r = scan(t);
  }
  const people = +(t.match(/\b([1-8]) (lid\w*|osob\w*|porc\w*)/) || [])[1] || null;
  if (/\b(ohr(at|ej|iv)\w*|prihr\w*|zbytk\w*|vcerej\w*)\b/.test(t)) return { items: [{ id: 'ohrev' }], recs: [], rest: [], people };
  if (/\b(udrz\w*|drzet|nechat) (to |jidlo )?(v )?tepl\w*/.test(t)) return { items: [{ id: 'teple' }], recs: [], rest: [], people };
  const steam = /\b(na|v) par(e|u)\b|\bparou\b/.test(t);
  const frz = [...t.matchAll(/\b(z?mra[zz]en\w*)\b/g)].map(m => m.index);
  const items = [];
  for (const h of r.hits) {
    const d = BY[h.id];
    if (h.generic && r.hits.some(o => !o.generic && BY[o.id].fam === d.fam)) continue;
    if (items.some(x => x.id === h.id)) continue;
    const thaw = frz.some(p => (r.hits.find(o => o.pos >= p) || r.hits[r.hits.length - 1]) === h) && !d.frz;
    items.push(thaw ? { id: h.id, thaw } : { id: h.id });
  }
  const own = [[/\bryz(e|i)\b/, 'rýži'], [/\btestovin\w*/, 'těstoviny'], [/\bnudl\w*/, 'nudle'], [/\bkuskus\w*/, 'kuskus'], [/\bbulgur\w*/, 'bulgur']].filter(x => x[0].test(t)).map(x => x[1]);
  return { items: items.slice(0, 7), recs: r.recs.slice(0, 2), rest: r.rest, people, steam, own };
}

const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' a ' + a[a.length - 1];
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const hod = h => { const m = Math.round(h * 60), H = Math.floor(m / 60), M = m % 60; return [H ? H + '\u00a0h' : '', M ? M + '\u00a0min' : ''].filter(Boolean).join(' '); };
const half = h => Math.round(h * 2) / 2;
const LIM = { LO: [2, 24], HI: [1, 8] };
const PRE = { LO: 8, HI: 8, REHEAT: 1, SIMMER: 4 };

// Co jde dohromady do hrnce, jaký program a jak dlouho
function plan(items, opt = {}) {
  const arr = items.map(x => ({ ...x, d: BY[x.id] })), people = opt.people || 4;
  const special = arr.find(x => x.d.prog);
  if (special) return { p: special.d.prog, h: special.d.h, items: [special], late: [], sep: [], people };
  const allSt = arr.every(x => x.d.st);
  const p = allSt && (opt.steam ?? arr.every(x => 'op'.includes(x.d.lay))) ? 'STEAM' : 0;
  if (p) {
    const s = arr.slice().sort((a, b) => b.d.st - a.d.st), h = s[0].d.st;
    return { p, h, items: s.filter(x => h - x.d.st <= 2), late: s.filter(x => h - x.d.st > 2).map(x => ({ ...x, left: x.d.st })), sep: [], people, canSt: 1, canSlow: arr.every(x => x.d.hi) };
  }
  const sep = arr.filter(x => !x.d.lo && !x.d.hi), pot = arr.filter(x => x.d.hi);
  const onlyHi = pot.some(x => !x.d.lo), mode = onlyHi ? 'HI' : opt.mode || 'LO', key = mode === 'LO' ? 'lo' : 'hi';
  let h = Math.max(...pot.map(x => x.d[key])) * (opt.adj || 1);
  h = Math.min(LIM[mode][1], Math.max(LIM[mode][0], half(h)));
  // prsa, ryby a křehká zelenina přijdou do hrnce až později
  const late = pot.filter(x => (x.d.lay === 'p' || x.id === 'prsa') && h - x.d[key] >= 1).map(x => ({ ...x, left: Math.round(x.d[key] * 60) }));
  if (late.length === pot.length) late.splice(0, late.length); // samotnou křehkou zeleninu není k čemu přidávat
  return { p: mode, h, items: pot.filter(x => !late.some(l => l.id === x.id)), late: late.sort((a, b) => b.left - a.left), sep, people, onlyHi, canSt: allSt, canSlow: 1 };
}

/* ---------- jednotlivé kroky na panelu ---------- */
const INSERT = { h: 'Vlož nádobu a zapoj hrnec', d: ['Keramická nádoba musí být uvnitř, než hrnec zapojíš. Postav ho dál od zdi.'], disp: {} };
function brownSteps(T, m, does, oil = 1) {
  const S = [{ h: 'Ťukni na BROWN/SAUTÉ', d: ['Na displeji bliká 205\u00a0°C. Poklici teď nedávej.'], press: ['BROWN'], disp: { p: 'BROWN', T: 205 } }];
  if (T !== 205) S.push({ h: `Tlačítkem − sniž teplotu na ${T}\u00a0°C`, d: [], press: ['MINUS'], disp: { p: 'BROWN', T } });
  if (m !== 15) S.push({ h: `Ťukni na TIME a nastav ${m} minut`, d: [`Čas ${m > 15 ? 'přidáš tlačítkem +' : 'ubereš tlačítkem −'}.`], press: ['TIME', m > 15 ? 'PLUS' : 'MINUS'], disp: { p: 'BROWN', M: m } });
  S.push({ h: oil ? 'Přidej tuk a ťukni na START' : 'Ťukni na START', d: [oil ? 'Lžíci oleje nebo tuku z receptu rozetři po dně. Sprej na pečení nepoužívej.' : '', 'Počkej, až hrnec pípne a z displeje zmizí Preheat.'].filter(Boolean), press: ['START'], disp: { p: 'BROWN', T, pre: 1 } });
  does.forEach(s => { const [h, d] = s.split('|'); S.push({ h, d: d ? [d] : [], disp: { p: 'BROWN', T } }); });
  S.push({ h: 'Vypni opékání', d: ['Ťukni dvakrát na START/STOP. Poprvé naskočí Warm, podruhé se hrnec vypne.', 'Nech nádobu pár minut zchladnout. Tekutinu nikdy nelij do zapnutého opékání.'], press: ['START'], disp: { p: 'WARM' } });
  return S;
}
function slowSteps(p, h, first) {
  const M = h * 60, sub = { LO: 'LO', HI: 'HI', REHEAT: 'Reheat', SIMMER: 'Simmer/Buffet' }[p], S = [];
  S.push({ h: `Ťukej na SLOW COOK, dokud nesvítí ${sub}`, d: ['Každé ťuknutí přepne na další možnost.'], press: ['SLOW'], disp: { p, M: PRE[p] * 60 } });
  if (h !== PRE[p]) S.push({ h: `Nastav ${hod(h)}`, d: [`Tlačítkem ${h > PRE[p] ? '+' : '−'}. Předem je tam ${hod(PRE[p])}.`], press: [h > PRE[p] ? 'PLUS' : 'MINUS'], disp: { p, M } });
  S.push({ h: 'Ťukni na START', d: [first || 'Odteď poklici nezvedej. Každé otevření prodlouží vaření asi o 20 až 30 minut.'], press: ['START'], disp: { p, M }, t0: 1, main: 1 });
  return S;
}
// hrnec umí nejmíň 10 minut páry, kratší čas hlídá aplikace
const steamSteps = (h, m = Math.max(10, h)) => [
  { h: 'Ťukni na STEAM', d: ['Na displeji bliká čas.'], press: ['STEAM'], disp: { p: 'STEAM', M: 15 } },
  ...(m !== 15 ? [{ h: `Nastav ${m} minut`, d: [`Tlačítkem ${m > 15 ? '+' : '−'}.${m > h ? ` Míň hrnec neumí, appka ale zapípá už po ${h} minutách.` : ''}`], press: [m > 15 ? 'PLUS' : 'MINUS'], disp: { p: 'STEAM', M: m } }] : []),
  { h: 'Přiklop a ťukni na START', d: ['Svítí Preheat, voda se teprve ohřívá.'], press: ['START'], disp: { p: 'STEAM', M: m, pre: 1 } },
  { h: 'Počkej, až pípne a zmizí Preheat', d: ['Teprve teď se počítá čas. Kdyby se hrnec vypnul dřív než appka zapípá, přidej minuty znovu přes STEAM.'], disp: { p: 'STEAM', M: m }, t0: 1, main: 1 }
];
const RACK = { h: 'Nalij vodu a vlož rošt', d: ['Voda má sahat do výšky 2,5 cm. Je pod roštem a jídla se nedotýká.'], disp: {} };
const OFF = { h: 'Vypni hrnec a odpoj ho', d: ['Ťukni na START/STOP. Jestli displej ještě svítí, ťukni znovu.', 'Zbytky do dvou hodin přendej do krabičky a dej do lednice, v nádobě je nenechávej.'], press: ['START'], disp: { p: 'WARM' } };
const thickSteps = why => [
  { h: 'Zahusti omáčku', d: [why + ': sundej poklici a ťukni na BROWN/SAUTÉ.'], press: ['BROWN'], disp: { p: 'BROWN', T: 205 }, opt: 1 },
  { h: 'Sniž teplotu na 150\u00a0°C a dej START', d: ['Povař omáčku 5 až 10 minut a míchej. Pak dvakrát ťukni na START/STOP.'], press: ['MINUS', 'START'], disp: { p: 'BROWN', T: 150 }, opt: 1 }
];
function endStep(p, h, safe, what) {
  const d = [];
  if (p === 'LO' || p === 'HI') d.push('Po skončení se hrnec sám přepne na Warm. Jídlo v něm vydrží teplé až 8 hodin.');
  if (safe === 63 && /ryb|los|tres|filé|candát|pstruh/i.test(what || '')) d.push('Ryba je hotová, když je celá neprůhledná a jde vidličkou rozdělit na lupínky. Uprostřed má mít 63\u00a0°C.');
  else if (safe) d.push(`${what || 'Maso'} musí mít uprostřed aspoň ${safe}\u00a0°C. Bez teploměru rozkroj nejsilnější kus, nesmí být růžový ani pouštět růžovou šťávu.`);
  d.push(p === 'STEAM' ? 'Když je to tvrdé, dolij vodu a přidej 3 až 5 minut.' : p === 'REHEAT' ? 'Jídlo musí být horké až doprostřed, aspoň 74\u00a0°C. Promíchej ho a zkontroluj.' : p === 'SIMMER' ? 'Než jídlo podáš, promíchej ho. Musí být pořád horké.' : 'Když to ještě není měkké, přidej hodinu.');
  return { h: p === 'STEAM' ? 'Zkontroluj, jestli je hotovo' : 'Ochutnej a zkontroluj', d: d.filter(Boolean), disp: { p: p === 'STEAM' ? 'STEAM' : 'WARM' }, at: p === 'STEAM' ? h : h * 60, fin: 1 };
}

// Postup z napsaných surovin
function planSteps(P, brown = true) {
  const S = [], all = [...P.items, ...P.late];
  if (P.p === 'REHEAT' || P.p === 'SIMMER') {
    const d = all[0].d;
    return [{ h: P.p === 'REHEAT' ? 'Dej jídlo do nádoby' : 'Přendej horké jídlo do nádoby', d: [d.prep, P.p === 'REHEAT' ? 'Omáčku nebo guláš zřeď trochou vody, ať se nepřichytí.' : ''].filter(Boolean), disp: {} }, INSERT, ...slowSteps(P.p, P.h, P.p === 'REHEAT' ? 'Přiklop. V půlce jídlo promíchej.' : 'Přiklop. Jídlo občas promíchej.'), ...(P.p === 'REHEAT' ? [{ h: 'Promíchej jídlo', d: [], disp: { p: 'REHEAT', M: 30 }, at: 30, ev: 1 }] : []), endStep(P.p, P.h, 0), { ...OFF, end: 1 }];
  }
  const br = brown && P.p !== 'STEAM' ? P.items.filter(x => x.d.br) : [];
  S.push({ h: 'Připrav suroviny', d: all.map(x => `${x.d.n}: ${x.thaw ? 'Nejdřív úplně rozmraz v lednici. ' : ''}${x.d.prep}`), disp: {} });
  if (P.p === 'STEAM') {
    S.push(RACK, { h: `Polož na rošt ${list(P.items.map(x => x.d.a))}`, d: ['Do jedné vrstvy, ať pára projde kolem.'], disp: {} }, { ...INSERT, h: 'Zapoj hrnec', d: ['Nádoba musí být uvnitř.'] }, ...steamSteps(P.h));
    P.late.forEach(x => S.push({ h: `Přidej ${x.d.a}`, d: ['Poklici zvedej od sebe, pára pálí.'], disp: { p: 'STEAM', M: x.left }, at: P.h - x.left, ev: 1 }));
  } else {
    S.push(INSERT);
    if (br.length) S.push(...brownSteps(205, 15, [`Opeč ${list(br.map(x => x.d.a))} ze všech stran|Dohněda, asi 3 minuty na stranu. Nedávej toho do nádoby moc najednou.`]));
    const veg = P.items.filter(x => x.d.lay === 'z'), meat = P.items.filter(x => x.d.lay !== 'z'), liq = P.items.some(x => x.d.liq);
    if (veg.length) S.push({ h: `Dej dolů ${list(veg.map(x => x.d.a))}`, d: [meat.length ? (br.length ? 'Opečené maso na chvíli vyndej na talíř a pak ho polož navrch.' : 'Maso polož navrch.') : '', 'Tvrdá zelenina měkne pomaleji než maso, proto patří na dno.'].filter(Boolean), disp: {} });
    S.push({ h: liq ? 'Zalij vodou nebo vývarem' : 'Přilij 200 až 300 ml vody nebo vývaru', d: [liq ? 'Na 1 díl čočky, hrachu nebo fazolí dej 3 díly tekutiny.' : 'Víc není potřeba, v pomalém hrnci se skoro nic neodpaří.', 'Osol, okořeň a přiklop.'], disp: {} });
    S.push(...slowSteps(P.p, P.h));
    P.late.forEach(x => S.push({ h: `Přidej ${x.d.a}`, d: ['Rychle zase přiklop.'], disp: { p: P.p, M: x.left }, at: P.h * 60 - x.left, ev: 1 }));
  }
  const safe = Math.max(0, ...all.map(x => x.d.safe)), sw = all.filter(x => x.d.safe === safe).map(x => x.d.n);
  S.push(endStep(P.p, P.h, safe, safe ? list(sw) : ''));
  S.push({ ...OFF, end: 1 });
  return S;
}

// Postup celého receptu
function recSteps(r, mode, adj = 1) {
  const S = [], two = s => { const [h, d] = s.split('|'); return { h, d: d ? [d] : [], disp: {} }; };
  const p = mode === 'HI' && r.hi ? 'HI' : r.p, st = p === 'STEAM';
  const h = recTime(r, mode, adj);
  // pojmenuje část postupu; kopíruje, aby se společné kroky neměnily
  const mark = g => S.forEach((x, i) => { if (!x.g) S[i] = { ...x, g }; });
  r.prep.forEach(x => S.push(two(x))); mark('Příprava');
  if (st) S.push(RACK);
  if (r.br) S.push(INSERT, ...brownSteps(r.br[0], r.br[1], r.br[2]));
  mark('Opékání');
  r.put.forEach(x => S.push(two(x)));
  if (!r.br) S.push(st ? { ...INSERT, h: 'Zapoj hrnec', d: ['Nádoba musí být uvnitř.'] } : INSERT);
  mark('Do hrnce');
  if (!st) S[S.length - 1].d = [...S[S.length - 1].d, 'Pak přiklop.'];
  S.push(...(st ? steamSteps(h) : slowSteps(p, h)));
  mark('Zapnutí hrnce');
  const total = st ? h : h * 60;
  (r.ev || []).forEach(([left, t]) => { const x = two(t); S.push({ h: cap(x.h), d: [...x.d, 'Pak zase rychle přiklop.'], disp: { p, M: left }, at: Math.max(0, total - left), ev: 1 }); });
  S.push(endStep(p, h, r.safe, r.safe === 71 ? 'Maso' : r.safe === 74 ? 'Drůbež' : r.g === 7 ? 'Ryba' : 'Maso'));
  mark('Během vaření');
  const th = r.thick ? thickSteps(r.thick) : [], at = r.thickAt || 0;
  r.fin.forEach((x, i) => { if (i === at) S.push(...th); S.push(two(x)); });
  if (at >= r.fin.length) S.push(...th);
  S.push({ ...OFF, end: 1 }); mark('Nakonec');
  return S;
}
// Suroviny, o kterých krok mluví, ať u něj stojí množství. Každá se ukáže jen při chystání a pak když jde do hrnce.
const bare = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const STEM = { mrkev: 'mrk(ev|v)', cesnek: 'cesne', vejce: 'vejc?e?c', pepr: 'pepr(?!i)', kopr: 'kopr(?!i)', vino: 'vin(o|a|em|u)\\b', ocet: 'oc(et|t)', hrasek: 'hras', ryze: 'ryz', cibule: 'cibul(?!k)', rajcata: 'rajca?t', porek: 'por(ek|k)', chleb: 'chl', petrzel: 'petrzel(?!k)', petrzele: 'petrzel(?!k)', kroupy: 'krou?p', mouka: 'mou(k|ce)', cukr: '(?<!mouckov\\w+ )cukr', cukru: 'cukr', platy: 'plat(y|u)\\b', koreni: '(nove|cele|kari) koreni', maso: 'mas(o|a|em|u)\\b', zeli: 'zeli', kimchi: 'kimchi', orechy: 'orech', orisek: 'oris', houby: 'hou?b', medu: 'med', med: 'med(u|em)?\\b', mata: 'mat(a|u|y|ou)\\b', pasta: 'past(a|u|y|ou)\\b', lilek: 'lil(ek|k)', olej: 'olej', kmin: 'kmin', baby: 'spenat', jablka: 'jabl', sul: 'sol\\b', sunka: 'sun(k|e)', fazole: 'fazol(?!k)' };
const stems = x => x.n.toLowerCase().replace(/\(.*?\)/g, '').split(/ nebo | a |, /).map(part => {
  const w = part.trim().split(' '), cut = w.findIndex(q => /^(v|ve|na|bez|do|ke|k|s|se|z|ze)$/.test(q)), core = cut > 0 ? w.slice(0, cut) : w;
  if (/omáčka$/.test(core[core.length - 1])) return bare(core[0]).slice(0, 5);
  if (core[0] === 'moučkový') return 'mouckov';
  const n = bare(core.find(q => !/[ýáéí]$/.test(q) || /^(koření|zelí|kimchi)$/.test(q)) || core[0]);
  return STEM[n] || n.replace(/(ek|ec)$/, '').replace(/[aeiouy]+$/, '');
}).filter(s => s.length > 2);
// souhrnná slova v postupu: zelenina, koření, bylinky
const GROUP = [
  ['zelenin', x => x.a === 'z' && /mrkev|mrkve|celer|cibul|šalotk|petržel(?!k)|pastin|pórek|brambor|česnek|zázvor|paprik|cuket|lil(ek|k)|dýn|rajčat/.test(x.n)],
  ['koreni', x => 'do'.includes(x.a) && /kmín|koriandr|paprika|chilli|kurkum|skořic|kardamom|celý pepř|nové koř|bobkov|hřebíč|garam|oregan|majorán|muškát|fenykl|badyán|pískavic|kari koř|perník|jalovec|kajensk|vůní|mletý zázvor|tymián|semínka/.test(x.n)],
  ['bylin', x => /tymián|rozmar|bobkov|petrželk|máta|šalvěj|bazalk|pažitk/.test(x.n) || x.a === 'z' && x.n === 'koriandr']
];
function needs(r, serv, L) {
  const T = L.map(s => s.press || s.end || s.fin ? '' : bare(s.h + '. ' + s.d.join(' '))), out = L.map(() => []);
  for (const x of ings(r, serv)) {
    if (!x.q || x.a === 'p') continue;
    let alt = stems(x).join('|');
    if (x.a === 'm') { if (!/slanin|špek|choriz|šunk|klobás|čabajk/.test(x.n)) alt += '|mas(o|a|em|u)\\b'; if (/kuř/.test(x.n)) alt += '|kur(e|at)|stehn'; if (/hověz/.test(x.n)) alt += '|hovez(i|iho)\\b'; }
    for (const [w, f] of GROUP) if (f(x)) alt += '|' + w;
    if (!alt) continue;
    const re = new RegExp('\\b(' + alt + ')');
    // jen část suroviny: číslo, půlka nebo zbytek těsně před jejím jménem
    const part = x.a !== 'm' && stems(x).length && T.some(t => new RegExp('(\\b(\\d+ ?(g|ml|lzic\\w*|lzick\\w*|strouzk\\w*)|dv[ae] lzice|tri lzice|lzic[ei]|lzick[uy]|pul(k|c)\\w*|polovin\\w*|tretin\\w*|zby\\w*|odloz\\w*|troch\\w*|kousek|par)\\b)( \\w+)? (' + stems(x).join('|') + ')').test(t));
    const hit = f => T.findIndex((t, i) => f(L[i].g) && re.test(t));
    const p = hit(g => g === 'Příprava'), c = x.a === 'm' && p >= 0 ? -1 : hit(g => g !== 'Příprava');
    // tuk na opékání patří ke kroku, kde se dává do nádoby
    const o = p < 0 && c < 0 && /olej|sádlo/.test(x.n) ? L.findIndex(s => s.h.startsWith('Přidej tuk')) : -1;
    if (o >= 0) out[o].push({ n: x.n, t: amount(x.q, x.u) });
    if (o < 0 && p < 0 && c < 0) { const k = T.findIndex((t, i) => L[i].g === 'Do hrnce' && /vsechn/.test(t)); if (k >= 0) out[k].push({ n: x.n, t: amount(x.q, x.u) }); }
    for (const i of new Set([p, c])) if (i >= 0) out[i].push({ n: x.n, t: (part ? 'celkem ' : '') + amount(x.q, x.u) });
  }
  return out;
}
function recTime(r, mode, adj = 1) {
  const p = mode === 'HI' && r.hi ? 'HI' : r.p;
  if (p === 'STEAM') return r.h;
  return Math.min(LIM[p][1], Math.max(LIM[p][0], half((p === 'HI' && r.hi || r.h) * adj)));
}

// Recepty, které sedí k napsaným surovinám
function matchRec(items) {
  const ids = new Set(items.map(x => x.id)), fams = new Set(items.map(x => (BY[x.id] || {}).fam).filter(Boolean));
  return REC.map(r => [r.k.reduce((s, k) => s + (ids.has(k) ? 2 : BY[k].fam && fams.has(BY[k].fam) ? 1 : 0), 0) - r.k.length * .1, r]).filter(x => x[0] > .5).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
// Přepočet z plotny nebo trouby (minuty) na hodiny [LO, HI]
const convert = m => m <= 30 ? [4, 2] : m <= 60 ? [6, 3] : m <= 120 ? [7, 4] : [9, 5.5];
