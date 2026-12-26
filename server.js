const express=require('express'),http=require('http'),crypto=require('crypto'),QR=require('qrcode'),{Server}=require('socket.io');
const app=express(),srv=http.createServer(app),io=new Server(srv,{maxHttpBufferSize:2000});
app.use(express.static(__dirname+'/public'));
const rooms=new Map(),tries=new Map(),TTL=10*60e3,rnd=()=>crypto.randomBytes(16).toString('hex');
function drop(code){const r=rooms.get(code);if(!r)return;io.to(r.tv).emit('expired');if(r.phone)io.to(r.phone).emit('fail','Session ended. Scan the new QR code.');rooms.delete(code);}
setInterval(()=>{for(const[c,r]of rooms)if(!r.phone&&Date.now()-r.seen>TTL)drop(c);tries.clear();},30e3);
io.on('connection',s=>{
 let code,role;
 s.on('host',async()=>{
  if(role)if(role!=='tv')return;else drop(code);
  do code=String(crypto.randomInt(100000,1000000));while(rooms.has(code));
  role='tv';const token=rnd();rooms.set(code,{tv:s.id,token,seen:Date.now()});
  const base=process.env.PUBLIC_URL||(s.handshake.headers['x-forwarded-proto']||'http')+'://'+s.handshake.headers.host;
  const url=base+'/phone.html#'+code+'.'+token;
  s.emit('session',{code,url:base+'/phone.html',qr:await QR.toDataURL(url,{width:420,margin:2})});
 });
 s.on('join',(d,ack)=>{
  if(typeof ack!=='function'||!d||role)return;
  const ip=String(s.handshake.headers['x-forwarded-for']||s.handshake.address).split(',').pop().trim();
  tries.set(ip,(tries.get(ip)||0)+1);if(tries.get(ip)>8)return ack({error:'Too many attempts. Wait 30 seconds.'});
  const r=rooms.get(String(d.code));
  if(!r)return ack({error:'Code not found or expired.'});
  const resume=r.key&&d.key===r.key;
  if(r.key&&!resume)return ack({error:'Another phone is already paired.'});
  if(!resume&&d.token&&d.token!==r.token)return ack({error:'QR code is out of date.'});
  if(r.phone)io.sockets.sockets.get(r.phone)?.disconnect(true);
  code=String(d.code);role='phone';r.phone=s.id;r.key=r.key||rnd();r.seen=Date.now();
  io.to(r.tv).emit('phone',true);ack({key:r.key});
 });
 const relay=(ev,fn)=>s.on(ev,d=>{const r=rooms.get(code);if(role==='phone'&&r&&r.phone===s.id){r.seen=Date.now();const v=fn(d||{});if(v)io.to(r.tv).emit(ev,v);}});
 const n=(x,a,b)=>Math.max(a,Math.min(b,Number(x)||0));
 relay('swing',d=>({power:n(d.power,0,1),vert:n(d.vert,-1,1),side:n(d.side,-1,1)}));
 relay('tilt',d=>({x:n(d.x,-1,1),y:n(d.y,-1,1)}));
 relay('ready',()=>({ok:1}));
 relay('ping',d=>({ms:n(d.ms,0,9999)}));
 s.on('echo',ack=>typeof ack==='function'&&ack());
 s.on('disconnect',()=>{const r=rooms.get(code);if(!r)return;if(role==='tv')drop(code);else if(r.phone===s.id){r.phone=null;r.seen=Date.now();io.to(r.tv).emit('phone',false);}});
});
srv.listen(process.env.PORT||3000,()=>console.log('Motion Smash on',process.env.PORT||3000));
