/* Signature Combat v21 — confirmed input buffer, style counter timing and relay coach */
(()=>{'use strict';
if(window.__CC_COMBAT21__)return;
if(!window.__CC_EVOLUTION20__)throw Error('Evolution v20 required');
const timing=Object.freeze({grappler:[.11,.60],heavy:[.10,.58],counter:[.16,.72],speedster:[.14,.46],dancer:[.14,.50],trickster:[.15,.54],staff:[.12,.60],zoner:[.12,.55],bruiser:[.11,.58],instrument:[.13,.57],creator:[.14,.60]});
const style=f=>FIGHT_STYLES[activeWho(f).id];
const profile=f=>timing[style(f).archetype]||[.12,.45];
const basic=k=>['punch','kick','highkick','lowkick'].includes(k);
const live=()=>state==='fight'&&game?.roundState==='fight'&&!game.dizzy;
const enabled=()=>live()&&['quick','story','arcade','local'].includes(mode);
let queued=new Map(),confirmed=new WeakSet(),result='';
const prevStart=startMatch,prevAction=action,prevHit=registerHit,prevUpdate=updateFight,prevHUD=updateHUD,prevMenu=showMenu;
startMatch=function(...args){queued.clear();confirmed=new WeakSet();result='';return prevStart(...args)};
function valid(q,f,now){return !!q&&q.slot===f.active&&q.target===enemyOf(f).active&&now<=q.until&&f.stun<=0&&f.hp[f.active]>0&&f.attack===q.attack}
action=function(side,kind){const f=game?.teams?.[side],a=f?.attack;const out=prevAction(side,kind);if(!enabled()||!f)return out;
 if(f.attack!==a||kind==='tag'){queued.delete(side);return out}
 if(basic(kind)&&a&&basic(a.kind)&&kind!==a.kind&&f.cooldown>0&&f.stun<=0&&!f.block&&a.t>=Math.max(0,a.start-.12)&&a.t<a.duration-.05&&(!a.didHit||confirmed.has(a))){queued.set(side,{kind,attack:a,slot:f.active,target:enemyOf(f).active,until:game.elapsed+.32});if(side===0)result='BUFFERED '+kind.toUpperCase()}
 return out};
registerHit=function(f,e,a){const before=e.hp[e.active],slot=e.active,wasGuarded=e.block&&e.stun<=0&&e.y===0,edge=e.guardEdge;
 if(live()&&edge?.slot===slot&&wasGuarded){edge.until=edge.until-.12+profile(e)[0];}
 const out=prevHit(f,e,a);
 // Restore unused edge so repeated contact checks cannot stretch its original expiry.
 if(e.guardEdge===edge&&edge&&wasGuarded)edge.until=edge.until+.12-profile(e)[0];
 if(a.perfectlyGuarded&&e.guardCounter){e.guardCounter.until=game.elapsed+profile(e)[1];if(e.side===0)result='PERFECT GUARD · A COUNTER';}
 if(a.didHit&&!wasGuarded&&e.active===slot&&e.hp[slot]<before&&!a.perfectlyGuarded){confirmed.add(a);if(f.side===0)result=a.branchArt?'STYLE '+BRANCH_ARTS[a.branchArt][0].toUpperCase():a.guardCounter?'COUNTER CONNECTED':'HIT CONFIRMED';}
 else if(a.didHit){queued.delete(f.side);f.chainTrail=[];f.chainWindow=0;if(f.side===0)result=a.perfectlyGuarded?'PARRIED':wasGuarded?'BLOCKED · RESET':'NO CONFIRM';}
 if(e.hp[slot]<before&&!wasGuarded)queued.delete(e.side);
 return out};
updateFight=function(dt){if(enabled()){for(const [side,q] of queued){const f=game.teams[side];if(!valid(q,f,game.elapsed)||q.attack.didHit&&!confirmed.has(q.attack)){queued.delete(side);continue}if(confirmed.has(q.attack)&&q.attack.t>q.attack.start+.055){const before=f.attack;prevAction(side,q.kind);if(f.attack!==before){queued.delete(side);if(side===0)result='CONFIRMED LINK';}}}}
 else queued.clear();
 const old=game?.teams?.map(f=>({f,a:f.attack,slot:f.active}));const out=prevUpdate(dt);
 if(old&&game&&live())for(const {f,a,slot} of old){if(a&&basic(a.kind)&&f.attack!==a&&!confirmed.has(a)&&f.active===slot){if(!f.attack){f.chainTrail=[];f.chainWindow=0;}queued.delete(f.side);}}
 return out};
const hud=document.createElement('div');hud.id='cc21coach';hud.hidden=true;hud.style.cssText='position:absolute;z-index:5;left:50%;bottom:17%;transform:translateX(-50%);max-width:46%;pointer-events:none;text-align:center;color:#ffefaa;background:#081127b0;border:1px solid #d5c47c70;padding:4px 9px;border-radius:6px;font:700 clamp(9px,1.3vw,13px) system-ui;text-shadow:0 1px 2px #000';$('arena').append(hud);
function coachText(f){if(counterReady(f))return `A · COUNTER ${(f.guardCounter.until-game.elapsed).toFixed(2)}s`;if(canStyleRelay(f))return `TAG RELAY ${(f.relayUntil-game.elapsed).toFixed(2)}s`;const b=f.branchWindow;if(b?.slot===f.active&&b.until>=game.elapsed){const r=STYLE_BRANCHES[style(f).archetype];return `C ${BRANCH_ARTS[r[1]][0]} · D ${BRANCH_ARTS[r[2]][0]} · ${(b.until-game.elapsed).toFixed(1)}s`;}if(queued.has(f.side))return 'INPUT BUFFERED · WAIT FOR CONTACT';return f.combo>1?`${f.combo} HIT COMBO`:result;}
updateHUD=function(){prevHUD();hud.hidden=!live();if(!hud.hidden){const text=coachText(game.teams[0]);hud.textContent=text;hud.hidden=!text;}};
function lab(){state='how';hud.hidden=true;ui(`<div class="panel" style="max-width:850px"><h2>COMBAT EVOLUTION · COUNTER LAB</h2><p>Tap guard immediately before a basic strike, then press A for a counter. Each style has its own timing. Buffer a different basic attack during a committed strike; only a clean hit releases the queued link. Blocks, misses and tags cancel the buffer.</p><p>Follow the live C/D branch and TAG countdowns. Relay drill is available with the original two-partner rules.</p><div style="max-height:48vh;overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">${roster.map(w=>{const s=FIGHT_STYLES[w.id],p=timing[s.archetype]||[.12,.45];return `<div style="border:1px solid ${w.color};padding:8px;border-radius:7px"><strong>${safe(w.name)}</strong><br>${safe(s.name)}<br><small>Guard ${Math.round(p[0]*1000)} ms · counter ${Math.round(p[1]*1000)} ms<br>${safe(s.combo)}: ${s.route.map(k=>({punch:'A',kick:'B',highkick:'C',lowkick:'D'})[k]).join(' → ')}</small></div>`}).join('')}</div><div class="menu-buttons"><button class="big-btn" id="cc21quick">QUICK FIGHT</button><button class="alt-btn" id="cc21relay">RELAY DRILL</button><button class="small-btn" id="cc21menu">MENU</button></div></div>`);$('cc21quick').onclick=()=>openSelect('quick');$('cc21relay').onclick=()=>openSelect('relayDrill');$('cc21menu').onclick=showMenu;}
showMenu=function(){prevMenu();hud.hidden=true;queued.clear();const host=el.screen.querySelector('.menu-buttons');if(host){const b=document.createElement('button');b.className='alt-btn';b.textContent='COMBAT EVOLUTION · COUNTER LAB';b.onclick=lab;host.append(b)}};
window.__CC_COMBAT21__={lab,timing,valid,get queued(){return queued.size},get result(){return result},profile};if(state==='menu')showMenu();
})();
