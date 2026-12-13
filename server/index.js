'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
const {WebSocketServer}=require('ws');
const {Game,cleanInfo,send}=require('./room.js');
const ROOT=path.join(__dirname,'..');
const MIME={'.html':'text/html;charset=utf-8','.js':'application/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.ico':'image/x-icon'};
const server=http.createServer((req,res)=>{
  let u=decodeURIComponent((req.url||'/').split('?')[0]);
  if(u==='/healthz'){res.writeHead(200);return res.end('ok');}
  if(u==='/')u='/index.html';
  let f=u.startsWith('/shared/')?path.join(ROOT,u):path.join(ROOT,'public',u);
  if(!f.startsWith(ROOT)||f.includes('..')){res.writeHead(403);return res.end();}
  fs.readFile(f,(e,b)=>{if(e){res.writeHead(404);return res.end('Not found');}
    res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(b);});
});
const wss=new WebSocketServer({server,maxPayload:4096});
const games=new Set();let brOpen=null,duelOpen=null;
function join(ws,msg){
  if(ws.game)return;const info=cleanInfo(msg.info);if(!info)return send(ws,{t:'err',m:'Dữ liệu không hợp lệ'});
  if(msg.mode==='duel'){
    let g=duelOpen;if(!g||g.over||g.state!=='wait'||g.players.length>=2){g=duelOpen=new Game('duel');games.add(g);}
    g.addPlayer(info,ws);if(g.players.length>=2)duelOpen=null;send(ws,{t:'wait',mode:'duel'});
  }else{
    let g=brOpen;if(!g||g.over||g.state!=='lobby'||g.humans().length>=30){g=brOpen=new Game('br');games.add(g);}
    g.addPlayer(info,ws);send(ws,{t:'wait',mode:'br'});
  }
}
wss.on('connection',ws=>{
  ws.on('message',raw=>{
    let d;try{d=JSON.parse(raw);}catch(e){return;}
    try{if(d.t==='join')join(ws,d);else if(d.t==='leave'){if(ws.game)ws.game.leave(ws);}else if(ws.game&&ws.pl)ws.game.onMsg(ws.pl,d);}catch(e){console.error('msg',e);}
  });
  ws.on('close',()=>{if(ws.game)ws.game.leave(ws);});ws.on('error',()=>{});
});
const DT=1/30;let last=Date.now(),acc=0;
setInterval(()=>{
  const now=Date.now();acc+=Math.min(.25,(now-last)/1000);last=now;
  while(acc>=DT){acc-=DT;for(const g of games){try{g.tick(DT);}catch(e){console.error('tick',e);g.over=true;}}}
  for(const g of games)if(g.over||!g.humans().length&&g.state!=='lobby'){games.delete(g);if(brOpen===g)brOpen=null;if(duelOpen===g)duelOpen=null;}
},1000/60);
const PORT=process.env.PORT||3000;server.listen(PORT,()=>console.log('Dau Truong Than Binh :'+PORT));
