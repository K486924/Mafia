/* Role-mechanics reference for the Mafia conversation brain.
 * Mechanics mirror the live role definitions and action-resolution rules in index.html.
 * This module describes rules; it never grants a bot access to another player's private role.
 */
(function(W){
'use strict';
if(W.MafiaRoleKnowledge)return;
const CATALOG=Object.freeze({
 mafia:{team:'Mafia',ability:'Mafia members coordinate one shared night kill; their target is selected from the team actions.'},
 civilian:{team:'Town',ability:'No special action. Find Mafia through discussion, evidence and voting.'},
 doctor:{team:'Town',ability:'Choose one living player at night to protect from the Mafia attack. Can save self only when doctorSelf is enabled. A Doctor action on a poisoned player cures the poison.'},
 detective:{team:'Town',ability:'Investigate one living player at night. Learns whether the target is Mafia; investigating Chef identifies the Chef specifically.'},
 granny:{team:'Town',ability:'If Mafia attacks Granny, the attacking Mafia players die instead of Granny.'},
 guard:{team:'Town',ability:'Protect one other living player at night from the Mafia attack. Cannot protect self; can protect the same player on consecutive nights.'},
 judge:{team:'Town',ability:'Once per game, when exactly two players tie for execution, may call a retrial.'},
 mayor:{team:'Town',ability:'Vote counts double; identity remains secret unless otherwise revealed.'},
 rebel:{team:'Town',ability:'Once per game, refuse own execution; loses the next day vote.'},
 oracle:{team:'Town',ability:'Once per game at night, compare two living players and learn whether they share the same Mafia/non-Mafia faction.'},
 jester:{team:'Neutral',ability:'Wins by being voted out during the day. Accusing a Jester is not automatically useful to Town.'},
 shapeshifter:{team:'Mafia',ability:'Secret Mafia role. If voted out, can swap names with another living Mafia member; the other Mafia member dies in the Shapeshifter’s place. Requires 7+ players.'},
 chef:{team:'Conditional',ability:'Poison one eligible Town- or Mafia-aligned player per day. First successful poison locks Chef to the opposing faction. Poison causes sickness after two rounds and death after three rounds unless cured by Doctor. Cannot poison Vampires, Vampire Lord, Jester, another Chef, or a non-Town/non-Mafia Hitman.'},
 scapegoat:{team:'Town until transformation',ability:'At night, sacrifice self to revive an eliminated special-role player if that role can legally return. Successful resurrection transforms Scapegoat into Vampire Lord.'},
 hitman:{team:'Auction-dependent',ability:'Town and Mafia bid at match start; Hitman chooses employer. Town-employed Hitman coordinates with Town and can block the Mafia attack by protecting the same target, then becomes injured. Mafia-employed Hitman joins Mafia.'},
 vampirelord:{team:'Vampires',ability:'Can select a living non-Vampire target on consecutive nights; selecting the same target on consecutive nights converts them. If Vampire Lord dies, Vampire faction loses.'},
 vampire:{team:'Vampires',ability:'Independent Vampire faction. First Vampire spreads infection every two days; converted players lose their former abilities. Vampire faction loses if Vampire Lord dies.'}
});
function active(G,role){
 if(!G||!Array.isArray(G.players))return false;
 if(G.opts&&G.opts[role]===false)return false;
 return G.players.some(p=>p&&p.alive&&!p.gone&&p.role===role);
}
function hasRole(G,role){
 return !!(G&&Array.isArray(G.players)&&G.players.some(p=>p&&p.role===role&&!p.gone));
}
function interpret(G,spk,message,rec){
 const s=String(message||'').toLowerCase();
 let topic=null;
 if(/\b(poison|poisoned|poisoning|sick|meal|cure|antidote)\b/.test(s))topic='poison';
 else if(/\b(granny|attacked granny|trap)\b/.test(s))topic='granny';
 else if(/\b(doctor|heal|healed|saved|protected|guard)\b/.test(s))topic='protection';
 else if(/\b(detective|investigat|checked|inspection)\b/.test(s))topic='investigation';
 else if(/\b(oracle|same faction|different faction)\b/.test(s))topic='oracle';
 else if(/\b(judge|retrial|tie|tied vote)\b/.test(s))topic='judge';
 else if(/\b(rebel|refuse execution|refused execution)\b/.test(s))topic='rebel';
 else if(/\b(mayor|double vote|two votes)\b/.test(s))topic='mayor';
 else if(/\b(shapeshifter|swapped names|swap identities)\b/.test(s))topic='shapeshifter';
 else if(/\b(vampire|vampire lord|converted|infection|monster among)\b/.test(s))topic='vampire';
 else if(/\b(hitman|auction|bid|bidding)\b/.test(s))topic='hitman';
 else if(/\b(resurrect|resurrection|brought back|returned from the dead|scapegoat)\b/.test(s))topic='scapegoat';
 return topic?{topic,round:G&&G.round||0}:null;
}
function responses(G,b,rec){
 const topic=rec&&rec.roleIntent&&rec.roleIntent.topic;
 if(!topic||!G||!b)return [];
 const s=String(rec.text||'').toLowerCase(),out=[];
 if(topic==='poison'){
  const poisoned=G.poisoned&&Object.keys(G.poisoned).map(id=>({id,z:G.poisoned[id],p:G.players.find(x=>x.id===id&&x.alive)})).filter(x=>x.p);
  const target=(rec.t||[]).map(id=>G.players.find(p=>p.id===id)).find(Boolean)|| (poisoned[0]&&poisoned[0].p);
  const doctorEnabled=!(G.opts&&G.opts.doctor===false)&&hasRole(G,'doctor');
  const doctorAlive=active(G,'doctor');
  if(/\b(sick|poisoned|poison|poisoning)\b/.test(s)){
   if(target&&doctorAlive)out.push(target.name?target.name+' is in danger. If the Doctor acts on them before the poison takes effect, they can still be cured.':'The poisoned player may still be saved. If the Doctor acts on them before the poison takes effect, the poison can be cured.');
   else if(target&&!doctorAlive)out.push(doctorEnabled?'The poison is a delayed threat. A cure may no longer be possible, so we need to identify who benefits from this.':'The poison is a delayed threat. We should identify who benefits from it without guessing who caused it.');
   else if(hasRole(G,'chef'))out.push('The Chef’s poison is delayed. We should track who becomes sick and who benefits, rather than guessing the Chef’s identity.');
   else out.push('We should separate a confirmed poisoning from speculation about who caused it.');
  }
  if(/\b(chef|poisoner)\b/.test(s))out.push('The first successful poison locks the Chef to the faction opposing the victim. That tells us the Chef’s allegiance only when the victim’s faction is known.');
  if(/\b(vampire|vampire lord)\b/.test(s))out.push('Poison has no effect on Vampires or the Vampire Lord.');
 }else if(topic==='granny'){
  out.push('If Mafia attacks Granny, the attackers die instead. That is a role interaction, not proof that the victim was protected by Doctor or Guard.');
 }else if(topic==='protection'){
  if(active(G,'doctor'))out.push('The Doctor can protect one player each night and can cure an active poison by choosing its victim. Self-protection depends on the doctorSelf setting.');
  if(active(G,'guard'))out.push('The Guard can protect another player from the Mafia attack, but cannot protect themself.');
  if(active(G,'hitman')&&G.players.some(p=>p.alive&&p.role==='hitman'&&p.hitmanTown))out.push('A Town-employed Hitman can also block the Mafia attack by protecting the same target, but suffers an injury afterward.');
  if(!active(G,'doctor')&&!active(G,'guard')&&(hasRole(G,'doctor')||hasRole(G,'guard')))out.push('There may be no living protection role available tonight.');
 }else if(topic==='investigation'){
  if(active(G,'detective'))out.push('The Detective’s result distinguishes Mafia from non-Mafia; a Chef is specifically identified as the Chef. A player merely claiming an investigation is not the same as a verified result.');
 }else if(topic==='oracle'){
  if(active(G,'oracle'))out.push('The Oracle can compare two living players once per game and learn whether they share the same Mafia/non-Mafia faction. It does not reveal their exact roles.');
 }else if(topic==='judge'){
  if(active(G,'judge'))out.push('The Judge can call a retrial once per game only when exactly two players tie for execution.');
 }else if(topic==='rebel'){
  if(active(G,'rebel'))out.push('The Rebel can refuse their own execution once per game, but loses the next day vote.');
 }else if(topic==='mayor'){
  if(active(G,'mayor'))out.push('The Mayor’s vote counts twice, but their identity is meant to stay secret. Do not identify someone as Mayor from vote weight alone unless there is direct evidence.');
 }else if(topic==='shapeshifter'){
  if(active(G,'shapeshifter'))out.push('The Shapeshifter is Mafia. If voted out, they can swap names with another Mafia member, who dies in their place. A confusing elimination announcement is not proof of a new player joining.');
 }else if(topic==='vampire'){
  if(active(G,'vampirelord'))out.push('The Vampire Lord must select the same living target on two consecutive nights to convert them. If the Lord dies, the Vampire faction loses.');
  if(active(G,'vampire'))out.push('Vampires are a separate faction. Poison does not affect them, and converted players lose their former abilities.');
 }else if(topic==='hitman'){
  if(active(G,'hitman'))out.push('The Hitman chooses between Town and Mafia after the auction. A bid does not prove which side the Hitman ultimately chose.');
 }else if(topic==='scapegoat'){
  if(active(G,'scapegoat'))out.push('The Scapegoat can revive an eliminated special-role player only if that role is legally revivable. A successful resurrection turns the Scapegoat into the Vampire Lord.');
 }
 return out;
}
function proactive(G,b,seen){
 if(!G||!G.poisoned||!Array.isArray(G.players))return null;
 seen=seen||{};
 const entries=Object.keys(G.poisoned).map(id=>({id,z:G.poisoned[id],p:G.players.find(x=>x.id===id&&x.alive)})).filter(x=>x.p);
 for(const e of entries){
  const sick=Number(e.z.sickRound)||0,applied=sick-2;
  const stage=G.round>=sick?'symptoms':G.round>=applied?'warning':null;
  if(!stage)continue;
  const key='poison:'+e.id+':'+stage+':'+sick;
  if(seen[key])continue;
  const doctorAlive=active(G,'doctor');
  if(stage==='warning')return {key,line:doctorAlive?'Someone has poisoned a meal. The effect is delayed, and a living Doctor may still be able to cure the target before it becomes fatal.':'Someone has poisoned a meal. The effect is delayed, so we should watch for symptoms and consider who benefits.'};
  return {key,line:doctorAlive?'Someone is showing symptoms from the poison. The Doctor may still be able to cure them before the poison takes effect.':'Someone is showing symptoms from the poison. We need to work out who benefits before another player dies.'};
 }
 return null;
}
W.MafiaRoleKnowledge=Object.freeze({version:1,catalog:CATALOG,active:active,hasRole:hasRole,interpret:interpret,responses:responses,proactive:proactive});
})(window);
