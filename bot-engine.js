/* Mafia Bot Engine — Step 5: extracted bot runtime. */
(function(W){
'use strict';
if(W.BotEngine&&W.BotEngine.version>=2)return;
let runtimeApi=null;
function installRuntime(ctx){
 if(!ctx||typeof ctx.getGame!=='function')throw new Error('BotEngine requires a game context');
 let G=null;function sync(){G=ctx.getGame();}
 const isM=ctx.isM,isVamp=ctx.isVamp,publicName=ctx.publicName,act=ctx.act,
 needsAct=ctx.needsAct,isSilenced=ctx.isSilenced,push=ctx.push,tl=ctx.tl;
/* --- TEST MODE BOTS --- */
const BOT_TALK = [n => `${n} is my main suspect.`, n => `Their story doesn't add up, especially ${n}.`, n => `I'd like to hear ${n}'s explanation.`, n => `I have no solid read yet.`, n => `Let's focus on the evidence.`];
function botMaySpeak(b, chance) {
  const now = Date.now();
  if (Math.random() >= chance) return false;
  if (now - (G.botChatAt || 0) < 9000) return false; // one bot message across all chats every 9 seconds
  if (now - (b.botChatAt || 0) < 30000) return false; // each bot gets at least 30 seconds between messages
  G.botChatAt = now;
  b.botChatAt = now;
  return true;
}
const BOT_STYLES = ['aggressive','analytical','follower','independent','defensive','quiet','manipulative'];
function botMind(b) {
  G.botMind = G.botMind || {};
  const m = G.botMind[b.id] || (G.botMind[b.id] = {scores:{}, lastStance:{}, trust:{}, claims:{}, seen:0});
  m.anger = m.anger || {};
  return m;
}
function botScore(b, id) {
  const m = botMind(b), p = G.players.find(x => x.id === id);
  if (!p) return -999;
  const heat = Object.values(G.nominations || {}).filter(x => x === id).length;
  const trust = m.trust[id] || 0;
  const score = (m.scores[id] || 0) - trust + Math.min(12, heat * 3);
  return score;
}
function botObserveChat(speaker, message) {
  const raw = String(message || '').trim(), text = raw.toLowerCase();
  const clean = text.replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const has = re => re.test(clean);
  // Match whole names so "Ann" does not accidentally match "Joanne".
  const targets = G.players.filter(x => {
    if (!x.alive || x.id === speaker.id) return false;
    const name = publicName(x).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    return name && (' ' + clean + ' ').includes(' ' + name + ' ');
  });
  const negatesSus = has(/\b(not|isnt|isn't|never|no)\s+(sus|sussy|suspicious|mafia|lying)\b/);
  const defends = has(/\b(trust|innocent|safe|protect|defend|not mafia|isnt mafia|isn't mafia|leave .+ alone|dont vote|don't vote|not sus|not sussy)\b/) || (targets.length > 0 && has(/^not\s+/));
  const accuses = !negatesSus && has(/\b(sus|sussy|suspicious|suspect|mafia|lying|liar|vote|voting|accuse|fake|shady|sketchy|kill them|its|it's|hes|he's|thats|that's)\b|\bdoesnt add up\b|\bdoesn't add up\b|\bnot buying\b|\bnot trust\b/) || (targets.length > 0 && has(/^nah\s+/));
  const questions = has(/\b(why|who|what|how|explain|evidence|proof|reason|where|when)\b/) || raw.includes('?');
  const quickReaction = has(/\b(nah|no way|bro|bruh|fr|real|cap|agree|same|exactly|hmm)\b/);
  const stance = defends ? 'defend' : accuses ? 'accuse' : questions ? 'question' : 'general';
  // Every public message becomes a conversation event. A single bot may answer it;
  // replies can spark one more exchange, but the chain is deliberately capped.
  if (['discussion','defense','day','nomination','retrial'].includes(G.phase)) {
    G.botTalkEvents = G.botTalkEvents || [];
    G.botTalkEvents.push({id:(G.botTalkSeq=(G.botTalkSeq||0)+1), speakerId:speaker.id, text:raw, targetIds:targets.map(x=>x.id), stance, depth:G.botReplyDepth||0, used:false, at:Date.now()});
    if (G.botTalkEvents.length > 20) G.botTalkEvents.shift();
  }
  if (!targets.length || (!accuses && !defends && !questions && !quickReaction)) return;
  G.players.filter(x => x.bot || (G.autoHost && x === G.players[0])).forEach(b => {
    if (!b.alive || b.id === speaker.id) return;
    const m = botMind(b);
    targets.forEach(t => {
      const stanceKey = speaker.id + ':' + t.id;
      const old = m.lastStance[stanceKey];
      // A player who flips from accusing to defending (or vice versa) without
      // new evidence becomes more suspicious to this individual bot.
      if (old && old !== stance && old !== 'question' && stance !== 'question') {
        m.scores[speaker.id] = Math.min(60, (m.scores[speaker.id] || 0) + 7);
        m.trust[speaker.id] = Math.max(-20, (m.trust[speaker.id] || 0) - 3);
      }
      m.lastStance[stanceKey] = stance;
      m.claims[stanceKey] = {stance, text:raw.slice(0,120), at:Date.now()};
      if (accuses) {
        m.scores[t.id] = Math.max(-25, Math.min(60, (m.scores[t.id] || 0) + (b.botStyle === 'analytical' ? 5 : 3)));
        // Repeated public accusations make the person being targeted visibly angrier.
        if (t.id === b.id) m.anger[speaker.id] = Math.min(6, (m.anger[speaker.id] || 0) + 1);
        // Mafia bots remember who publicly puts pressure on their teammates.
        if (isM(b.role) && isM(t.role)) m.scores[speaker.id] = Math.min(60, (m.scores[speaker.id] || 0) + 4);
      }
      if (defends) {
        m.scores[t.id] = Math.max(-25, (m.scores[t.id] || 0) - 2);
        m.trust[speaker.id] = Math.min(20, (m.trust[speaker.id] || 0) + 2);
      }
      if (questions) m.trust[speaker.id] = Math.min(20, (m.trust[speaker.id] || 0) + 1);
      m.seen = (m.seen || 0) + 1;
    });
  });
}
function botReplyLine(b, event) {
  const speaker = G.players.find(x => x.id === event.speakerId);
  const target = event.targetIds.map(id => G.players.find(x => x.id === id && x.alive)).find(Boolean);
  const who = speaker ? publicName(speaker) : 'them';
  const name = target ? publicName(target) : '';
  const pick = a => a[Math.floor(Math.random()*a.length)];
  const anger = botMind(b).anger[event.speakerId] || 0;
  if (event.stance === 'accuse' && event.targetIds.includes(b.id)) {
    if (anger >= 4) return pick(['Are you seriously still accusing me? Get some actual evidence.','You keep throwing my name around like that proves something. It DOESN’T.','Enough. Make a real case or stop targeting me.','You have said this three times. Are you trying to cover for yourself?']);
    if (anger >= 2) return pick(['Again with me? You got anything besides my name?','You keep coming at me. Explain what I actually did.','Stop repeating the same accusation and bring proof.','You are getting real comfortable blaming me for nothing.']);
    if (anger >= 1) return pick(['Why are you pointing at me? Explain that.','Hold on, why am I suddenly your target?','That accusation is weak. Say what you actually saw.']);
  }
  if (event.stance === 'accuse' && name) {
    if (b.botStyle === 'follower') return pick(['Yeah, '+name+' is sus.','I was getting weird vibes from '+name+' too.','I can see why '+who+' said that.']);
    if (b.botStyle === 'independent' || b.botStyle === 'defensive') return pick(['Wait, why '+name+' though?','Not voting '+name+' just because.','Could be, but what did '+name+' actually do?']);
    return pick([name+' sus? 👀','Hold up, '+name+' needs to explain that.','Why '+name+'? What did I miss?','I was side-eyeing '+name+' too.']);
  }
  if (event.stance === 'defend' && name) return pick(['You trust '+name+' that much?','Maybe, but I am not clearing '+name+' yet.','Fair, '+name+' could be clean.']);
  if (event.stance === 'question' && name) return pick(['Yeah, what about '+name+'?','I want to hear '+name+' answer that.','Why are we looking at '+name+'?']);
  if (event.stance === 'question') return pick(['Good question tbh.','Who knows? Someone answer that.','Yeah, I was wondering too.']);
  return pick(['fr 😭','Wait what?','I see what you mean.','Anyone else think so?','Hmm, interesting.']);
}
function botBestTarget(b, pool) {
  if (!pool.length) return null;
  const style = b.botStyle || 'analytical';
  const ranked = pool.map(p => {
    let score = botScore(b, p.id);
    if (style === 'aggressive') score += Math.random() * 10;
    else if (style === 'analytical') score += Math.random() * 2;
    else score += Math.random() * 7;
    if (style === 'follower') score += Math.min(10, Object.values(G.nominations || {}).filter(x => x === p.id).length * 3);
    if (style === 'independent') score -= Math.min(8, Object.values(G.nominations || {}).filter(x => x === p.id).length * 2);
    return {p, score};
  }).sort((a,b) => b.score - a.score);
  const best = ranked[0];
  if (style === 'quiet' && best.score < 12 && Math.random() < 0.55) return null;
  if (style === 'independent' && best.score < 10 && Math.random() < 0.45) return pool[Math.floor(Math.random()*pool.length)];
  return best.p;
}
function botChatLine(b, others) {
  const ranked = others.map(p => ({p, score:botScore(b,p.id)})).sort((a,b) => b.score-a.score);
  const target = ranked[0];
  const style = b.botStyle || 'analytical';
  if (!target || target.score < 5) return ['I am not convinced by anyone yet.','Can we hear from the quieter players?','I want to see how people vote before deciding.','Something about this discussion feels off.'][Math.floor(Math.random()*4)];
  const n = publicName(target.p);
  const choices = style === 'aggressive'
    ? [n + ' is looking very suspicious to me.','I think we should put pressure on ' + n + '.','I want ' + n + ' questioned before we vote.']
    : style === 'follower'
    ? ['I can see the case against ' + n + '.','I am leaning towards the same suspicion about ' + n + '.','What others said about ' + n + ' makes sense.']
    : style === 'independent'
    ? ['I am not automatically following the crowd on ' + n + '.','I want actual evidence against ' + n + ', not just votes.','Why is everyone settling on ' + n + '?']
    : style === 'defensive'
    ? ['Before we settle on ' + n + ', can someone explain the evidence?','I am not ready to pile onto ' + n + '.','There may be more to this than ' + n + '.']
    : ['I noticed the suspicion around ' + n + '.','Can ' + n + ' explain that vote?','I am keeping ' + n + ' in mind, but I could be wrong.'];
  return choices[Math.floor(Math.random()*choices.length)];
}
function botNewRoleAction(b) {
  if (!b || b.gone || !b.alive || (!b.bot && !(G.autoHost && b === G.players[0]))) return false;
  const mind = botMind(b), alive = G.players.filter(x => x.alive && x.id !== b.id);
  const ranked = pool => pool.map(p => ({p, score:botScore(b,p.id)})).sort((a,c)=>c.score-a.score);
  if (G.phase === 'auction') {
    if (b.role === 'hitman') {
      if (!G.hitmanEmployer) {
        const mafia = G.players.filter(x=>x.alive&&isM(x.role)).length;
        const vampires = G.players.filter(x=>x.alive&&isVamp(x.role)).length;
        const town = G.players.filter(x=>x.alive&&!isM(x.role)&&!isVamp(x.role)).length;
        act(b,{t:'hitmanHire',side:mafia > town + vampires ? 'Mafia' : 'Civilians'});
      }
    } else {
      const side = isM(b.role) ? 'Mafia' : 'Civilians';
      const bids = G.hitmanBids && G.hitmanBids[side] || {};
      if (!(b.id in bids)) {
        const opposing = G.players.filter(x=>x.alive&&(isM(x.role)!==isM(b.role))).length;
        const own = G.players.filter(x=>x.alive&&(isM(x.role)===isM(b.role))).length;
        act(b,{t:'hitmanBid',amount:Math.max(5,Math.min(24,own < opposing ? 18 : 9))});
      }
    }
    return true;
  }
  if (G.phase === 'discussion' && b.role === 'chef' && G.chefPoisonedRound !== G.round) {
    const candidates = alive.filter(p=>!(G.poisoned||{})[p.id]&&!isVamp(p.role)&&p.role!=='jester'&&p.role!=='chef'&&(!G.chefSide[b.id]||(isM(p.role)?'Civilians':'Mafia')===G.chefSide[b.id]));
    const choice = ranked(candidates)[0];
    if (choice && choice.score >= 5 && Math.random() < 0.82) act(b,{t:'chefPoison',target:choice.p.id});
    else act(b,{t:'chefPoison',target:'skip'});
    return true;
  }
  if (G.phase === 'night' && b.role === 'scapegoat' && needsAct(b) && !(b.id in G.acts)) {
    const eligible = G.players.filter(p=>!p.alive&&!p.gone&&p.role&&p.role!=='civilian'&&!G.players.some(x=>x.alive&&x.role===p.role));
    const priority = {doctor:10,detective:9,mafia:8,guard:7,oracle:6,shapeshifter:5,hitman:4,granny:3,mayor:3,judge:3,rebel:2,jester:1};
    eligible.sort((a,c)=>(priority[c.role]||0)-(priority[a.role]||0));
    const choice = eligible[0]; act(b,{t:'scapegoat',target:choice?choice.id:'skip'});
    mind.scapegoatLastChoice = choice ? choice.id : null; return true;
  }
  if (G.phase === 'night' && b.role === 'vampirelord' && needsAct(b) && !(b.id in G.acts)) {
    const previous = b.vampProgress && G.players.find(p=>p.id===b.vampProgress.id&&p.alive&&!isVamp(p.role));
    const choice = previous || ranked(alive.filter(p=>!isVamp(p.role)))[0]?.p;
    if (choice) act(b,{t:'vampire',target:choice.id});
    return true;
  }
  if (G.phase === 'night' && b.role === 'hitman' && b.hitmanTown && needsAct(b) && !(b.id in G.acts)) {
    const candidates = alive.filter(p=>!isM(p.role)&&!isVamp(p.role));
    const choice = candidates.slice().sort((a,c)=>botScore(b,a.id)-botScore(b,c.id))[0];
    if (choice) act(b,{t:'act',target:choice.id});
    return true;
  }
  return false;
}
function runBots() {
  if (G.botsPaused || G.phase === 'lobby' || G.phase === 'over') return;
  runGhostBots();
  const P = {slow: 0.08, normal: 0.3, fast: 0.9}[G.botSpeed || 'normal'];   // chance per 0.5s that an idle bot acts
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const heat = id => Object.values(G.nominations || {}).filter(t => t === id).length;
  // React to recent public chat before making unrelated speeches. One reply per
  // message, with a short maximum chain so bots feel social without flooding chat.
  const event = (G.botTalkEvents || []).find(e => !e.used && e.depth < 2 && Date.now() - e.at < 45000);
  if (event && ['discussion','defense','day','nomination','retrial'].includes(G.phase)) {
    const pool = G.players.filter(x => (x.bot || (G.autoHost && x === G.players[0])) && x.alive && x.id !== event.speakerId && !x.gone && Date.now() - (x.botChatAt || 0) > 12000);
    if (pool.length) {
      const responder = pool.sort((a,b) =>
        (Number(event.targetIds.includes(b.id))-Number(event.targetIds.includes(a.id))) ||
        (botScore(b,event.speakerId)-botScore(a,event.speakerId)
      ))[0];
      if (botMaySpeak(responder, 1)) {
        event.used = true;
        G.botReplyDepth = event.depth + 1;
        try { act(responder, {t:'chat', text:botReplyLine(responder,event)}); }
        finally { G.botReplyDepth = 0; }
        return;
      }
    } else event.used = true;
  }
  (G.spectators || []).filter(sp => sp.bot).forEach(sp => {
    if (botMaySpeak(sp, P * 0.012)) { G.spec = G.spec || []; G.spec.push(sp.name + ': ' + pick(['Interesting vote.','That claim needs checking.','I am still watching the votes.'])); if (G.spec.length > 50) G.spec.shift(); push(); }
  });
  const actors = G.players.filter(b => (b.bot || (G.autoHost && b === G.players[0])) && !b.gone);
  for (const b of actors) {
    if (!G || G.phase === 'lobby' || G.phase === 'over') return;
    if (botNewRoleAction(b)) continue;
    // Critical role decisions must never depend on the random bot-speed roll.
    // These phases have their own deadlines and should be answered on the next
    // 500ms host tick, even when bot speed is set to Slow.
    const urgentDecision =
      (G.phase === 'shapeshift' && b.id === G.ssId) ||
      (G.phase === 'judge' && b.id === G.judgeId) ||
      (G.phase === 'rebel' && b.id === G.rebelId) ||
      (G.phase === 'retrial' && b.alive && !(b.id in G.votes) && !isSilenced(b.id));
    if (!urgentDecision && Math.random() > P) continue;
    const others = G.players.filter(x => x.alive && x !== b);
    const teamFilter = isVamp(b.role) ? others.filter(x=>!isVamp(x.role)) : isM(b.role) ? (others.filter(x=>!isM(x.role)).length ? others.filter(x=>!isM(x.role)) : others) : others;
    const foes = teamFilter;   // Mafia bots never turn on their own team
    const dayish = ['discussion','nomination','defense','day','retrial'].includes(G.phase);
    if (!b.alive) {   // dead bots behave like ghosts
      if (dayish && others.length) {
        if (!isM(b.role) && !(G.ghostVotes || {})[b.id] && Math.random() < 0.5) act(b, {t:'ghostVote', target: pick(others).id});
        else if (botMaySpeak(b, P * 0.012)) act(b, {t:'ghost', text: pick(BOT_TALK)(publicName(pick(others)))});
      }
      continue;
    }
    if (!others.length) continue;
    if (G.phase === 'night') {
      if (!G || G.phase !== 'night' || !needsAct(b) || (b.id in G.acts)) continue;
      if (isM(b.role)) {
        // A Mafia bot's private proposal and its actual night vote are the SAME target.
        // Each living Mafia bot proposes once, so chat shows the votes that resolveNight counts.
        const targets = others.filter(x => !isM(x.role));
        if (targets.length) {
          // Prefer removing players who have built the strongest public case
          // against Mafia, while retaining a little unpredictability.
          const threat = botBestTarget(b, targets);
          const target = threat && Math.random() < 0.78 ? threat : pick(targets);
          act(b, {t:'maf', text:'I vote to kill ' + publicName(target) + '.'});
          act(b, {t:'act', target:target.id});
        } else act(b, {t:'act', target:pick(others).id});
        continue;
      }
      if (b.role === 'oracle') {
        if (others.length >= 2 && Math.random() < 0.5) { const a = pick(others); act(b, {t:'oracle', a: a.id, b: pick(others.filter(x => x !== a)).id}); }
        else act(b, {t:'oraclePass'});
        continue;
      }
      let pool = others;
      if (isM(b.role)) pool = others.filter(x => !isM(x.role));
      if (b.role === 'doctor') pool = G.opts.doctorSelf === false ? others : G.players.filter(x => x.alive);
      if (pool.length) act(b, {t:'act', target: pick(pool).id});
    } else if (G.phase === 'discussion' || G.phase === 'defense') {
      if (botMaySpeak(b, P * (b.botStyle === 'quiet' ? 0.035 : 0.085))) act(b, {t:'chat', text: botChatLine(b, others)});
    } else if (G.phase === 'nomination') {
      if (!(b.id in G.nominations)) {
        const choice = botBestTarget(b, foes);
        const followChance = b.botStyle === 'follower' ? 0.78 : b.botStyle === 'independent' ? 0.18 : 0.42;
        const hot = foes.filter(x => heat(x.id) > 0).sort((x, y) => heat(y.id) - heat(x.id))[0];
        const target = hot && Math.random() < followChance ? hot : choice;
        act(b, {t:'nominate', target: !target || Math.random() < (b.botStyle === 'quiet' ? 0.42 : 0.16) ? 'skip' : target.id});
      }
    } else if (G.phase === 'day') {
      if (!(b.id in G.votes) && !isSilenced(b.id)) {
        let pool = G.candidates && G.candidates.length ? G.candidates.filter(id => id !== b.id) : others.map(x => x.id);
        if (isM(b.role) || isVamp(b.role)) { const safe = pool.filter(id => { const q = G.players.find(x => x.id === id); return q && (isVamp(b.role) ? !isVamp(q.role) : !isM(q.role)); }); pool = safe; }   // Mafia bots skip rather than vote a teammate
        const eligible = pool.map(id => G.players.find(x => x.id === id)).filter(Boolean);
        const choice = botBestTarget(b, eligible);
        const hot = eligible.slice().sort((x, y) => heat(y.id) - heat(x.id))[0];
        const followChance = b.botStyle === 'follower' ? 0.78 : b.botStyle === 'independent' ? 0.12 : 0.38;
        const target = hot && heat(hot.id) > 0 && Math.random() < followChance ? hot : choice;
        act(b, {t:'vote', target: (!target || Math.random() < (b.botStyle === 'quiet' ? 0.3 : 0.12)) ? 'skip' : target.id});
      }
    } else if (G.phase === 'retrial') {
      if (!(b.id in G.votes) && !isSilenced(b.id)) {
        let pool = (G.tieIds || []).filter(id => id !== b.id);
        if (isM(b.role) || isVamp(b.role)) { const safe = pool.filter(id => { const q = G.players.find(x => x.id === id); return q && (isVamp(b.role) ? !isVamp(q.role) : !isM(q.role)); }); if (safe.length) pool = safe; }
        if (pool.length) { const eligible = pool.map(id => G.players.find(x => x.id === id)).filter(Boolean); const choice = botBestTarget(b, eligible); act(b, {t:'vote', target: choice ? choice.id : pick(pool)}); }
      }
    } else if (G.phase === 'judge' && b.id === G.judgeId) act(b, {t:'judge', call: Math.random() < 0.5});
    else if (G.phase === 'rebel' && b.id === G.rebelId) act(b, {t:'rebel', refuse: Math.random() < 0.5});
    else if (G.phase === 'shapeshift' && b.id === G.ssId) {
      const t = pick(G.players.filter(x => x.alive && isM(x.role) && x.id !== b.id));
      if (t) act(b, {t:'shapeshift', target: t.id});
    }
  }
}

function botKnowledgeMap(bot) {
  if (!bot.knowledge || typeof bot.knowledge !== 'object') bot.knowledge = {};
  const k = bot.knowledge;
  k.keys = k.keys || {};
  k.public = k.public || {chat:[]};
  k.private = k.private || {};
  k.mafia = k.mafia || {chat:[], members:[]};
  k.ghost = k.ghost || {chat:[], grudges:[]};
  k.keys.publicChat = true;
  k.keys.ownRole = !!bot.role;
  k.private.role = bot.role || null;
  k.private.alive = !!bot.alive;
  k.public.chat = (G.chat || []).slice(-50);
  if (bot.alive && isM(bot.role)) {
    k.keys.mafiaChat = true;
    k.mafia.chat = (G.maf || []).slice(-50);
    k.mafia.members = G.players.filter(p => p.alive && isM(p.role)).map(p => p.id);
  } else if (!bot.alive && bot.role && !isM(bot.role)) {
    k.keys.mafiaChat = G.opts.ghostMafia !== false;
    k.keys.ghostChat = true;
    if (!k.keys.mafiaChat) { k.mafia.chat = []; k.mafia.members = []; }
    k.ghost.chat = (G.ghost || []).slice(-50);
  } else {
    k.keys.mafiaChat = false;
    k.keys.ghostChat = !bot.alive && !!bot.role;
    k.mafia.chat = [];
    k.mafia.members = [];
    k.ghost.chat = k.keys.ghostChat ? (G.ghost || []).slice(-50) : [];
  }
  k.updatedAt = Date.now();
  return k;
}

function runGhostBots() {
  if (!G || G.phase === 'lobby' || G.phase === 'over') return;
  const botPlayers = G.players.filter(p => p.bot && !p.gone && p.role);
  botPlayers.forEach(botKnowledgeMap);
  const ghosts = botPlayers.filter(p => !p.alive && !isM(p.role));
  if (!ghosts.length) return;

  // Private Mafia chat is evidence for ghosts only when the host enables it.
  if (G.opts.ghostMafia !== false) ghosts.forEach(b => {
    const k = b.knowledge;
    const seen = new Set(k.mafia.chat || []);
    (G.maf || []).forEach(line => {
      const entry = String(line || '');
      if (!entry || seen.has(entry)) return;
      seen.add(entry);
      k.mafia.chat.push(entry);
      const speaker = entry.slice(0, entry.indexOf(':')).trim();
      const member = G.players.find(p => p.alive && publicName(p) === speaker);
      if (member && !k.mafia.members.includes(member.id)) k.mafia.members.push(member.id);
    });
    if (k.mafia.chat.length > 120) k.mafia.chat = k.mafia.chat.slice(-120);
    k.keys.mafiaChat = true;
    k.keys.ghostChat = true;
    k.ghost.chat = (G.ghost || []).slice(-50);
  });
  else ghosts.forEach(b=>{b.knowledge.keys.mafiaChat=false;b.knowledge.mafia.chat=[];b.knowledge.mafia.members=[];b.knowledge.keys.ghostChat=true;b.knowledge.ghost.chat=(G.ghost||[]).slice(-50);});

  const confirmedMafia = new Set();
  ghosts.forEach(b => (b.knowledge.mafia.members || []).forEach(id => {
    const p = G.players.find(x => x.id === id && x.alive);
    if (p) confirmedMafia.add(id);
  }));
  const mentionScores = {};
  confirmedMafia.forEach(id => { mentionScores[id] = 0; });
  (G.chat || []).concat(G.ghost || []).forEach(line => {
    const clean = String(line || '').toLowerCase();
    confirmedMafia.forEach(id => {
      const p = G.players.find(x => x.id === id);
      const name = p && publicName(p).toLowerCase();
      if (name && clean.includes(name)) mentionScores[id] += 1;
    });
  });
  const mafiaTargets = G.players.filter(p => p.alive && confirmedMafia.has(p.id));
  const phaseCanGrudge = ['discussion','nomination','defense','day','retrial'].includes(G.phase);
  if (mafiaTargets.length && phaseCanGrudge && G.opts.ghostGrudge !== false) {
    ghosts.forEach((b, index) => {
      const current = (G.ghostVotes || {})[b.id];
      const ranked = mafiaTargets.slice().sort((a, c) =>
        ((G.ghostVotes || {})[c.id] ? 1 : 0) - ((G.ghostVotes || {})[a.id] ? 1 : 0) ||
        (mentionScores[c.id] || 0) - (mentionScores[a.id] || 0) ||
        a.joinN - c.joinN
      );
      const spread = Math.min(ranked.length, Math.max(1, Math.ceil(ghosts.length / 2)));
      const target = ranked[index % spread] || ranked[0];
      if (target && current !== target.id) act(b, {t:'ghostVote', target:target.id});
      b.knowledge.ghost.grudges = b.knowledge.ghost.grudges || [];
      if (target && !b.knowledge.ghost.grudges.includes(target.id)) b.knowledge.ghost.grudges.push(target.id);
    });
  } else if (!mafiaTargets.length) {
    const scores = {};
    const scoreTalk = line => {
      const clean = String(line || '').toLowerCase();
      if (!/\b(sus|sussy|suspicious|mafia|lying|liar|vote|voting|accuse|shady|sketchy)\b/.test(clean)) return;
      G.players.filter(p => p.alive).forEach(p => {
        const name = publicName(p).toLowerCase();
        if (name && clean.includes(name)) scores[p.id] = (scores[p.id] || 0) + 1;
      });
    };
    (G.chat || []).concat(G.ghost || []).forEach(scoreTalk);
    const fallback = G.players.filter(p => p.alive).sort((a,c) => (scores[c.id]||0)-(scores[a.id]||0));
    if (fallback.length && phaseCanGrudge && G.opts.ghostGrudge !== false) {
      ghosts.forEach(b => {
        const current = (G.ghostVotes || {})[b.id], target = fallback[0];
        if (target && current !== target.id) act(b, {t:'ghostVote', target:target.id});
      });
    }
  }

  if (G.opts.ghostChat !== false && (G.ghost || []).length) {
    const latest = G.ghost[G.ghost.length-1];
    ghosts.forEach(b => {
      const k = b.knowledge;
      if (!latest || latest === k.lastGhostReply || Date.now() - (b.botChatAt || 0) < 30000) return;
      const speaker = String(latest).split(':')[0];
      if (publicName(b) === speaker || !botMaySpeak(b, 0.22)) return;
      const target = mafiaTargets.slice().sort((a,c) => (mentionScores[c.id]||0)-(mentionScores[a.id]||0))[0];
      const line = target
        ? ['That private channel confirms '+publicName(target)+' is Mafia. We should keep the grudge on them.','We know '+publicName(target)+' is Mafia from the private chat. No need to guess.','I agree we should focus on the confirmed Mafia. '+publicName(target)+' is still alive.'][Math.floor(Math.random()*3)]
        : 'The confirmed Mafia are gone. Let us compare the public evidence before choosing another grudge.';
      k.lastGhostReply = latest;
      act(b, {t:'ghost', text:line});
      return;
    });
  }
}
/* --- GHOST GRUDGE --- */
function ghostTally() {
  const cnt = {};
  Object.entries(G.ghostVotes || {}).forEach(([gid, tid]) => {
    const gp = G.players.find(x => x.id === gid), tp = G.players.find(x => x.id === tid);
    if (gp && !gp.alive && !gp.gone && !isM(gp.role) && tp && tp.alive) cnt[tid] = (cnt[tid] || 0) + 1;
  });
  return cnt;
}
function announceGrudge() {   // called as the day ends, just before the night starts
  const cnt = ghostTally(), vals = Object.values(cnt);
  G.ghostVotes = {}; G.markedId = null; G.whisper = null;   // last round's mark and whisper expire
  if (!vals.length) return;
  const top = Math.max(...vals), tops = Object.keys(cnt).filter(k => cnt[k] === top);
  const pick = G.players.find(x => x.id === tops[Math.floor(Math.random() * tops.length)]);   // a tie is broken at random
  if (!pick) return;
  G.log.push('👻 The ghosts have a grudge on ' + publicName(pick) + '. They are marked for the next round.');
  G.markedId = pick.id;   // Marked: a 👻 next to their name for everyone, for one round
  const total = vals.reduce((a, b) => a + b, 0), det = G.players.find(x => x.alive && x.role === 'detective');
  if (det && det.id !== pick.id) G.whisper = { to: det.id, text: `${top} of ${total} ghost${total > 1 ? 's' : ''} suspect ${publicName(pick)}. Ghosts see a lot, but they can be wrong.` };   // Whisper: only the Detective hears it
  tl({k:'grudge', round:G.round, name:publicName(pick), votes:top});
}


 const api={
  tick:function(){sync();if(!G||!G.testMode)return false;return runBots();},
  observeChat:function(s,m){sync();return botObserveChat(s,m);},
  score:function(b,id){sync();return botScore(b,id);},
  chatLine:function(b,o){sync();return botChatLine(b,o);},
  ghostTally:function(){sync();return ghostTally();},
  announceGrudge:function(){sync();return announceGrudge();},
  knowledgeMap:function(b){sync();return botKnowledgeMap(b);},
  newRoleAction:function(b){sync();return botNewRoleAction(b);},
  bestTarget:function(b,p){sync();return botBestTarget(b,p);}
 };
 runtimeApi=api;
 W.runBots=api.tick;W.botObserveChat=api.observeChat;W.botScore=api.score;
 W.botChatLine=api.chatLine;W.ghostTally=api.ghostTally;
 W.announceGrudge=api.announceGrudge;W.BOT_STYLES=BOT_STYLES;
 return api;
}
W.BotEngine=Object.freeze({
 version:2,installRuntime:installRuntime,
 tick:function(){return runtimeApi?runtimeApi.tick():false;},
 observeChat:function(s,m){return runtimeApi?runtimeApi.observeChat(s,m):undefined;},
 score:function(b,id){return runtimeApi?runtimeApi.score(b,id):0;},
 chatLine:function(b,o){return runtimeApi?runtimeApi.chatLine(b,o):'';},
 act:function(p,d){return typeof W.act==='function'?W.act(p,d):undefined;},
 timeline:function(e){return typeof W.tl==='function'?W.tl(e):undefined;},
 ghostTally:function(){return runtimeApi?runtimeApi.ghostTally():{};},
 isReady:function(){return !!runtimeApi;}
});
})(window);
