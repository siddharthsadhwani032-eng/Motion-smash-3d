var $=function(i){return document.getElementById(i)},io_=io(),R,scene,cam,me,bot,bird,S,M,lvl=1,sound=true,ac,swing=null,tilt={x:0,y:0},paused=false,online=false;
var LV=[{n:'Easy',sp:2.6,err:.18},{n:'Medium',sp:3.6,err:.1},{n:'Hard',sp:4.6,err:.05},{n:'Professional',sp:5.6,err:.02}];
function show(id){['home','pair','menu'].forEach(function(i){$(i).hidden=i!==id});var b=id&&$(id).querySelector('button');if(b)b.focus();}
function beep(f,d){if(!sound||!ac)return;var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.2,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d);}
function mesh(g,c,x,y,z,p){var m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);(p||scene).add(m);return m;}
function box(w,h,d,c,x,y,z,p){return mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z,p);}
function player(c,z){var g=new THREE.Group();scene.add(g);g.position.z=z;
 box(.5,.7,.3,c,0,1.15,0,g);mesh(new THREE.SphereGeometry(.18,12,10),0xe0b08a,0,1.72,0,g);
 g.legs=[-.15,.15].map(function(x){return box(.16,.8,.18,0x222222,x,.4,0,g)});
 var arm=new THREE.Group();arm.position.set(.32,1.4,0);g.add(arm);box(.1,.55,.1,0xe0b08a,0,-.2,0,arm);box(.04,.5,.04,0xdddddd,0,-.65,0,arm);
 mesh(new THREE.TorusGeometry(.17,.02,6,20),0xb6ff3b,0,-1.05,0,arm);g.arm=arm;g.t=0;return g;}
function build(){
 R=new THREE.WebGLRenderer({antialias:false});R.setPixelRatio(1);R.setSize(innerWidth,innerHeight);document.body.insertBefore(R.domElement,document.body.firstChild);
 scene=new THREE.Scene();scene.background=new THREE.Color(0x07140f);cam=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,80);
 scene.add(new THREE.HemisphereLight(0xffffff,0x223322,1));
 box(16,.1,24,0x5a3d25,0,-.1,0);box(6.1,.1,13.4,0x168a52,0,-.05,0);
 [-3.05,-2.59,2.59,3.05].forEach(function(x){box(.04,.01,13.4,0xffffff,x,.01,0)});
 [-6.7,-5.94,-1.98,1.98,5.94,6.7].forEach(function(z){box(6.1,.01,.04,0xffffff,0,.01,z)});
 [-4.34,4.34].forEach(function(z){box(.04,.01,4.72,0xffffff,0,.012,z)});
 for(var y=.8;y<1.5;y+=.14)box(6.1,.012,.012,0xaaaaaa,0,y,0);box(6.1,.07,.03,0xffffff,0,1.52,0);
 [-3.05,3.05].forEach(function(x){box(.08,1.55,.08,0x999999,x,.775,0)});
 for(var row=0;row<4;row++)for(var i=0;i<22;i++){box(.45,.55,.3,[0x35607a,0x7a4a35,0x56356f,0x3f6b45][(i+row)%4],i-10.5,.6+row*.7,-10-row*.8);}
 me=player(0x2f7de1,4);bot=player(0xe0533d,-4);
 bird=mesh(new THREE.ConeGeometry(.09,.18,10),0xffffff,0,-1,0);bird.shadow=mesh(new THREE.CircleGeometry(.12,12),0x073b22,0,.02,0);bird.shadow.rotation.x=-Math.PI/2;
 cam.position.set(0,4.6,11.8);cam.lookAt(0,.6,0);
 addEventListener('resize',function(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
 var last=0,slow=0;(function loop(t){requestAnimationFrame(loop);var dt=Math.min((t-last)/1000||0,.05);last=t;
  if(dt>.034){if(++slow===120)R.setPixelRatio(.7);}else slow=Math.max(0,slow-1);
  if(S&&!paused)update(dt);R.render(scene,cam);})(0);
}
function say(t){$('msg').textContent=t;}
function hud(){$('hud').hidden=false;var time=Math.floor(S.time);$('hud').textContent=M==='practice'?'Practice  Rally '+S.rally:'You '+S.pts[0]+(S.server===0?' ●':'')+'   '+LV[lvl].n+' bot '+S.pts[1]+(S.server===1?' ●':'')+'   Game '+S.game+' ('+S.won[0]+'-'+S.won[1]+')   Rally '+S.rally+'   '+Math.floor(time/60)+':'+('0'+time%60).slice(-2);}
function start(m){M=m;if(m==='tour')lvl=0;S={pts:[0,0],won:[0,0],game:1,server:0,rally:0,time:0};show(null);serve(3);}
function serve(wait){S.live=false;S.wait=wait;S.rally=0;swing=null;var w=S.server,side=(S.pts[w]%2?-1:1)*(w?-1:1);S.side=side;
 me.position.set(w===0?side:-side,0,3);bot.position.set(w===1?side:-side,0,-3);
 S.b={x:(w?bot:me).position.x,y:1.1,z:w?-2.8:2.8,vx:0,vy:0,vz:0};}
function hit(who,type,tx,safe){
 var sh=SHOTS[type],b=S.b;if(type==='smash'&&b.y<1.9)sh=SHOTS.drive;
 S.b=shot(b,tx,(who?1:-1)*sh.depth,sh.deg,safe);S.live=true;S.last=who;S.rally++;S.land=fly(S.b);
 (who?bot:me).t=.3;beep(type==='smash'?900:520,.08);}
function point(w,why){
 S.live=false;beep(w?200:700,.3);
 if(M==='practice'){say(why);S.server=0;return serve(2);}
 S.pts[w]++;S.server=w;var g=winner(S.pts[0],S.pts[1]);say((w?'Bot':'You')+' scored: '+why);
 if(g<0)return serve(2);
 S.won[g]++;var need=M==='quick'?1:2;
 if(S.won[g]<need){S.game++;S.pts=[0,0];say((g?'Bot':'You')+' took the game');return serve(4);}
 hud();
 if(M==='tour'&&g===0&&lvl<3){lvl++;S.pts=[0,0];S.won=[0,0];S.game=1;say('Round won. Next: '+LV[lvl].n);return serve(5);}
 S=null;me.arm.rotation.z=g?0:2.8;say('');show('menu');$('menu').querySelector('p').textContent=g?'Defeat. Pick a mode for a rematch.':'Victory! Pick a mode for a rematch.';
}
function move(p,x,z,sp,dt){var dx=x-p.position.x,dz=z-p.position.z,d=Math.hypot(dx,dz),k=d?Math.min(1,sp*dt/d):0;p.position.x+=dx*k;p.position.z+=dz*k;
 p.legs.forEach(function(l,i){l.rotation.x=d>.05?Math.sin(performance.now()/80+i*3)*.6:0});}
function update(dt){
 S.time+=dt;var b=S.b,now=performance.now(),sw=swing&&now-swing.at<250?swing:null;
 if(!S.live){
  if(S.wait>0){S.wait-=dt;say(S.wait>0?String(Math.ceil(S.wait)):S.server?'':'Swing to serve');swing=null;}
  else if(S.server===1){hit(1,'serve',-S.side*1.3,true);say('');}
  else if(sw){swing=null;hit(0,'serve',-S.side*1.3,true);say('');}
 }else{
  var pz=S.b.z;step(S.b,dt);var n=S.b,L=S.land;
  if(pz*n.z<0&&n.y<NET)return point(1-S.last,'net');
  if(S.last===0)move(bot,L.x,Math.min(-1,L.z-.4),LV[lvl].sp,dt);else move(me,L.x-.4,Math.max(1,L.z+.4),4.5,dt);
  if(S.last===0&&n.z<-.2&&n.vy<0&&n.y<2.4&&Math.hypot(n.x-bot.position.x,n.z-bot.position.z)<1.3&&Math.abs(L.x)<=2.59&&Math.abs(L.z)<=6.7){
   var deep=n.z<-4,t=n.y>2&&!deep?'smash':deep?(Math.random()<.6?'clear':'drop'):n.y<1?'lift':'drive';
   var err=Math.random()<LV[lvl].err;
   hit(1,t,(me.position.x>0?-1:1)*(1+Math.random()*1.2)+(err?3:0),!err);
  }else if(sw&&S.last===1&&n.z>0&&n.y<3.2&&Math.hypot(n.x-me.position.x,n.z-me.position.z)<1.7){
   swing=null;var type=sw.vert<-.35&&sw.power>.5?'smash':sw.vert>.35?(sw.power>.55?'clear':'lift'):sw.power<.3?'drop':'drive';
   hit(0,type,sw.side*2.3,sw.power>.15);say(type.charAt(0).toUpperCase()+type.slice(1));
  }
  if(S.b.y<=0){var z=S.b.z,opp=S.last===0?z<0:z>0,inb=Math.abs(S.b.x)<=2.59&&Math.abs(z)<=6.7&&opp;return point(inb?S.last:1-S.last,inb?'winner':'out');}
 }
 bird.position.set(S.b.x,S.b.y,S.b.z);if(S.live){var v=new THREE.Vector3(S.b.vx,S.b.vy,S.b.vz).normalize();bird.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),v);}
 bird.shadow.position.set(S.b.x,.02,S.b.z);
 [me,bot].forEach(function(p){p.t=Math.max(0,p.t-dt);p.arm.rotation.x=p.t?(p===me?1:-1)*Math.sin(p.t/.3*Math.PI)*2.6:(p===me?tilt.y:0);p.arm.rotation.z=p===me?.6+tilt.x:-.6;});
 hud();
}
$('play').onclick=function(){var A=window.AudioContext||window.webkitAudioContext;if(A)ac=new A();if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(function(){});if(!R){try{build()}catch(e){say('This browser cannot start WebGL.');return}}io_.emit('host');show('pair');};
io_.on('session',function(d){$('qr').src=d.qr;$('code').textContent=d.code;$('url').textContent='Or open '+d.url+' and enter the code';});
io_.on('expired',function(){if(!online)io_.emit('host');});
io_.on('phone',function(on){online=on;paused=!on;if(on){say('');if(!S)show('menu');}else say('Phone disconnected. Unlock it and reopen the page.');});
io_.on('disconnect',function(){S=null;online=false;show('home');say('Connection lost. Press Play again.');});
io_.on('swing',function(d){d.at=performance.now();swing=d;});
io_.on('tilt',function(d){tilt=d;});
io_.on('ping',function(d){$('net').textContent=(d.ms<80?'Good':d.ms<180?'Fair':'Poor')+' link '+Math.round(d.ms)+' ms';});
io_.on('ready',function(){if(!S&&online&&!$('menu').hidden)start('quick');});
[].forEach.call(document.querySelectorAll('[data-m]'),function(b){b.onclick=function(){start(b.getAttribute('data-m'))}});
$('lvl').onclick=function(){lvl=(lvl+1)%4;this.textContent='Difficulty: '+LV[lvl].n;};
$('snd').onclick=function(){sound=!sound;this.textContent='Sound: '+(sound?'on':'off');};
addEventListener('keydown',function(e){
 var list=[].filter.call(document.querySelectorAll('button'),function(b){return b.offsetParent!==null||b.getClientRects().length}),i=list.indexOf(document.activeElement);
 if(e.keyCode>=37&&e.keyCode<=40&&list.length){list[(i+(e.keyCode<39?list.length-1:1))%list.length].focus();e.preventDefault();}
 if((e.keyCode===10009||e.keyCode===27||e.keyCode===80)&&S){paused=!paused;say(paused?'Paused. Press Back to resume.':'');e.preventDefault();}
});
