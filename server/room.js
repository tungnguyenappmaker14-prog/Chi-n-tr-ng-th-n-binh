'use strict';
const G=require('./game.js');
const {cleanInfo,botInfo,mkP,spawnP,recalc,cast,pickCard,updPlayer,updMon,updProj,updZones,think,need,pid,SBY,SKILLS,nid,rnd,ri,pick,clamp,hyp,heal}=G;
const send=(ws,o)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o));};
const BRMAX=30;

class Game{
  constructor(mode){
    this.id=nid();this.mode=mode;this.players=[];this.byId=new Map();this.crystals=[];this.mons=[];this.proj=[];this.zones=[];this.bombs=[];this.sums=[];this.orbs=[];this.bush=[];this.ev=[];
    this.t=0;this.tk=0;this.over=false;this.lock=false;this.zoneOn=false;this.R=mode==='br'?2400:700;this.zoneR=this.R;
    this.state=mode==='br'?'lobby':'wait';this.lobbyT=mode==='br'?10:6;this.lobbyMsg=0;this.endT=0;
    this.duel={round:0,wins:{},t:0,pool:[],picks:{}};
    if(mode==='br')this.genWorld();
  }
  genWorld(){
    for(let i=0;i<70;i++){const a=rnd(0,6.283),r=Math.sqrt(Math.random())*2250;this.bush.push([Math.cos(a)*r|0,Math.sin(a)*r|0,rnd(70,120)|0]);}
    this.fillCrystals(300);
    const mk=(x,y,el)=>this.mons.push({id:nid(),mon:1,x,y,hx:x,hy:y,hp:el?1100:220,maxhp:el?1100:220,r:el?46:26,elite:el,dmg:el?34:16,xp:el?140:28,atkCd:0,tgt:null,dead:false,respT:0,fx:{},dots:[],S:{armor:15,mr:15},hitBy:{}});
    for(let i=0;i<34;i++){const a=rnd(0,6.283),r=rnd(450,2200);mk(Math.cos(a)*r,Math.sin(a)*r,false);}
    for(let f=0;f<5;f++){const a=(f*72+36)*Math.PI/180;mk(Math.cos(a)*1550,Math.sin(a)*1550,true);}
    mk(0,0,true);
  }
  fillCrystals(n){while(this.crystals.length<n){const a=rnd(0,6.283),r=Math.sqrt(Math.random())*Math.max(200,this.zoneR*.97);this.crystals.push({x:Math.cos(a)*r,y:Math.sin(a)*r,v:4});}}
  humans(){return this.players.filter(p=>p.human&&p.ws);}
  alive(){return this.players.filter(p=>!p.dead).length;}
  addPlayer(info,ws){const p=mkP(this,info,ws);this.players.push(p);this.byId.set(p.id,p);if(ws){ws.pl=p;ws.game=this;}return p;}
  addBot(){return this.addPlayer(cleanInfo(botInfo()),null);}
  roster(){return this.players.map(p=>[p.id,p.name,p.hero,p.wp.type,p.wp.rar,p.skin,p.star,p.human?1:0]);}
  sendStart(p){send(p.ws,{t:'start',id:p.id,mode:this.mode,R:this.R,roster:this.roster(),bush:this.bush});}
  /* ----- BR ----- */
  startBR(){
    while(this.players.length<BRMAX)this.addBot();
    for(const p of this.players){const a=(p.h.f*72+36+rnd(-30,30))*Math.PI/180,r=rnd(700,1900);spawnP(this,p,Math.cos(a)*r,Math.sin(a)*r);}
    this.state='run';this.t=0;this.zoneOn=true;for(const p of this.humans())this.sendStart(p);
  }
  endFor(p,place,win){
    if(p.ended)return;p.ended=true;
    const gems=40+Math.max(0,BRMAX-place)*5+p.kills*20+(win?250:0);
    send(p.ws,{t:'end',mode:'br',place,win,kills:p.kills,lvl:p.lvl,gems,time:this.t|0});
  }
  /* ----- Duel ----- */
  startDraft(){
    const D=this.duel;this.state='draft';D.round++;D.t=15;D.picks={};D.pool=SKILLS.map(s=>s.id).sort(()=>Math.random()-.5).slice(0,9);
    for(const p of this.players){if(!p.human){D.picks[p.id]=D.pool.slice().sort(()=>Math.random()-.5).slice(0,3);}}
    for(const p of this.humans())send(p.ws,{t:'draft',pool:D.pool,round:D.round,sec:15,wins:this.winArr()});
  }
  winArr(){return this.players.map(p=>this.duel.wins[p.id]||0);}
  pickDraft(p,arr){
    const D=this.duel;if(this.state!=='draft'||D.picks[p.id]||!Array.isArray(arr))return;
    const a=[...new Set(arr)].filter(x=>D.pool.includes(x)).slice(0,3);if(a.length<3)return;D.picks[p.id]=a;
  }
  startRound(){
    const D=this.duel;this.proj.length=this.zones.length=this.bombs.length=this.sums.length=0;this.zoneR=this.R;this.zoneOn=false;
    this.players.forEach((p,i)=>{p.lvl=8;p.dead=false;p.fx={};p.dots=[];p.shield=0;p.shT=0;p.kv=null;p.slots=(D.picks[p.id]||D.pool.slice(0,3)).slice();p.cd=[0,0,0];p.chain={next:0,t:0,ty:[],last:0};p.cards=null;p.pend=0;
      p.in={mx:0,my:0,ax:0,ay:0,atk:0};spawnP(this,p,i?380:-380,0);p.ang=i?Math.PI:0;});
    this.state='cd';D.t=3;this.lock=true;D.ft=0;
    for(const p of this.humans())this.sendStart(p);
  }
  roundEnd(){
    const D=this.duel,[a,b]=this.players;let w=null;
    if(a.dead&&!b.dead)w=b;else if(b.dead&&!a.dead)w=a;else if(!a.dead&&!b.dead)w=a.hp/a.maxhp>=b.hp/b.maxhp?a:b;
    if(w)D.wins[w.id]=(D.wins[w.id]||0)+1;
    this.state='rend';D.t=3;this.lock=true;
    for(const p of this.humans())send(p.ws,{t:'round',win:w?w.id:0,wins:this.winArr()});
  }
  matchEnd(){
    const D=this.duel;this.over=true;this.state='end';
    for(const p of this.humans()){const win=(D.wins[p.id]||0)>=2;send(p.ws,{t:'end',mode:'duel',win,wins:this.winArr(),gems:win?120:30,mmr:win?25:-18});}
  }
  duelTick(dt){
    const D=this.duel;
    if(this.state==='wait'){this.lobbyT-=dt;if(this.players.length>=2||this.lobbyT<=0){if(this.players.length<2)this.addBot();this.startDraft();}return;}
    if(this.state==='draft'){D.t-=dt;if(this.players.every(p=>D.picks[p.id])||D.t<=0){this.startRound();}return;}
    if(this.state==='cd'){D.t-=dt;this.sim(dt);if(D.t<=0){this.state='fight';this.lock=false;}return;}
    if(this.state==='fight'){
      D.ft+=dt;this.sim(dt);if(D.ft>60){this.zoneOn=true;this.zoneR=Math.max(200,this.R-(D.ft-60)*12);}
      if(this.players.some(p=>p.dead)||D.ft>100)this.roundEnd();return;}
    if(this.state==='rend'){D.t-=dt;this.sim(dt);if(D.t<=0){if(Object.values(D.wins).some(v=>v>=2)||D.round>=5)this.matchEnd();else this.startDraft();}}
  }
  /* ----- mô phỏng chung ----- */
  sim(dt){
    this.t+=dt;
    for(const p of this.players){if(p.dead)continue;if(!p.human&&!this.lock)think(this,p,dt);else if(!p.human)p.in.mx=p.in.my=p.in.atk=0;updPlayer(this,p,dt);}
    for(const m of this.mons)updMon(this,m,dt);
    updProj(this,dt);updZones(this,dt);
    for(const s of this.sums)if(s.kind==='min')s.dmg=s.dmg;
  }
  tick(dt){
    if(this.over)return;this.tk++;
    if(this.mode==='duel'){this.duelTick(dt);}
    else if(this.state==='lobby'){
      this.lobbyT-=dt;this.lobbyMsg-=dt;
      if(this.lobbyMsg<=0){this.lobbyMsg=1;for(const p of this.humans())send(p.ws,{t:'lobby',n:this.humans().length,cd:Math.max(0,Math.ceil(this.lobbyT))});}
      if(this.lobbyT<=0||this.humans().length>=BRMAX)this.startBR();
    }else if(this.state==='run'){
      const T=this.t;this.zoneR=T<20?this.R:Math.max(120,this.R-(this.R-250)*Math.min(1,(T-20)/280));
      this.sim(dt);this.fillCrystals(300);
      const al=this.players.filter(p=>!p.dead);
      if(al.length<=1&&!this.endT){this.endT=T;if(al[0]&&al[0].human)this.endFor(al[0],1,true);}
      if(this.endT&&T-this.endT>2)this.over=true;
      if(!this.humans().some(p=>!p.ended))this.over=true;
    }
    if(this.tk%2===0)this.broadcast();
    if(this.tk%2===1&&this.ev.length>40)this.ev.length=0;
  }
  broadcast(){
    const hs=this.humans();if(!hs.length){this.ev.length=0;return;}
    for(const p of hs){if(p.ended||this.state==='lobby'||this.state==='wait'||this.state==='draft')continue;send(p.ws,this.snapFor(p));}
    this.ev.length=0;
  }
  snapFor(p){
    const k=pid(p)==='vesper'?1.15:1,hw=1050*k,hh=660*k;
    const vis=e=>Math.abs(e.x-p.x)<hw&&Math.abs(e.y-p.y)<hh;
    const pl=[];for(const q of this.players){if(q===p||q.dead||!vis(q)||q.fx.inv>0||q.hidden)continue;
      pl.push([q.id,q.x|0,q.y|0,+q.ang.toFixed(2),Math.ceil(q.hp),Math.ceil(q.maxhp),q.r|0,(q.shield>0?1:0)|(q.fx.stun>0?2:0)|(q.fx.slow?4:0)|(q.fx.frozen>0?8:0)|(q.fx.red>0?16:0)|(q.fx.blind>0?32:0),q.lvl]);}
    const f=p.fx,S=p.S;
    const you={x:p.x|0,y:p.y|0,hp:Math.ceil(p.hp),mh:Math.ceil(p.maxhp),mn:Math.floor(p.mana),mm:Math.ceil(p.maxmana),lv:p.lvl,xp:p.xp|0,xn:need(p.lvl),sh:Math.ceil(p.shield),
      cd:p.cd.map(v=>+v.toFixed(1)),cdm:p.slots.map(id=>id?+(SBY[id].cd*(1-S.cdr)).toFixed(1):0),sl:p.slots,k:p.kills,pend:p.pend,cards:p.cards,dead:p.dead?1:0,ang:+p.ang.toFixed(2),
      fx:{stun:f.stun>0?1:0,sil:f.sil>0?1:0,slow:f.slow?1:0,blind:f.blind>0?1:0,red:f.red>0?Math.ceil(f.red):0,blue:f.blue>0?Math.ceil(f.blue):0,fb:f.fblade>0?1:0,inv:f.inv>0||p.hidden?1:0,kael:f.kael>0?1:0},
      ch:[p.chain.next,+p.chain.t.toFixed(1)],wind:p.wind|0,notes:p.notes,
      st:[S.atk,S.ap,S.armor,S.mr,S.as,S.cdr,S.crit,S.ls,S.sv,S.ms,S.pen].map(v=>+v.toFixed(2))};
    const m={t:'s',tm:this.t|0,you,p:pl,
      c:this.crystals.filter(vis).map(c=>[c.x|0,c.y|0,c.v]),o:this.orbs.filter(vis).map(o=>[o.x|0,o.y|0,o.k]),
      m:this.mons.filter(x=>!x.dead&&vis(x)).map(x=>[x.id,x.x|0,x.y|0,Math.ceil(x.hp),x.maxhp,x.r,x.elite?1:0,x.fx.stun>0?1:0]),
      pr:this.proj.filter(vis).map(x=>[x.x|0,x.y|0,x.vx|0,x.vy|0,x.rad|0,x.el,x.own===p.id?1:0]),
      z:this.zones.filter(vis).map(x=>[x.x|0,x.y|0,x.rad|0,x.el,x.vort?1:0,x.fire?1:0,+x.dur.toFixed(1)]),
      b:this.bombs.filter(vis).map(x=>[x.x|0,x.y|0,x.rad|0,+x.t.toFixed(1),x.m.el]),
      s:this.sums.filter(vis).map(x=>[x.x|0,x.y|0,x.kind]),
      ev:this.ev.filter(e=>e[0]==='k'||vis({x:e[1],y:e[2]})),zr:Math.round(this.zoneR),al:this.alive()};
    if(this.mode==='duel')m.rd={st:this.state,r:this.duel.round,w:this.winArr(),t:+(this.duel.t||0).toFixed(1),ft:+(this.duel.ft||0).toFixed(0),ids:this.players.map(q=>q.id)};
    return m;
  }
  /* ----- tin nhắn ----- */
  onMsg(p,d){
    if(!d||typeof d!=='object')return;const num=v=>Number.isFinite(+v)?+v:0;
    switch(d.t){
      case'in':{const i=p.in;i.mx=clamp(num(d.mx),-1,1);i.my=clamp(num(d.my),-1,1);i.ax=clamp(num(d.ax),-6000,6000);i.ay=clamp(num(d.ay),-6000,6000);i.atk=d.atk?1:0;break;}
      case'cast':if(this.state==='run'||this.state==='fight')cast(this,p,clamp(d.s|0,0,2),clamp(num(d.ax),-6000,6000),clamp(num(d.ay),-6000,6000));break;
      case'card':pickCard(this,p,d.i|0,d.s|0);break;
      case'pick':this.pickDraft(p,d.s);break;
    }
  }
  leave(ws){
    const p=ws.pl;if(!p)return;ws.pl=null;ws.game=null;p.ws=null;
    if(this.mode==='duel'&&!this.over){p.human=false;p.ai={t:0,wp:null,dir:1};if(this.state==='draft'&&!this.duel.picks[p.id])this.duel.picks[p.id]=this.duel.pool.slice(0,3);}
    else if(this.mode==='br'&&this.state==='lobby'){this.players=this.players.filter(x=>x!==p);this.byId.delete(p.id);}
    else{p.human=false;p.ai={t:0,wp:null,dir:1};}
  }
}
module.exports={Game,cleanInfo,send,BRMAX};
