(function(g){
const FACT=[
 {id:0,name:'Kiếm Vực Thần Tông',role:'Sát thủ / Đấu sĩ vật lý',color:'#ef4444',hp:520,mana:100,atk:34,ap:0,ar:20,mr:10,ms:215},
 {id:1,name:'Học Viện Ma Đạo',role:'Pháp sư nguyên tố',color:'#a855f7',hp:420,mana:160,atk:12,ap:40,ar:8,mr:18,ms:205},
 {id:2,name:'Cơ Giới Thành Bang',role:'Xạ thủ / Công nghệ',color:'#38bdf8',hp:440,mana:120,atk:30,ap:15,ar:10,mr:10,ms:215},
 {id:3,name:'Vực Thẳm Hắc Ám',role:'Đỡ đòn / Khống chế',color:'#94a3b8',hp:640,mana:100,atk:28,ap:10,ar:30,mr:24,ms:195},
 {id:4,name:'Thánh Điện Tinh Linh',role:'Hỗ trợ / Biến ảo',color:'#4ade80',hp:450,mana:150,atk:14,ap:36,ar:10,mr:20,ms:220}];
const RAR=['R','SR','SSR','UR'], RCOL={R:'#94a3b8',SR:'#a78bfa',SSR:'#fbbf24',UR:'#f43f5e'};
const HL=`kaelen|Kaelen|Kiếm Khách Lãng Du|SSR|Vô Ảnh Kiếm Ý|Sau chiêu lướt, đòn đánh kế chém 2 lần và +15% sát thương chuẩn.
ryoma|Ryoma|Nhẫn Giả Bóng Đêm|SSR|Ẩn Thân Thuật|Hạ gục/hỗ trợ hạ gục: tàng hình 1.5s và +30% tốc chạy.
zedric|Zedric|Huyết Kiếm Ma Tôn|UR|Khát Máu|+15% hút máu vật lý; máu dưới 30% thì +40% tốc đánh.
kira|Kira|Nữ Kiếm Sư Băng Giá|SR|Hàn Băng Kiếm|Mỗi đòn đánh thứ 3 làm chậm mục tiêu 25% trong 1s.
vaelen|Vaelen|Thợ Săn Quỷ Dữ|SSR|Diệt Quỷ|+20% sát thương lên mục tiêu có máu tối đa cao hơn bản thân.
sora|Sora|Kiếm Sĩ Phong Bão|SR|Thuận Phong|Di chuyển tích 100 điểm gió: chiêu kế tiếp +20% tầm đánh.
darius|Darius|Chiến Thần Phá Giáp|SSR|Xé Giáp|Đòn đánh và chiêu vật lý bỏ qua 18% giáp.
akira|Akira|Song Đao Tốc Độ|R|Liên Hoàn Trảm|+12% tốc đánh; chí mạng giảm 0.5s hồi chiêu Z.
malakor|Malakor|Kiếm Ma Trầm Mặc|UR|Cấm Ngôn|Đòn đánh đầu tiên lên tướng địch gây Câm Lặng 0.75s.
taro|Taro|Võ Sĩ Đạo Cuối Cùng|R|Bất Khuất|+10% giáp và kháng phép khi có từ 2 kẻ địch gần bên.
ignis|Ignis|Hỏa Long Pháp Sư|UR|Thiêu Đốt Vĩnh Cửu|Chiêu phép gây đốt 2% máu tối đa mục tiêu mỗi giây trong 3s.
lyra|Lyra|Nữ Hoàng Băng Tuyết|SSR|Đóng Băng|Kẻ địch dính 3 lần sát thương phép của Lyra bị đóng băng 1s.
zephyr|Zephyr|Hiền Triết Lôi Điện|SSR|Sét Lan|Chiêu trúng đích phóng tia sét nảy sang tối đa 2 kẻ địch gần.
morgana|Morgana|Phù Thủy Hắc Ám|SR|Hấp Thụ Linh Hồn|Hạ gục: hồi 8% năng lượng và 5% máu tối đa.
aurelia|Aurelia|Tinh Tú Pháp Sư|UR|Vũ Trụ Bùng Nổ|Mỗi 100 Công Phép +3% giảm hồi chiêu, vượt giới hạn 40%.
sylas|Sylas|Kẻ Đánh Cắp Phép Thuật|SSR|Phản Chiêu|Kích hoạt cộng hưởng Z+X+C nhận lá chắn hấp thụ sát thương.
vesper|Vesper|Nhà Chiêm Tinh|SR|Tiên Tri|+15% tầm nhìn; +20% tỷ lệ nhận thẻ kỹ năng hiếm khi lên cấp.
cinder|Cinder|Tiểu Yêu Lửa|R|Bùng Cháy|+12% Công Phép khi năng lượng trên 70%.
nyx|Nyx|Ma Nữ Bóng Tối|SSR|Màn Đêm|+18% sát thương phép lên kẻ địch đang bị khống chế.
eldrin|Eldrin|Đại Pháp Sư Cổ Đại|R|Thông Thái|Bắt đầu ở Cấp 2 và +10% kinh nghiệm.
viktor|Viktor|Kỹ Sư Hạt Nhân|UR|Quá Tải Lõi|Chiêu thứ 3 trong chuỗi Z-X-C to thêm 35% và gây sát thương chuẩn.
nova|Nova|Xạ Thủ Plasma|SSR|Bắn Tỉa|Đứng yên 1s: +25% tầm đánh thường và +20% sát thương chí mạng.
jax|Jax|Thợ Săn Tiền Thưởng|SR|Truy Nã|Hạ gục người có chuỗi hạ gục ≥2 nhận gấp đôi kinh nghiệm.
rivena|Rivena|Nữ Cơ Giới Cánh Thép|SSR|Động Cơ Phản Lực|Sau khi tung chiêu +25% tốc chạy trong 1.5s.
bolt|Bolt|Robot Tia Chớp|R|Tụ Điện|Di chuyển liên tục nạp điện; đòn đánh kế gây thêm sát thương phép.
krix|Krix|Chuyên Gia Chất Nổ|SR|Bom Chùm|Sau chiêu diện rộng để lại 2 quả mìn nổ sau 1s.
valen|Valen|Pháo Thủ Hạng Nặng|SSR|Đạn Xuyên Phá|Đòn đánh thường xuyên qua mọi kẻ địch trên đường thẳng, tốc đánh cố định.
zara|Zara|Điệp Viên Công Nghệ|UR|Hacker|Chiêu cuối (C) trúng đích vô hiệu nội tại của kẻ địch 3s.
gear|Gear|Người Máy Sửa Chữa|R|Tự Phục Hồi|Ngoài giao tranh hồi 3% máu mỗi giây.
orion|Orion|Thợ Săn Tinh Không|SSR|Khóa Mục Tiêu|Đánh dấu mục tiêu trúng chiêu; gây thêm 10% sát thương lên mục tiêu đó.
gorgon|Gorgon|Cự Thú Đá Ngầm|SSR|Da Đá|Giảm 15% sát thương vật lý từ đòn đánh thường.
malphas|Malphas|Chúa Tể Địa Ngục|UR|Hào Quang Hủy Diệt|Kẻ địch đứng gần chịu sát thương phép mỗi giây và giảm 20% hồi máu.
thorn|Thorn|Kỵ Sĩ Gai Độc|SR|Giáp Gai|Phản 15% sát thương vật lý nhận vào dưới dạng sát thương phép.
brutus|Brutus|Đồ Tể Hắc Ám|SSR|Cuồng Nộ|Mỗi 1% máu đã mất: +0.5% Công Vật Lý, +0.3% hút máu.
omen|Omen|Bóng Ma Xiềng Xích|UR|Trói Buộc|Kẻ địch bị Omen khống chế bị kéo lại gần tâm chiêu thức.
krag|Krag|Người Khổng Lồ Băng|R|Thân Hình Khổng Lồ|+15% máu tối đa và vùng va chạm lớn hơn.
vex|Vex|Kẻ Gọi Hồn|SSR|Tử Thi Trỗi Dậy|Hạ gục kẻ địch triệu hồi tiểu quỷ tấn công trong 5s.
draven|Draven|Hộ Vệ Thép|SR|Bất Động|Giảm 30% thời gian chịu choáng, làm chậm, câm lặng.
abyss|Abyss|Quái Vật Hư Không|UR|Nuốt Chửng|Ăn tinh thể: tăng vĩnh viễn 5 máu tối đa (không giới hạn).
ruk|Ruk|Chiến Binh Thú Tộc|R|Gầm Thét|Máu dưới 40%: đẩy lùi mọi kẻ địch xung quanh (hồi 20s).
seraphina|Seraphina|Thiên Sứ Ánh Sáng|UR|Phước Lành|Dùng chiêu khiên/hồi máu: +15% tốc đánh và tốc chạy.
fae|Fae|Tinh Linh Rừng Xanh|SSR|Hòa Nhập Thiên Nhiên|Trong bụi cỏ: tàng hình sau 1s và hồi 2% máu/giây.
lumina|Lumina|Nữ Tư Tế Mặt Trời|SR|Ánh Dương|Chiêu đầu tiên trúng địch mỗi 6s gây thêm sát thương chuẩn và làm mù.
sylph|Sylph|Vũ Công Gió|SSR|Nhẹ Nhàng|Xuyên qua quái vật; +10% tốc chạy.
aether|Aether|Người Giữ Thời Gian|UR|Nghịch Lý Thời Gian|20% đặt lại hồi chiêu Z sau khi tung combo Z+X+C.
mirella|Mirella|Nàng Tiên Cá|SR|Thủy Triều|Chiêu phép tạo vùng nước: bản thân tăng tốc, kẻ địch bị làm chậm.
sol|Sol|Thần Mặt Trời|UR|Thái Dương Thần Lực|+15% chỉ số cơ bản khi vòng bo thu hẹp đến giai đoạn cuối.
pip|Pip|Sóc Tinh Nghịch|R|Nhanh Nhẹn|+25% phạm vi tự hút tinh thể.
celeste|Celeste|Nữ Thần Mặt Trăng|SSR|Nguyệt Thực|Đòn đánh thường luân phiên sát thương Vật lý và Phép.
echo|Echo|Tinh Linh Âm Nhạc|SR|Giai Điệu Cộng Hưởng|Mỗi chiêu tích 1 nốt; đủ 3 nốt phát sóng âm choáng xung quanh 0.8s.`;
const HEROES=HL.split('\n').map((l,i)=>{const a=l.split('|');return{id:a[0],name:a[1],title:a[2],rar:a[3],f:Math.floor(i/10),pn:a[4],pd:a[5]};});
const HBY={};HEROES.forEach(h=>HBY[h.id]=h);
const WEAPONS={
 sword:{n:'Trường Kiếm',melee:1,rg:95,arc:1.9,cd:.7,b:{atk:10,hp:80},d:'Vòng cung gần, cân bằng, +Công Vật Lý & Máu'},
 dual:{n:'Song Đao',melee:1,rg:70,arc:1.3,cd:.38,b:{atk:6,crit:.08},d:'Rất gần, siêu nhanh, +Chí Mạng'},
 staff:{n:'Trượng Phép',rg:430,sp:560,cd:.8,b:{ap:14,cdr:.06},d:'Bắn cầu năng lượng, +Công Phép & Giảm Hồi Chiêu'},
 gun:{n:'Súng Cơ Khí',rg:520,sp:950,cd:.55,b:{atk:8,pen:.08,ms:10},d:'Tầm xa, đạn nhanh, +Xuyên Giáp & Tốc chạy'},
 hammer:{n:'Búa Chiến / Khiên',melee:1,rg:90,arc:1.6,cd:.95,b:{armor:10,mr:10,hp:60},d:'Gần, đòn thứ 3 làm chậm, +Giáp & Kháng Phép'}};
const SUB={ls:{n:'Hút Máu',v:[0,.03,.05,.08]},pen:{n:'Xuyên Giáp',v:[0,.05,.08,.12]},cdr:{n:'Giảm Hồi Chiêu',v:[0,.04,.06,.1]},sv:{n:'Hút Máu Phép',v:[0,.04,.07,.1]},crit:{n:'Chí Mạng',v:[0,.05,.08,.12]}};
const EL={none:['Vô',"#cbd5e1"],fire:['Hỏa','#fb923c'],ice:['Băng','#7dd3fc'],elec:['Lôi','#fde047'],water:['Thủy','#38bdf8'],wind:['Phong','#86efac'],dark:['Ám','#a78bfa'],light:['Quang','#fef9c3'],nature:['Mộc','#4ade80'],steel:['Cơ','#94a3b8']};
const KIND={proj:'Đạn bay',dash:'Lướt',leap:'Nhảy bổ',nova:'Vòng nổ',cone:'Chém quạt',beam:'Tia',shield:'Khiên',heal:'Hồi máu',buff:'Cường hóa',blink:'Dịch chuyển',zone:'Vùng',vortex:'Lốc hút',bomb:'Nổ chậm',turret:'Tháp pháo'};
// [id,tên,loại(p/m),hệ,kiểu,bậc,mana,hồi,dmg,hệ số,tham số,hiệu ứng]
const SL=[
['p01','Lướt Kiếm','p','none','dash','R',15,4,35,.9,{d:280,w:55}],
['p02','Phong Trảm','p','wind','dash','SR',20,5,40,1,{d:320,w:60},{slow:.3}],
['p03','Ảnh Bộ','p','dark','dash','SSR',25,6,50,1.1,{d:380,w:60},{sil:.6}],
['p04','Xung Phong','p','none','dash','R',20,6,30,.8,{d:260,w:70},{stun:.5}],
['p05','Kiếm Khí','p','none','proj','R',15,3,35,.9,{sp:700,rg:600,rad:16}],
['p06','Kiếm Khí Song','p','none','proj','SR',25,5,28,.7,{n:2,spr:.3,sp:700,rg:600,rad:14}],
['p07','Đạn Xuyên','p','steel','proj','SR',25,5,45,1,{sp:1100,rg:760,rad:12,pi:1}],
['p08','Loạt Đạn','p','steel','proj','SSR',35,7,25,.6,{n:3,spr:.22,sp:1000,rg:640,rad:12}],
['p09','Phi Đao','p','steel','proj','R',12,2.5,30,.8,{sp:900,rg:560,rad:10},{slow:.25}],
['p10','Phi Tiêu Quạt','p','steel','proj','SR',30,6,20,.5,{n:5,spr:.2,sp:800,rg:480,rad:11}],
['p11','Xoáy Kiếm','p','none','nova','R',20,5,45,1,{rad:130}],
['p12','Địa Chấn','p','none','nova','SR',30,8,40,.9,{rad:150},{stun:.7}],
['p13','Chấn Động Búa','p','none','nova','SR',25,7,50,1,{rad:140},{kb:140}],
['p14','Gầm Thét','p','none','nova','R',20,6,25,.6,{rad:170},{slow:.4,st:2}],
['p15','Chém Quạt','p','none','cone','R',15,3.5,45,1,{rad:170,ang:1.6}],
['p16','Chém Đôi','p','none','cone','SR',25,6,50,1.1,{rad:190,ang:1.2},{kb:100}],
['p17','Trảm Nguyệt','p','none','cone','SSR',30,7,65,1.2,{rad:210,ang:2.4}],
['p18','Đâm Xuyên','p','steel','beam','R',20,4,50,1.1,{rg:380,w:26}],
['p19','Súng Laser','p','steel','beam','SR',30,7,70,1.2,{rg:560,w:22}],
['p20','Khiên Thép','p','steel','shield','R',25,9,60,1,{dur:4}],
['p21','Khiên Dội','p','steel','shield','SR',30,10,90,1.2,{dur:3}],
['p22','Tường Giáp','p','steel','shield','SSR',35,12,140,1.5,{dur:5}],
['p23','Cuồng Nộ','p','none','buff','R',30,12,0,0,{dur:5,as:.45,atk:.15}],
['p24','Chiến Ý','p','none','buff','R',20,10,0,0,{dur:4,ms:.35}],
['p25','Máu Chiến','p','none','heal','SR',30,11,40,.6,{pct:.08}],
['p26','Sửa Chữa','p','steel','heal','R',25,10,30,.5,{pct:.06}],
['p27','Lưỡi Hái Xoáy','p','steel','zone','SR',30,8,22,.4,{rad:130,dur:3,at:'s'}],
['p28','Mìn Từ Tính','p','steel','bomb','SR',25,7,55,.9,{rad:110,delay:1.2,rg:420},{stun:.6}],
['p29','Tháp Pháo Mini','p','steel','turret','SSR',40,14,18,.5,{dur:8}],
['p30','Bẫy Gai','p','none','zone','R',20,7,15,.3,{rad:110,dur:4,rg:420},{slow:.45}],
['p31','Lưới Thép','p','steel','zone','SR',25,9,10,.2,{rad:100,dur:2.5,rg:400},{slow:.7}],
['p32','Nhảy Bổ','p','none','leap','SR',25,7,60,1.1,{d:300,rad:120},{stun:.4}],
['m01','Cầu Lửa','m','fire','proj','R',20,3.5,45,.8,{sp:620,rg:620,rad:18}],
['m02','Hỏa Cầu Chùm','m','fire','proj','SR',30,6,30,.55,{n:3,spr:.25,sp:600,rg:560,rad:15}],
['m03','Vùng Lửa','m','fire','zone','R',30,8,18,.25,{rad:130,dur:4,rg:460}],
['m04','Vòng Lửa','m','fire','zone','SR',35,9,20,.3,{rad:140,dur:4,at:'s'}],
['m05','Thiên Thạch','m','fire','bomb','SSR',45,10,110,1.1,{rad:150,delay:.9,rg:520}],
['m06','Bùng Nổ Nguyên Tố','m','fire','nova','SR',35,8,65,.9,{rad:170}],
['m07','Băng Tiễn','m','ice','proj','R',18,3.5,40,.8,{sp:680,rg:600,rad:15},{slow:.4}],
['m08','Băng Trụ','m','ice','zone','SR',30,8,15,.25,{rad:110,dur:4,rg:460},{slow:.5}],
['m09','Vùng Băng','m','ice','zone','R',25,8,12,.2,{rad:140,dur:4,rg:440},{slow:.5}],
['m10','Bão Tuyết','m','ice','nova','SSR',40,9,55,.8,{rad:190},{slow:.6,stun:.3}],
['m11','Tia Sét','m','elec','beam','R',25,4,60,.9,{rg:520,w:24}],
['m12','Sét Đánh','m','elec','bomb','SR',30,6,65,.9,{rad:90,delay:.5,rg:520},{stun:.6}],
['m13','Cầu Điện','m','elec','proj','R',20,4,40,.8,{sp:760,rg:600,rad:15}],
['m14','Xích Điện','m','elec','beam','SSR',35,7,85,1,{rg:640,w:30}],
['m15','Vùng Nước','m','water','zone','R',25,8,12,.2,{rad:140,dur:5,rg:440},{slow:.35}],
['m16','Thủy Triều','m','water','zone','SR',30,10,14,.25,{rad:170,dur:4,at:'s'},{slow:.4}],
['m17','Sóng Nước','m','water','proj','SR',25,5,45,.8,{sp:640,rg:560,rad:24},{kb:90}],
['m18','Lốc Xoáy','m','wind','vortex','SR',35,9,14,.25,{rad:130,dur:3.5,pull:240,rg:460}],
['m19','Gió Cuốn','m','wind','vortex','R',25,8,10,.2,{rad:100,dur:3,pull:200,rg:420}],
['m20','Phong Nhận','m','wind','proj','R',22,4,28,.5,{n:3,spr:.3,sp:760,rg:500,rad:12}],
['m21','Đẩy Gió','m','wind','nova','R',20,6,35,.6,{rad:150},{kb:160}],
['m22','Xiềng Bóng Tối','m','dark','proj','SR',25,6,40,.7,{sp:640,rg:560,rad:15},{sil:1}],
['m23','Hố Đen','m','dark','vortex','SSR',45,12,18,.3,{rad:160,dur:3,pull:320,rg:500}],
['m24','Nguyền Rủa','m','dark','zone','R',25,8,14,.25,{rad:130,dur:4,rg:440},{slow:.3}],
['m25','Hút Linh Hồn','m','dark','cone','SR',30,7,60,.9,{rad:200,ang:1.4},{vamp:.4}],
['m26','Tia Sáng','m','light','beam','R',22,4,55,.9,{rg:520,w:22}],
['m27','Chói Lòa','m','light','nova','SR',30,8,40,.6,{rad:170},{blind:1.8}],
['m28','Thánh Quang','m','light','heal','R',30,10,40,.7,{pct:.1}],
['m29','Khiên Ánh Sáng','m','light','shield','R',25,9,60,1,{dur:4}],
['m30','Khiên Nguyên Tố','m','none','shield','SR',30,10,100,1.3,{dur:4}],
['m31','Rễ Cây','m','nature','zone','SR',30,9,14,.25,{rad:100,dur:2.5,rg:440},{slow:.8}],
['m32','Gai Độc','m','nature','proj','R',18,4,30,.6,{sp:640,rg:560,rad:14},{slow:.3,dot:.5}],
['m33','Hồi Xuân','m','nature','heal','SR',30,11,30,.6,{pct:.12}],
['m34','Dịch Chuyển','m','none','blink','R',25,9,0,0,{d:340}],
['m35','Tăng Tốc Gió','m','wind','buff','R',20,10,0,0,{dur:4,ms:.4}],
['m36','Sóng Âm','m','none','nova','SR',30,8,45,.7,{rad:180},{stun:.4}]];
const SKILLS=SL.map(a=>({id:a[0],n:a[1],t:a[2],el:a[3],k:a[4],rar:a[5],mana:a[6],cd:a[7],dmg:a[8],sc:a[9],p:a[10]||{},fx:a[11]||{}}));
const SBY={};SKILLS.forEach(s=>SBY[s.id]=s);
const STARTER=['p01','p05','p11','p15','p20','p23','m01','m03','m07','m11','m15','m19','m28','m34'];
const SKINS=[['s00','Mặc Định','R',null,null],['s01','Hồng Liên','R','#f472b6','#fb7185'],['s02','Lam Hải','R','#3b82f6','#22d3ee'],['s03','Lục Diệp','R','#22c55e','#a3e635'],
['s04','Hoàng Kim','SR','#eab308','#fde047'],['s05','Tử Điện','SR','#8b5cf6','#e879f9'],['s06','Bạch Ngân','SR','#e2e8f0','#7dd3fc'],
['s07','Huyết Nguyệt','SSR','#991b1b','#ef4444'],['s08','Băng Hà','SSR','#0ea5e9','#e0f2fe'],['s09','Dạ Quang','SSR','#1e1b4b','#34d399'],
['s10','Thiên Hà','UR','#312e81','#f0abfc'],['s11','Hư Không','UR','#020617','#c084fc']].map(a=>({id:a[0],n:a[1],rar:a[2],c1:a[3],c2:a[4]}));
const NAMES=['Phong','Hải','Long','Vân','Nguyệt','Kiếm','Lôi','Hỏa','Băng','Ảnh','Sói','Hổ','Phượng','Rồng','Quỷ','Thần'];
const api={FACT,RAR,RCOL,HEROES,HBY,WEAPONS,SUB,EL,KIND,SKILLS,SBY,STARTER,SKINS,NAMES};
if(typeof module!=='undefined')module.exports=api;else g.GD=api;
})(this);
