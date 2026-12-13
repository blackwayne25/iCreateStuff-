(()=>{'use strict';
const atlas=new Image();
atlas.src='/offline-v30/blackwayne-4frame.webp';
const originalDraw=drawFighter;
let frames=0;
function frameFor(f){
 const a=f.attack;
 if(f.stun>0||f.hp[f.active]<=0)return 0;
 if(f.y<-8)return 1;
 if(f.block)return 0;
 if(a){
  const kind=String(a.kind||'');
  if(kind==='finish'||kind==='special'||kind==='wand')return 3;
  if(/kick|knee|lowkick|highkick/.test(kind))return 2;
  return 2;
 }
 const moving=f.side===0?(P1.left||P1.right):mode==='local'?(P2.left||P2.right):Math.abs(f.aiMove||0)>.01;
 return moving?1:0;
}
drawFighter=function(f,t){
 const who=f&&activeWho(f);
 if(!f||who?.id!=='blackwayne'||!atlas.complete||!atlas.naturalWidth){originalDraw(f,t);return;}
 const frame=frameFor(f),sx=(frame%2)*64,sy=Math.floor(frame/2)*96,y=FLOOR+f.y;
 ctx.save();
 ctx.translate(f.x,y);
 ctx.scale(f.face<0?-1:1,1);
 ctx.fillStyle='rgba(0,0,0,.42)';
 ctx.beginPath();ctx.ellipse(0,4,43,10,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(atlas,sx,sy,64,96,-64,-190,128,192);
 const special=f.attack&&(f.attack.kind==='special'||f.attack.kind==='finish'||f.attack.kind==='wand');
 const awakened=f.ccWizardUntil&&game&&f.ccWizardUntil>game.elapsed;
 if(special||awakened){
  const pulse=.5+.5*Math.sin((t||0)*.018);
  ctx.globalCompositeOperation='screen';
  ctx.strokeStyle='rgba(174,63,255,'+(.42+.35*pulse)+')';
  ctx.shadowColor='#9d35ff';ctx.shadowBlur=18;ctx.lineWidth=4;
  ctx.beginPath();ctx.ellipse(0,-94,56+10*pulse,84+12*pulse,-.08,0,Math.PI*2);ctx.stroke();
  ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';
 }
 ctx.restore();
};
const bw=byId?.blackwayne;
if(bw){bw.role='Sentinel Prime Commando';bw.finisher='OMEGA GODKEY: BLACKOUT BREAKER';bw.special='OMEGA GODKEY';}
if(typeof PROFILES!=='undefined'&&PROFILES.blackwayne){PROFILES.blackwayne.weapon='OMEGA GODKEY';PROFILES.blackwayne.power='BLACKOUT BREAKER';}
window.__CC_BW_OMEGA__={get ready(){return atlas.complete&&!!atlas.naturalWidth;},get frames(){return 4;}};
})();