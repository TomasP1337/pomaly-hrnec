{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('hrnec.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('hrnec.' + k, JSON.stringify(v)); } catch {} } };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clock = t => { const d = new Date(t); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
const day = t => { const a = new Date(t), b = new Date(); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); const n = Math.round((a - b) / 864e5); return n === 0 ? '' : n === 1 ? ' zítra' : ' pozítří'; };
const mins = m => m >= 60 ? hod(m / 60) : m + '\u00a0min';

/* ---------- panel hrnce ---------- */
const SEG = { a: [4, 0, 14, 4], b: [16, 3, 4, 14], c: [16, 20, 4, 14], d: [4, 33, 14, 4], e: [2, 20, 4, 14], f: [2, 3, 4, 14], g: [4, 16.5, 14, 4] };
const GLY = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', ' ': '' };
const digit = (x, y, ch) => [...GLY[ch]].map(k => { const [a, b, w, h] = SEG[k]; return `<rect x="${x + a}" y="${y + b}" width="${w}" height="${h}" rx="1.2" fill="#172016"/>`; }).join('');
const LABEL = { LO: 'Slow Cook', HI: 'Slow Cook', REHEAT: 'Slow Cook', SIMMER: 'Slow Cook', BROWN: 'Brown/Sauté', STEAM: 'Steam', WARM: 'Warm' };
const SUB = { LO: 'LO', HI: 'HI', REHEAT: 'Reheat', SIMMER: 'Simmer/Buffet' };
function drawPanel(s = {}, press = []) {
  const on = !!s.p;
  const btn = (id, x, y, r, label, lx, ly) => {
    const hit = press.includes(id);
    return `<g class="b${hit ? ' on' : ''}" data-b="${id}"${hit ? ` role="button" aria-label="${label.replace('|', ' ')}, další krok"` : ''}><circle class="halo" cx="${x}" cy="${y}" r="${r + 1}"/>${hit ? `<circle cx="${x}" cy="${y}" r="${r + 11}" fill="transparent"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}" fill="#2a2f2b"/><circle class="cap" cx="${x}" cy="${y}" r="${r - 2.6}" fill="#eef0ee"/>${label.split('|').map((w, i, all) => `<text x="${lx ?? x}" y="${(ly ?? y - r - 7) - (all.length - 1 - i) * 13}" text-anchor="middle" font-size="${id === 'MINUS' || id === 'PLUS' ? 24 : 13.5}">${w}</text>`).join('')}</g>`;
  };
  let scr = '';
  if (on) {
    scr = `<text x="121" y="28" font-size="13.5">${LABEL[s.p]}</text>${s.pre ? '<text x="239" y="28" text-anchor="end" font-size="13.5">Preheat</text>' : SUB[s.p] ? `<text x="239" y="28" text-anchor="end" font-size="13.5">${SUB[s.p]}</text>` : ''}`;
    if (s.M != null) { const H = String(Math.floor(s.M / 60)).padStart(2), M = String(s.M % 60).padStart(2, '0'); scr += digit(130, 36, H[0]) + digit(153, 36, H[1]) + '<rect x="178" y="46" width="4" height="4" fill="#172016"/><rect x="178" y="60" width="4" height="4" fill="#172016"/>' + digit(185, 36, M[0]) + digit(208, 36, M[1]); }
    else if (s.T) scr += [...String(s.T).padStart(3)].map((c, i) => digit(138 + i * 23, 36, c)).join('') + '<text x="210" y="48" font-size="13">°C</text>';
  }
  $('panel').innerHTML = `<svg viewBox="0 0 360 216" role="img" aria-label="${!on ? 'Panel hrnce' : 'Displej: ' + LABEL[s.p] + (SUB[s.p] ? ' ' + SUB[s.p] : '') + (s.M != null ? ', ' + mins(s.M) : s.T ? ', ' + s.T + ' °C' : '')}">
  <path d="M8 214V28C8 12 18 3 36 3h288c18 0 28 9 28 25v186" fill="#e4e7e5" stroke="#8b928d" stroke-width="1.5"/>
  <rect x="96" y="8" width="168" height="75" rx="11" fill="#191e1a"/><rect x="113" y="15" width="134" height="61" rx="3" fill="${on ? '#c3d2b6' : '#8f9a8b'}"/>${scr}
  ${btn('SLOW', 44, 134, 14, 'SLOW|COOK')}${btn('BROWN', 114, 134, 14, 'BROWN/|SAUTÉ')}${btn('STEAM', 184, 134, 14, 'STEAM')}${btn('TIME', 250, 134, 14, 'TIME')}${btn('TEMP', 314, 134, 14, 'TEMP')}
  ${btn('MINUS', 104, 180, 14, '−', 76, 188)}${btn('START', 180, 176, 19, 'START/STOP', 180, 211)}${btn('PLUS', 256, 180, 14, '+', 284, 188)}</svg>`;
}

/* ---------- stav ---------- */
let S = { items: [], people: store.get('people', 4), text: '' };
let P = null, L = [], step = -1, base = null, rang = -1, cat = 0, wake = null;
let cook = store.get('cook', null); // rozvařené jídlo, zůstává i při prohlížení jiných receptů
let eat = store.get('eat', 18 * 60);
const adj = store.get('adj', {});
const akey = () => S.rec || S.items.filter(x => BY[x.id].hi).sort((a, b) => BY[b.id].hi - BY[a.id].hi)[0]?.id || '';
const build = () => {
  if (S.rec) { P = null; L = recSteps(RBY[S.rec], S.mode, adj[S.rec]); return; }
  P = plan(S.items, { mode: S.mode, steam: S.steam, people: S.people, adj: adj[akey()] }); L = planSteps(P, S.brown !== false);
};
const title = s => s.rec ? RBY[s.rec].n : cap(list(s.items.map((x, i) => { const n = BY[x.id].n; return i ? n[0].toLowerCase() + n.slice(1) : n; })));
const cookMin = () => S.rec ? (RBY[S.rec].p === 'STEAM' ? RBY[S.rec].h : recTime(RBY[S.rec], S.mode, adj[S.rec]) * 60) : P.p === 'STEAM' ? P.h : P.h * 60;
const prepMin = () => S.rec ? RBY[S.rec].pm : P.p === 'REHEAT' || P.p === 'SIMMER' ? 5 : 15 + (P.items.some(x => x.d.boil) ? 40 : 0) + (S.brown !== false && P.items.some(x => x.d.br) ? 15 : 0);
const recLen = r => r.p === 'STEAM' ? mins(r.h) : hod(recTime(r, 'LO', adj[r.id]));
const recRow = r => `<button class="row" data-r="${r.id}"><b>${r.n}<small>${CHEFS[r.c].by}</small></b><span>${recLen(r)}</span></button>`;
const ckRow = (attr, on, n, am) => `<button class="ck" role="checkbox" aria-checked="${on}" ${attr}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></i><span>${esc(n)}</span><em>${am}</em></button>`;
const same = () => cook && JSON.stringify([cook.S.rec, cook.S.items]) === JSON.stringify([S.rec, S.items]);
function save() { if (step >= 0) cook = { S: { ...S }, step, base, rang, at: Date.now() }; store.set('cook', cook); drawNow(); }
const over = () => { let g = ''; return L.map((s, i) => {
  if (s.press && !s.t0 && !(s.disp.pre)) return '';
  let k = i; while (s.press && k && L[k - 1].press && !L[k - 1].t0) k--;
  const D = s.disp, h = s.t0 ? (D.p === 'STEAM' ? `V páře ${mins(cookMin())}` : `${LABEL[D.p]} ${SUB[D.p]}, ${mins(D.M)}`) : s.press && D.p === 'BROWN' && D.pre ? `Brown/Sauté, ${D.T}\u00a0°C` : s.press ? 'Zapni páru' : s.h;
  if (s.press && D.p === 'WARM') return '';
  const head = s.g && s.g !== g ? `<li><h3 class="ph">${g = s.g}</h3></li>` : '', when = s.ev ? `<em>Po ${mins(s.at)}</em>` : '';
  return `${head}<li><button data-s="${k}" class="${s.press || s.t0 ? 'm' : ''}">${when}${esc(h)}${!s.press && !s.t0 && s.d.length ? `<small>${esc(s.d.join(' '))}</small>` : ''}</button></li>`;
}).join(''); };

/* ---------- kdy začít, kdy jíst ---------- */
function whenHtml() {
  const total = prepMin() + cookMin(), now = Date.now(), d = new Date();
  d.setHours(0, eat, 0, 0);
  if (+d < now) d.setDate(d.getDate() + 1);
  let end = +d, start = end - total * 6e4, tip = `${prepMin()} minut práce, pak se hrnec stará sám. Klidně začni dřív, jídlo vydrží teplé.`;
  if (start < now - 6e5) {
    const r5 = 3e5; start = Math.ceil(now / r5) * r5; end = start + total * 6e4;
    const alt = S.rec ? RBY[S.rec].hi : P && P.canSlow && P.p === 'LO' && plan(S.items, { mode: 'HI', people: S.people, adj: adj[akey()] }).h;
    tip = `Do ${clock(+d)} už to nevyjde.` + (alt && S.mode !== 'HI' && now + (prepMin() + alt * 60) * 6e4 <= +d ? ' Přepni na HI, to stihneš.' : ' Tohle platí, když začneš hned.');
  }
  return `<div class="t"><div><small>Začni${day(start)}</small><b>${clock(start)}</b></div><hr><div><small>Hotovo${day(end)}</small><b>${clock(end)}</b></div></div>
    <div class="e"><span>Kdy chcete jíst</span><div class="stp" id="eat"></div></div><p>${tip}</p>`;
}
function drawWhen() {
  const w = $('when'); if (!w) return;
  w.innerHTML = whenHtml();
  stepper('eat', eat, 0, 1410, 30, '', v => { eat = v; store.set('eat', v); drawWhen(); }, v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'));
}

/* ---------- řez hrncem: co přijde kam a jak bude plný ---------- */
const COL = { m: '#9c4a35', z: '#e0932f', t: '#e8cf8a' };
function potHtml(v, kinds) {
  const L6 = 6, top = 26, bot = 118, H = bot - top, h = x => Math.min(H, x / L6 * H);
  // tekutina vyplní mezery mezi kousky, proto se kreslí jako hladina přes zeleninu a maso
  const solid = v.z + v.m, ys = bot - h(v.sum); let y = bot, bands = '';
  const k = v.sum && solid ? v.sum / solid : 1;
  if (!solid) bands = `<rect x="16" y="${ys}" width="148" height="${bot - ys}" fill="${COL.t}"/>`;
  else for (const c of ['z', 'm']) { const b = h(v[c] * k); if (b) { y -= b; bands += `<rect x="16" y="${y}" width="148" height="${b + .5}" fill="${COL[c]}"/>`; } }
  if (solid && v.t) bands += `<rect x="16" y="${bot - h(v.sum) * .72}" width="148" height="${h(v.sum) * .72}" fill="${COL.t}" opacity=".42"/>`;
  const pct = Math.round(v.sum / L6 * 100), word = pct < 22 ? 'necelá čtvrtina' : pct < 29 ? 'asi čtvrtina' : pct < 42 ? 'asi třetina' : pct < 58 ? 'asi polovina' : pct < 71 ? 'asi dvě třetiny' : 'asi tři čtvrtiny';
  const tip = v.sum > 4.6 ? '<small class="warn">To je moc plné. Uber porce.</small>' : v.sum < 1.5 ? '<small>Je toho málo, zkontroluj jídlo o hodinu dřív. Nebo uvař víc a zbytek zamraz.</small>' : '';
  return `<div class="pot"><svg viewBox="0 0 180 134" role="img" aria-label="Řez hrncem, plný ${word}"><defs><clipPath id="pc"><path d="M16 ${top}h148v68a24 24 0 0 1-24 24H40a24 24 0 0 1-24-24z"/></clipPath></defs>
    <path d="M12 20h156v76a28 28 0 0 1-28 28H40a28 28 0 0 1-28-28z" fill="var(--fill)" stroke="var(--dim)" stroke-width="3"/><g clip-path="url(#pc)">${bands}</g>
    <path d="M6 18c20-9 45-12 84-12s64 3 84 12z" fill="none" stroke="var(--dim)" stroke-width="3" stroke-linejoin="round"/><path d="M78 5V1h24v4M4 44h8M168 44h8" stroke="var(--dim)" stroke-width="4" fill="none"/>
    <path d="M150 49h14M150 72h14" stroke="var(--ink)" stroke-width="1.500" stroke-dasharray="3 2"/></svg>
    <div><ul>${kinds.map(([c, n]) => `<li><i style="background:${COL[c]}"></i><span>${esc(n)}</span></li>`).join('')}</ul><small>Hrnec bude plný ${word}.</small>${tip}</div></div>`;
}

/* ---------- domů ---------- */
function preview() {
  const r = parse($('q').value);
  $('got').innerHTML = r.recs.map(i => `<span>${esc(RBY[i].n)}</span>`).join('') + r.items.map(x => `<span>${esc(BY[x.id].n)}${x.thaw ? ', rozmrazit' : ''}</span>`).join('') +
    (r.own?.length ? `<span class="no">${cap(list(r.own))} uvař zvlášť na plotně.</span>` : '') +
    (r.rest.length ? `<span class="no">Tohle neznám: ${esc(r.rest.join(', '))}.${r.items.length || r.recs.length ? '' : ' Zkus podobné jídlo z receptů.'}</span>` : '');
  $('go').disabled = !r.items.length && !r.recs.length;
  $('go').textContent = r.recs.length ? 'Otevřít recept' : 'Ukázat, co nastavit';
  drawRecent(r);
  if (!open) { const rc = r.recs[0] && RBY[r.recs[0]], p = rc ? { p: rc.p, h: recTime(rc) } : r.items.length ? plan(r.items, { steam: r.steam || undefined }) : null; drawPanel(p ? { p: p.p, M: p.p === 'STEAM' ? Math.max(10, p.h) : p.h * 60 } : {}); }
  return r;
}
function submit() {
  const r = preview(), text = $('q').value.trim();
  if (!r.items.length && !r.recs.length) return;
  $('q').blur();
  store.set('recent', [text, ...store.get('recent', []).filter(x => x !== text)].slice(0, 5));
  r.recs.length ? openRec(r.recs[0], r.people) : start(r.items, text, r.people, r.steam, r.own);
}
function start(items, text, people, steam, own) {
  S = { items, text, own, people: people || store.get('people', 4), steam: steam || undefined };
  step = -1; base = null; build(); render(); openSheet();
}
function drawRecent(r = { items: [], recs: [] }) {
  const typed = r.items.length || r.recs.length, m = typed ? [...new Set([...r.recs.slice(1).map(i => RBY[i]), ...matchRec(r.recs.length ? RBY[r.recs[0]].k.map(id => ({ id })) : r.items)])].filter(x => x.id !== r.recs[0]).slice(0, 4) : [];
  const day = Math.floor(Date.now() / 864e5), tips = [0, 1, 2].map(i => REC[(day * 7 + i * 23) % REC.length]), last = store.get('recent', []).slice(0, 3);
  $('recent').innerHTML = m.length ? '<h2>Celé recepty k tomu</h2>' + m.map(recRow).join('') : typed ? '' :
    `<h2>Dneska třeba</h2>${tips.map(recRow).join('')}` + (last.length ? `<h2 style="margin-top:34px">Naposledy</h2>${last.map(x => `<button class="row" data-t="${esc(x)}"><b>${esc(x)}</b></button>`).join('')}` : '');
}
// jídlo, které se právě vaří
function drawNow() {
  const b = $('now'); if (!cook) { b.hidden = true; return; }
  let due = 0; if (cook.base) { const k = [S, P, L]; S = cook.S; build(); const e = L.find(s => s.fin); due = cook.base + e.at * 6e4; [S, P, L] = k; }
  b.hidden = false;
  b.innerHTML = `<span><small>${!due ? 'Rozdělané' : due > Date.now() ? 'Právě se vaří' : 'Mělo by být hotové'}</small><b>${esc(title(cook.S))}</b></span>${due ? `<strong>${clock(due)}</strong>` : ''}`;
}
function resume() { S = { ...cook.S }; step = cook.step; base = cook.base; rang = cook.rang; build(); render(); openSheet(); }

let tab = 'home', chef = '', kind = -1, find = '';
function showPanel() {
  const c = L[step], on = open ? !!(step < 0 && !S.rec || c && c.at == null && (c.press || c.disp.p)) : tab === 'home';
  $('app').classList.toggle('np', !on);
  if (!open && !raf) { y = H(); place(); }
}
function goTab(t) {
  const s = t === tab; tab = t;
  ['home', 'recipes', 'shop', 'clean'].forEach(x => $(x).hidden = x !== t);
  $('tabs').querySelectorAll('button').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (s) $(t).scrollTop = 0;
  showPanel();
}
function drawRecs() {
  const n = f => REC.filter(f).length, opt = (v, t, c) => `<option value="${v}"${v === chef ? ' selected' : ''}>${t} (${c})</option>`;
  const own = ['C', 'L', 'G'], by = Object.keys(CHEFS).filter(k => !own.includes(k)).sort((a, b) => CHEFS[a].n.localeCompare(CHEFS[b].n, 'cs'));
  $('chef').innerHTML = opt('', 'Od všech', REC.length) + opt('*', 'Psané přímo pro pomalý hrnec', n(isSlow)) + own.map(k => opt(k, CHEFS[k].n, n(r => r.c === k))).join('') + `<optgroup label="Kuchaři">${by.map(k => opt(k, CHEFS[k].n, n(r => r.c === k))).join('')}</optgroup>`;
  const w = bare(find).split(/\s+/).filter(Boolean).map(x => x.length > 4 ? x.slice(0, -1) : x);
  const mine = REC.filter(r => (!chef || (chef === '*' ? isSlow(r) : r.c === chef)) && w.every(x => (HAY[r.id] ??= bare(r.n + ' ' + CHEFS[r.c].n + ' ' + r.ing.split(';').map(x => x.replace(/=.*/, '')).filter(x => !/vývar/.test(x)).join(' '))).includes(x))), has = RGO.filter(g => mine.some(r => r.g === g));
  if (kind >= 0 && !has.includes(kind) && !w.length) kind = -1;
  // bez hledání a bez kuchaře se nejdřív vybírá druh jídla
  const tiles = kind < 0 && !w.length && !chef, show = w.length ? has : has.filter(g => kind < 0 || g === kind);
  $('recs').innerHTML = !mine.length ? '<p class="lead" style="margin-top:22px">Nic takového tu není. Zkus jiné slovo nebo vyber „Od všech“.</p>' :
    tiles ? `<div class="tiles">${has.map(g => `<button data-g="${g}"><b>${RG[g]}</b><small>${rcp(mine.filter(r => r.g === g).length)}</small></button>`).join('')}</div>` :
    (kind >= 0 && !w.length ? '<button class="plain" data-g="-1" style="margin-top:12px">‹ Všechny druhy</button>' : '') + show.map(g => `<h2 class="gh">${RG[g]}</h2>${mine.filter(r => r.g === g).map(recRow).join('')}`).join('');
}
const HAY = {}, rcp = n => n + (n === 1 ? ' recept' : n < 5 ? ' recepty' : ' receptů');
function drawCats() {
  $('cats').innerHTML = CATS.map((c, i) => `<button data-c="${i}" aria-pressed="${i === cat}">${c}</button>`).join('');
  $('cat').innerHTML = DB.filter(d => d.cat === cat).map(d => `<button class="row" data-id="${d.id}"><b>${d.n}</b><span>${d.prog ? SUB[d.prog] + ' ' + hod(d.h) : cat === 6 ? d.st + ' min' : [d.lo && 'LO ' + hod(d.lo), d.hi && 'HI ' + hod(d.hi)].filter(Boolean).join(', ')}</span></button>`).join('') +
    (cat === 6 ? DB.filter(d => d.st && d.cat !== 6).map(d => `<button class="row" data-id="${d.id}" data-st="1"><b>${d.n}</b><span>${d.st} min</span></button>`).join('') : '');
}

/* ---------- nákup ---------- */
let shop = store.get('shop', []), gone = null;
const key = x => x.a + '|' + x.n.toLowerCase() + '|' + ukey(x.u || '');
function groups() { const m = new Map(); shop.forEach(x => { const k = key(x), o = m.get(k); if (o) { o.q += x.q; o.ok = o.ok && x.ok; } else m.set(k, { ...x, k }); }); return [...m.values()]; }
function drawShop() {
  store.set('shop', shop);
  const G = groups(), left = G.filter(x => !x.ok).length, done = G.length - left;
  $('bdg').hidden = !left; $('bdg').textContent = left;
  $('list').innerHTML = !G.length ? `<p class="lead" style="margin-top:22px">Zatím tu nic není. Otevři recept a ťukni na Dát do nákupu.</p><div class="acts">${gone ? '<button class="sec" data-x="undo">Vrátit smazané</button>' : ''}<button class="sec" data-x="rec">Vybrat recept</button></div>` :
    Object.entries(AISLE).map(([a, n]) => { const l = G.filter(x => x.a === a).sort((p, q) => !!p.ok - !!q.ok); return l.length ? `<h3 class="gt">${a === 'd' ? 'Zásoby' : n}</h3>${l.map(x => ckRow(`data-k="${esc(x.k)}"`, !!x.ok, x.n, amount(x.u === 'ks' ? Math.ceil(x.q) : x.q, x.u))).join('')}` : ''; }).join('') +
    `<div class="acts">${left ? '<button class="sec" data-x="send">Poslat seznam</button>' : ''}${done ? '<button class="sec" data-x="done">Smazat koupené</button>' : ''}<button class="sec" data-x="all">Smazat všechno</button>${gone ? '<button class="sec" data-x="undo">Vrátit smazané</button>' : ''}</div><small id="shmsg" role="status"></small>`;
}
async function shopAct(x) {
  if (x === 'rec') return goTab('recipes');
  if (x === 'undo') { shop = gone; gone = null; return drawShop(); }
  if (x === 'send') {
    const t = groups().filter(i => !i.ok).map(i => (i.n + ' ' + amount(i.u === 'ks' ? Math.ceil(i.q) : i.q, i.u)).trim()).join('\n');
    try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); $('shmsg').textContent = 'Seznam je zkopírovaný, můžeš ho vložit do zprávy.'; } }
    catch (e) { if (e.name !== 'AbortError') $('shmsg').textContent = 'Tady to poslat nejde, otevři aplikaci přímo v prohlížeči.'; }
    return;
  }
  gone = shop; shop = x === 'done' ? shop.filter(i => !i.ok) : []; drawShop();
}
function buy() {
  if (S.added) { closeSheet(); goTab('shop'); return; }
  shop = shop.filter(x => x.r !== S.rec).concat(ings(RBY[S.rec], S.serv).filter((x, i) => !S.off[i]).map(x => ({ ...x, r: S.rec })));
  gone = null; S.added = 1; drawShop(); keep();
}

/* ---------- přehled jídla ---------- */
function openRec(id, people) {
  const r = RBY[id];
  S = { items: [], text: '', rec: id, serv: r.fix || !people ? r.serv : Math.min(r.max || 8, people), off: ings(r, 1).map(i => i.a === 'd' ? 1 : 0) };
  step = -1; base = null; build(); render(); openSheet();
}
const modeSeg = (lo, hi, m) => `<div class="seg" role="group" aria-label="Rychlost"><button data-mode="LO" aria-pressed="${m !== 'HI'}">LO, pomalu<small>${lo}</small></button><button data-mode="HI" aria-pressed="${m === 'HI'}">HI, rychleji<small>${hi}</small></button></div>`;
function renderRec() {
  const r = RBY[S.rec], c = CHEFS[r.c], I = ings(r, S.serv), v = volume(r, S.serv), url = r.url || c.url;
  const block = a => I.map((x, i) => [x, i]).filter(([x]) => a.includes(x.a)).map(([x, i]) => ckRow(`data-o="${i}"`, !S.off[i], x.n, amount(x.q, x.u))).join('');
  const sideB = block('p');
  $('body').innerHTML = `<div class="in"><h1>${r.n}</h1><p class="lead">${cap(c.by)}</p>
    ${r.hi ? modeSeg(hod(recTime(r, 'LO', adj[r.id])), hod(recTime(r, 'HI', adj[r.id])), S.mode) : `<p style="margin-top:14px"><b>${r.p === 'STEAM' ? 'STEAM, ' + mins(r.h) : r.p + ', ' + hod(recTime(r, '', adj[r.id]))}</b></p>`}
    ${r.p === 'STEAM' ? '' : '<div class="when" id="when"></div>'}
    <div class="pair"><span>Počet porcí</span>${r.fix ? `<b>${r.serv}</b>` : '<div class="stp" id="ppl"></div>'}</div>
    ${r.p === 'STEAM' ? '' : v.sum > 5.2 ? '<p class="note">Tolik se do hrnce nevejde. Uber porce.</p>' : v.sum < 1.2 && r.g !== 6 ? '<p class="note">Je toho málo, zkontroluj jídlo o hodinu dřív.</p>' : ''}
    <h2 style="margin-top:36px">Suroviny</h2><small>Zaškrtnuté se přidá do nákupu.</small>
    <div>${block('mzlo')}</div>${sideB ? `<h3 class="gt">${AISLE.p}</h3><div>${sideB}</div>` : ''}
    <h3 class="gt">${AISLE.d}</h3><div>${block('d')}</div>
    <h2 style="margin-top:32px">Postup</h2><ol class="steps">${over()}</ol>
    <div class="src">${recNote(r) ? `<small>${recNote(r)}</small>` : ''}${r.note ? `<small>${r.note}</small>` : ''}${url ? `<small><a href="${url}" target="_blank" rel="noopener">${r.url ? 'Původní recept' : 'Knížka receptů GreenPan (anglicky)'}</a></small>` : ''}</div></div>`;
  if ($('ppl')) stepper('ppl', S.serv, 1, r.max || Math.max(8, r.serv), 1, '', n => { S.serv = n; S.added = 0; keep(); });
  $('foot').innerHTML = `<button class="sec" id="buy">${S.added ? 'Otevřít nákup' : 'Dát do nákupu'}</button><button class="go" id="nx">Začít vařit</button>`;
}
function renderPlan() {
  const all = [...P.items, ...P.late], sp = P.p === 'REHEAT' || P.p === 'SIMMER', v = { z: 0, m: 0, t: .25 };
  all.forEach(x => { v['mp'.includes(x.d.lay) && x.d.cat !== 3 ? 'm' : 'z'] += x.d.g * S.people / 1000; if (x.d.liq) v.t += x.d.g * S.people / 1000 * x.d.liq; }); v.sum = v.z + v.m + v.t;
  const fams = S.items.map((it, i) => { const d = BY[it.id], vs = d.fam ? DB.filter(x => x.fam === d.fam) : []; return vs.length > 1 ? `<h3 class="gt">Jaké ${d.fam === 'fazole' ? 'fazole' : 'to je'}?</h3><div class="chips">${vs.map(q => `<button data-i="${i}" data-v="${q.id}" aria-pressed="${q.id === d.id}">${q.v}</button>`).join('')}</div>` : ''; }).join('');
  const other = P.canSlow && P.p !== 'STEAM' && !P.onlyHi && !sp, two = m => hod(plan(S.items, { mode: m, steam: false, people: S.people, adj: adj[akey()] }).h);
  const boil = all.some(x => x.d.boil), full = sp ? [] : matchRec(S.items).slice(0, 3);
  $('body').innerHTML = `<div class="in"><h1>${esc(title(S))}</h1>
    ${other ? modeSeg(two('LO'), two('HI'), P.p) : `<p style="margin-top:10px;font-size:1.3125rem"><b>${P.p === 'STEAM' ? 'STEAM, ' + mins(P.h) : (SUB[P.p] || P.p) + ', ' + hod(P.h)}</b></p>`}
    ${boil ? '<p class="note"><b>Pozor na suché fazole.</b> Přes noc je namoč a potom je 30 minut prudce vař na plotně. Bez toho jsou jedovaté.</p>' : ''}
    ${P.canSt && P.canSlow ? `<button class="sw" role="switch" id="stm" aria-checked="${P.p === 'STEAM'}"><span>Vařit na páře</span><i></i></button>` : ''}
    ${P.p === 'STEAM' ? '' : '<div class="when" id="when"></div>'}
    ${fams}
    ${!sp && P.p !== 'STEAM' && P.items.some(x => x.d.br) ? `<button class="sw" role="switch" id="brn" aria-checked="${S.brown !== false}"><span>Maso nejdřív opéct<small style="display:block">${P.items.some(x => x.id === 'mlete') ? 'Mleté opeč vždycky.' : 'Chutná líp, ale nemusíš.'}</small></span><i></i></button>` : ''}
    ${sp ? '' : '<div class="pair"><span>Pro kolik lidí</span><div class="stp" id="ppl"></div></div>'}
    ${sp || P.p === 'STEAM' ? '' : potHtml(v, [v.m && ['m', 'Maso nahoru'], v.z && ['z', 'Zelenina dolů'], ['t', 'Trocha tekutiny']].filter(Boolean))}
    ${sp ? '' : `<h3 class="gt">Kolik toho dát</h3>${all.map(x => `<div class="row"><b>${x.d.n}</b><span>${amount(x.d.g * S.people, 'g')}</span></div>`).join('')}`}
    ${P.sep.length ? `<p class="note">${cap(list(P.sep.map(x => x.d.a)))} uvař zvlášť, dohromady to nejde.</p>` : ''}
    ${S.own?.length ? `<p class="note">${cap(list(S.own))} uvař zvlášť na plotně.</p>` : ''}
    ${full.length ? `<h2 style="margin-top:32px">Celé recepty k tomu</h2>${full.map(recRow).join('')}` : ''}
    <h2 style="margin-top:32px">Postup</h2><ol class="steps">${over()}</ol>
    <div class="src">${[...new Set(all.map(x => x.d.src))].map(k => `<small>${SRC[k]}</small>`).join('')}</div></div>`;
  if ($('ppl')) stepper('ppl', S.people, 1, 8, 1, '', n => { S.people = n; store.set('people', n); keep(); });
  $('foot').innerHTML = '<button class="go" id="nx">Začít vařit</button>';
}

/* ---------- postup ---------- */
function render() {
  const cur = L[step];
  $('cnt').textContent = cur ? `Krok ${step + 1} z ${L.length}` : '';
  $('bar').style.width = cur ? (step + 1) / L.length * 100 + '%' : '0';
  if (!cur) {
    S.rec ? renderRec() : renderPlan(); drawWhen();
    const M = cookMin(), p = S.rec ? L.find(s => s.t0).disp.p : P.p; drawPanel({ p, M: p === 'STEAM' ? Math.max(10, M) : M });
    if (same() && step < 0) $('nx').textContent = 'Pokračovat';
  } else {
    drawPanel(cur.disp, cur.press);
    const nx = L[step + 1], t0 = L.find(s => s.t0), after = step > L.indexOf(t0), need = S.rec ? needs(RBY[S.rec], S.serv, L)[step] : [];
    $('body').innerHTML = `<div class="in">${cur.at != null ? '<div id="clock"></div>' : ''}${cur.g ? `<p class="phs">${cur.g}</p>` : ''}<p class="do" aria-live="polite">${esc(cur.h)}</p>${need.length ? `<ul class="need">${need.map(x => `<li><span>${esc(x.n)}</span><b>${x.t}</b></li>`).join('')}</ul>` : ''}<div class="why">${cur.d.map(x => `<p>${esc(x)}</p>`).join('')}</div>
      ${cur.at != null && base ? `<div class="pair"><span>Zapnuto v</span><div class="stp" id="bs"></div></div>` : ''}
      ${cur.end && t0.disp.p !== 'STEAM' && 'LOHI'.includes(t0.disp.p) ? '<h3 class="gt">Jak to dopadlo?</h3><div class="chips"><button data-f="1.12">Bylo to tvrdé</button><button data-f="1">Akorát</button><button data-f="0.88">Rozvařené</button></div><small id="fb"></small>' : ''}
      ${cur.end ? '<p style="margin-top:22px"><button class="plain" data-w>Jak umýt nádobu</button></p>' : ''}
      ${nx ? `<p class="nxt"><small>Potom</small>${esc(nx.h)}</p>` : ''}
      ${after && base && !cur.end && t0.disp.p !== 'STEAM' ? '<p class="nxt">Appku můžeš zavřít. Na úvodní stránce uvidíš, kdy bude hotovo.</p>' : ''}</div>`;
    if ($('bs')) stepper('bs', 0, -600, 120, 5, '', d => { base = S.b0 + d * 6e4; rang = -1; tick(); save(); }, d => clock((S.b0 ??= base) + d * 6e4), () => S.b0 = base);
    $('foot').innerHTML = `<button class="back" id="bk" aria-label="Zpět">‹</button><button class="go" id="nx">${cur.end ? 'Hotovo' : cur.t0 ? (cur.press ? 'Hrnec běží' : 'Preheat zmizel') : cur.press ? 'Mám ťuknuto' : 'Další'}</button>`;
    tick();
  }
  showPanel(); save();
}
function keep() { const t = $('body').scrollTop, x = [...$('body').querySelectorAll('.chips')].map(c => c.scrollLeft); build(); render(); $('body').scrollTop = t; $('body').querySelectorAll('.chips').forEach((c, i) => c.scrollLeft = x[i] || 0); }
function go(n) {
  step = Math.max(-1, Math.min(L.length - 1, n));
  if (step >= 0 && !base) S.b0 = undefined;
  render(); $('body').scrollTop = 0; awake();
}
function next() {
  const cur = L[step];
  if (step < 0) {
    if (same()) { resume(); return; }
    // jiné jídlo se ještě vaří: přepsat ho až na druhé ťuknutí
    if (cook && cook.base && !S.sure) { S.sure = 1; $('nx').textContent = `Zahodit: ${title(cook.S)}?`; return; }
    base = null; rang = -1; beep(0);
  }
  if (cur?.end) { step = -1; base = null; cook = null; closeSheet(); return; }
  if (cur?.t0 && !base) { base = Date.now(); S.b0 = base; beep(0); }
  go(step + 1);
}

/* ---------- hlídání času ---------- */
let ac;
function beep(v = .25) {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    if (!v) return;
    [0, .25, .5, 1.1, 1.35, 1.6].forEach(t => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(v, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t + .2); o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + .22); });
    if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.([200, 100, 200, 100, 400]);
  } catch {}
}
function tick() {
  const c = $('clock'), cur = L[step];
  if (!c || !cur || cur.at == null) return;
  if (!base) { c.className = ''; c.innerHTML = `<small>Čas se začne počítat, až v postupu potvrdíš start.</small><b>${mins(cur.at)}</b>`; return; }
  const due = base + cur.at * 6e4, s = Math.ceil((due - Date.now()) / 1000), done = s <= 0, st = cur.disp.p === 'STEAM';
  c.className = done ? 'done' : '';
  c.innerHTML = done ? '<small>Je čas</small><b>Teď</b>' : st ? `<small>Nech appku otevřenou, pípne</small><b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b>` : `<small>${cur.fin ? 'Hotovo' : 'Přijď'}${day(due)} v</small><b>${clock(due)}</b><small>Zbývá ${mins(Math.ceil(s / 60))}. Do té doby nezvedej poklici.</small>`;
  if (done && rang !== step) { rang = step; if (-s < 90) beep(); save(); }
}
setInterval(() => { if (open) tick(); }, 500);
setInterval(() => { drawNow(); if (open && step < 0) drawWhen(); }, 60000);
// displej nechává svítit jen při krátkém vaření na páře a při opékání
async function awake() {
  const on = open && step >= 0 && ['BROWN', 'STEAM'].includes(L[step]?.disp.p);
  try { if (on && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => wake = null); } else if (!on && wake) { wake.release(); wake = null; } } catch {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); drawNow(); awake(); if (open && step < 0) drawWhen(); } });

/* ---------- vysouvací list ---------- */
const sheet = $('sheet');
let open = false, y = 1e4, v = 0, raf = 0;
const H = () => $('stage').clientHeight;
const place = () => { sheet.style.transform = `translateY(${Math.max(0, y)}px)`; sheet.style.visibility = y >= H() - 1 ? 'hidden' : 'visible'; };
function spring(to, damp = 1, resp = .36) {
  cancelAnimationFrame(raf);
  if (calm.matches || document.hidden) { y = to; v = 0; raf = 0; place(); return; }
  const w = 2 * Math.PI / resp; let t0 = performance.now();
  const f = t => {
    const dt = Math.max(0, Math.min(.5, (t - t0) / 1000)), n = Math.ceil(dt / .004) || 1, h = dt / n; t0 = t; if (!open) to = H();
    for (let i = 0; i < n; i++) { v += (-w * w * (y - to) - 2 * damp * w * v) * h; y += v * h; }
    if (Math.abs(y - to) < .4 && Math.abs(v) < 8) { y = to; v = 0; raf = 0; place(); return; }
    place(); raf = requestAnimationFrame(f);
  };
  raf = requestAnimationFrame(f);
}
function openSheet() { if (!open) { y = Math.min(y, H()); try { if (!history.state?.s) history.pushState({ s: 1 }, ''); } catch {} } open = true; sheet.inert = false; $('pages').inert = true; showPanel(); spring(0); $('body').scrollTop = 0; awake(); }
function closeSheet(pop) { open = false; sheet.inert = true; $('pages').inert = false; preview(); store.set('cook', cook); drawNow(); $('app').classList.toggle('np', tab !== 'home'); spring(H()); awake(); try { if (pop !== true && history.state?.s) history.back(); } catch {} }
addEventListener('popstate', () => { if (open) closeSheet(true); });
const grab = $('grab'); let drag = null;
grab.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; cancelAnimationFrame(raf); grab.setPointerCapture(e.pointerId); drag = { o: e.clientY - y, h: [[e.timeStamp, e.clientY]] }; });
grab.addEventListener('pointermove', e => { if (!drag) return; y = Math.max(0, e.clientY - drag.o); drag.h.push([e.timeStamp, e.clientY]); if (drag.h.length > 5) drag.h.shift(); place(); });
const drop = () => { if (!drag) return; const a = drag.h[0], b = drag.h[drag.h.length - 1]; v = b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) * 1000 : 0; drag = null; y + v * .1 > H() / 2 ? closeSheet() : spring(0, .85, .34); };
grab.addEventListener('pointerup', drop); grab.addEventListener('pointercancel', drop);
new ResizeObserver(() => { if (!open && !raf) { y = H(); place(); } }).observe($('stage'));

/* ---------- ovládání ---------- */
function stepper(id, val, lo, hi, by, unit, cb, fmt = x => x + unit, init) {
  init?.();
  const el = $(id), draw = () => { el.innerHTML = `<button aria-label="Méně">−</button><output>${fmt(val)}</output><button aria-label="Více">+</button>`; };
  draw();
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const n = val + (b === el.lastElementChild ? by : -by); if (n < lo || n > hi) return; val = n; draw(); cb(val); };
}
$('q').addEventListener('input', () => { preview(); store.set('draft', $('q').value); });
$('q').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } });
$('go').addEventListener('click', submit);
$('now').addEventListener('click', resume);
$('close').addEventListener('click', () => closeSheet());
addEventListener('keydown', e => { if (e.key === 'Escape' && open) closeSheet(); });
$('recent').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { $('q').value = b.dataset.t; store.set('draft', b.dataset.t); submit(); } });
$('cats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { cat = +b.dataset.c; const x = $('cats').scrollLeft; drawCats(); $('cats').scrollLeft = x; } });
$('cat').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) start([{ id: b.dataset.id }], BY[b.dataset.id].n, 0, b.dataset.st); });
$('panel').addEventListener('click', e => { if (open && step >= 0 && e.target.closest('.on')) next(); });
$('foot').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.id === 'bk' ? go(step - 1) : b.id === 'buy' ? buy() : next(); });
$('body').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const D = b.dataset;
  if (D.r) openRec(D.r);
  else if ('w' in D) { step = -1; base = null; cook = null; closeSheet(); goTab('clean'); }
  else if (D.o) { S.off[D.o] = S.off[D.o] ? 0 : 1; b.setAttribute('aria-checked', !S.off[D.o]); S.added = 0; $('buy').textContent = 'Dát do nákupu'; }
  else if (D.s) { if (cook?.base && !same()) next(); else { if (same()) { base = cook.base; rang = cook.rang; } go(+D.s); } }
  else if (D.mode) { S.mode = D.mode; keep(); }
  else if (b.id === 'stm') { S.steam = P.p !== 'STEAM'; keep(); }
  else if (b.id === 'brn') { S.brown = S.brown === false; keep(); }
  else if (D.v) { S.items[D.i] = { ...S.items[D.i], id: D.v }; keep(); }
  else if (D.f) {
    const f = +D.f, k = akey();
    if (f !== 1 && k) { adj[k] = Math.max(.7, Math.min(1.4, (adj[k] || 1) * f)); store.set('adj', adj); }
    b.parentElement.querySelectorAll('button').forEach(o => { o.disabled = true; o.setAttribute('aria-pressed', o === b); });
    $('fb').textContent = f === 1 ? 'Příště to nechám stejně.' : f > 1 ? 'Příště nastavím delší čas.' : 'Příště nastavím kratší čas.';
  }
});
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goTab(b.dataset.tab); });
$('pages').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) openRec(b.dataset.r); });
$('recs').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { kind = +b.dataset.g; drawRecs(); $('recipes').scrollTop = 0; } });
$('find').addEventListener('input', e => { find = e.target.value; drawRecs(); });
$('chef').addEventListener('change', e => { chef = e.target.value; drawRecs(); });
$('seg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const t = b.dataset.g === 't'; $('gt').hidden = !t; $('gr').hidden = t; $('seg').querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b)); });
$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) shopAct(b.dataset.x); else { const on = b.getAttribute('aria-checked') !== 'true'; shop.forEach(x => { if (key(x) === b.dataset.k) x.ok = on; }); drawShop(); } });
$('addf').addEventListener('submit', e => { e.preventDefault(); const n = $('addi').value.trim(); if (!n) return; shop.push({ a: 'o', n, q: 0, u: '', r: '' }); $('addi').value = ''; gone = null; drawShop(); });
const cvOut = m => { const [lo, hi] = convert(m); $('cvO').innerHTML = `<b>LO ${hod(lo)}, nebo HI ${hod(hi)}.</b> Tekutiny dej asi o třetinu míň, neodpaří se. ${SRC.X}`; };
stepper('cvM', 90, 15, 240, 15, '', cvOut, mins); cvOut(90);

/* ---------- instalace a běh bez internetu ---------- */
let bip;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; $('instGo').hidden = false; });
$('instGo').addEventListener('click', () => bip?.prompt());
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone || self !== top) $('inst').hidden = true;
if ('serviceWorker' in navigator && self === top && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});

// rozvařené jídlo se po dvou dnech zahodí
if (cook && Date.now() - cook.at > 48 * 36e5) { cook = null; store.set('cook', null); }
$('q').value = store.get('draft', '');
y = H(); place(); drawCats(); drawRecs(); drawShop(); preview(); drawNow(); showPanel();
}
