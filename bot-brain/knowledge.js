/* Per-bot knowledge compartments and evidence access policy. */
(function(W){
'use strict';
if(W.MafiaKnowledge)return;
function arr(v){return Array.isArray(v)?v:[];}
function rebuildCursors(source,target,cursors,key){
 if(cursors[key]==null&&target.length){
  const last=String(target[target.length-1]??'');
  let found=-1;for(let i=source.length-1;i>=0;i--)if(String(source[i]??'')===last){found=i;break;}
  cursors[key]=found>=0?found+1:0;
 }
}
function appendNew(source,target,cursors,key){
 source=arr(source);target=arr(target);
 let from=Number(cursors[key])||0;
 if(source.length<from)from=0;
 for(let i=from;i<source.length;i++){
  const line=String(source[i]??'');
  if(line)target.push(line);
 }
 cursors[key]=source.length;
 return target;
}
function capture(bot,G,isM,publicName){
 if(!bot||!G)return null;
 const k=bot.knowledge&&typeof bot.knowledge==='object'?bot.knowledge:(bot.knowledge={});
 k.keys=k.keys||{};
 k.public=k.public||{chat:[]};
 k.private=k.private||{};
 k.mafia=k.mafia||{chat:[],members:[]};
 k.ghost=k.ghost||{chat:[],grudges:[]};
 k.cursors=k.cursors||{};
 k.public.chat=arr(k.public.chat);k.mafia.chat=arr(k.mafia.chat);k.mafia.members=arr(k.mafia.members);k.ghost.chat=arr(k.ghost.chat);k.ghost.grudges=arr(k.ghost.grudges);
 rebuildCursors(arr(G.chat),k.public.chat,k.cursors,'public');
 rebuildCursors(arr(G.maf),k.mafia.chat,k.cursors,'mafia');
 rebuildCursors(arr(G.ghost),k.ghost.chat,k.cursors,'ghost');
 k.keys.publicChat=true;k.keys.ownRole=!!bot.role;
 k.private.role=bot.role||null;k.private.alive=!!bot.alive;
 appendNew(G.chat,k.public.chat,k.cursors,'public');
 const ghostMafia=!!(!bot.alive&&bot.role&&!isM(bot.role)&&G.opts&&G.opts.ghostMafia!==false);
 const liveMafia=!!(bot.alive&&isM(bot.role));
 const canMafia=liveMafia||ghostMafia;
 const canGhost=!!(!bot.alive&&bot.role&&G.opts&&G.opts.ghostChat!==false);
 k.keys.mafiaChat=canMafia;k.keys.ghostChat=canGhost;
 if(canMafia){
  appendNew(G.maf,k.mafia.chat,k.cursors,'mafia');
  if(liveMafia){
   const members=G.players.filter(p=>p.alive&&isM(p.role)).map(p=>p.id);
   members.forEach(id=>{if(!k.mafia.members.includes(id))k.mafia.members.push(id);});
  }else{
   arr(G.maf).forEach(line=>{
    const entry=String(line||''),colon=entry.indexOf(':');
    if(colon<1)return;
    const speaker=entry.slice(0,colon).trim();
    const member=G.players.find(p=>p.alive&&publicName(p)===speaker);
    if(member&&!k.mafia.members.includes(member.id))k.mafia.members.push(member.id);
   });
  }
 }else{k.mafia.chat=[];k.mafia.members=[];k.cursors.mafia=arr(G.maf).length;}
 if(canGhost)appendNew(G.ghost,k.ghost.chat,k.cursors,'ghost');
 else{k.ghost.chat=[];k.cursors.ghost=arr(G.ghost).length;}
 k.updatedAt=Date.now();
 return k;
}
function canReadEvidence(bot,lock,isM,unlocks){
 if(!lock)return true;
 if(lock.team)return !!(bot&&isM(bot.role));
 if(lock.role)return !!(bot&&lock.id===bot.id&&(!lock.roleName||bot.role===lock.roleName));
 if(lock.ghost)return !!(bot&&!bot.alive);
 if(lock.ids)return Array.isArray(lock.ids)&&lock.ids.includes(bot&&bot.id);
 if(lock.key==='public')return true;
 if(lock.key==='team:mafia')return !!(bot&&isM(bot.role));
 if(lock.key&&lock.key.indexOf('revealed:')===0)return !!(unlocks&&unlocks.roles&&unlocks.roles[lock.key.slice(9)]);
 return false;
}
W.MafiaKnowledge=Object.freeze({version:1,capture:capture,canReadEvidence:canReadEvidence});
})(window);