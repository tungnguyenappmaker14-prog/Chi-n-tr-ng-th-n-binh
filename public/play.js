'use strict';
const cv=$('#cv'),cx=cv.getContext('2d'),mc=$('#mini').getContext('2d');
const isTouch='ontouchstart' in window||navigator.maxTouchPoints>0;
let ws=null,G=null,W=0,HH=0,zoom=1,dpr=1,last=0;const keys={},mouse={x:0,y:0,down:false},T={mx:0,my:0,atk:false,face:0},cam={x:0,y:0};
let AC=null;function beep(f,d,v){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;o.type='triangle';g.gain.value=v||.04;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.stop(AC.currentTime+d);}catch(e){}}
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;HH=innerHeight;cv.width=W*dpr;cv.height=HH*dpr;zoom=Math.max(Math.min(W/1000,HH/700),W/2000,HH/1280);}
addEventListener('resize',resize);resize();
const ELC=e=>GD.EL[e]?GD.EL[e][1]:'#fff';
function myInfo(){const w=myW();return{name:P.name,hero:P.eq.hero,wp:{type:w.type,rar:w.rar,sub:w.sub},star:P.heroes[P.eq.hero]||1,skin:P.eq.skin,pool:Object.keys(P.skills),mmr:P.mmr};}
window.startMatch=function(mode){
  if(G)return;G={mode,id:0,R:2400,ros:new Map(),pl:new Map(),mons:new Map(),snap:null,you:null,me:null,fxs:[],fl:[],feed:[],started:false,done:false,rb:0,cardKey:'',sel:-1};
  ov('<h2>Đang kết nối máy chủ...</h2><p class="muted">Máy chủ miễn phí có thể mất ~50 giây để khởi động.</p><button class="sec" data-act="cancel">Hủy</button>');
  try{ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);}catch(e){return exitMatch('Không kết nối được');}
  ws.onopen=()=>ws.send(JSON.stringify({t:'join',mode,info:myInfo()}));
  ws.onmessage=e=>{try{onMsg(JSON.parse(e.data));}catch(err){console.error(err);}};
  ws.onclose=()=>{if(G&&!G.done)exitMatch('Mất kết nối máy chủ');};
};
function exitMatch(msg){if(ws){try{ws.send(JSON.stringify({t:'leave'}));}catch(e){}try{ws.onclose=null;ws.close();}catch(e){}}ws=null;G=null;hideOv();$('#cards').classList.add('hide');$('#hud').classList.add('hide');cv.style.display='none';$('#menu').style.display='flex';render();if(msg)toast(msg);}
function onMsg(m){
  switch(m.t){
    case'wait':ov(`<h2>${m.mode==='br'?'Đang chờ vào trận sinh tồn...':'Đang tìm đối thủ...'}</h2><p id="lb" class="muted"></p><button class="sec" data-act="cancel">Hủy</button>`);break;
    case'lobby':{const e=$('#lb');if(e)e.textContent=`Người chơi: ${m.n} · Bắt đầu sau ${m.cd}s (bot lấp chỗ trống)`;break;}
    case'start':G.id=m.id;G.R=m.R;G.bush=m.bush;G.ros=new Map(m.roster.map(r=>[r[0],{id:r[0],name:r[1],hero:r[2],wt:r[3],wr:r[4],skin:r[5],star:r[6],human:r[7]}]));
      G.pl.clear();G.mons.clear();G.fxs.length=0;G.fl.length=0;G.me=null;G.started=true;G.draft=null;hideOv();$('#cards').classList.add('hide');
      $('#menu').style.display='none';cv.style.display='block';$('#hud').classList.remove('hide');$('#touch').classList.toggle('hide',!isTouch);
      for(const n of['#stats'])$(n).classList.add('hide');break;
    case's':onSnap(m);break;
    case'draft':showDraft(m);break;
    case'round':G.rb=2.2;$('#rbanner').textContent=m.win===G.id?'THẮNG HIỆP!':m.win?'THUA HIỆP':'HÒA HIỆP';$('#rbanner').style.color=m.win===G.id?'#4ade80':'#f87171';break;
    case'end':showEnd(m);break;
    case'err':exitMatch(m.m);break;
  }
}
function sk(id){return GD.SBY[id];}
function onSnap(m){
  if(!G.started)return;G.snap=m;G.snapT=performance.now();const y=m.you;G.you=y;
  if(!G.me){G.me={x:y.x,y:y.y};cam.x=y.x;cam.y=y.y;}G.me.tx=y.x;G.me.ty=y.y;
  const seen=new Set();for(const a of m.p){let o=G.pl.get(a[0]);if(!o){o={x:a[1],y:a[2]};G.pl.set(a[0],o);}o.tx=a[1];o.ty=a[2];o.ang=a[3];o.hp=a[4];o.mh=a[5];o.r=a[6];o.fl=a[7];o.lv=a[8];seen.add(a[0]);}
  for(const k of[...G.pl.keys()])if(!seen.has(k))G.pl.delete(k);
  seen.clear();for(const a of m.m){let o=G.mons.get(a[0]);if(!o){o={x:a[1],y:a[2]};G.mons.set(a[0],o);}o.tx=a[1];o.ty=a[2];o.hp=a[3];o.mh=a[4];o.r=a[5];o.el=a[6];o.st=a[7];seen.add(a[0]);}
  for(const k of[...G.mons.keys()])if(!seen.has(k))G.mons.delete(k);
  for(const e of m.ev)addEv(e);
  if(y.ch&&y.ch[0]>0)G.chain=y.ch;else G.chain=null;
  const key=y.cards?y.cards.join():'';
  if(key&&key!==G.cardKey&&key!==G.sentKey){G.cardKey=key;G.sel=-1;showCards(y.cards);}else if(!key){G.cardKey='';G.sentKey='';$('#cards').classList.add('hide');}
}
function addEv(e){
  const t=e[0];
  if(t==='d')G.fl.push({x:e[1],y:e[2],t:0,d:.9,s:e[5]?26:16,txt:e[3],c:e[4]==='p'?'#fca5a5':e[4]==='m'?'#c4b5fd':'#fff'});
  else if(t==='sw')G.fxs.push({k:'sw',x:e[1],y:e[2],a:e[3],r:e[4],arc:e[5],t:0,d:.18});
  else if(t==='nova')G.fxs.push({k:'nova',x:e[1],y:e[2],r:e[3],c:ELC(e[4]),t:0,d:.45});
  else if(t==='cone')G.fxs.push({k:'cone',x:e[1],y:e[2],a:e[3],r:e[4],arc:e[5],c:ELC(e[6]),t:0,d:.3});
  else if(t==='beam'||t==='dash')G.fxs.push({k:'line',x:e[1],y:e[2],x2:e[3],y2:e[4],c:ELC(e[5]),t:0,d:.28,w:t==='beam'?8:14});
  else if(t==='bolt')G.fxs.push({k:'line',x:e[1],y:e[2],x2:e[3],y2:e[4],c:'#fde047',t:0,d:.25,w:4});
  else if(t==='lv'){G.fxs.push({k:'nova',x:e[1],y:e[2],r:90,c:'#fbbf24',t:0,d:.6});beep(660,.25);}
  else if(t==='heal')G.fxs.push({k:'nova',x:e[1],y:e[2],r:60,c:'#4ade80',t:0,d:.5});
  else if(t==='res'){G.fl.push({x:e[1],y:e[2]-40,t:0,d:1.3,s:22,txt:e[3],c:'#f0abfc'});if(e[4]===G.id){G.rb=1.3;$('#rbanner').textContent=e[3];$('#rbanner').style.color='#f0abfc';beep(880,.3,.06);}}
  else if(t==='k'){G.feed.push({t:6,txt:`${e[1]} ⚔ ${e[2]}`});if(G.feed.length>5)G.feed.shift();}
}
/* ---------- Thẻ kỹ năng ---------- */
function showCards(cs){
  const y=G.you,e=$('#cards');e.className='ov cardsov';
  e.innerHTML=`<h3 style="margin:0;text-shadow:0 0 8px #000">⬆ Lên cấp! Chọn 1 kỹ năng (phím 1-2-3 rồi Z/X/C)</h3><div class="row" style="justify-content:center">${cs.map((id,i)=>{const s=sk(id),c=ELC(s.el);return`<div class="skc" id="cd${i}" style="--c:${c}"><h4>${i+1}. ${s.n} <span class="tag ${s.rar}">${s.rar}</span></h4>${skDesc(s)}<div class="zx">${['Z','X','C'].map((l,j)=>`<button data-act="card" data-i="${i}" data-s="${j}" title="${y.sl[j]?'Thay '+sk(y.sl[j]).n:'Ô trống'}">${l}<br><small>${y.sl[j]?sk(y.sl[j]).n:'trống'}</small></button>`).join('')}</div></div>`;}).join('')}</div><button class="sec" data-act="card" data-i="-1" data-s="0">Bỏ qua</button>`;
}
function chooseCard(i,s){if(!ws||!G.you||!G.you.cards)return;G.sentKey=G.you.cards.join();ws.send(JSON.stringify({t:'card',i,s}));$('#cards').classList.add('hide');G.sel=-1;}
/* ---------- Draft 1v1 ---------- */
function showDraft(m){
  G.draft={pool:m.pool,pick:[],end:performance.now()+m.sec*1000,sent:false,wins:m.wins,round:m.round};G.started=false;$('#hud').classList.add('hide');cv.style.display='none';
  drawDraft();clearInterval(G.dt);const gg=G;G.dt=setInterval(()=>{if(G!==gg||!G.draft){clearInterval(gg.dt);return;}const e=$('#dsec');if(e)e.textContent=Math.max(0,Math.ceil((G.draft.end-performance.now())/1000));},300);
}
function drawDraft(){const d=G.draft;
  ov(`<h2>Hiệp ${d.round} · Chọn 3 chiêu (Z → X → C) từ bể chung · <span id="dsec">15</span>s</h2><div class="row"><b>Z:</b> ${d.pick[0]?sk(d.pick[0]).n:'—'} · <b>X:</b> ${d.pick[1]?sk(d.pick[1]).n:'—'} · <b>C:</b> ${d.pick[2]?sk(d.pick[2]).n:'—'}</div>
  <div class="row" style="justify-content:center;max-width:900px">${d.pool.map(id=>{const s=sk(id);return`<div class="skc ${d.pick.includes(id)?'sel':''}" style="--c:${ELC(s.el)};cursor:pointer;width:150px" data-act="dpick" data-v="${id}"><h4>${s.n}</h4>${skDesc(s)}</div>`;}).join('')}</div>${d.sent?'<p>Đang chờ đối thủ...</p>':'<button class="sec" data-act="dclear">Chọn lại</button>'}`);}
/* ---------- Kết thúc ---------- */
function showEnd(m){
  if(!G||G.done)return;G.done=true;
  P.gems+=m.gems;if(m.mode==='br'){P.st.br++;P.st.kill+=m.kills;if(m.win)P.st.win++;}else{P.st.duel++;if(m.win)P.st.dwin++;P.mmr=Math.max(0,P.mmr+m.mmr);}saveP();
  $('#hud').classList.add('hide');
  ov(m.mode==='br'?`<h1 style="color:${m.win?'#fbbf24':'#f87171'}">${m.win?'🏆 CHIẾN THẮNG!':'Bạn đã bị hạ gục'}</h1><h2>Hạng #${m.place}/30</h2><p>Hạ gục: <b>${m.kills}</b> · Cấp: <b>${m.lvl}</b> · Thời gian: ${m.time}s</p><p>Phần thưởng: <b style="color:#38bdf8">+${m.gems}💎</b></p><div class="row"><button data-act="again" data-v="br">Chơi lại</button><button class="sec" data-act="exit">Về sảnh</button></div>`
   :`<h1 style="color:${m.win?'#fbbf24':'#f87171'}">${m.win?'🏆 THẮNG TRẬN!':'Thua trận'}</h1><h2>Tỉ số ${m.wins.join(' - ')}</h2><p>MMR: <b>${m.mmr>0?'+':''}${m.mmr}</b> · <b style="color:#38bdf8">+${m.gems}💎</b></p><div class="row"><button data-act="again" data-v="duel">Đấu lại</button><button class="sec" data-act="exit">Về sảnh</button></div>`);
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const v=a.dataset.v;
  switch(a.dataset.act){
    case'cancel':case'exit':exitMatch();break;
    case'again':exitMatch();window.startMatch(v);break;
    case'card':chooseCard(+a.dataset.i,+a.dataset.s);break;
    case'dpick':{const d=G.draft;if(!d||d.sent)break;if(d.pick.includes(v))d.pick=d.pick.filter(x=>x!==v);else if(d.pick.length<3)d.pick.push(v);
      if(d.pick.length===3){d.sent=true;ws.send(JSON.stringify({t:'pick',s:d.pick}));}drawDraft();break;}
    case'dclear':if(G.draft&&!G.draft.sent){G.draft.pick=[];drawDraft();}break;
  }});
/* ---------- Điều khiển ---------- */
function aimWorld(){return{x:(mouse.x-W/2)/zoom+cam.x,y:(mouse.y-HH/2)/zoom+cam.y};}
function autoAim(){let b=null,bd=700;const me=G.me;for(const o of G.pl.values()){const d=Math.hypot(o.x-me.x,o.y-me.y);if(d<bd){bd=d;b=o;}}
  if(!b)for(const o of G.mons.values()){const d=Math.hypot(o.x-me.x,o.y-me.y);if(d<bd){bd=d;b=o;}}
  return b?{x:b.x,y:b.y}:{x:me.x+Math.cos(T.face)*300,y:me.y+Math.sin(T.face)*300};}
let usedTouch=false;const aim=()=>usedTouch?autoAim():aimWorld();
function castKey(k){if(!G||!G.started||!ws)return;const a=aim();ws.send(JSON.stringify({t:'cast',s:k,ax:a.x|0,ay:a.y|0}));}
addEventListener('keydown',e=>{
  if(!G||!G.started||e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(e.repeat&&'zxc'.includes(k))return;keys[k]=true;
  if(k==='tab'){e.preventDefault();$('#stats').classList.toggle('hide');}
  if(G.you&&G.you.cards&&'123'.includes(k)&&k.length===1){G.sel=+k-1;document.querySelectorAll('.skc').forEach((c,i)=>c.classList.toggle('sel',i===G.sel));return;}
  if('zxc'.includes(k)&&k.length===1){const s='zxc'.indexOf(k);if(G.you&&G.you.cards&&G.sel>=0)chooseCard(G.sel,s);else castKey(s);}
  if(k===' ')e.preventDefault();});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
cv.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;usedTouch=false;});
cv.addEventListener('mousedown',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.down=true;usedTouch=false;});addEventListener('mouseup',()=>mouse.down=false);
document.querySelectorAll('.sk').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType!=='mouse')usedTouch=true;castKey(+b.dataset.k);});});
$('#statb').onclick=()=>$('#stats').classList.toggle('hide');$('#quit').onclick=()=>{if(confirm('Thoát trận? (sẽ tính là bỏ cuộc)'))exitMatch();};
const joy=$('#joy');let joyId=null;
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(e.pointerId);usedTouch=true;joyMove(e);});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e);});
const joyEnd=e=>{if(e.pointerId===joyId){joyId=null;T.mx=T.my=0;joy.firstElementChild.style.transform='';}};joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
function joyMove(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),L=Math.min(1,Math.hypot(dx,dy)/45),a=Math.atan2(dy,dx);
  T.mx=Math.cos(a)*L;T.my=Math.sin(a)*L;if(L>.2)T.face=a;joy.firstElementChild.style.transform=`translate(${Math.cos(a)*L*40}px,${Math.sin(a)*L*40}px)`;}
const ab=$('#atkb');ab.addEventListener('pointerdown',e=>{e.preventDefault();T.atk=true;usedTouch=true;});['pointerup','pointercancel','pointerleave'].forEach(n=>ab.addEventListener(n,()=>T.atk=false));
let lastIn='',lastT=0;
setInterval(()=>{
  if(!G||!G.started||!ws||ws.readyState!==1||!G.me)return;
  let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  if(T.mx||T.my){mx=T.mx;my=T.my;}if(mx||my)T.face=Math.atan2(my,mx);
  const a=aim(),atk=mouse.down||keys[' ']||T.atk;
  const s=JSON.stringify({t:'in',mx:+mx.toFixed(2),my:+my.toFixed(2),ax:a.x|0,ay:a.y|0,atk:atk?1:0}),n=performance.now();
  if(s!==lastIn||n-lastT>200){ws.send(s);lastIn=s;lastT=n;}
},50);
/* ---------- Vẽ ---------- */
const rcol=(r)=>{const k=G.ros.get(r);if(!k)return['#888','#fff'];const h=GD.HBY[k.hero],s=skinOf(k.skin);return[s.c1||FA[h.f].color,s.c2||FA[h.f].color];};
function bar(x,y,w,f,c,h){cx.fillStyle='#000a';cx.fillRect(x-w/2,y,w,h||5);cx.fillStyle=c;cx.fillRect(x-w/2,y,w*Math.max(0,Math.min(1,f)),h||5);}
function drawWeapon(wt,a,r,c){cx.save();cx.rotate(a);cx.strokeStyle=c;cx.fillStyle=c;cx.lineWidth=4;cx.lineCap='round';
  if(wt==='sword'){cx.beginPath();cx.moveTo(r*.6,0);cx.lineTo(r+26,0);cx.stroke();cx.fillRect(r*.6,-7,4,14);}
  else if(wt==='dual'){for(const s of[-1,1]){cx.beginPath();cx.moveTo(r*.5,s*10);cx.lineTo(r+14,s*14);cx.stroke();}}
  else if(wt==='staff'){cx.beginPath();cx.moveTo(r*.3,0);cx.lineTo(r+22,0);cx.stroke();cx.beginPath();cx.arc(r+26,0,6,0,6.3);cx.fill();}
  else if(wt==='gun'){cx.fillRect(r*.5,-4,r+16,8);}
  else{cx.beginPath();cx.moveTo(r*.3,0);cx.lineTo(r+16,0);cx.stroke();cx.fillRect(r+10,-11,14,22);}
  cx.restore();}
function drawP(o,me,y){
  const inf=G.ros.get(me?G.id:o.id);if(!inf)return;const[c1,c2]=rcol(inf.id),h=GD.HBY[inf.hero],r=me?(o.r||22):o.r;const fl=me?0:o.fl;
  const hp=me?y.hp:o.hp,mh=me?y.mh:o.mh,lv=me?y.lv:o.lv;
  cx.save();cx.translate(o.x,o.y);cx.globalAlpha=me&&y.fx.inv?.45:1;
  cx.fillStyle='#0005';cx.beginPath();cx.ellipse(0,r*.7,r,r*.45,0,0,6.3);cx.fill();
  drawWeapon(inf.wt,me?y.ang:o.ang,r,c2);
  const g=cx.createRadialGradient(-r*.3,-r*.3,2,0,0,r);g.addColorStop(0,'#fff8');g.addColorStop(.25,c1);g.addColorStop(1,c1);
  cx.fillStyle=g;cx.beginPath();cx.arc(0,0,r,0,6.3);cx.fill();cx.lineWidth=4;cx.strokeStyle=RC[h.rar];cx.stroke();
  if(me){cx.lineWidth=2;cx.strokeStyle='#fff';cx.beginPath();cx.arc(0,0,r+6,0,6.3);cx.stroke();}
  cx.fillStyle='#fff';cx.font=`bold ${r}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(h.name[0],0,1);
  const sh=me?y.sh>0:fl&1,st=me?y.fx.stun:fl&2,sl=me?y.fx.slow:fl&4,fr=!me&&fl&8;
  if(sh){cx.strokeStyle='#67e8f9';cx.lineWidth=3;cx.beginPath();cx.arc(0,0,r+10,0,6.3);cx.stroke();}
  if(sl){cx.fillStyle='#38bdf855';cx.beginPath();cx.arc(0,0,r,0,6.3);cx.fill();}
  if(fr){cx.fillStyle='#bae6fdaa';cx.beginPath();cx.arc(0,0,r,0,6.3);cx.fill();}
  if(st){cx.fillStyle='#fde047';cx.font='16px sans-serif';cx.fillText('✦ ✦',0,-r-26);}
  cx.restore();
  bar(o.x,o.y-r-14,r*2.2,hp/mh,me?'#22c55e':'#ef4444',6);
  cx.fillStyle='#fff';cx.font='bold 12px sans-serif';cx.textAlign='center';cx.fillText(`${inf.name} · Lv${lv}`,o.x,o.y-r-20);
}
function draw(dt){
  cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#0b1220';cx.fillRect(0,0,W,HH);
  cx.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*(W/2-cam.x*zoom),dpr*(HH/2-cam.y*zoom));
  const R=G.R,m=G.snap,y=G.you;
  for(let f=0;f<5;f++){cx.fillStyle=FA[f].color+'1c';cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,R,f*1.2566,(f+1)*1.2566);cx.fill();}
  cx.strokeStyle='#ffffff10';cx.lineWidth=1;const gx=Math.floor((cam.x-W/zoom)/200)*200,gy=Math.floor((cam.y-HH/zoom)/200)*200;
  cx.beginPath();for(let x=gx;x<cam.x+W/zoom;x+=200){cx.moveTo(x,gy);cx.lineTo(x,cam.y+HH/zoom);}for(let yy=gy;yy<cam.y+HH/zoom;yy+=200){cx.moveTo(gx,yy);cx.lineTo(cam.x+W/zoom,yy);}cx.stroke();
  cx.strokeStyle='#ffffff40';cx.lineWidth=4;cx.beginPath();cx.arc(0,0,R,0,6.3);cx.stroke();
  if(G.bush)for(const b of G.bush){if(Math.abs(b[0]-cam.x)>W/zoom||Math.abs(b[1]-cam.y)>HH/zoom)continue;cx.fillStyle='#16a34a40';cx.beginPath();cx.arc(b[0],b[1],b[2],0,6.3);cx.fill();}
  const zr=m?m.zr:R;cx.fillStyle='#dc262630';cx.beginPath();cx.rect(cam.x-3000,cam.y-3000,6000,6000);cx.moveTo(zr,0);cx.arc(0,0,zr,0,6.3,true);cx.fill('evenodd');
  cx.strokeStyle='#ef4444';cx.lineWidth=5;cx.beginPath();cx.arc(0,0,zr,0,6.3);cx.stroke();
  if(!m)return;const now=performance.now(),el=Math.min(.12,(now-G.snapT)/1000);
  for(const c of m.c){const a=Math.atan2(c[1],c[0]),f=Math.floor(((a<0?a+6.2832:a))/1.2566)%5;cx.fillStyle=FA[f].color;cx.beginPath();cx.arc(c[0],c[1],c[2]>5?7:4.5,0,6.3);cx.fill();}
  for(const o of m.o){const p=1+Math.sin(now/200)*.15;cx.fillStyle=o[2]==='red'?'#ef4444':'#3b82f6';cx.shadowColor=cx.fillStyle;cx.shadowBlur=18;cx.beginPath();cx.arc(o[0],o[1],14*p,0,6.3);cx.fill();cx.shadowBlur=0;}
  for(const z of m.z){const c=ELC(z[3]);cx.fillStyle=c+'33';cx.strokeStyle=c;cx.lineWidth=3;cx.beginPath();cx.arc(z[0],z[1],z[2],0,6.3);cx.fill();cx.stroke();
    if(z[4]){cx.save();cx.translate(z[0],z[1]);cx.rotate(now/300);for(let i=0;i<4;i++){cx.rotate(1.57);cx.beginPath();cx.arc(z[2]*.5,0,z[2]*.5,3.14,5);cx.stroke();}cx.restore();}}
  for(const b of m.b){const c=ELC(b[4]);cx.strokeStyle=c;cx.setLineDash([8,6]);cx.lineWidth=3;cx.beginPath();cx.arc(b[0],b[1],b[2],0,6.3);cx.stroke();cx.setLineDash([]);cx.fillStyle=c+'33';cx.beginPath();cx.arc(b[0],b[1],Math.max(4,b[2]*(1-b[3]/1.2)),0,6.3);cx.fill();}
  for(const s of m.s){cx.fillStyle=s[2]==='tur'?'#94a3b8':'#7c3aed';cx.beginPath();cx.arc(s[0],s[1],s[2]==='tur'?16:12,0,6.3);cx.fill();}
  for(const o of G.mons.values()){const k=Math.min(1,dt*14);o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;
    cx.fillStyle=o.el?'#7e22ce':'#92400e';cx.strokeStyle=o.el?'#fbbf24':'#451a03';cx.lineWidth=o.el?5:3;cx.beginPath();cx.arc(o.x,o.y,o.r,0,6.3);cx.fill();cx.stroke();
    cx.fillStyle='#fff';cx.font=`${o.r}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(o.el?'👹':'🐗',o.x,o.y+2);bar(o.x,o.y-o.r-10,o.r*2,o.hp/o.mh,'#f97316',5);}
  const k=Math.min(1,dt*14);for(const o of G.pl.values()){o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;}
  G.me.x+=(G.me.tx-G.me.x)*k;G.me.y+=(G.me.ty-G.me.y)*k;
  for(const o of G.pl.values())drawP(o,false);
  if(!y.dead){G.me.r=20+y.lv*1.2;drawP(G.me,true,y);}
  for(const p of m.pr){const c=ELC(p[5]),x=p[0]+p[2]*el,yy=p[1]+p[3]*el,l=Math.hypot(p[2],p[3])||1;cx.strokeStyle=c+'88';cx.lineWidth=p[4]*1.6;cx.lineCap='round';cx.beginPath();cx.moveTo(x,yy);cx.lineTo(x-p[2]/l*26,yy-p[3]/l*26);cx.stroke();
    cx.fillStyle=c;cx.shadowColor=c;cx.shadowBlur=12;cx.beginPath();cx.arc(x,yy,p[4],0,6.3);cx.fill();cx.shadowBlur=0;}
  for(let i=G.fxs.length-1;i>=0;i--){const f=G.fxs[i];f.t+=dt;if(f.t>f.d){G.fxs.splice(i,1);continue;}const p=f.t/f.d;cx.globalAlpha=1-p;
    if(f.k==='nova'){cx.strokeStyle=f.c;cx.lineWidth=6*(1-p)+1;cx.beginPath();cx.arc(f.x,f.y,f.r*(.3+.7*p),0,6.3);cx.stroke();cx.fillStyle=f.c+'22';cx.fill();}
    else if(f.k==='sw'||f.k==='cone'){cx.fillStyle=(f.c||'#fff')+'55';cx.strokeStyle=f.c||'#fff';cx.lineWidth=3;cx.beginPath();cx.moveTo(f.x,f.y);cx.arc(f.x,f.y,f.r,f.a-f.arc/2,f.a+f.arc/2);cx.closePath();cx.fill();cx.stroke();}
    else{cx.strokeStyle=f.c;cx.lineWidth=f.w*(1-p)+1;cx.shadowColor=f.c;cx.shadowBlur=10;cx.beginPath();cx.moveTo(f.x,f.y);cx.lineTo(f.x2,f.y2);cx.stroke();cx.shadowBlur=0;}
    cx.globalAlpha=1;}
  for(let i=G.fl.length-1;i>=0;i--){const f=G.fl[i];f.t+=dt;if(f.t>f.d){G.fl.splice(i,1);continue;}cx.globalAlpha=1-f.t/f.d;cx.fillStyle=f.c;cx.strokeStyle='#000';cx.lineWidth=3;cx.font=`bold ${f.s}px sans-serif`;cx.textAlign='center';
    const yy=f.y-f.t*50;cx.strokeText(f.txt,f.x,yy);cx.fillText(f.txt,f.x,yy);cx.globalAlpha=1;}
}
function minimap(){
  mc.clearRect(0,0,140,140);const m=G.snap;if(!m)return;const s=62/G.R;mc.save();mc.translate(70,70);
  for(let f=0;f<5;f++){mc.fillStyle=FA[f].color+'44';mc.beginPath();mc.moveTo(0,0);mc.arc(0,0,G.R*s,f*1.2566,(f+1)*1.2566);mc.fill();}
  mc.strokeStyle='#ef4444';mc.lineWidth=2;mc.beginPath();mc.arc(0,0,m.zr*s,0,6.3);mc.stroke();
  mc.fillStyle='#f87171';for(const o of G.pl.values()){mc.fillRect(o.x*s-2,o.y*s-2,4,4);}
  mc.fillStyle='#fff';mc.beginPath();mc.arc(G.me.x*s,G.me.y*s,4,0,6.3);mc.fill();mc.restore();
}
function updHud(dt){
  const y=G.you,m=G.snap;if(!y||!m)return;
  const h=GD.HBY[G.ros.get(G.id).hero];
  $('#hpf').style.width=y.hp/y.mh*100+'%';$('#hpt').textContent=`${y.hp}/${y.mh}${y.sh?` (+${y.sh})`:''}`;$('#mpf').style.width=y.mn/y.mm*100+'%';$('#mpt').textContent=`${y.mn}/${y.mm}`;
  $('#xpf').style.width=(y.lv>=15?100:y.xp/y.xn*100)+'%';$('#xpt').textContent=`Cấp ${y.lv}${y.lv>=15?' (MAX)':` · ${y.xp}/${y.xn}`}`;
  const bl=[y.fx.red?`🔥Đỏ ${y.fx.red}s`:'',y.fx.blue?`💧Xanh ${y.fx.blue}s`:'',y.fx.fb?'🗡Lửa kiếm':'',y.fx.stun?'💫Choáng':'',y.fx.sil?'🤐Câm':''].filter(Boolean).join(' ');
  if(G.mode==='br')$('#info').innerHTML=`${h.name} · Sống sót: <b>${m.al}</b> · Hạ gục: <b>${y.k}</b> · ⏱ ${Math.floor(m.tm/60)}:${String(m.tm%60).padStart(2,'0')}${m.zr<900?' · <span style="color:#f87171">BO CUỐI</span>':''} ${bl}`;
  else{const r=m.rd||{w:[0,0],ids:[]},mi=r.ids.indexOf(G.id);$('#info').innerHTML=`${h.name} · Hiệp ${r.r} · Tỉ số: <b>${r.w[mi]||0} - ${r.w[1-mi]||0}</b> · ${r.st==='cd'?'Chuẩn bị '+Math.ceil(r.t):'Còn '+Math.max(0,100-r.ft)+'s'} ${bl}`;}
  document.querySelectorAll('.sk').forEach(b=>{const i=+b.dataset.k,id=y.sl[i],s=id?sk(id):null;b.style.setProperty('--c',s?ELC(s.el):'#475569');b.querySelector('.nm').textContent=s?s.n:'(trống)';
    b.querySelector('.cdo').style.height=s&&y.cdm[i]?Math.min(100,y.cd[i]/y.cdm[i]*100)+'%':'0';b.classList.toggle('off',!s||y.mn<(s?s.mana:0)||y.fx.sil||y.fx.stun);});
  $('#chain').textContent=G.chain?`Cộng hưởng ${'●'.repeat(G.chain[0])}${'○'.repeat(3-G.chain[0])} ${G.chain[1]}s`:'';
  const st=y.st;$('#stats').innerHTML=`ATK ${st[0]}<br>AP ${st[1]}<br>Giáp ${st[2]}<br>Kháng phép ${st[3]}<br>Tốc đánh ${st[4]}<br>Giảm hồi chiêu ${Math.round(st[5]*100)}%<br>Chí mạng ${Math.round(st[6]*100)}%<br>Hút máu ${Math.round(st[7]*100)}% / phép ${Math.round(st[8]*100)}%<br>Tốc chạy ${Math.round(st[9])}<br>Xuyên giáp ${Math.round(st[10]*100)}%<br>Gió ${y.wind}/100`;
  G.feed=G.feed.filter(f=>(f.t-=dt)>0);$('#feed').innerHTML=G.feed.map(f=>`<div>${esc(f.txt)}</div>`).join('<br>');
  if(G.rb>0){G.rb-=dt;if(G.rb<=0)$('#rbanner').textContent='';}
  minimap();
}
function frame(t){
  requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(!G||!G.started||!G.me||!G.snap)return;
  cam.x+=(G.me.x-cam.x)*Math.min(1,dt*10);cam.y+=(G.me.y-cam.y)*Math.min(1,dt*10);
  draw(dt);updHud(dt);
}
requestAnimationFrame(frame);
