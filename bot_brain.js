/* ============================================================================
   BOT BRAIN v1  (drop-in <script>, placed AFTER the main game script)
   HEAR      parse() turns chat into {stance, targets, polarity, strength, claim, result, question}
   REMEMBER  G.brain.nodes = shared facts, each with a LOCK; bots hold KEYS (role/team/alive/traits)
   EVOLVE    beliefs (sus), trust, grudge, mood move on events and decay each phase
   ROLES     Mafia lies/counter-claims/busses, Detective reveals real results, Doctor/Guard claim saves
   SAY       answers the player first, in first person, with a human typing delay and a personal voice
   Everything lives in G.brain (JSON-safe, so host-migration snapshots carry it). Only runs in test mode.
   ========================================================================== */
(() => {
if (typeof window === 'undefined' || typeof G === 'undefined') return;
const W = window;
const DAYISH = ['discussion', 'nomination', 'defense', 'day', 'retrial'];

/* ---------- tiny helpers ---------- */
const hash01 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const nm = p => p ? publicName(p) : 'someone';
const P = id => G.players.find(x => x.id === id);
const ref = id => { const p = P(id); return p ? nm(p) : 'them'; };
const byName = n => G.players.find(p => nm(p) === n || p.name === n || p.displayName === n);
const pace = () => ({ slow: .55, normal: 1, fast: 1.7 })[G.botSpeed || 'normal'] || 1;
const alivePl = () => G.players.filter(p => p.alive && !p.gone);
const heatOf = id => Object.values(G.nominations || {}).filter(x => x === id).length;
const mate = (b, id) => isM(b.role) && P(id) && isM(P(id).role);

/* ---------- brain state ---------- */
function B() {
  if (!G) return null;
  if (!G.brain || G.brain.mid !== G.matchId) G.brain = { mid: G.matchId, n: 1, nodes: [], minds: {}, q: [], claims: {}, contest: {}, liar: {}, dead: {}, foc: {}, prev: null, lastT: null, lastSay: 0, depth: 0, lastPhase: '' };
  return G.brain;
}
function M(b) {
  const Bn = B();
  return Bn.minds[b.id] || (Bn.minds[b.id] = { mood: { anger: 0, conf: .5, anx: 0 }, trust: {}, sus: {}, grudge: {}, stance: {}, reads: {}, claim: null, facts: {}, results: [], lines: [], defs: {}, said: {}, bus: 0, pbAt: 0, busy: false, pushes: {} });
}
/* a bot's personality, derived from its id so it never needs storing and survives host hand-over */
function T(b) {
  const h = k => hash01(b.id + '|' + k);
  return { attention: .35 + h('a') * .6, sharp: .3 + h('s') * .7, grudgy: h('g'), bold: h('b'), loyal: h('l'), patience: h('p'), talk: .35 + h('t') * .65, stubborn: h('u'),
    lower: h('lo') < .55, emoji: h('em') < .45 ? .12 + h('e2') * .25 : 0, typo: h('ty') < .35 ? .035 : 0, terse: h('te') < .4, slang: h('sl') < .5 };
}

/* ---------- memory web: nodes with locks, keys decide who can open them ---------- */
function addNode(o) {
  const Bn = B();
  const n = { id: Bn.n++, kind: o.kind, who: o.who || null, target: o.target || null, text: String(o.text || '').slice(0, 120), w: o.w == null ? .4 : o.w, lock: o.lock || null, day: G.round, ph: G.phase, x: o.x || null };
  Bn.nodes.push(n);
  while (Bn.nodes.length > 240) {
    let i = Bn.nodes.findIndex(q => !q.lock && q.w < .7);
    if (i < 0) i = 0;
    Bn.nodes.splice(i, 1);
  }
  return n;
}
function canOpen(b, n) {
  const l = n.lock; if (!l) return true;
  if (l.team) return isM(b.role);
  if (l.role) return l.id === b.id;
  if (l.ghost) return !b.alive;
  if (l.ids) return l.ids.includes(b.id);
  return false;
}
function noticed(b, n) {
  if (n.w >= .8 || n.lock || n.who === b.id) return true;
  return hash01(b.id + '#' + n.id) < clamp(.45 + T(b).attention * .35 + n.w * .5, 0, .97);
}
const sees = (b, n) => canOpen(b, n) && noticed(b, n);
function recall(b, topic, lim) {
  const Bn = B(), tr = T(b);
  return Bn.nodes.filter(n => (n.who === topic || n.target === topic) && sees(b, n))
    .map(n => ({ n, s: n.w * (.6 + .4 / (1 + (G.round - n.day))) }))
    .sort((a, c) => c.s - a.s).slice(0, lim || 6)
    .map(r => ({ n: r.n, unsure: Math.random() > tr.sharp }));
}

/* ---------- HEAR: lexicon + parser ---------- */
const NEG = /^(not|isnt|arent|aint|never|no|dont|doesnt|cant|wont|wasnt|nobody|neither|nah)$/;
const SELFW = new Set(['i', 'im', 'me', 'my', 'myself', 'ive', 'ill', 'id']);
const YOUW = new Set(['you', 'u', 'ur', 'youre', 'your', 'ya', 'yourself', 'urself']);
const PRON = new Set(['he', 'she', 'him', 'her', 'hes', 'shes', 'they', 'them', 'theyre', 'theyve']);
const STOP = new Set(['the', 'and', 'but', 'you', 'she', 'her', 'him', 'his', 'who', 'why', 'was', 'for', 'are', 'not', 'how', 'what', 'this', 'that', 'with', 'they', 'them', 'just', 'like', 'its', 'can', 'all', 'our', 'out', 'now', 'get', 'did', 'say', 'said']);
const STRONG = /\b(100|guarantee|guaranteed|swear|definitely|certain|sure|promise|bet|absolutely|obviously|literally|no doubt)\b/;
const WEAK = /\b(maybe|think|kinda|kind of|lowkey|idk|probably|perhaps|possibly|might|guess|seems|feels)\b/;
const KW = [
  [/^(safe|saf|saaf|clean|cleared|innocent|trust|trusted|legit|green|vouch|confirmed|town)$/, 1],
  [/^(sus|sussy|suspicious|suspect|mafia|maf|mafioso|scum|wolf|liar|lying|lied|fake|shady|sketchy|cap|guilty|killer)$/, -1],
  [/^(vote|voting|lynch|hang|execute|eliminate|push|kill)$/, -1, 'push']
];
const ROLEMAP = { detective: 'detective', detect: 'detective', det: 'detective', doctor: 'doctor', doc: 'doctor', guard: 'guard', oracle: 'oracle', granny: 'granny', gran: 'granny', civilian: 'civilian', civ: 'civilian', villager: 'civilian', jester: 'jester', mayor: 'mayor', judge: 'judge', rebel: 'rebel', mafia: 'mafia', shapeshifter: 'shapeshifter' };
const ROLEWORDS = Object.keys(ROLEMAP).join('|');
const isKwWord = x => KW.some(k => k[0].test(x)) || ROLEMAP[x] || NEG.test(x) || SELFW.has(x) || YOUW.has(x) || PRON.has(x);
function lev1(a, b) {
  if (a === b) return true; if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, d = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } }
  return d + (a.length - i) + (b.length - j) <= 1;
}
function nameHits(w) {
  const keys = G.players.map(p => { const full = nm(p).toLowerCase().replace(/[^a-z0-9 ]+/g, '').trim(); return { id: p.id, full: full.replace(/\s+/g, ''), toks: full.split(/\s+/).filter(t => t.length >= 3) }; });
  const out = [];
  for (let i = 0; i < w.length; i++) {
    const x = w[i]; let hit = null;
    for (const k of keys) if (k.full === x || k.toks.includes(x)) { hit = k.id; break; }
    if (!hit && i + 1 < w.length) { const two = w[i] + w[i + 1]; const k = keys.find(k => k.full === two); if (k) { out.push({ i, id: k.id }); i++; continue; } }
    if (!hit && x.length >= 3 && !STOP.has(x) && !isKwWord(x)) {
      const c = keys.filter(k => k.toks.some(t => t.startsWith(x) && x.length >= Math.min(4, t.length)));
      if (c.length === 1) hit = c[0].id;
      if (!hit && x.length >= 5) { const c2 = keys.filter(k => k.toks.some(t => t.length >= 5 && lev1(x, t))); if (c2.length === 1) hit = c2[0].id; }
    }
    if (hit) out.push({ i, id: hit });
  }
  return out;
}
function parse(spk, text) {
  const Bn = B(), raw = String(text || '').trim();
  const low = raw.toLowerCase().replace(/'/g, '').replace(/(\d)\s*%/g, '$1 ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const w = low ? low.split(' ') : [];
  const rec = { k: 'general', spk: spk.id, text: raw, t: [], pol: 0, str: .6, claim: null, res: null, q: null, self: false, addr: [], day: G.round };
  const hits = nameHits(w), focus = Bn.foc[spk.id] || Bn.lastT || null;
  const refs = hits.slice();
  w.forEach((x, i) => { if (PRON.has(x) && focus) refs.push({ i, id: focus }); else if (YOUW.has(x) && Bn.prev && Bn.prev !== spk.id) refs.push({ i, id: Bn.prev, you: true }); });
  refs.sort((a, b) => a.i - b.i);
  const stances = [];
  w.forEach((x, i) => {
    for (const [re, pol0, kind] of KW) {
      if (!re.test(x)) continue;
      let neg = false; for (let j = Math.max(0, i - 3); j < i; j++) if (NEG.test(w[j])) neg = true;
      const pol = neg ? -pol0 : pol0, k = kind === 'push' ? (neg ? 'protect' : 'push') : (pol > 0 ? 'vouch' : 'accuse');
      const ctx = w.slice(Math.max(0, i - 3), i + 4).join(' ');
      const str = STRONG.test(ctx) ? 1 : WEAK.test(ctx) ? .3 : .6;
      const near = refs.filter(r => Math.abs(r.i - i) <= 4).sort((a, b) => Math.abs(a.i - i) - Math.abs(b.i - i));
      if (near.length) {
        const nearest = near[0], grp = [nearest.id], idx = refs.indexOf(nearest);
        for (let j = idx - 1; j >= 0; j--) { if (refs[j].i === refs[j + 1].i - 2 && w[refs[j].i + 1] === 'and') grp.push(refs[j].id); else break; }
        for (let j = idx + 1; j < refs.length; j++) { if (refs[j].i === refs[j - 1].i + 2 && w[refs[j - 1].i + 1] === 'and') grp.push(refs[j].id); else break; }
        stances.push({ k, pol: k === 'protect' ? 1 : pol, str, t: [...new Set(grp)] });
      } else if (SELFW.has(w[i - 1]) || SELFW.has(w[i - 2])) { rec.self = true; rec.pol = pol; }
      break;
    }
  });
  const st = stances.sort((a, b) => b.str - a.str)[0];
  if (st) { rec.t = st.t; rec.pol = st.pol; rec.str = st.str; }
  if (/\b(?:im|i am|i m) not (?:the |a )?(?:mafia|maf|scum)\b|\bnot me\b|\bwhy me\b|\bi swear\b|\bits not me\b/.test(low)) rec.self = true;
  // role claim
  let m1 = low.match(new RegExp('\\b(?:im|i am|i m|i was)\\s+(?:the |a |an |actually |really |just |your |real |true )*(' + ROLEWORDS + ')\\b')) || low.match(new RegExp('\\bclaim(?:ing|ed)?\\s+(?:the |as |to be )*(' + ROLEWORDS + ')\\b'));
  if (m1) rec.claim = ROLEMAP[m1[1]];
  // result claims: "i checked X ..." / "i saved X ..."
  const inv = low.match(/\bi\s+(?:just\s+|have\s+|already\s+)?(?:checked|investigated|scanned|inspected|looked at|looked into|searched)\b/);
  const sav = low.match(/\bi\s+(?:just\s+|have\s+|already\s+)?(saved|healed|protected|guarded)\b/);
  if (inv || sav) {
    const pos = w.findIndex(x => /^(checked|investigated|scanned|inspected|searched|looked|saved|healed|protected|guarded)$/.test(x));
    const tg = refs.filter(r => r.i > pos && r.i - pos <= 6 && r.id !== spk.id)[0] || refs.filter(r => Math.abs(r.i - pos) <= 6 && r.id !== spk.id)[0];
    if (tg && inv) { const v = st && st.t.includes(tg.id) ? (st.pol < 0 ? 'mafia' : 'clean') : null; if (v) { rec.res = { kind: 'inv', target: tg.id, verdict: v }; rec.t = [tg.id]; rec.pol = v === 'mafia' ? -1 : 1; rec.claim = rec.claim || 'detective'; } }
    else if (tg && sav) { rec.res = { kind: 'save', target: tg.id, verdict: null }; rec.t = [tg.id]; rec.pol = 1; rec.claim = rec.claim || (/protected|guarded/.test(sav[1]) ? 'guard' : 'doctor'); }
  }
  // questions
  const qm = raw.includes('?') || /^(why|who|what|how|explain|where|when|did|do you|are you|are u|r u|is)\b/.test(low);
  if (qm) {
    if (/\bwhy\b.*\b(vote|voted|nominate|nominated|pick|picked|choose|chose|target|targeted)\b/.test(low)) rec.q = 'whyVote';
    else if (/\bwho\b.*\b(sus|suspect|suspicious|think|mafia|vote|voting|trust)\b|\bany (reads?|ideas?|suspects?)\b|\bwho do (you|u)\b/.test(low)) rec.q = 'whoSus';
    else if (/\b(are|r) (you|u|ya)\b.*\b(mafia|maf|town|scum|detective|doctor|civilian)\b|\bwhats your role\b|\bwhat are you\b/.test(low)) rec.q = 'areYouMafia';
    else if (st && rec.t.length) rec.q = 'opinion';
    else if (/^(why|how|explain)\b/.test(low)) rec.q = 'why';
    if (rec.q && rec.q !== 'opinion') rec.t = [...new Set(refs.filter(r => !r.you).map(r => r.id))].filter(id => id !== spk.id);
  }
  // who is being spoken to
  const bots = G.players.filter(p => p.bot && p.alive && !p.gone && p.id !== spk.id).map(p => p.id);
  const tset = new Set(rec.t);
  if (rec.q && rec.q !== 'opinion') {
    hits.filter(h => h.i <= 1 && bots.includes(h.id)).forEach(h => rec.addr.push(h.id));
    if (!rec.addr.length) { const nb = [...new Set(hits.filter(h => bots.includes(h.id)).map(h => h.id))]; if (nb.length === 1) rec.addr.push(nb[0]); }
  } else hits.forEach(h => { if (bots.includes(h.id) && (h.i <= 1 || tset.has(h.id))) rec.addr.push(h.id); });
  if (Bn.prev && bots.includes(Bn.prev) && w.some(x => YOUW.has(x))) rec.addr.push(Bn.prev);
  rec.addr = [...new Set(rec.addr)];
  // decide the main kind
  if (rec.res) rec.k = 'result';
  else if (rec.claim) rec.k = 'claim';
  else if (rec.q) rec.k = 'question';
  else if (st) rec.k = st.k;
  else if (rec.self) rec.k = 'self';
  else if (/^(agree|same|exactly|facts|fr|true|yeah|yes|yep|real)\b/.test(low)) rec.k = 'agree';
  else if (/^(nah|no|nope|wrong|disagree|nuh)\b/.test(low)) rec.k = 'disagree';
  return rec;
}

/* ---------- EVOLVE ---------- */
const addSus = (m, id, d) => { m.sus[id] = clamp((m.sus[id] || 0) + d, -1, 1); };
function hear(spk, rec) {
  const Bn = B();
  const bots = G.players.filter(p => p.bot && p.alive && !p.gone && p.id !== spk.id);
  if (rec.claim && (rec.k === 'claim' || rec.k === 'result')) {
    const prev = Bn.claims[spk.id]; Bn.claims[spk.id] = { role: rec.claim, day: G.round };
    if (!prev && ['detective', 'doctor', 'guard', 'oracle', 'mayor', 'judge'].includes(rec.claim)) {
      const others = Object.keys(Bn.claims).filter(id => id !== spk.id && Bn.claims[id].role === rec.claim && P(id) && P(id).alive);
      if (others.length) { Bn.contest[rec.claim] = [spk.id, ...others]; bots.forEach(b => { const m = M(b); [spk.id, ...others].forEach(id => { if (id !== b.id && !mate(b, id)) addSus(m, id, .1); }); }); }
    }
  }
  bots.forEach(b => {
    const m = M(b), tr = T(b);
    if (rec.k === 'accuse' || rec.k === 'push') {
      rec.t.forEach(t => {
        if (t === b.id) { m.mood.anger = clamp(m.mood.anger + .22, 0, 1); m.mood.anx = clamp(m.mood.anx + .1, 0, 1); m.grudge[spk.id] = clamp((m.grudge[spk.id] || 0) + .25 * (.5 + tr.grudgy), 0, 1); if (!mate(b, spk.id)) addSus(m, spk.id, .06); }
        else if (!mate(b, t)) addSus(m, t, .08 * rec.str * (1 + (m.trust[spk.id] || 0) * .5) * (1 - tr.stubborn * .3));
        const key = spk.id + ':' + t, old = m.stance[key];
        if (old && old !== 'acc') { addSus(m, spk.id, .12); const r = m.reads[spk.id] = m.reads[spk.id] || { flips: 0 }; r.flips++; }
        m.stance[key] = 'acc';
      });
    } else if (rec.k === 'vouch' || rec.k === 'protect') {
      rec.t.forEach(t => {
        if (t === b.id) { m.trust[spk.id] = clamp((m.trust[spk.id] || 0) + .12, -1, 1); m.mood.conf = clamp(m.mood.conf + .05, 0, 1); }
        else addSus(m, t, -.06 * rec.str);
        const key = spk.id + ':' + t, old = m.stance[key];
        if (old && old !== 'vouch') { addSus(m, spk.id, .12); const r = m.reads[spk.id] = m.reads[spk.id] || { flips: 0 }; r.flips++; }
        m.stance[key] = 'vouch';
      });
    } else if (rec.k === 'result' && rec.res && rec.res.kind === 'inv') {
      const cred = .5 + (m.trust[spk.id] || 0) * .3 - ((Bn.contest[rec.claim] || []).includes(spk.id) ? .25 : 0);
      if (rec.res.target !== b.id && !mate(b, rec.res.target)) addSus(m, rec.res.target, (rec.res.verdict === 'mafia' ? .22 : -.15) * cred);
    }
  });
}
function reveal(tid, role) {
  const Bn = B(), mafia = isM(role); Bn.dead[tid] = role;
  addNode({ kind: 'reveal', target: tid, text: ref(tid) + ' was ' + role, w: 1, x: { role } });
  const bots = G.players.filter(p => p.bot);
  Bn.nodes.forEach(n => {
    if (n.kind !== 'chat' || !n.x || !n.who) return;
    const x = n.x, sp = n.who;
    bots.forEach(b => {
      if (b.id === sp || !sees(b, n) || mate(b, sp)) return;
      const m = M(b);
      if (n.target === tid && sp !== tid) {
        if (x.k === 'vouch' || x.k === 'protect') { if (mafia) { addSus(m, sp, .3 * Math.max(x.str, .4)); m.trust[sp] = clamp((m.trust[sp] || 0) - .2, -1, 1); } }
        else if (x.k === 'accuse' || x.k === 'push') { if (mafia) { addSus(m, sp, -.18 * x.str); m.trust[sp] = clamp((m.trust[sp] || 0) + .12, -1, 1); } else if (role !== 'jester') addSus(m, sp, .12 * x.str); }
      }
      if (x.res && x.res.kind === 'inv' && x.res.target === tid) {
        const truth = (x.res.verdict === 'mafia') === mafia;
        if (truth) { addSus(m, sp, -.35); m.trust[sp] = clamp((m.trust[sp] || 0) + .3, -1, 1); } else { addSus(m, sp, .55); m.trust[sp] = clamp((m.trust[sp] || 0) - .4, -1, 1); Bn.liar[sp] = 1; }
      }
    });
  });
  const cl = Bn.claims[tid]; if (cl && cl.role !== role && !(cl.role === 'civilian' && !mafia)) Bn.liar[tid] = 1;
  if (['detective', 'doctor', 'guard', 'oracle'].includes(role)) Object.keys(Bn.claims).forEach(id => {
    if (id !== tid && Bn.claims[id].role === role) { Bn.liar[id] = 1; bots.forEach(b => { if (b.id !== id && !mate(b, id)) addSus(M(b), id, .5); }); }
  });
  bots.forEach(b => { const m = M(b), s = m.sus[tid] || 0; if ((mafia && s > .25) || (!mafia && s < -.05)) m.mood.conf = clamp(m.mood.conf + .1, 0, 1); else if ((mafia && s < 0) || (!mafia && s > .35)) m.mood.conf = clamp(m.mood.conf - .1, 0, 1); });
}
function phaseHook() {
  const Bn = B(); if (Bn.lastPhase === G.phase) return;
  Bn.lastPhase = G.phase;
  Object.values(Bn.minds).forEach(m => {
    m.mood.anger *= .85; m.mood.anx *= .85;
    Object.keys(m.grudge).forEach(k => { m.grudge[k] *= .85; });
    Object.keys(m.trust).forEach(k => { m.trust[k] *= .95; });
    Object.keys(m.sus).forEach(k => { m.sus[k] *= .97; });
  });
  Bn.nodes.forEach(n => { if (n.kind === 'chat' && n.day < G.round - 1 && n.w < .8) n.text = ''; });   // old wording fades; facts stay
}

/* ---------- hooks: feed memory from game events ---------- */
function brainTL(e) {
  const Bn = B();
  if (e.k === 'inv') {
    const det = byName(e.who), tg = byName(e.target); if (!det || !tg) return;
    addNode({ kind: 'inv', who: det.id, target: tg.id, text: e.who + ' checked ' + e.target, w: 1, lock: { role: 'detective', id: det.id }, x: { mafia: !!e.mafia } });
    const m = M(det); m.results.push({ tid: tg.id, mafia: !!e.mafia, day: G.round }); if (m.results.length > 8) m.results.shift();
  } else if (e.k === 'exec') {
    const t = byName(e.name); if (!t) return;
    addNode({ kind: 'death', target: t.id, text: e.name + ' was executed', w: 1, x: { cause: 'exec' } });
    (e.voters || []).forEach(v => { const vp = byName(v.name); if (vp) addNode({ kind: 'vote', who: vp.id, target: t.id, text: '', w: .6 }); });
    if (G.opts.revealDead !== false) reveal(t.id, e.role);
  } else if (e.k === 'night') {
    if (e.out === 'killed') { const t = byName(e.victim); if (t) { addNode({ kind: 'death', target: t.id, text: e.victim + ' was killed', w: 1, x: { cause: 'night' } }); if (G.opts.revealDead !== false) reveal(t.id, e.role); } }
    else if (e.out === 'saved') {
      const t = byName(e.victim);
      if (t) G.players.filter(p => p.alive && (p.role === 'doctor' || p.role === 'guard') && String(e.by || '').toLowerCase().includes('the ' + p.role)).forEach(p => { const m = M(p); m.results.push({ tid: t.id, save: true, day: G.round }); if (m.results.length > 8) m.results.shift(); });
    }
  }
}
function brainAct(p, d) {
  const Bn = B(); if (!p.bot && d.t !== 'nominate') return;
  if (d.t === 'nominate' && d.target && d.target !== 'skip') {
    addNode({ kind: 'nominate', who: p.id, target: d.target, text: '', w: .5 });
    if (p.bot) M(p).facts.nom = { t: d.target, day: G.round, why: reasonFor(p, d.target) };
  } else if (d.t === 'vote' && p.bot && d.target && d.target !== 'skip') M(p).facts.vote = { t: d.target, day: G.round, why: reasonFor(p, d.target) };
}
function brainHear(spk, message) {
  if (!DAYISH.includes(G.phase)) return;
  const Bn = B(), rec = parse(spk, message);
  const w = rec.res ? .9 : rec.claim ? .8 : (rec.k === 'accuse' || rec.k === 'push') ? .55 + .3 * rec.str : rec.k === 'vouch' ? .5 : rec.k === 'question' ? .4 : .3;
  const x = { k: rec.k, pol: rec.pol, str: rec.str, claim: rec.claim, res: rec.res, t: rec.t };
  const tl_ = rec.t.length ? rec.t.slice(0, 3) : [null];
  tl_.forEach(t => addNode({ kind: 'chat', who: spk.id, target: t, text: rec.text.slice(0, 120), w, x }));
  if (rec.claim && ['detective', 'doctor', 'guard', 'oracle'].includes(rec.claim) && (rec.k === 'claim' || rec.k === 'result'))
    G.players.filter(p => p.bot && p.alive && !p.gone && p.id !== spk.id && p.role === rec.claim).reverse().forEach(p => rec.addr.unshift(p.id));
  rec.addr = [...new Set(rec.addr)];
  if (rec.k !== 'question') hear(spk, rec);
  Bn.prev = spk.id; if (rec.t[0]) { Bn.foc[spk.id] = rec.t[0]; Bn.lastT = rec.t[0]; }
  Bn.q.push({ id: Bn.n++, sp: spk.id, human: !spk.bot, rec, at: Date.now(), done: false, react: undefined, depth: Bn.depth || 0 });
  if (Bn.q.length > 14) Bn.q.shift();
}

/* ---------- reasons come from real memory, never invented ---------- */
function reasonFor(b, tid) {
  const m = M(b), Bn = B(), tN = ref(tid);
  const rs = recall(b, tid, 8).map(r => r.n);
  const flips = (m.reads[tid] && m.reads[tid].flips) || 0, heat = heatOf(tid);
  const acc = rs.filter(n => n.kind === 'chat' && n.x && n.x.pol < 0 && n.target === tid && n.who && n.who !== b.id);
  if (Bn.liar[tid]) return tN + "'s claim was exposed";
  if (Object.values(Bn.contest).some(a => a.includes(tid))) return tN + "'s role claim doesn't line up with the other claim";
  if (flips > 0) return tN + ' flipped their story';
  if (heat >= 2) return heat + ' people are already on ' + tN;
  if (acc.length >= 2) return 'a few people called out ' + tN;
  if (acc[0] && P(acc[0].who)) return nm(P(acc[0].who)) + ' called out ' + tN;
  const spoke = Bn.nodes.filter(n => n.kind === 'chat' && n.who === tid && n.day >= G.round - 1).length, total = Bn.nodes.filter(n => n.kind === 'chat' && n.day >= G.round - 1).length;
  if (spoke === 0 && total > 6) return tN + ' has barely said anything';
  if ((m.grudge[tid] || 0) > .3) return tN + ' came after me earlier';
  return null;
}
function topSuspect(b, excl) {
  const m = M(b); let best = null, bv = -9;
  alivePl().forEach(p => { if (p.id === b.id || (excl && excl.includes(p.id)) || mate(b, p.id)) return; const v = m.sus[p.id] || 0; if (v > bv) { bv = v; best = p; } });
  return best ? { p: best, v: bv } : null;
}
const quietOne = excl => { const Bn = B(); const hs = alivePl().filter(p => !p.bot && p.id !== excl); let best = null, bn = 99; hs.forEach(p => { const c = Bn.nodes.filter(n => n.kind === 'chat' && n.who === p.id && n.day >= G.round - 1).length; if (c < bn) { bn = c; best = p; } }); return bn <= 1 ? best : null; };
const pressure = b => B().nodes.filter(n => n.kind === 'chat' && n.target === b.id && n.x && n.x.pol < 0 && n.day >= G.round - 1 && n.who !== b.id).length + heatOf(b.id);

/* ---------- SAY: compose in first person, then voice ---------- */
function fakeResult(b) {
  const m = M(b), done = (m.claim && m.claim.res) || [];
  const town = alivePl().filter(p => p.id !== b.id && !isM(p.role) && !done.some(r => r.tid === p.id));
  const mates = alivePl().filter(p => p.id !== b.id && isM(p.role) && !done.some(r => r.tid === p.id));
  const pressedMate = mates.find(p => pressure(p) >= 1);
  if (pressedMate && Math.random() < .6) return { tid: pressedMate.id, mafia: false };
  const s = town.sort((a, c) => (M(b).sus[c.id] || 0) - (M(b).sus[a.id] || 0))[0];
  return s ? { tid: s.id, mafia: true } : null;
}
function compose(b, ev) {
  const rec = ev.rec, spk = P(rec.spk), sN = spk ? nm(spk) : 'you', m = M(b), tr = T(b), mafia = isM(b.role), F = m.facts;
  const t0 = rec.t[0], tN = t0 ? ref(t0) : 'them', mine = rec.t.includes(b.id), angry = m.mood.anger > .5, topS = topSuspect(b, [rec.spk]);
  const why = id => { const r = reasonFor(b, id); return r ? ' ' + cap(r) + '.' : ''; };
  const out = [];
  const k = rec.k;
  if ((k === 'accuse' || k === 'push') && mine) {
    const vt = F.vote && P(F.vote.t) && F.vote.why ? ' I voted ' + ref(F.vote.t) + ' because ' + F.vote.why + '.' : '';
    if (m.claim) out.push("I already said I'm the " + m.claim.role + ', ' + sN + '. You are pushing the wrong person.');
    if (angry) out.push('Seriously, ' + sN + "? You're coming at me with nothing.");
    out.push(sN + ', why me? What did I actually do?', "I'm not mafia. What is that based on?", 'Me? That is a reach, ' + sN + '.' + vt);
    if (mafia && tr.bold > .5) out.push('Funny how fast you jumped on me, ' + sN + '.');
    if (topS && topS.v > .15) out.push('If you want a real suspect, look at ' + nm(topS.p) + '.' + why(topS.p.id));
  } else if (k === 'question') {
    if (rec.q === 'whyVote') {
      const f = F.vote || F.nom;
      if (f && P(f.t)) out.push('I ' + (F.vote ? 'voted ' : 'nominated ') + ref(f.t) + (f.why ? ' because ' + f.why + '.' : '. Just my read.'));
      else out.push("I haven't locked in yet. Still watching " + (topS ? nm(topS.p) : 'everyone') + '.');
    } else if (rec.q === 'whoSus') {
      if (topS && topS.v > .12) out.push(nm(topS.p) + ' for me.' + (why(topS.p.id) || ' Something feels off.'));
      else { const q = quietOne(rec.spk); out.push('No strong read yet.' + (q && q.id !== b.id ? ' ' + nm(q) + ' has been quiet though.' : '')); }
    } else if (rec.q === 'areYouMafia') {
      if (m.claim) out.push('No. I am the ' + m.claim.role + '.');
      else out.push('No, I am just town. ' + sN + ', are you?', mafia ? 'No. Why ask me? What is your read?' : 'No. I am on the same side as you.');
    } else if (rec.q === 'opinion' && t0) {
      const s = m.sus[t0] || 0;
      if (mafia && mate(b, t0)) out.push("I don't really see it with " + tN + '.');
      else if (s > .2) out.push('I think so, yeah.' + why(t0));
      else if (s < -.1) out.push('Not from what I have seen on ' + tN + '.');
      else out.push('Not sure yet on ' + tN + '.');
    } else out.push('Good question, ' + sN + '. I have no solid answer yet.');
  } else if (k === 'claim' || k === 'result') {
    const role = rec.claim;
    if (rec.res && rec.res.kind === 'inv' && rec.res.target === b.id) {
      out.push("That is false, " + sN + ". I'm not " + (rec.res.verdict === 'mafia' ? 'mafia' : 'who you say') + '.', 'Convenient. Why would I be mafia, ' + sN + '?');
    } else if (m.claim && m.claim.role === role && rec.spk !== b.id && ['detective', 'doctor', 'guard', 'oracle'].includes(role)) {
      const rb2 = (m.claim.res || []).filter(r => P(r.tid)).map(r => 'I checked ' + ref(r.tid) + ': ' + (r.mafia ? 'mafia' : 'clean') + '.').join(' ');
      out.push(sN + ' is lying. I am the ' + role + ', I already said so. ' + rb2, 'No, ' + sN + ". I'm the " + role + '. ' + rb2);
    } else if (!mafia && b.role === role && ['detective', 'doctor', 'guard', 'oracle'].includes(role)) {
      const rb = role === 'detective' ? m.results.filter(r => P(r.tid)).slice(-2).map(r => 'I checked ' + ref(r.tid) + ': ' + (r.mafia ? 'mafia' : 'clean') + '.').join(' ') : '';
      if (!m.claim) m.claim = { role, day: G.round };
      out.push(sN + ', that is a lie. I am the real ' + role + '. ' + (rb || 'Who did you check?'));
    } else if (mafia && ['detective', 'doctor', 'guard', 'oracle'].includes(role) && tr.bold > .5 && !m.claim && role === 'detective') {
      const r = fakeResult(b);
      if (r) { m.claim = { role: 'detective', res: [r], day: G.round }; out.push(sN + ' is lying. I am the real detective. I checked ' + ref(r.tid) + ', ' + (r.mafia ? "they're mafia." : "they're clean.")); }
    }
    if (!out.length) {
      if (rec.res && rec.res.verdict === 'mafia' && (m.sus[rec.res.target] || 0) > .1) out.push('That lines up with my read on ' + tN + '.');
      else if (rec.res) out.push(sN + ' says ' + tN + ' is ' + (rec.res.verdict === 'mafia' ? 'mafia' : 'clean') + '. How do we know you are really the ' + role + '?');
      else out.push(cap(role) + '? Prove it, ' + sN + '. Who did you check?', 'Okay, ' + sN + ' claims ' + role + '. We will see who flips.');
    }
  } else if (k === 'vouch' || k === 'protect') {
    if (mine) out.push('Thanks, ' + sN + '. I appreciate it.', 'Thank you. I am just trying to help town.');
    else if (mafia && mate(b, t0)) out.push("Yeah, I don't see anything on " + tN + ' either.');
    else if (rec.str >= .9) out.push(sN + ', you are guaranteeing ' + tN + '? Careful, if ' + tN + ' flips that falls on you.');
    else if ((m.sus[t0] || 0) < -.1) out.push('I am leaning that way on ' + tN + ' too.');
    else out.push('You are sure about ' + tN + ', ' + sN + '? What makes you say that?');
  } else if (k === 'accuse' || k === 'push') {
    if (mafia && mate(b, t0)) {
      const d = m.defs[G.round] || 0;
      if (d < 2) { m.defs[G.round] = d + 1; out.push('Why ' + tN + ' though? What did they actually do?', "I don't buy it on " + tN + ', ' + sN + '.'); }
    } else if ((m.sus[t0] || 0) > .15) out.push(tN + ' is on my list too.' + why(t0));
    else if ((m.sus[t0] || 0) < -.1) out.push("I don't see it with " + tN + ', ' + sN + '. What is the evidence?');
    else out.push('Why ' + tN + '? What did I miss?');
  } else if (k === 'self') {
    if ((m.sus[rec.spk] || 0) > .2) out.push('That is what everyone says, ' + sN + '.'); else out.push('Okay. Your votes will tell us.');
  } else out.push('Fair point.', 'Hmm.', 'Could be.');
  return out.filter(Boolean);
}
function voice(b, t) {
  const tr = T(b), m = M(b); let s = t;
  if (m.mood.anger > .55 && Math.random() < .5) s = pick(['Look, ', 'Come on, ']) + s.charAt(0).toLowerCase() + s.slice(1);
  if (tr.terse && s.length > 60 && Math.random() < .55) s = s.split(/(?<=[.?!])\s+/)[0];
  if (tr.slang) s = s.replace(/\bbecause\b/g, 'cuz').replace(/\bI think\b/g, 'i think').replace(/\bto be honest\b/gi, 'tbh');
  if (tr.lower) { s = s.replace(/\.$/, ''); const nmWords = new Set(G.players.map(p => nm(p))); const first = s.split(' ')[0].replace(/[^A-Za-z]/g, ''); if (!nmWords.has(first)) s = s.charAt(0).toLowerCase() + s.slice(1); }
  if (tr.typo) s = s.split(' ').map(w => (w.length >= 5 && /^[a-z]+$/.test(w) && Math.random() < tr.typo) ? w.slice(0, 2) + w[3] + w[2] + w.slice(4) : w).join(' ');
  if (tr.emoji && Math.random() < tr.emoji) s += pick([' 😭', ' 👀', ' 😅', ' 🤔']);
  return s.trim().slice(0, 120);
}
function finalize(b, cands) {
  const m = M(b), own = nm(b), re = new RegExp('\\b' + own.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
  const norm = x => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  let list = cands.filter(c => !re.test(c));           // a bot never names itself
  if (!list.length) list = cands.map(c => c.replace(re, 'I'));
  const fresh = list.filter(c => !m.lines.includes(norm(voice(b, c)).slice(0, 40)));
  const base = pick(fresh.length ? fresh : list); if (!base) return null;
  const text = voice(b, base);
  m.lines.push(norm(text).slice(0, 40)); if (m.lines.length > 10) m.lines.shift();
  return text;
}
function schedule(b, text, ev) {
  const Bn = B(), m = M(b), ph = G.phase, round = G.round;
  m.busy = true; Bn.lastSay = Date.now();
  const delay = (1300 + rnd(0, 2600) + Math.min(80, text.length) * 40) / pace() * (1 - .25 * m.mood.anx);
  setTimeout(() => {
    m.busy = false;
    try {
      if (!G || G.brain !== Bn || !b.alive || b.gone || G.phase !== ph || G.round !== round || !DAYISH.includes(G.phase)) return;
      Bn.depth = ev ? ev.depth + 1 : 0;
      act(b, { t: 'chat', text });
    } finally { Bn.depth = 0; }
  }, delay);
}

/* ---------- role playbooks ---------- */
function playDetective(b) {
  const m = M(b), tr = T(b), res = m.results.filter(r => P(r.tid)); if (!res.length) return null;
  const liveMaf = res.filter(r => r.mafia && P(r.tid).alive);
  if (!m.claim) {
    const pressed = pressure(b) >= 2, many = res.length >= 2 && G.round >= 2 + Math.round(tr.patience * 2);
    if (!(liveMaf.length || pressed || many)) return null;
    const bits = res.filter(r => P(r.tid).alive || r.mafia).slice(-2).map(r => 'I checked ' + ref(r.tid) + ': ' + (r.mafia ? 'mafia' : 'clean') + '.');
    m.claim = { role: 'detective', day: G.round };
    return "I'm the detective. " + bits.join(' ') + (liveMaf[0] ? ' Trust me, vote ' + ref(liveMaf[0].tid) + '.' : '');
  }
  if (liveMaf[0] && (m.pushes[G.round] || 0) < 2 && Math.random() < .5) { m.pushes[G.round] = (m.pushes[G.round] || 0) + 1; return 'Reminder: I checked ' + ref(liveMaf[0].tid) + " and they're mafia. Vote " + ref(liveMaf[0].tid) + '.'; }
  return null;
}
function playHealer(b) {
  const m = M(b), saved = m.results.filter(r => r.save && P(r.tid))[0];
  if (!m.claim && saved && pressure(b) >= 2) { m.claim = { role: b.role, day: G.round }; return "I'm the " + b.role + '. I saved ' + ref(saved.tid) + ' last night.'; }
  return null;
}
function playMafia(b) {
  const m = M(b), tr = T(b), p = pressure(b), mates = alivePl().filter(x => x.id !== b.id && isM(x.role));
  const Bn = B();
  if (!m.claim && p >= 2 && Math.random() < .3 + .5 * tr.bold) {
    const detClaimed = Object.keys(Bn.claims).some(id => id !== b.id && Bn.claims[id].role === 'detective' && P(id) && P(id).alive);
    if (!detClaimed && G.opts.detective !== false && Math.random() < .55) {
      const r = fakeResult(b);
      if (r) { m.claim = { role: 'detective', res: [r], day: G.round }; return "I'm the detective. I checked " + ref(r.tid) + ': ' + (r.mafia ? 'mafia' : 'clean') + '.' + (r.mafia ? ' Trust me, vote ' + ref(r.tid) + '.' : ''); }
    }
    m.claim = { role: 'civilian', day: G.round }; return "I'm just a civilian. Check my votes, I have been trying to help town.";
  }
  if (!m.bus && mates.length && heatOf(b.id) >= 2 && Math.random() > tr.loyal * .9 && Math.random() < .3) {
    const mt = mates.sort((a, c) => pressure(c) - pressure(a))[0]; m.bus = 1;
    return 'Honestly ' + nm(mt) + ' has been awfully quiet. I would look at them.';
  }
  return null;
}
function proactive() {
  const Bn = B(), now = Date.now();
  if (!['discussion', 'defense', 'nomination', 'day'].includes(G.phase)) return;
  for (const b of G.players) {
    if (!b.bot || !b.alive || b.gone) continue;
    const m = M(b); if (m.busy || now - m.pbAt < 18000 || Math.random() > .12 * pace()) continue;
    const line = isM(b.role) ? playMafia(b) : b.role === 'detective' ? playDetective(b) : (b.role === 'doctor' || b.role === 'guard') ? playHealer(b) : null;
    if (line) { m.pbAt = now; const t = finalize(b, [line]); if (t) schedule(b, t, null); return; }
  }
}
function spont(b, others) {
  const tN = topSuspect(b); const m = M(b);
  if (tN && tN.v > .15) { const r = reasonFor(b, tN.p.id); return finalize(b, ['I keep coming back to ' + nm(tN.p) + '.' + (r ? ' ' + cap(r) + '.' : ''), nm(tN.p) + ' is my main read right now.' + (r ? ' ' + cap(r) + '.' : '')]); }
  const q = quietOne(); if (q && q.id !== b.id && Math.random() < .5) return finalize(b, [nm(q) + ", you've been quiet. What is your read?"]);
  return null;
}

/* ---------- reply routing: players first, the named bot must answer ---------- */
function planReply(ev) {
  const Bn = B(), now = Date.now(), spk = P(ev.sp);
  if (!spk || !spk.alive) { ev.done = true; return false; }
  const bots = G.players.filter(p => p.bot && p.alive && !p.gone && p.id !== ev.sp);
  if (ev.todo === undefined) ev.todo = ev.rec.addr.slice(0, 2);
  const addrAll = bots.filter(x => ev.todo.includes(x.id));
  if (!addrAll.length) ev.todo = [];
  if (ev.react === undefined) {
    const base = ev.human ? .6 : .22, quiet = ['general', 'agree', 'disagree', 'self'].includes(ev.rec.k) ? .4 : 1;
    ev.react = addrAll.length ? true : (ev.depth < 2 && Math.random() < base * quiet * Math.min(1.4, pace()));
  }
  if (!ev.react) { ev.done = true; return false; }
  let resp = null;
  if (addrAll.length) { resp = addrAll.find(x => !M(x).busy); if (!resp) return false; ev.todo = ev.todo.filter(id => id !== resp.id); }
  else {
    if (now - Bn.lastSay < 6000) return false;
    const cands = bots.filter(x => !M(x).busy && now - (M(x).pbAt || 0) > 4000);
    if (!cands.length) return false;
    const tg = ev.rec.t[0];
    const wts = cands.map(x => { const m = M(x); let w = 1 + Math.abs(m.sus[tg] || 0) * 2 + T(x).talk; if (isM(x.role) && tg && mate(x, tg)) w += 2; return w; });
    let r = Math.random() * wts.reduce((a, c) => a + c, 0), i = 0; while (i < wts.length - 1 && (r -= wts[i]) > 0) i++;
    resp = cands[i];
  }
  const cands = compose(resp, ev);
  const text = cands.length ? finalize(resp, cands) : null;
  ev.done = !ev.todo.length;
  if (!text) return false;
  schedule(resp, text, ev);
  return true;
}
function brainTick() {
  if (!G || !G.testMode || G.botsPaused) return;
  if (G.phase === 'lobby' || G.phase === 'over') return;
  const Bn = B(); phaseHook();
  if (!DAYISH.includes(G.phase)) return;
  const now = Date.now();
  Bn.q = Bn.q.filter(e => !e.done && now - e.at < 120000);
  Bn.q.slice().sort((a, c) => (c.human - a.human) || (a.at - c.at)).some(planReply);
  proactive();
}

/* ---------- install hooks without touching the old code ---------- */
const guard = (fn, name) => function () { try { return fn.apply(this, arguments); } catch (e) { console.warn('[botbrain]', name, e); } };
const _run = W.runBots, _boc = W.botObserveChat, _bs = W.botScore, _bcl = W.botChatLine, _tl = W.tl, _act = W.act;
W.runBots = function () { guard(brainTick, 'tick')(); return _run.apply(this, arguments); };
W.botObserveChat = function (speaker, message) {
  const r = _boc.apply(this, arguments);
  try {
    if (G && G.testMode) {
      const ev = (G.botTalkEvents || [])[(G.botTalkEvents || []).length - 1];
      if (ev && ev.speakerId === speaker.id && !ev.used) ev.used = true;   // the old template replies are retired; the brain answers instead
      brainHear(speaker, message);
    }
  } catch (e) { console.warn('[botbrain] hear', e); }
  return r;
};
W.botScore = function (b, id) {
  let s = _bs.apply(this, arguments);
  try {
    const m = G && G.brain && G.brain.minds[b.id];
    if (m) {
      s += (m.sus[id] || 0) * 30 + (m.grudge[id] || 0) * 10;
      const cl = G.brain.claims[id];
      if (isM(b.role) && cl && ['detective', 'doctor', 'guard', 'oracle'].includes(cl.role)) s += 14;   // Mafia hunts claimed power roles
    }
  } catch (e) {}
  return s;
};
W.botChatLine = function (b, others) { try { if (G && G.testMode) { const t = spont(b, others); if (t) return t; } } catch (e) { console.warn('[botbrain] spont', e); } return _bcl.apply(this, arguments); };
W.tl = function (e) { try { if (G && G.testMode && e) brainTL(e); } catch (x) { console.warn('[botbrain] tl', x); } return _tl.apply(this, arguments); };
W.act = function (p, d) { const r = _act.apply(this, arguments); try { if (G && G.testMode && p && d) brainAct(p, d); } catch (x) { console.warn('[botbrain] act', x); } return r; };

/* ---------- console helpers ---------- */
W.__botParse = (text, who) => { const s = (who && G.players.find(p => nm(p).toLowerCase() === String(who).toLowerCase())) || G.players[0]; const r = parse(s, text); return r; };
W.__botWhy = (bot, player) => { const b = G.players.find(p => nm(p).toLowerCase() === String(bot).toLowerCase()), t = G.players.find(p => nm(p).toLowerCase() === String(player).toLowerCase()); if (!b || !t) return 'unknown name'; const m = M(b); return { sus: m.sus[t.id] || 0, trust: m.trust[t.id] || 0, grudge: m.grudge[t.id] || 0, mood: m.mood, reason: reasonFor(b, t.id), memories: recall(b, t.id, 5).map(r => (r.unsure ? '(unsure) ' : '') + r.n.kind + ' d' + r.n.day + ' ' + r.n.text) }; };
W.__botKey = bot => { const b = G.players.find(p => nm(p).toLowerCase() === String(bot).toLowerCase()); return b ? { role: b.role, mafiaTeam: isM(b.role), ghost: !b.alive, traits: T(b) } : 'unknown'; };
W.__botCanSee = (bot, nodeId) => { const b = G.players.find(p => nm(p).toLowerCase() === String(bot).toLowerCase()), n = B().nodes.find(x => x.id === nodeId); return !!(b && n && sees(b, n)); };
W.__botBrain = { parse, compose, recall, reasonFor, canOpen, sees, reveal, brainTL, brainHear, planReply, B, M, T, playMafia, playDetective, addNode };
})();
