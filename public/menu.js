'use strict';
const $=s=>document.querySelector(s),HE=GD.HEROES,SKL=GD.SKILLS,FA=GD.FACT,RC=GD.RCOL;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];const uid=()=>Math.random().toString(36).slice(2,9);
const ADJ={R:['Sắt','Đồng','Gỗ Cổ'],SR:['Bạc','Hàn Băng','Lốc Xoáy'],SSR:['Hỏa Long','Nguyệt Quang','Thiên Lôi'],UR:['Hư Không','Nguyên Thủy','Vỡ Vụn']};
const KEY='tb_profile_v1';
function mkWeapon(type,rar){const W=GD.WEAPONS[type],i=GD.RAR.indexOf(rar);let sub=null;if(i>0){const k=pick(Object.keys(GD.SUB));sub={k,v:GD.SUB[k].v[i]};}return{uid:uid(),type,rar,name:W.n.split(' / ')[0]+' '+pick(ADJ[rar]),sub};}
function newP(){const ws=Object.keys(GD.WEAPONS).map(t=>mkWeapon(t,'R'));const sk={};GD.STARTER.forEach(i=>sk[i]=1);
  return{name:'Chiến Binh'+Math.floor(Math.random()*900+100),gems:5000,heroes:{akira:1,cinder:1,bolt:1,krag:1,pip:1},weapons:ws,skills:sk,skins:{s00:1},eq:{hero:'akira',weapon:ws[0].uid,skin:'s00'},pity:{hero:0,weapon:0,skill:0,skin:0},mmr:1000,st:{br:0,win:0,kill:0,duel:0,dwin:0}};}
function loadP(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.heroes&&d.eq)return d;}catch(e){}return newP();}
let P=loadP();const saveP=()=>{try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){}};
const myW=()=>P.weapons.find(w=>w.uid===P.eq.weapon)||P.weapons[0];
const rank=m=>m<1000?'Đồng':m<1200?'Bạc':m<1400?'Vàng':m<1600?'Bạch Kim':'Kim Cương';
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2600);}
function skinOf(id){return GD.SKINS.find(s=>s.id===id)||GD.SKINS[0];}
function heroBadge(h,sz,skin){const s=skin||skinOf(P.eq.skin);const c=s.c1||FA[h.f].color;return`<div class="hb" style="--sz:${sz||64}px;--c:${c};--r:${RC[h.rar]}">${h.name[0]}</div>`;}
function skDesc(s){const P_=s.p,x=[];x.push(`${GD.KIND[s.k]} · ${GD.EL[s.el][0]} · ${s.t==='p'?'Vật lý':'Phép'}`);
  if(s.dmg||s.sc)x.push(`Sát thương ${s.dmg}${s.sc?` +${Math.round(s.sc*100)}% ${s.t==='p'?'ATK':'AP'}`:''}`);
  if(P_.rad)x.push('Bán kính '+P_.rad);if(P_.rg)x.push('Tầm '+P_.rg);if(P_.d)x.push('Khoảng '+P_.d);if(P_.pct)x.push('Hồi '+Math.round(P_.pct*100)+'% máu');if(P_.n>1)x.push(P_.n+' tia');
  const F=s.fx,n={stun:'Choáng',slow:'Làm chậm',sil:'Câm lặng',kb:'Đẩy lùi',blind:'Làm mù',dot:'Đốt',vamp:'Hút máu'};for(const k in F)if(n[k])x.push(n[k]);
  x.push(`Mana ${s.mana} · Hồi ${s.cd}s`);return x.join(' · ');}
const TABS=[['lobby','Sảnh'],['heroes','Tướng'],['weapons','Vũ khí'],['skills','Kỹ năng'],['skins','Trang phục'],['gacha','Quay Gacha'],['help','Hướng dẫn']];
let cur='lobby',selH=null,selS=null,gtab='hero',fac=-1;
function render(){
  $('#gems').textContent=P.gems;$('#mmr').textContent=P.mmr+' '+rank(P.mmr);
  $('#nav').innerHTML=TABS.map(t=>`<button class="${cur===t[0]?'on':''}" data-act="tab" data-v="${t[0]}">${t[1]}</button>`).join('');
  $('#main').innerHTML=SC[cur]();
}
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const SC={
lobby(){const h=GD.HBY[P.eq.hero],w=myW(),st=P.st,F=FA[h.f];
 return`<div class="play"><div class="card"><div class="row">${heroBadge(h,90)}<div><h2 style="margin:0">${esc(P.name)}</h2><span class="muted">${rank(P.mmr)} · ${P.mmr} MMR</span><br><span class="muted">BR: ${st.br} trận · ${st.win} thắng · ${st.kill} hạ gục · 1v1: ${st.duel} trận · ${st.dwin} thắng</span></div></div>
 <hr style="border-color:#1f2b46"><b>${h.name}</b> <span class="tag ${h.rar}">${h.rar}</span> <span class="stars">${stars(P.heroes[h.id]||1)}</span><div class="muted">${h.title} · ${F.name}</div>
 <p><b>${h.pn}:</b> ${h.pd}</p><p>Vũ khí: <b>${esc(w.name)}</b> <span class="tag ${w.rar}">${w.rar}</span> ${w.sub?`<span class="muted">+${Math.round(w.sub.v*100)}% ${GD.SUB[w.sub.k].n}</span>`:''}</p>
 <p>Bể kỹ năng: <b>${Object.keys(P.skills).length}</b>/${SKL.length} · Skin: <b>${skinOf(P.eq.skin).n}</b></p></div>
 <div><button class="big" style="width:100%;margin-bottom:10px;background:#dc2626" data-act="play" data-v="br">⚔ SINH TỒN HỖN CHIẾN (30 người)</button>
 <button class="big" style="width:100%;margin-bottom:10px;background:#7c3aed" data-act="play" data-v="duel">🏆 SOLO XẾP HẠNG 1v1 (BO3)</button>
 <div class="card"><b>Tên hiển thị</b><br><input id="nm" value="${esc(P.name)}" maxlength="16" style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0b1220;color:#fff"> <button class="sec" data-act="rename">Lưu</button> <button class="sec" data-act="reset">Xóa dữ liệu</button></div></div></div>`;},
heroes(){const hs=HE.filter(h=>fac<0||h.f===fac);const s=selH?GD.HBY[selH]:null;
 return`<div class="row" style="margin-bottom:10px"><button class="sec" data-act="fac" data-v="-1">Tất cả</button>${FA.map(f=>`<button class="sec" style="border-bottom:3px solid ${f.color}" data-act="fac" data-v="${f.id}">${f.name}</button>`).join('')}</div>
 ${s?`<div class="card"><div class="row">${heroBadge(s,80)}<div><h3 style="margin:0">${s.name} <span class="tag ${s.rar}">${s.rar}</span></h3><span class="muted">${s.title} · ${FA[s.f].name} (${FA[s.f].role})</span><br><span class="stars">${stars(P.heroes[s.id]||0)}</span></div>
 ${P.heroes[s.id]?`<button data-act="eqh" data-v="${s.id}">${P.eq.hero===s.id?'Đang dùng':'Trang bị'}</button>`:'<span class="muted">Chưa sở hữu – quay Gacha để nhận</span>'}</div><p><b>Nội tại – ${s.pn}:</b> ${s.pd}</p></div>`:''}
 <div class="grid">${hs.map(h=>`<div class="item ${P.heroes[h.id]?'':'lock'} ${selH===h.id?'sel':''}" data-act="selh" data-v="${h.id}">${heroBadge(h,56)}<b>${h.name}</b><small>${h.title}</small><span class="tag ${h.rar}">${h.rar}</span><div class="stars">${P.heroes[h.id]?stars(P.heroes[h.id]):'🔒'}</div></div>`).join('')}</div>`;},
weapons(){return`<p class="muted">Vũ khí quyết định đòn đánh thường. Mỗi loại: ${Object.values(GD.WEAPONS).map(w=>w.n).join(', ')}.</p><div class="grid">${P.weapons.slice().sort((a,b)=>GD.RAR.indexOf(b.rar)-GD.RAR.indexOf(a.rar)).map(w=>{const W=GD.WEAPONS[w.type];return`<div class="item ${P.eq.weapon===w.uid?'sel':''}" data-act="eqw" data-v="${w.uid}" style="border-color:${P.eq.weapon===w.uid?'#a78bfa':RC[w.rar]}"><b>${esc(w.name)}</b><br><span class="tag ${w.rar}">${w.rar}</span><small>${W.n}</small><small>${W.d}</small>${w.sub?`<small style="color:#fbbf24">+${Math.round(w.sub.v*100)}% ${GD.SUB[w.sub.k].n}</small>`:''}</div>`;}).join('')}</div>`;},
skills(){const s=selS?GD.SBY[selS]:null;
 return`<p class="muted">Đã mở khóa <b>${Object.keys(P.skills).length}</b>/${SKL.length} kỹ năng. Khi lên cấp trong trận, bạn nhận 3 thẻ ngẫu nhiên từ bể này để gắn vào Z/X/C.</p>
 ${s?`<div class="card" style="border-color:${GD.EL[s.el][1]}"><b style="color:${GD.EL[s.el][1]}">${s.n}</b> <span class="tag ${s.rar}">${s.rar}</span><br>${skDesc(s)}</div>`:''}
 <div class="grid">${SKL.map(k=>`<div class="item ${P.skills[k.id]?'':'lock'}" data-act="sels" data-v="${k.id}" style="border-color:${GD.EL[k.el][1]}55"><b style="color:${GD.EL[k.el][1]}">${k.n}</b><small>${k.t==='p'?'Vật lý':'Phép'} · ${GD.KIND[k.k]}</small><span class="tag ${k.rar}">${k.rar}</span></div>`).join('')}</div>`;},
skins(){return`<p class="muted">Skin đổi màu tướng và hiệu ứng chiêu thức.</p><div class="grid">${GD.SKINS.map(s=>{const h=GD.HBY[P.eq.hero],c=s.c1||FA[h.f].color;return`<div class="item ${P.skins[s.id]?'':'lock'} ${P.eq.skin===s.id?'sel':''}" data-act="eqs" data-v="${s.id}"><div class="hb" style="--c:${c};--r:${s.c2||c}">${h.name[0]}</div><b>${s.n}</b><br><span class="tag ${s.rar}">${s.rar}</span></div>`;}).join('')}</div>`;},
gacha(){const T={hero:['Vòng Quay Anh Hùng','50 vị tướng · lặp lại → lên sao'],weapon:['Vòng Quay Thần Binh','Vũ khí R–UR kèm chỉ số phụ'],skill:['Bí Kíp Kỹ Năng','68 chiêu thức mở rộng bể kỹ năng'],skin:['Trang Phục','Đổi màu tướng & hiệu ứng chiêu']};
 return`<div class="row" style="margin-bottom:10px">${Object.keys(T).map(k=>`<button class="${gtab===k?'':'sec'}" data-act="gtab" data-v="${k}">${T[k][0]}</button>`).join('')}</div>
 <div class="card" style="text-align:center"><h2>${T[gtab][0]}</h2><p class="muted">${T[gtab][1]}</p><p>Tỉ lệ: R 60% · SR 28% · SSR 9.5% · UR 2.5% (skill: tối đa SSR)</p>
 <div class="pbar"><i style="width:${P.pity[gtab]/60*100}%"></i></div><p>Bảo hiểm: <b>${P.pity[gtab]}</b>/60 lượt (đủ 60 chắc chắn SSR/UR)</p>
 <button class="big" data-act="pull" data-v="1">Quay x1 · 160💎</button> <button class="big" style="background:#f59e0b" data-act="pull" data-v="10">Quay x10 · 1500💎</button>
 <p class="muted">Thắng trận để nhận thêm 💎</p></div>`;},
help(){return`<div class="card"><h3>Cách chơi</h3><p><b>Di chuyển:</b> WASD/mũi tên (hoặc cần điều khiển ảo) · <b>Đánh thường:</b> giữ chuột trái / Space · <b>Chiêu:</b> Z X C hướng theo chuột · <b>Tab:</b> bảng chỉ số.</p>
<p>Ăn tinh thể và hạ quái để lên cấp (tối đa 15). Mỗi cấp nhận 1 lượt chọn 1 trong 3 thẻ kỹ năng ngẫu nhiên, gắn vào Z/X/C (phím 1-2-3 chọn thẻ rồi Z/X/C để gắn).</p>
<h3>Phản ứng nguyên tố</h3><p>• Lướt qua Vùng Lửa → <b>Hỏa Long Trảm</b> (đòn đánh kế nổ lửa)<br>• Cầu lửa bay vào Lốc xoáy của bạn → <b>Bão Lửa Khổng Lồ</b> (bán kính x2, hút mạnh)<br>• Sét/tia điện chạm vùng Nước/Băng → <b>Điện Giật Lan</b> (choáng 1s)<br>• Bắn đạn khi đang có Khiên → <b>Phản Xạ Phân Tán</b> (1 thành 3 tia)</p>
<h3>Chuỗi cộng hưởng</h3><p>Tung Z → X → C trúng đích trong 2.5s: 3 vật lý = <b>Phá Thiên Kích</b>; 3 phép = <b>Vụ Nổ Nguyên Tố</b>; hỗn hợp = <b>Song Cực Hỗn Mang</b>.</p>
<h3>Chế độ</h3><p><b>Sinh tồn:</b> 30 người (bot lấp chỗ), vòng bo thu nhỏ 5 phút, quái rừng tinh anh rơi Bùa Đỏ/Xanh. <b>Solo 1v1:</b> BO3, chọn 3 chiêu từ bể chung 9, chỉ số được chuẩn hóa.</p></div>`;}
};
function pullOnce(kind){
  P.pity[kind]++;let rar;
  if(P.pity[kind]>=60)rar=Math.random()<.2?'UR':'SSR';else{const r=Math.random();rar=r<.6?'R':r<.88?'SR':r<.975?'SSR':'UR';}
  if(rar==='SSR'||rar==='UR')P.pity[kind]=0;
  const refund={R:20,SR:40,SSR:80,UR:150};
  if(kind==='hero'){const h=pick(HE.filter(x=>x.rar===rar));const o=P.heroes[h.id];let note='MỚI!';if(!o)P.heroes[h.id]=1;else if(o<5){P.heroes[h.id]=o+1;note='Lên '+(o+1)+'★';}else{P.gems+=refund[rar];note='+'+refund[rar]+'💎';}return{rar,name:h.name,sub:h.title,note,h};}
  if(kind==='weapon'){const w=mkWeapon(pick(Object.keys(GD.WEAPONS)),rar);P.weapons.push(w);return{rar,name:w.name,sub:GD.WEAPONS[w.type].n+(w.sub?' · +'+Math.round(w.sub.v*100)+'% '+GD.SUB[w.sub.k].n:''),note:'MỚI!'};}
  if(kind==='skill'){const r2=rar==='UR'?'SSR':rar;const s=pick(SKL.filter(x=>x.rar===r2));let note='MỚI!';if(P.skills[s.id]){P.gems+=refund[r2]/2;note='+'+refund[r2]/2+'💎';}else P.skills[s.id]=1;return{rar:r2,name:s.n,sub:(s.t==='p'?'Vật lý':'Phép')+' · '+GD.KIND[s.k],note};}
  const s=pick(GD.SKINS.filter(x=>x.rar===rar&&x.id!=='s00'));let note='MỚI!';if(P.skins[s.id]){P.gems+=refund[rar];note='+'+refund[rar]+'💎';}else P.skins[s.id]=1;return{rar,name:s.n,sub:'Trang phục',note};
}
function doPull(n){const cost=n===10?1500:160;if(P.gems<cost)return toast('Không đủ kim cương');P.gems-=cost;const res=[];for(let i=0;i<n;i++)res.push(pullOnce(gtab));saveP();
  ov(`<h2>Kết quả quay</h2><div class="pull">${res.map((r,i)=>`<div class="pc" style="--r:${RC[r.rar]};animation-delay:${i*.08}s"><span class="tag ${r.rar}">${r.rar}</span><br>${r.h?heroBadge(r.h,48):''}<b>${esc(r.name)}</b><small class="muted" style="display:block">${esc(r.sub)}</small><b style="color:#fbbf24">${r.note}</b></div>`).join('')}</div><button data-act="close">Đóng</button>`);render();}
function ov(h){const e=$('#ov');e.innerHTML=h;e.classList.remove('hide');}function hideOv(){$('#ov').classList.add('hide');}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const v=a.dataset.v;
  switch(a.dataset.act){
    case'tab':cur=v;render();break;case'selh':selH=v;render();break;case'sels':selS=v;render();break;case'fac':fac=+v;render();break;
    case'eqh':P.eq.hero=v;saveP();render();break;case'eqw':P.eq.weapon=v;saveP();render();break;case'eqs':if(P.skins[v]){P.eq.skin=v;saveP();render();}break;
    case'gtab':gtab=v;render();break;case'pull':doPull(+v);break;case'close':hideOv();break;
    case'rename':P.name=($('#nm').value||'Chiến Binh').slice(0,16);saveP();toast('Đã lưu tên');render();break;
    case'reset':if(confirm('Xóa toàn bộ dữ liệu?')){localStorage.removeItem(KEY);P=newP();render();}break;
    case'play':window.startMatch(v);break;
  }});
render();
