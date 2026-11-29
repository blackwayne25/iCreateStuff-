/* Signature Evolution v20 — local mastery and delayed adaptive guard */
(()=>{'use strict';
if(window.__CC_EVOLUTION20__)return;
if(!window.__CC_WORLD19__)throw Error('World Select v19 required');
const key='cc_guest_mastery_v20',valid=new Set(roster.map(w=>w.id)),fields=['hits','counters','finishers','wins','practice'];
const blank=()=>({hits:0,counters:0,finishers:0,wins:0,practice:0});
const clean=x=>Object.fromEntries(fields.map(k=>[k,Math.min(999999,Math.max(0,Math.floor(Number(x?.[k])||0)))]));
let scores={};try{const x=JSON.parse(localStorage.getItem(key)||'{}');for(const id of valid)if(x?.[id])scores[id]=clean(x[id])}catch(e){}
const row=(obj,id)=>obj[id]??=blank();
const xp=r=>r.hits+3*r.counters+15*r.finishers+30*r.wins+5*r.practice;
const level=r=>1+Math.floor(Math.sqrt(xp(r)/40));
const liveModes=new Set(['quick','story','arcade']);
let pending={},obs=[],lastResult=null;const eligible=()=>liveModes.has(mode);
const priorStart=startMatch,priorHit=registerHit,priorClose=closeDizzy,priorResult=goResult,priorMenu=showMenu,priorSelect=renderSelect,priorAction=action,priorCPU=automaticCPU;
startMatch=function(...args){pending={};obs=[];lastResult=null;return priorStart(...args)};
registerHit=function(f,e,a){const before=a.didHit,blocked=e.block&&e.stun<=0&&e.y===0,id=f.ids[f.active];const out=priorHit(f,e,a);if(eligible()&&f.side===0&&!before&&a.didHit&&!blocked&&valid.has(id)){const r=row(pending,id);r.hits++;if(a.guardCounter||a.punish)r.counters++}return out};
closeDizzy=function(){const d=game?.dizzy,id=d?.by?.ids[d.by.active],landed=!!d?.committed&&!!d.sig&&d.sig.t>=d.sig.p.total&&d.by.side===0;const out=priorClose();if(landed&&valid.has(id)){if(eligible())row(pending,id).finishers++;else if(mode==='practice')row(pending,id).practice++}return out};
function save(){try{localStorage.setItem(key,JSON.stringify(scores))}catch(e){}}
goResult=function(winner){if(!game||game.finished)return priorResult(winner);const counted=eligible()||mode==='practice';if(counted){if(eligible()&&winner===0)for(const id of new Set(game.teams[0].ids))if(valid.has(id))row(pending,id).wins++;let earned=0;for(const [id,r] of Object.entries(pending)){const dst=row(scores,id);for(const k of fields)dst[k]+=r[k];scores[id]=clean(dst);earned+=xp(r)}lastResult=earned;save()}const out=priorResult(winner);if(counted&&state==='result'){const host=el.screen.querySelector('.panel,.screen-inner');if(host){const p=document.createElement('p');p.style.cssText='color:#ffe27a;font-weight:900';p.textContent='EVOLUTION MASTERY · +'+lastResult+' XP';host.prepend(p)}}return out};
// Observe only actual attack starts; never inspect raw input or bypass stun/cooldown.
action=function(side,kind){const f=game?.teams?.[side],before=f?.attack;const out=priorAction(side,kind);if(side===0&&eligible()&&f?.attack&&f.attack!==before&&['punch','kick','highkick','lowkick','special'].includes(kind)){obs.push({kind,at:game.elapsed,slot:f.active});obs=obs.slice(-6)}return out};
function prediction(history,now,slot){const a=history.filter(x=>x.slot===slot&&now-x.at>=.12&&now-x.at<=6).slice(-4);if(a.length<3)return null;const k=a[a.length-1].kind;return a.filter(x=>x.kind===k).length>=3?k:null}
automaticCPU=function(f,e,dt){const out=priorCPU(f,e,dt);if(eligible()&&f.side===1&&!game.dizzy&&game.roundState==='fight'&&!f.attack&&f.stun<=0&&f.y===0&&e.attack&&Math.abs(f.x-e.x)<e.attack.reach+25&&game.elapsed-(f.evoReadAt??-99)>=.65&&prediction(obs,game.elapsed,e.active)===e.attack.kind){f.evoReadAt=game.elapsed;f.aiGuardTime=Math.max(f.aiGuardTime||0,.22)}return out};
function mastery(){state='how';const total=Object.values(scores).reduce((n,r)=>n+xp(r),0);ui(`<div class="panel" style="max-width:850px"><h2>EVOLUTION · FIGHTER MASTERY</h2><p>${total} total XP · Local device progress. Mastery is cosmetic and never unlocks secret fighters.</p><p>Confirmed hits +1 · counters +3 bonus · finishers +15 · team wins +30 per member · practice +5.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;max-height:52vh;overflow:auto">${roster.map(w=>{const r=scores[w.id]||blank();return `<div style="border:1px solid ${w.color};border-radius:9px;padding:9px"><strong>${safe(w.name)}</strong> · LV ${level(r)}<br>${xp(r)} XP · ${r.wins} team wins<br><small>${r.hits} hits · ${r.counters} counters · ${r.finishers} finishes · ${r.practice} practice</small></div>`}).join('')}</div><div class="menu-buttons"><button class="big-btn" id="evoFight">QUICK FIGHT</button><button class="alt-btn" id="evoPractice">FINISHER PRACTICE</button><button class="small-btn" id="evoBack">MENU</button></div></div>`);$('evoFight').onclick=()=>openSelect('quick');$('evoPractice').onclick=()=>openSelect('practice');$('evoBack').onclick=showMenu;}
showMenu=function(){priorMenu();const r=el.screen.querySelector('.menu-buttons');if(r){const b=document.createElement('button');b.className='alt-btn';b.textContent='🧬 EVOLUTION MASTERY';b.onclick=mastery;r.append(b)}};
renderSelect=function(){priorSelect();for(const b of el.screen.querySelectorAll('[data-pick]')){const id=b.dataset.pick,r=scores[id]||blank(),tag=document.createElement('small');tag.style.cssText='display:block;color:#ffe47c;font-weight:900';tag.textContent='LV '+level(r)+' · '+xp(r)+' XP';b.querySelector('.caption')?.append(tag)}};
window.__CC_EVOLUTION20__={mastery,prediction,xp,level,get scores(){return JSON.parse(JSON.stringify(scores))}};if(state==='menu')showMenu();
})();
