(()=>{'use strict';
/* Comedy Commandos v57 — character-specific evolution systems.
   Uses approved source art only. No substitute fighter art or fabricated model files. */
const VERSION='v57';
const ROOT='/offline-v30/';
const fighters={
 blackwayne:{
  id:'blackwayne',name:'BlackWayne',alias:'Sentinel Prime Commando',
  sourceAtlas:ROOT+'blackwayne-4frame.webp',sourceVerifiedInBuild:true,
  modelState:'source-art-bound / dimensional-rig-pipeline-ready',
  identity:{silhouette:'lean athletic',hair:'360 waves; gray concentrated at crown',facialHair:'trimmed beard/goatee with silver flecks'},
  moves:[
   {id:'sentinel-jab',name:'Sentinel Jab',kind:'strike',duration:260,accent:'#55dfff'},
   {id:'blackout-breaker',name:'Blackout Breaker',kind:'special',duration:620,accent:'#9d62ff'},
   {id:'omega-godkey',name:'Omega Godkey',kind:'finisher',duration:1050,accent:'#ffd45a'}
  ],
  victory:{title:'SENTINEL PRIME',subtitle:'BLACKOUT. BREAKTHROUGH. VICTORY.'}
 },
 mizzle:{
  id:'mizzle',name:'Mike Mike / Mizzle',
  sourceAtlas:null,sourceVerifiedInBuild:false,
  modelState:'awaiting-original-approved-Mizzle-art',
  moves:[
   {id:'mizzle-combo',name:'Mizzle Combo',kind:'strike',duration:300,accent:'#5ce6c5'},
   {id:'mizzle-signature',name:'Mizzle Signature',kind:'special',duration:680,accent:'#ff8b48'},
   {id:'mizzle-finisher',name:'Mizzle Finisher',kind:'finisher',duration:1080,accent:'#ffe06a'}
  ],
  victory:{title:'MIZZLE MODE',subtitle:'MIKE MIKE — VICTORY.'}
 }
};
const stages=[
 {id:'spirit-block-main',name:'Spirit Block — Nowhere Ave',layer:'neon-alley',depth:'multi-plane'},
 {id:'spirit-block-crossroads',name:'Nowhere Ave Crossroads',layer:'street-intersection',depth:'multi-plane'},
 {id:'spirit-block-underpass',name:'The Underpass',layer:'industrial-underpass',depth:'multi-plane'},
 {id:'spirit-block-rooftops',name:'Spirit Block Rooftops',layer:'rooftop-skyline',depth:'multi-plane'}
];
const style=document.createElement('style');style.id='cc57-evolution-css';
style.textContent=`
#cc57-stage{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden;perspective:900px;isolation:isolate}
#cc57-stage:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#080b1c88 0%,transparent 44%,#06050dbb 100%),radial-gradient(ellipse at 50% 72%,#7b2bb333,transparent 55%);transform:translateZ(-100px) scale(1.15)}
#cc57-stage:after{content:"";position:absolute;left:-10%;right:-10%;bottom:7%;height:24%;background:repeating-linear-gradient(90deg,#a4e8ff13 0 2px,transparent 2px 92px),linear-gradient(180deg,#1c163c88,#080711);transform:rotateX(62deg);transform-origin:bottom;filter:drop-shadow(0 -8px 20px #7b2bff22)}
.cc57-neon{position:absolute;top:12%;left:5%;right:5%;height:2px;background:linear-gradient(90deg,transparent,#42dcff,#ff4cbe,#ffe16c,transparent);box-shadow:0 0 14px #55dfff;opacity:.7}
.cc57-label{position:absolute;top:8px;left:50%;transform:translateX(-50%);font:900 clamp(10px,2vw,15px) system-ui;letter-spacing:2px;color:#f8dfff;text-shadow:0 0 12px #9e52ff;white-space:nowrap}
#cc57-action{position:absolute;inset:0;z-index:45;pointer-events:none;display:grid;place-items:center}
.cc57-move{font:1000 clamp(18px,5vw,38px) system-ui;letter-spacing:2px;text-align:center;color:#fff4b1;text-shadow:0 0 7px #ffbd3b,0 0 22px #a43dff;animation:cc57-move .72s ease both}
@keyframes cc57-move{0%{opacity:0;transform:scale(.5) rotate(-5deg)}18%{opacity:1;transform:scale(1.12) rotate(1deg)}72%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.25) translateY(-20px)}}
#cc57-victory{position:absolute;inset:0;z-index:50;display:none;place-items:center;text-align:center;background:radial-gradient(ellipse,#1a1244aa,#03030cbb);pointer-events:none}
#cc57-victory.on{display:grid;animation:cc57-victory .6s ease both}
#cc57-victory strong{display:block;font:1000 clamp(28px,8vw,66px) system-ui;color:#ffe06a;text-shadow:4px 4px #8124ad,0 0 30px #ffbd38}
#cc57-victory span{display:block;margin-top:10px;font:900 clamp(11px,2.4vw,18px) system-ui;letter-spacing:2px;color:#fff}
@keyframes cc57-victory{from{opacity:0;transform:scale(1.08)}to{opacity:1;transform:scale(1)}}
`;
document.head.appendChild(style);
let host=null,stageNode=null,actionNode=null,victoryNode=null,lastMove='',lastFighter='',victoryTimer=0;
function locate(){const canvas=document.querySelector('canvas');if(!canvas)return;host=canvas.parentElement;if(!host)return;if(getComputedStyle(host).position==='static')host.style.position='relative';if(!stageNode){stageNode=document.createElement('div');stageNode.id='cc57-stage';stageNode.innerHTML='<div class="cc57-neon"></div><div class="cc57-label">SPIRIT BLOCK • NOWHERE AVE</div>';host.insertBefore(stageNode,canvas);}if(!actionNode){actionNode=document.createElement('div');actionNode.id='cc57-action';host.appendChild(actionNode);}if(!victoryNode){victoryNode=document.createElement('div');victoryNode.id='cc57-victory';victoryNode.innerHTML='<div><strong></strong><span></span></div>';host.appendChild(victoryNode);}}
function showMove(fighter,move){locate();if(!actionNode)return;actionNode.innerHTML='';const el=document.createElement('div');el.className='cc57-move';el.textContent=move.name.toUpperCase();el.style.color=move.accent;actionNode.appendChild(el);setTimeout(()=>el.remove(),800);window.dispatchEvent(new CustomEvent('cc57:attack',{detail:{fighter:fighter.id,move:move.id}}));}
function playAttack(fighterId,moveId){const f=fighters[fighterId];const move=f?.moves.find(m=>m.id===moveId);if(!move)return false;showMove(f,move);return true;}
function playVictory(fighterId){const f=fighters[fighterId];locate();if(!f||!victoryNode)return false;victoryNode.querySelector('strong').textContent=f.victory.title;victoryNode.querySelector('span').textContent=f.victory.subtitle;victoryNode.classList.remove('on');void victoryNode.offsetWidth;victoryNode.classList.add('on');clearTimeout(victoryTimer);victoryTimer=setTimeout(()=>victoryNode?.classList.remove('on'),2600);window.dispatchEvent(new CustomEvent('cc57:victory',{detail:{fighter:fighterId}}));return true;}
function setStage(stageId){const s=stages.find(x=>x.id===stageId);if(!s)return false;locate();const label=stageNode?.querySelector('.cc57-label');if(label)label.textContent=s.name.toUpperCase();if(stageNode){stageNode.dataset.stage=s.id;stageNode.dataset.layer=s.layer;}window.dispatchEvent(new CustomEvent('cc57:stage',{detail:s}));return true;}
function detectAttack(f){const id=String(f?.id||'').toLowerCase();const fighter=id.includes('mizzle')||id==='mike-mike'?'mizzle':id.includes('blackwayne')?'blackwayne':null;if(!fighter)return;const a=f.attack;if(!a)return;const token=String(a.id||a.name||a.kind||a.type||'attack');const key=fighter+':'+token;if(key===lastMove)return;lastMove=key;const k=token.toLowerCase();const list=fighters[fighter].moves;const move=/finish|ultimate|blackout|godkey/.test(k)?list[2]:/special|signature|super/.test(k)?list[1]:list[0];showMove(fighters[fighter],move);}
function install(){locate();if(typeof window.drawFighter==='function'&&!window.__CC57_DRAW_HOOK__){const original=window.drawFighter;window.drawFighter=function(f,t){try{detectAttack(f)}catch(_){}return original.apply(this,arguments)};window.__CC57_DRAW_HOOK__=true;}}
const observer=new MutationObserver(()=>{const text=(document.body.innerText||'').slice(-1200).toLowerCase();if(/blackwayne wins|mizzle wins|mike mike wins|victory|winner/.test(text)){const who=/mizzle|mike mike/.test(text)?'mizzle':'blackwayne';if(who!==lastFighter){lastFighter=who;playVictory(who);}}});
observer.observe(document.body,{subtree:true,childList:true,characterData:true});
const api={version:VERSION,mode:'character-specific-combat-and-stage-framework',fighters,stages,playAttack,playVictory,setStage,install,modelPipeline:{format:'glTF 2.0 / GLB',blackwayne:{sourceAtlas:fighters.blackwayne.sourceAtlas,status:'atlas-confirmed; true 3D mesh/rig not yet authored'},mizzle:{sourceAtlas:null,status:'original Mizzle source art not present in verified build; refusing substitute'}}};
window.CC57=api;window.__CC57__={version:VERSION,ready:true,characters:Object.keys(fighters),stageCount:stages.length,real3DModels:false};
install();window.addEventListener('resize',locate,{passive:true});
})();
