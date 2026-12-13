'use strict';
const D=require('../shared/data.js');
const {FACT,RAR,HEROES,HBY,SKILLS,SBY,WEAPONS,SUB,SKINS,STARTER,NAMES}=D;
const {hypot:hyp,cos,sin,atan2,PI}=Math;
let _id=1;const nid=()=>_id++;
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+.999)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const adiff=(a,b)=>{let d=a-b;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return Math.abs(d);};
const segDist=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=clamp(t,0,1);return hyp(px-ax-dx*t,py-ay-dy*t);};
const need=l=>40+22*l;
const RM={R:1,SR:1.03,SSR:1.06,UR:1.1},WM={R:1,SR:1.15,SSR:1.3,UR:1.5};
const pid=p=>p.isP&&!(p.fx.hack>0)?p.hero:'';
const lim=(g,x,y)=>{const d=hyp(x,y),R=g.R+40;return d>R?[x/d*R,y/d*R]:[x,y];};

function forE(g,p,cb){for(const t of g.players)if(t!==p&&!t.dead)cb(t);for(const m of g.mons)if(!m.dead)cb(m);}
function heal(t,a){if(t.dead)return;if(t.fx.anti>0)a*=.8;t.hp=Math.min(t.maxhp,t.hp+a);}
function cc(t,k,dur,v){
  if(t.dead||!(dur>0))return;if(t.isP&&pid(t)==='draven')dur*=.7;const f=t.fx;
  if(k==='stun')f.stun=Math.max(f.stun||0,dur);else if(k==='sil')f.sil=Math.max(f.sil||0,dur);else if(k==='blind')f.blind=Math.max(f.blind||0,dur);
  else if(k==='slow'){if(!f.slow||v>=f.slow.v)f.slow={v,t:dur};else f.slow.t=Math.max(f.slow.t,dur);}
}
function knock(t,fx,fy,d){const a=atan2(t.y-fy,t.x-fx);t.kv={x:cos(a)*d/.25,y:sin(a)*d/.25,t:.25};}
function addDot(t,src,dps,dur){t.dots.push({dps,t:dur,tt:.5,src:src?src.id:0});}
function applyFx(g,src,t,F,cx,cy,dmg){
  if(!F)return;
  if(F.stun)cc(t,'stun',F.stun);if(F.slow)cc(t,'slow',F.st||1.5,F.slow);if(F.sil)cc(t,'sil',F.sil);if(F.blind)cc(t,'blind',F.blind);
  if(F.kb)knock(t,cx,cy,F.kb);if(F.dot&&dmg)addDot(t,src,dmg*F.dot/3,3);if(F.vamp&&src.isP)heal(src,dmg*F.vamp);
  if(src.isP&&pid(src)==='omen'&&(F.stun||F.slow)){const a=atan2(cy-t.y,cx-t.x),d=Math.min(110,hyp(cx-t.x,cy-t.y));t.x+=cos(a)*d;t.y+=sin(a)*d;}
}

/* ---------- chỉ số ---------- */
function recalc(g,p){
  const h=p.h,f=FACT[h.f],L=p.lvl,duel=g.mode==='duel',id=pid(p),fx=p.fx;
  const rm=duel?1:RM[h.rar]*(1+.03*(p.star-1)),gl=1+.09*(L-1),gs=1+.06*(L-1);
  const W=WEAPONS[p.wp.type],wm=duel?1:WM[p.wp.rar],b=W.b,sub=duel?null:p.wp.sub;
  const s={hp:f.hp*gl*rm+(b.hp||0)*wm,mana:f.mana*(1+.08*(L-1)),atk:f.atk*gl*rm+(b.atk||0)*wm,ap:f.ap*gl*rm+(b.ap||0)*wm,armor:f.ar*gs+(b.armor||0)*wm,mr:f.mr*gs+(b.mr||0)*wm,
    as:1,cdr:(b.cdr||0)*wm,crit:(b.crit||0)*wm,ls:0,sv:0,pen:(b.pen||0)*wm,ms:f.ms+(b.ms||0)*wm};
  if(sub)s[sub.k]+=sub.v;
  const hr=p.maxhp?p.hp/p.maxhp:1,mis=1-hr;
  switch(id){
    case'zedric':s.ls+=.15;if(hr<.3)s.as*=1.4;break;case'darius':s.pen+=.18;break;case'akira':s.as*=1.12;break;
    case'taro':if(p.nearE>=2){s.armor*=1.1;s.mr*=1.1;}break;case'cinder':if(p.mana>.7*(p.maxmana||s.mana))s.ap*=1.12;break;
    case'brutus':s.atk*=1+.5*mis;s.ls+=.3*mis;break;case'krag':s.hp*=1.15;break;case'sylph':s.ms*=1.1;break;
    case'abyss':s.hp+=p.pc.abyss||0;break;case'ryoma':if(fx.inv>0)s.ms*=1.3;break;
    case'sol':if(g.mode==='br'&&g.zoneR<900){s.atk*=1.15;s.ap*=1.15;s.armor*=1.15;s.mr*=1.15;s.ms*=1.15;s.hp*=1.15;}break;
  }
  if(fx.riv>0)s.ms*=1.25;if(fx.sera>0){s.as*=1.15;s.ms*=1.15;}if(fx.mir>0)s.ms*=1.15;
  if(fx.buff){s.atk*=1+(fx.buff.atk||0);s.as*=1+(fx.buff.as||0);s.ms*=1+(fx.buff.ms||0);}
  if(fx.blue>0)s.cdr+=.15;
  if(fx.stolen>0){s.ms*=1.15;s.armor*=1.15;s.mr*=1.15;}if(fx.steal>0){s.ms*=.85;s.armor*=.85;s.mr*=.85;}
  s.cdr=id==='aurelia'?Math.min(s.cdr,.4)+s.ap/100*.03:Math.min(s.cdr,.4);
  p.S=s;p.maxhp=s.hp;p.maxmana=s.mana;p.r=(20+L*1.2)*(id==='krag'?1.2:1);if(p.hp>p.maxhp)p.hp=p.maxhp;
}

/* ---------- sát thương ---------- */
function hurt(g,src,t,amt,type,o){
  o=o||{};if(t.dead||t.spawnProt>0||!(amt>0))return 0;
  const sp=src&&src.isP?src:null,tid=t.isP?pid(t):'';
  if(sp&&!o.dot){
    const sid=pid(sp);
    if(sid==='vaelen'&&t.maxhp>sp.maxhp)amt*=1.2;
    if(sid==='nyx'&&type==='m'&&(t.fx.stun>0||t.fx.slow))amt*=1.18;
    if(t.fx.mark>0&&t.fx.markBy===sp.id)amt*=1.1;
    if(o.basic&&sp.fx.blind>0&&Math.random()<.35)return 0;
  }
  if(type!=='t'){
    const S=t.S||{armor:15,mr:15};let ar=type==='p'?S.armor:S.mr;if(t.fx.steal>0)ar*=.85;
    if(type==='p'&&sp)ar*=1-sp.S.pen;amt*=100/(100+Math.max(0,ar));
  }
  if(o.basic&&type==='p'&&tid==='gorgon')amt*=.85;
  if(t.shield>0){const a=Math.min(t.shield,amt);t.shield-=a;amt-=a;}
  t.hp-=amt;
  if(sp&&sp!==t){if(t.isP)t.hitBy[sp.id]=g.t;t.combat=g.t;sp.combat=g.t;if(t.mon)t.tgt=sp;}
  if(amt>=1&&!o.quiet)g.ev.push(['d',t.x|0,(t.y-t.r)|0,Math.round(amt),type,o.crit?1:0]);
  if(sp&&!o.dot){if(type==='p'&&sp.S.ls)heal(sp,amt*sp.S.ls);else if(type==='m'&&sp.S.sv)heal(sp,amt*sp.S.sv);}
  if(tid==='thorn'&&type==='p'&&sp&&!o.refl)hurt(g,t,sp,amt*.15,'m',{refl:1,quiet:1});
  if(t.hp<=0)die(g,t,src);
  return amt;
}
function addXp(g,p,n){
  if(!p.isP||p.dead||g.mode==='duel')return;if(pid(p)==='eldrin')n*=1.1;p.xp+=n;
  while(p.lvl<15&&p.xp>=need(p.lvl)){p.xp-=need(p.lvl);levelUp(g,p);}if(p.lvl>=15)p.xp=Math.min(p.xp,need(15)-1);
}
function levelUp(g,p){const o=p.maxhp;p.lvl++;recalc(g,p);p.hp=Math.min(p.maxhp,p.hp+(p.maxhp-o)+p.maxhp*.1);p.pend++;g.ev.push(['lv',p.x|0,p.y|0,p.lvl]);if(!p.cards)offer(g,p);}
function offer(g,p){
  if(p.pend<=0||!p.pool.length){p.pend=0;return;}
  const w={R:6,SR:3,SSR:1},k=pid(p)==='vesper'?1.2:1;const pool=p.pool.map(i=>SBY[i]).filter(Boolean),out=[];
  for(let i=0;i<3&&pool.length;i++){let tot=0;const ws=pool.map(s=>{const x=w[s.rar]*(s.rar==='R'?1:k);tot+=x;return x;});let r=Math.random()*tot,j=0;while(j<pool.length-1&&(r-=ws[j])>0)j++;out.push(pool[j].id);pool.splice(j,1);}
  p.cards=out;
}
function pickCard(g,p,i,slot){
  if(!p.cards)return;if(i>=0&&i<p.cards.length&&slot>=0&&slot<3){p.slots[slot]=p.cards[i];p.cd[slot]=0;}
  p.cards=null;p.pend--;if(p.pend>0)offer(g,p);
}
function die(g,t,src){
  if(t.dead)return;t.dead=true;
  if(!t.isP){
    t.respT=t.elite?60:30;for(let i=0;i<(t.elite?10:4);i++)g.crystals.push({x:t.x+rnd(-50,50),y:t.y+rnd(-50,50),v:6});
    if(t.elite)g.orbs.push({x:t.x,y:t.y,k:Math.random()<.5?'red':'blue'});
    if(src&&src.isP)addXp(g,src,t.xp);return;
  }
  let kl=src&&src.isP&&src!==t?src:null;
  if(!kl){let bt=-1;for(const i in t.hitBy)if(g.t-t.hitBy[i]<6&&t.hitBy[i]>bt){bt=t.hitBy[i];kl=g.byId.get(+i);}}
  if(kl&&kl!==t&&!kl.dead){
    kl.kills++;kl.streak++;let xp=60+t.lvl*18;const kid=pid(kl);if(kid==='jax'&&t.streak>=2)xp*=2;addXp(g,kl,xp);
    if(kid==='morgana'){kl.mana=Math.min(kl.maxmana,kl.mana+kl.maxmana*.08);heal(kl,kl.maxhp*.05);}
    if(kid==='ryoma')kl.fx.inv=1.5;
    if(kid==='vex')g.sums.push({id:nid(),o:kl.id,kind:'min',x:t.x,y:t.y,t:5,r:14,cd:0,dmg:20+kl.S.atk*.5});
  }
  for(const i in t.hitBy)if(g.t-t.hitBy[i]<5){const a=g.byId.get(+i);if(a&&a!==kl&&!a.dead&&pid(a)==='ryoma')a.fx.inv=1.5;}
  for(let i=0;i<6+t.lvl;i++)g.crystals.push({x:t.x+rnd(-70,70),y:t.y+rnd(-70,70),v:8});
  g.ev.push(['k',kl?kl.name:'Vòng bo',t.name,t.hero]);
  t.streak=0;t.dots.length=0;
  if(g.mode==='br'){t.place=g.alive()+1;if(t.human&&!t.ended)g.endFor(t,t.place,false);}
}

/* ---------- cộng hưởng ---------- */
function resonance(g,p,t,ty){
  const np=ty.filter(x=>x==='p').length;let nm;
  if(np===3){nm='Phá Thiên Kích';if(t)hurt(g,p,t,Math.max(25,(t.maxhp-t.hp)*.12),'t',{});}
  else if(np===0){nm='Vụ Nổ Nguyên Tố';for(let i=0;i<3;i++)p.cd[i]*=.7;p.mana=Math.min(p.maxmana,p.mana+p.maxmana*.2);}
  else{nm='Song Cực Hỗn Mang';if(t)t.fx.steal=3;p.fx.stolen=3;}
  g.ev.push(['res',p.x|0,p.y|0,nm,p.id]);
  const id=pid(p);if(id==='sylas'){p.shield+=p.maxhp*.25;p.shT=Math.max(p.shT,4);}if(id==='aether'&&Math.random()<.2)p.cd[0]=0;
}
function chainReg(g,p,m,t){
  const c=p.chain;if(m.slot<0||c.last===m.cid)return;
  if(m.slot===c.next){
    if(c.next===0){c.t=2.5;c.ty=[];}
    if(c.t>0){c.next++;c.ty.push(m.type);c.last=m.cid;if(c.next===3){c.next=0;c.t=0;resonance(g,p,t,c.ty);}}
  }else if(m.slot===0){c.next=1;c.t=2.5;c.ty=[m.type];c.last=m.cid;}
}
function elecZone(g,own,z,m){
  if(z.shock>0)return;z.shock=.6;
  forE(g,own,t=>{if(hyp(t.x-z.x,t.y-z.y)<=z.rad+t.r){cc(t,'stun',1);hurt(g,own,t,m.dmg*.3,'m',{quiet:0});}});
  g.ev.push(['res',z.x|0,z.y|0,'Điện Giật Lan',own.id]);
}
/* ---------- trúng chiêu ---------- */
function skHit(g,m,t,cx,cy){
  const own=g.byId.get(m.o);if(!own)return;
  const done=hurt(g,own,t,m.dmg,m.type,{skill:1});
  if(m.third)hurt(g,own,t,m.dmg*.12,'t',{quiet:1});
  applyFx(g,own,t,m.fx,cx,cy,done);
  const id=pid(own);
  if(id==='ignis'&&m.type==='m')addDot(t,own,t.maxhp*.02,3);
  if(id==='lyra'&&m.type==='m'&&t.isP){own.lc[t.id]=(own.lc[t.id]||0)+1;if(own.lc[t.id]>=3){own.lc[t.id]=0;cc(t,'stun',1);t.fx.frozen=1;}}
  if(id==='zephyr'&&!m.nochain){let n=0;forE(g,own,u=>{if(n<2&&u!==t&&!u.dead&&hyp(u.x-t.x,u.y-t.y)<260){n++;hurt(g,own,u,done*.4,'m',{});g.ev.push(['bolt',t.x|0,t.y|0,u.x|0,u.y|0]);}});}
  if(id==='zara'&&m.slot===2&&t.isP)t.fx.hack=3;
  if(id==='orion'){t.fx.mark=5;t.fx.markBy=own.id;}
  if(id==='lumina'&&own.lum<=0){own.lum=6;hurt(g,own,t,15+own.S.ap*.3,'t',{});cc(t,'blind',1.2);}
  chainReg(g,own,m,t);
}
function onBasic(g,p,t,m){
  const id=pid(p),type=m.type;
  if(id==='bolt'&&p.mv>=2){hurt(g,p,t,20+p.S.ap*.4,'m',{});p.mv=0;}
  hurt(g,p,t,m.dmg,type,{basic:1,crit:m.crit});
  if(p.fx.kael>0){p.fx.kael=0;hurt(g,p,t,m.dmg,type,{basic:1});hurt(g,p,t,m.dmg*.3,'t',{});}
  if(p.fx.fblade>0){p.fx.fblade=0;const x=t.x,y=t.y;forE(g,p,u=>{if(hyp(u.x-x,u.y-y)<120+u.r)hurt(g,p,u,40+p.S.ap*.5+p.S.atk*.3,'m',{});});g.ev.push(['nova',x|0,y|0,120,'fire']);}
  if(id==='kira'&&m.cnt%3===0)cc(t,'slow',1,.25);
  if(p.wp.type==='hammer'&&m.cnt%3===0)cc(t,'slow',1.5,.35);
  if(id==='malakor'&&t.isP&&g.t-(p.mal[t.id]||-99)>8){p.mal[t.id]=g.t;cc(t,'sil',.75);}
  if(p.fx.red>0){addDot(t,p,p.S.atk*.15+4,2);cc(t,'slow',.8,.3);}
  if(id==='akira'&&m.crit)p.cd[0]=Math.max(0,p.cd[0]-.5);
}
function basicAtk(g,p){
  const W=WEAPONS[p.wp.type],S=p.S,id=pid(p);
  p.atkCd=id==='valen'?W.cd:W.cd/S.as;p.atkCnt++;const ang=p.ang;
  let type=p.wp.type==='staff'?'m':'p';
  let amt={sword:S.atk,dual:S.atk*.6,staff:8+S.ap*.8+S.atk*.3,gun:S.atk*.85,hammer:S.atk*1.1}[p.wp.type];
  if(id==='celeste'&&p.atkCnt%2===0)type='m';
  const crit=Math.random()<S.crit,ns=id==='nova'&&p.still>=1;if(crit)amt*=1.75+(ns?.2:0);
  const m={o:p.id,basic:1,type,dmg:amt,crit,cnt:p.atkCnt},rg=W.rg*(ns?1.25:1);
  if(W.melee){g.ev.push(['sw',p.x|0,p.y|0,+ang.toFixed(2),rg|0,W.arc]);
    forE(g,p,t=>{if(hyp(t.x-p.x,t.y-p.y)<=rg+t.r+p.r*.5&&adiff(atan2(t.y-p.y,t.x-p.x),ang)<=W.arc/2)onBasic(g,p,t,m);});}
  else g.proj.push({id:nid(),x:p.x+cos(ang)*p.r,y:p.y+sin(ang)*p.r,vx:cos(ang)*W.sp,vy:sin(ang)*W.sp,rg,rad:10,m,pi:id==='valen',hit:{},el:type==='m'?'light':'steel',own:p.id,bas:1});
}
/* ---------- tung chiêu ---------- */
function cast(g,p,slot,ax,ay){
  if(p.dead||g.lock||p.ended)return;const sid=p.slots[slot];if(!sid||p.cd[slot]>0||p.fx.stun>0||p.fx.sil>0)return;
  const sk=SBY[sid];if(p.mana<sk.mana)return;
  p.mana-=sk.mana;p.cd[slot]=sk.cd*(1-p.S.cdr);
  let ang=atan2(ay-p.y,ax-p.x);if(!isFinite(ang))ang=p.ang;p.ang=ang;
  const S=p.S,P=sk.p,stat=sk.t==='p'?S.atk:S.ap,id=pid(p);
  const third=id==='viktor'&&p.chain.next===2&&p.chain.t>0&&slot===2;
  let rm=1;const sm=third?1.35:1;if(id==='sora'&&p.wind>=100){rm=1.2;p.wind=0;}
  const m={o:p.id,slot,cid:nid(),type:sk.t,el:sk.el,dmg:sk.dmg+sk.sc*stat,fx:sk.fx,third,sid};
  const dx=cos(ang),dy=sin(ang);let self=false;
  switch(sk.k){
    case'proj':{let n=P.n||1,spr=P.spr||.25;if(n===1&&p.shield>0){n=3;spr=.34;g.ev.push(['res',p.x|0,p.y|0,'Phản Xạ Phân Tán',p.id]);}
      for(let i=0;i<n;i++){const a=ang+(i-(n-1)/2)*spr,sp=P.sp||600;g.proj.push({id:nid(),x:p.x+cos(a)*p.r,y:p.y+sin(a)*p.r,vx:cos(a)*sp,vy:sin(a)*sp,rg:(P.rg||560)*rm,rad:(P.rad||14)*sm,m,pi:P.pi,hit:{},el:sk.el,own:p.id});}break;}
    case'dash':case'leap':{const d=(P.d||280)*rm,x0=p.x,y0=p.y,[x1,y1]=lim(g,x0+dx*d,y0+dy*d);
      if(sk.k==='dash'){forE(g,p,t=>{if(segDist(t.x,t.y,x0,y0,x1,y1)<=(P.w||55)+t.r)skHit(g,m,t,x0,y0);});
        for(const z of g.zones)if(z.el==='fire'&&segDist(z.x,z.y,x0,y0,x1,y1)<=z.rad){p.fx.fblade=6;g.ev.push(['res',p.x|0,p.y|0,'Hỏa Long Trảm',p.id]);break;}}
      p.x=x1;p.y=y1;g.ev.push(['dash',x0|0,y0|0,x1|0,y1|0,sk.el]);
      if(sk.k==='leap'){forE(g,p,t=>{if(hyp(t.x-x1,t.y-y1)<=(P.rad||120)*sm+t.r)skHit(g,m,t,x1,y1);});g.ev.push(['nova',x1|0,y1|0,(P.rad||120)|0,sk.el]);}
      break;}
    case'blink':{const d=Math.min(P.d||340,hyp(ax-p.x,ay-p.y)),[x1,y1]=lim(g,p.x+dx*d,p.y+dy*d);g.ev.push(['dash',p.x|0,p.y|0,x1|0,y1|0,sk.el]);p.x=x1;p.y=y1;self=true;break;}
    case'nova':{const r=(P.rad||140)*sm*rm;forE(g,p,t=>{if(hyp(t.x-p.x,t.y-p.y)<=r+t.r)skHit(g,m,t,p.x,p.y);});g.ev.push(['nova',p.x|0,p.y|0,r|0,sk.el]);break;}
    case'cone':{const r=(P.rad||170)*sm*rm,an=P.ang||1.6;forE(g,p,t=>{if(hyp(t.x-p.x,t.y-p.y)<=r+t.r&&adiff(atan2(t.y-p.y,t.x-p.x),ang)<=an/2+.1)skHit(g,m,t,p.x,p.y);});g.ev.push(['cone',p.x|0,p.y|0,+ang.toFixed(2),r|0,an,sk.el]);break;}
    case'beam':{const L=(P.rg||480)*rm,x1=p.x+dx*L,y1=p.y+dy*L,w=(P.w||24)*sm;forE(g,p,t=>{if(segDist(t.x,t.y,p.x,p.y,x1,y1)<=w+t.r)skHit(g,m,t,p.x,p.y);});
      if(sk.el==='elec')for(const z of g.zones)if((z.el==='water'||z.el==='ice')&&segDist(z.x,z.y,p.x,p.y,x1,y1)<=z.rad)elecZone(g,p,z,m);
      g.ev.push(['beam',p.x|0,p.y|0,x1|0,y1|0,sk.el]);break;}
    case'shield':p.shield+=m.dmg;p.shT=P.dur||4;self=true;break;
    case'heal':heal(p,p.maxhp*(P.pct||.08)+m.dmg*.5);g.ev.push(['heal',p.x|0,p.y|0]);self=true;break;
    case'buff':p.fx.buff={atk:P.atk||0,as:P.as||0,ms:P.ms||0,t:P.dur||4};self=true;break;
    case'zone':case'vortex':case'bomb':{let cx,cy;if(P.at==='s'){cx=p.x;cy=p.y;}else{const d=Math.min(hyp(ax-p.x,ay-p.y),(P.rg||440)*rm);cx=p.x+dx*d;cy=p.y+dy*d;}
      if(sk.k==='bomb')g.bombs.push({x:cx,y:cy,t:P.delay||1,rad:(P.rad||110)*sm,m});
      else g.zones.push({id:nid(),x:cx,y:cy,rad:(P.rad||130)*sm,dur:P.dur||3,tt:.2,el:sk.el,vort:sk.k==='vortex',pull:P.pull||0,m,own:p.id});break;}
    case'turret':g.sums.push({id:nid(),o:p.id,kind:'tur',x:p.x+dx*40,y:p.y+dy*40,t:P.dur||8,r:16,cd:.3,m:{o:p.id,slot:-1,cid:nid(),type:'p',el:'steel',dmg:m.dmg,fx:null}});self=true;break;
  }
  if(id==='kaelen'&&sk.k==='dash')p.fx.kael=4;
  if(id==='rivena')p.fx.riv=1.5;
  if(id==='seraphina'&&(sk.k==='shield'||sk.k==='heal'))p.fx.sera=4;
  if(id==='echo'&&++p.notes>=3){p.notes=0;forE(g,p,t=>{if(hyp(t.x-p.x,t.y-p.y)<260+t.r)cc(t,'stun',.8);});g.ev.push(['nova',p.x|0,p.y|0,260,'none']);}
  if(id==='krix'&&['nova','cone','zone','bomb','vortex'].includes(sk.k))for(let i=0;i<2;i++)g.bombs.push({x:p.x+rnd(-60,60),y:p.y+rnd(-60,60),t:1,rad:70,m:{o:p.id,slot:-1,cid:nid(),type:'p',el:'steel',dmg:25+S.atk*.4,fx:null}});
  if(id==='mirella'&&sk.t==='m')g.zones.push({id:nid(),x:p.x,y:p.y,rad:130,dur:3,tt:.2,el:'water',vort:false,pull:0,mir:1,m:{o:p.id,slot:-1,cid:nid(),type:'m',el:'water',dmg:5,fx:{slow:.3,st:.8}},own:p.id});
  if(self){let bt=null,bd=520;forE(g,p,t=>{const d=hyp(t.x-p.x,t.y-p.y);if(d<bd){bd=d;bt=t;}});chainReg(g,p,m,bt);}
}
/* ---------- cập nhật ---------- */
function tickFx(g,o,dt){
  const fx=o.fx;for(const k in fx){const v=fx[k];if(typeof v==='number'&&v>0)fx[k]=v-dt;}
  if(fx.slow){fx.slow.t-=dt;if(fx.slow.t<=0)delete fx.slow;}if(fx.buff){fx.buff.t-=dt;if(fx.buff.t<=0)delete fx.buff;}
  if(o.kv){o.x+=o.kv.x*dt;o.y+=o.kv.y*dt;o.kv.t-=dt;if(o.kv.t<=0)o.kv=null;}
  for(let i=o.dots.length-1;i>=0;i--){const d=o.dots[i];d.t-=dt;d.tt-=dt;if(d.tt<=0){d.tt+=.5;hurt(g,g.byId.get(d.src),o,d.dps*.5,'m',{dot:1});if(o.dead)return;}if(d.t<=0)o.dots.splice(i,1);}
}
function updPlayer(g,p,dt){
  const fx=p.fx,id=pid(p);
  tickFx(g,p,dt);if(p.dead)return;
  p.lum-=dt;p.spawnProt-=dt;p.ruk-=dt;if(p.shT>0){p.shT-=dt;if(p.shT<=0)p.shield=0;}
  for(let i=0;i<3;i++)p.cd[i]=Math.max(0,p.cd[i]-dt);
  if(p.chain.t>0){p.chain.t-=dt;if(p.chain.t<=0)p.chain.next=0;}
  if(id==='taro'){p.nt-=dt;if(p.nt<=0){p.nt=.25;let n=0;forE(g,p,t=>{if(hyp(t.x-p.x,t.y-p.y)<170)n++;});p.nearE=n;}}
  recalc(g,p);
  const S=p.S;
  heal(p,p.maxhp*.004*dt);p.mana=Math.min(p.maxmana,p.mana+(4+(fx.blue>0?6:0))*dt);
  if(id==='gear'&&g.t-p.combat>4)heal(p,p.maxhp*.03*dt);
  if(id==='ruk'&&p.hp<p.maxhp*.4&&p.ruk<=0){p.ruk=20;forE(g,p,t=>{if(hyp(t.x-p.x,t.y-p.y)<280)knock(t,p.x,p.y,200);});g.ev.push(['nova',p.x|0,p.y|0,280,'none']);}
  if(id==='malphas')forE(g,p,t=>{if(hyp(t.x-p.x,t.y-p.y)<190+t.r){hurt(g,p,t,(10+S.ap*.15)*dt,'m',{dot:1,quiet:1});t.fx.anti=.3;}});
  let inB=false;if(id==='fae'){for(const b of g.bush)if(hyp(b[0]-p.x,b[1]-p.y)<b[2]){inB=true;break;}p.bushT=inB?p.bushT+dt:0;p.hidden=p.bushT>=1;if(inB)heal(p,p.maxhp*.02*dt);}else p.hidden=false;
  const stun=fx.stun>0||g.lock;let mx=p.in.mx,my=p.in.my;const ml=hyp(mx,my);if(ml>1){mx/=ml;my/=ml;}
  const spd=S.ms*(fx.slow?1-fx.slow.v:1);
  if(ml>.05&&!stun){p.x+=mx*spd*dt;p.y+=my*spd*dt;p.mv+=dt;p.still=0;p.wind=Math.min(100,p.wind+spd*dt/12);}else{p.mv=0;p.still+=dt;}
  if(id!=='sylph')for(const m of g.mons)if(!m.dead){const d=hyp(p.x-m.x,p.y-m.y),mr=p.r+m.r;if(d<mr&&d>.1){p.x+=(p.x-m.x)/d*(mr-d);p.y+=(p.y-m.y)/d*(mr-d);}}
  for(const q of g.players)if(q!==p&&!q.dead){const d=hyp(p.x-q.x,p.y-q.y),mr=p.r+q.r;if(d<mr&&d>.1){const k=(mr-d)/2;p.x+=(p.x-q.x)/d*k;p.y+=(p.y-q.y)/d*k;}}
  [p.x,p.y]=lim(g,p.x,p.y);
  const ax=p.in.ax,ay=p.in.ay;if(isFinite(ax)&&isFinite(ay)&&(ax!==p.x||ay!==p.y))p.ang=atan2(ay-p.y,ax-p.x);
  p.atkCd-=dt;if(p.in.atk&&p.atkCd<=0&&!stun)basicAtk(g,p);
  if(g.zoneOn&&hyp(p.x,p.y)>g.zoneR){hurt(g,null,p,p.maxhp*.03*(1+g.t/300)*dt,'t',{quiet:1});}
  if(p.dead)return;
  const pr=p.r+(id==='pip'?30:18);
  for(let i=g.crystals.length-1;i>=0;i--){const c=g.crystals[i];if(Math.abs(c.x-p.x)<pr+8&&Math.abs(c.y-p.y)<pr+8&&hyp(c.x-p.x,c.y-p.y)<pr){g.crystals[i]=g.crystals[g.crystals.length-1];g.crystals.pop();addXp(g,p,c.v);p.mana=Math.min(p.maxmana,p.mana+1.5);if(id==='abyss'){p.pc.abyss=(p.pc.abyss||0)+5;p.hp+=5;}}}
  for(let i=g.orbs.length-1;i>=0;i--){const o=g.orbs[i];if(hyp(o.x-p.x,o.y-p.y)<p.r+22){fx[o.k]=60;g.orbs.splice(i,1);g.ev.push(['res',p.x|0,p.y|0,o.k==='red'?'Bùa Đỏ':'Bùa Xanh',p.id]);}}
}
function updMon(g,m,dt){
  if(m.dead){m.respT-=dt;if(m.respT<=0){m.dead=false;m.hp=m.maxhp;m.x=m.hx;m.y=m.hy;m.fx={};m.dots=[];m.tgt=null;}return;}
  tickFx(g,m,dt);if(m.dead)return;m.atkCd-=dt;
  let tg=m.tgt;if(tg&&(tg.dead||hyp(tg.x-m.hx,tg.y-m.hy)>560||tg.fx.inv>0||tg.hidden))tg=m.tgt=null;
  if(!tg){let bd=m.elite?280:230;for(const p of g.players){if(p.dead||p.fx.inv>0||p.hidden||p.spawnProt>0)continue;const d=hyp(p.x-m.x,p.y-m.y);if(d<bd){bd=d;tg=p;}}m.tgt=tg;}
  if(m.fx.stun>0)return;const sp=(m.elite?130:160)*(m.fx.slow?1-m.fx.slow.v:1);
  if(tg){const d=hyp(tg.x-m.x,tg.y-m.y);if(d>m.r+tg.r){const a=atan2(tg.y-m.y,tg.x-m.x);m.x+=cos(a)*sp*dt;m.y+=sin(a)*sp*dt;}else if(m.atkCd<=0){m.atkCd=1;hurt(g,m,tg,m.dmg,'p',{});}}
  else{const d=hyp(m.hx-m.x,m.hy-m.y);if(d>6){const a=atan2(m.hy-m.y,m.hx-m.x);m.x+=cos(a)*200*dt;m.y+=sin(a)*200*dt;}m.hp=Math.min(m.maxhp,m.hp+m.maxhp*.1*dt);}
}
function updProj(g,dt){
  for(let i=g.proj.length-1;i>=0;i--){
    const pr=g.proj[i],m=pr.m;pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;pr.rg-=hyp(pr.vx,pr.vy)*dt;
    let dead=pr.rg<=0||hyp(pr.x,pr.y)>g.R+200;const own=g.byId.get(pr.own);
    if(!dead&&own&&!pr.bas){
      if(pr.el==='fire')for(const z of g.zones)if(z.vort&&z.own===pr.own&&!z.fire&&hyp(z.x-pr.x,z.y-pr.y)<z.rad){z.fire=1;z.rad*=2;z.pull*=1.5;z.m=Object.assign({},z.m,{el:'fire',type:'m'});z.dur=Math.max(z.dur,3);z.el='fire';g.ev.push(['res',z.x|0,z.y|0,'Bão Lửa Khổng Lồ',pr.own]);dead=true;break;}
      if(!dead&&pr.el==='elec'&&!pr.ez)for(const z of g.zones)if((z.el==='water'||z.el==='ice')&&hyp(z.x-pr.x,z.y-pr.y)<z.rad){pr.ez=1;elecZone(g,own,z,m);break;}
    }
    if(!dead&&own){
      const test=t=>{if(!dead||pr.pi){if(!pr.hit[t.id]&&hyp(t.x-pr.x,t.y-pr.y)<pr.rad+t.r){pr.hit[t.id]=1;if(pr.bas)onBasic(g,own,t,m);else skHit(g,m,t,pr.x-pr.vx*.1,pr.y-pr.vy*.1);if(!pr.pi)dead=true;}}};
      for(const t of g.players)if(t!==own&&!t.dead&&!dead)test(t);for(const t of g.mons)if(!t.dead&&!dead)test(t);
    }
    if(dead)g.proj.splice(i,1);
  }
}
function updZones(g,dt){
  for(let i=g.zones.length-1;i>=0;i--){
    const z=g.zones[i];z.dur-=dt;z.tt-=dt;z.shock-=dt;const tick=z.tt<=0;if(tick)z.tt+=.5;const own=g.byId.get(z.own);
    if(own){forE(g,own,t=>{if(hyp(t.x-z.x,t.y-z.y)<=z.rad+t.r){
        if(z.vort){const a=atan2(z.y-t.y,z.x-t.x),d=Math.min(z.pull*dt,hyp(z.x-t.x,z.y-t.y));t.x+=cos(a)*d;t.y+=sin(a)*d;}
        if(tick)skHit(g,z.m,t,z.x,z.y);}});
      if(z.mir&&!own.dead&&hyp(own.x-z.x,own.y-z.y)<=z.rad)own.fx.mir=.3;}
    if(z.dur<=0)g.zones.splice(i,1);
  }
  for(let i=g.bombs.length-1;i>=0;i--){const b=g.bombs[i];b.t-=dt;if(b.t<=0){const own=g.byId.get(b.m.o);if(own)forE(g,own,t=>{if(hyp(t.x-b.x,t.y-b.y)<=b.rad+t.r)skHit(g,b.m,t,b.x,b.y);});g.ev.push(['nova',b.x|0,b.y|0,b.rad|0,b.m.el]);g.bombs.splice(i,1);}}
  for(let i=g.sums.length-1;i>=0;i--){
    const s=g.sums[i];s.t-=dt;s.cd-=dt;const own=g.byId.get(s.o);if(!own||s.t<=0){g.sums.splice(i,1);continue;}
    let tg=null,bd=s.kind==='tur'?430:320;forE(g,own,t=>{const d=hyp(t.x-s.x,t.y-s.y);if(d<bd&&!(t.fx.inv>0)){bd=d;tg=t;}});
    if(!tg)continue;const a=atan2(tg.y-s.y,tg.x-s.x);
    if(s.kind==='tur'){if(s.cd<=0){s.cd=.8;g.proj.push({id:nid(),x:s.x,y:s.y,vx:cos(a)*800,vy:sin(a)*800,rg:480,rad:10,m:s.m,hit:{},el:'steel',own:s.o});}}
    else{if(bd>s.r+tg.r){s.x+=cos(a)*190*dt;s.y+=sin(a)*190*dt;}else if(s.cd<=0){s.cd=.8;hurt(g,own,tg,s.dmg,'p',{});}}
  }
}
/* ---------- Bot ---------- */
function skR(sk){const P=sk.p;switch(sk.k){case'proj':return(P.rg||560)*.85;case'dash':case'leap':return P.d||280;case'nova':return(P.rad||140)*.8;case'cone':return P.rad||170;case'beam':return P.rg||480;
  case'zone':case'bomb':case'vortex':return P.at==='s'?(P.rad||130)*.8:(P.rg||440)*.85;case'turret':return 300;default:return 0;}}
function think(g,b,dt){
  const ai=b.ai;ai.t-=dt;if(ai.t>0)return;ai.t=rnd(.12,.25);const inp=b.in,hr=b.hp/b.maxhp,W=WEAPONS[b.wp.type];
  if(b.cards){let sl=b.slots.indexOf(null);if(sl<0)sl=ri(0,2);pickCard(g,b,ri(0,b.cards.length-1),sl);}
  let tg=null,bd=1e9;for(const p of g.players){if(p===b||p.dead||p.fx.inv>0||p.hidden)continue;const d=hyp(p.x-b.x,p.y-b.y);if(d<bd){bd=d;tg=p;}}
  const sight=g.mode==='duel'?3000:620;if(bd>sight)tg=null;
  const toward=(x,y,s)=>{const a=atan2(y-b.y,x-b.x);inp.mx=cos(a)*(s||1);inp.my=sin(a)*(s||1);};
  inp.atk=0;inp.mx=inp.my=0;
  if(g.zoneOn&&hyp(b.x,b.y)>g.zoneR-110){toward(0,0);if(tg){inp.ax=tg.x;inp.ay=tg.y;}return;}
  if(tg){
    const fight=g.mode==='duel'||hr>.38||tg.hp/tg.maxhp<hr;inp.ax=tg.x;inp.ay=tg.y;
    if(fight){
      const ideal=W.melee?W.rg*.75:300;
      if(bd>ideal+30)toward(tg.x,tg.y);else if(!W.melee&&bd<ideal-90){toward(tg.x,tg.y,-1);}else{const a=atan2(tg.y-b.y,tg.x-b.x)+PI/2*ai.dir;inp.mx=cos(a)*.6;inp.my=sin(a)*.6;}
      if(bd<W.rg+tg.r+10)inp.atk=1;
      for(let s=0;s<3;s++){const id=b.slots[s];if(!id||b.cd[s]>0||Math.random()<.4)continue;const sk=SBY[id];if(b.mana<sk.mana)continue;const r=skR(sk);
        if(r===0){if((sk.k==='shield'||sk.k==='heal')&&hr<.75&&bd<500)cast(g,b,s,tg.x,tg.y);else if((sk.k==='buff'||sk.k==='blink')&&bd<400&&sk.k==='buff')cast(g,b,s,tg.x,tg.y);}
        else if(bd<=r&&(sk.k!=='dash'||bd>130)){cast(g,b,s,tg.x+(tg.in?tg.in.mx*120:0),tg.y+(tg.in?tg.in.my*120:0));break;}}
    }else{toward(tg.x,tg.y,-1);for(let s=0;s<3;s++){const id=b.slots[s];if(id&&b.cd[s]<=0&&b.mana>=SBY[id].mana&&['blink','shield','heal'].includes(SBY[id].k)&&bd<350){cast(g,b,s,b.x-(tg.x-b.x),b.y-(tg.y-b.y));break;}}}
    return;
  }
  let best=null,bdd=800;
  if(hr>.5&&b.lvl<10)for(const m of g.mons)if(!m.dead&&!m.elite){const d=hyp(m.x-b.x,m.y-b.y);if(d<500&&d<bdd){bdd=d;best=m;}}
  if(!best)for(const c of g.crystals){const d=Math.abs(c.x-b.x)+Math.abs(c.y-b.y);if(d<bdd){bdd=d;best=c;}}
  if(best){toward(best.x,best.y);if(best.mon){inp.ax=best.x;inp.ay=best.y;if(hyp(best.x-b.x,best.y-b.y)<W.rg+best.r+10)inp.atk=1;}}
  else{if(!ai.wp||hyp(ai.wp[0]-b.x,ai.wp[1]-b.y)<80){const a=rnd(0,2*PI),r=rnd(0,g.zoneR*.8);ai.wp=[cos(a)*r,sin(a)*r];}toward(ai.wp[0],ai.wp[1]);}
}
/* ---------- tạo người chơi ---------- */
function cleanInfo(i){
  i=i||{};const h=HBY[i.hero];if(!h)return null;const w=i.wp||{};const type=WEAPONS[w.type]?w.type:'sword',rar=RAR.includes(w.rar)?w.rar:'R',idx=RAR.indexOf(rar);
  let sub=null;if(w.sub&&SUB[w.sub.k])sub={k:w.sub.k,v:clamp(+w.sub.v||0,0,SUB[w.sub.k].v[idx])};
  let pool=(Array.isArray(i.pool)?i.pool:[]).filter(x=>SBY[x]).slice(0,80);if(pool.length<3)pool=STARTER.slice();
  return{hero:h.id,wp:{type,rar,sub},pool:[...new Set(pool)],name:String(i.name||'Chiến Binh').replace(/[<>&"']/g,'').slice(0,16)||'Chiến Binh',star:clamp(Math.floor(+i.star||1),1,5),
    skin:SKINS.some(s=>s.id===i.skin)?i.skin:'s00',mmr:clamp(Math.floor(+i.mmr||1000),0,9999)};
}
function botInfo(){
  const h=pick(HEROES),f=h.f;const type=f===0?pick(['sword','dual']):f===2?'gun':f===3?'hammer':'staff';
  return{hero:h.id,wp:{type,rar:'R',sub:null},pool:SKILLS.map(s=>s.id).sort(()=>Math.random()-.5).slice(0,22),name:pick(NAMES)+pick(NAMES)+ri(1,99),star:1,skin:pick(SKINS).id,mmr:1000};
}
function mkP(g,i,ws){
  const h=HBY[i.hero];
  const p={isP:1,id:nid(),name:i.name,h,hero:h.id,wp:i.wp,star:i.star,skin:i.skin,human:!!ws,ws:ws||null,pool:i.pool,mmr:i.mmr,x:0,y:0,r:22,lvl:1,xp:0,hp:1,mana:1,maxhp:0,S:{},
    slots:[null,null,null],cd:[0,0,0],pend:0,cards:null,shield:0,shT:0,fx:{},dots:[],in:{mx:0,my:0,ax:0,ay:0,atk:0},ang:0,atkCd:0,atkCnt:0,kills:0,streak:0,dead:false,
    combat:-9,hitBy:{},chain:{next:0,t:0,ty:[],last:0},pc:{},mv:0,still:0,wind:0,notes:0,lum:0,lc:{},mal:{},place:0,spawnProt:0,ruk:0,nt:0,nearE:0,bushT:0,hidden:false,ended:false,
    ai:ws?null:{t:rnd(0,.3),wp:null,dir:Math.random()<.5?1:-1}};
  return p;
}
function spawnP(g,p,x,y){
  p.x=x;p.y=y;p.hero==='eldrin'&&g.mode==='br'&&(p.lvl=2,p.pend=1);recalc(g,p);p.hp=p.maxhp;p.mana=p.maxmana;if(p.pend&&!p.slots[0])offer(g,p);p.spawnProt=g.mode==='br'?3:0;
}
module.exports={cleanInfo,botInfo,mkP,spawnP,recalc,hurt,cast,pickCard,updPlayer,updMon,updProj,updZones,think,need,pid,heal,SBY,HBY,SKILLS,nid,rnd,ri,pick,clamp,hyp,FACT,WEAPONS,levelUp,addXp,forE};
