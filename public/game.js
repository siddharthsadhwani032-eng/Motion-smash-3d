// Shared physics and rules. Metres; y up; player at z>0, bot at z<0.
var G=9.81,K=0.21,NET=1.55;
function step(s,dt){var v=Math.hypot(s.vx,s.vy,s.vz),d=1/(1+K*v*dt);s.vx*=d;s.vy=(s.vy-G*dt)*d;s.vz*=d;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;}
function fly(a){var s=Object.assign({},a),t=0,net=null;while(s.y>0&&t<6){var z=s.z,y=s.y;step(s,1/120);t+=1/120;if(z*s.z<0)net=y+(s.y-y)*z/(z-s.z);}return{x:s.x,z:s.z,net:net};}
// Find the launch speed that lands on (tx,tz) at a given elevation; raise it until it clears the net.
function shot(p,tx,tz,deg,safe){
 var dx=tx-p.x,dz=tz-p.z,dist=Math.hypot(dx,dz),o;
 for(;deg<=70;deg+=4){
  var a=deg*Math.PI/180,lo=2,hi=90;
  for(var i=0;i<18;i++){var v=(lo+hi)/2;o={x:p.x,y:p.y,z:p.z,vx:v*Math.cos(a)*dx/dist,vy:v*Math.sin(a),vz:v*Math.cos(a)*dz/dist};
   var r=fly(o);if(Math.hypot(r.x-p.x,r.z-p.z)<dist)lo=v;else hi=v;}
  r=fly(o);if(!safe||(r.net>NET+0.08&&Math.hypot(r.x-tx,r.z-tz)<0.4))break;
 }
 return o;
}
var SHOTS={smash:{deg:-8,depth:4.2},drop:{deg:12,depth:1.6},drive:{deg:6,depth:4.8},clear:{deg:42,depth:6},lift:{deg:55,depth:5.6},serve:{deg:40,depth:4}};
function winner(a,b){return(a>=21||b>=21)&&(Math.abs(a-b)>=2||a===30||b===30)?(a>b?0:1):-1;}
if(typeof module!=='undefined')module.exports={step,fly,shot,SHOTS,winner,NET};
