import {BIKES,UPS,TRAILS} from './data.js';
import * as A from './audio.js';
const G=1000,GS=1500,TAU=Math.PI*2,wrap=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a};
const GRIP=[1,.8,.6,.9],DRAG=[0,.05,.25,.08],BUMP=[0,.3,.2,1];
export const RC={skin:'#ffd9b0',jersey:'#fff4e0',pants:'#1a1033',helmet:'#ff5d8f'};
export const bstat=(bike,u,i)=>Math.min(12,BIKES.find(b=>b.id===bike).s[i]+UPS.reduce((a,p)=>a+(p.s===i?(u[p.id]||0)*.8:0),0));

export function drawBike(c,x,y,ang,col,pose=0,lean=0,u={},Z=1){
 c.save();c.translate(x,y-14*Z);c.scale(Z,Z);c.rotate(ang+(pose==1?.55:0));const tw=3+(u.tires||0)*.9;
 const wheel=(wx)=>{c.strokeStyle='#1a1033';c.lineWidth=tw;c.beginPath();c.arc(wx,0,14,0,TAU);c.stroke();c.lineWidth=1.5;c.beginPath();c.moveTo(wx-12,0);c.lineTo(wx+12,0);c.moveTo(wx,-12);c.lineTo(wx,12);c.stroke()};
 wheel(-23);wheel(23);
 c.lineCap='round';c.strokeStyle=col;c.lineWidth=5;c.beginPath();c.moveTo(-23,0);c.lineTo(-4,-18);c.lineTo(14,-20);c.lineTo(23,0);c.moveTo(-4,-18);c.lineTo(0,0);c.lineTo(-23,0);c.stroke();
 c.strokeStyle=(u.susp||0)>0?'#ffd23f':'#555';c.lineWidth=4+(u.susp||0)*.6;c.beginPath();c.moveTo(14,-22);c.lineTo(23,0);c.stroke();
 c.strokeStyle=(u.shock||0)>0?'#ffd23f':'#555';c.lineWidth=3+(u.shock||0)*.5;c.beginPath();c.moveTo(-4,-18);c.lineTo(-14,-6);c.stroke();
 c.strokeStyle='#1a1033';c.lineWidth=3+(u.bars||0)*.5;c.beginPath();c.moveTo(14,-22);c.lineTo(10,-30);c.lineTo(18,-31);c.stroke();
 if(u.brake){c.fillStyle='#ffd23f';c.beginPath();c.arc(23,0,4+u.brake,0,TAU);c.fill()}
 if(u.drive>=2){c.fillStyle='#ff7a1a';c.beginPath();c.arc(0,0,6,0,TAU);c.fill()}
 c.restore();
 // rider
 c.save();c.translate(x,y-14*Z);c.scale(Z,Z);c.rotate(ang);c.lineCap='round';c.lineJoin='round';
 const sk=RC.skin,sh=RC.jersey,pt=RC.pants,hl=RC.helmet;
 let hx=0,hy=-34,ax=14,ay=-30,fx=-1,fy=-6;
 if(pose==2){hx=-16;hy=-26;ax=30;ay=-20}if(pose==3){ax=hx+6;ay=hy-18}
 c.strokeStyle=pt;c.lineWidth=6;c.beginPath();if(pose==2){c.moveTo(-6,-14);c.lineTo(-36,-24)}else{c.moveTo(0,-20);c.lineTo(-3+lean*-6,-8);c.lineTo(fx+lean*4,fy)}c.stroke();
 c.strokeStyle=sh;c.lineWidth=8;c.beginPath();c.moveTo(-2,-18);c.lineTo(hx+(pose?0:lean*-8),hy+12);c.stroke();
 c.strokeStyle=sk;c.lineWidth=4;c.beginPath();c.moveTo(hx,hy+14);c.lineTo((ax+hx)/2,(ay+hy)/2+4);c.lineTo(ax,ay);c.stroke();
 c.fillStyle=sk;c.beginPath();c.arc(hx+4,hy,6,0,TAU);c.fill();c.fillStyle=hl;c.beginPath();c.arc(hx+4,hy-2,8,Math.PI,0);c.fill();c.fillRect(hx+4,hy-2,11,3);
 c.restore()}

export class Game{
 constructor(cv,h){this.cv=cv;this.c=cv.getContext('2d');this.h=h;this.k={};this.on=false;this.parts=[];this.pop=[];
  addEventListener('keydown',e=>{if(!this.on)return;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();this.k[e.code]=1;if(e.code=='KeyR')this.reset();if(e.code=='Escape')this.finish(false)});
  addEventListener('keyup',e=>this.k[e.code]=0);addEventListener('resize',()=>this.size());addEventListener('blur',()=>this.k={});this.size()}
 size(){const d=devicePixelRatio||1;this.cv.width=innerWidth*d;this.cv.height=innerHeight*d;this.sc=this.cv.height/720}
 start(T,bike,u,S){this.T=T;this.bike=bike;this.u=u;this.S=S;this.col=BIKES.find(b=>b.id===bike).c;
  const s=i=>bstat(bike,u,i);this.st={top:430+s(0)*48,acc:110+s(1)*26,han:12+s(2)*2.6,sus:s(3),jmp:s(4),stab:s(5),brk:380+s(6)*55,boost:(u.drive||0)>=2};
  let r=T.seed;const rnd=()=>(r=r*16807%2147483647)/2147483647;const N=Math.ceil(T.len/10)+80,h=new Float32Array(N);const ph=[rnd()*6,rnd()*6,rnd()*6];
  for(let i=0;i<N;i++){const x=i*10,f=Math.min(1,x/700);h[i]=x*T.slope+f*T.rough*(Math.sin(x/140+ph[0])*12+Math.sin(x/53+ph[1])*5+Math.sin(x/330+ph[2])*28)}
  this.zones=[];for(let z=1600;z<T.len-1700;z+=3300){const i0=Math.floor(z/10),i1=i0+150,b=h[i0],o=h[i1];for(let i=i0;i<=i1;i++)h[i]=b+(i-i0)*.35;const dl=o-h[i1];for(let j=i1+1;j<N;j++)h[j]-=dl;this.zones.push(z)}
  this.ramps=[];this.coins=[];this.obs=[];
  for(let x=900;x<T.len-500;x+=T.gap*(.7+rnd()*.6)){if(this.zones.some(z=>x>z-150&&x<z+1600))continue;const hh=T.jh*(.7+rnd()*.6);this.ramps.push(x);for(let j=0;j<=10;j++)h[Math.floor(x/10)+j]-=hh*j/10;for(let k=0;k<5;k++)this.coins.push({x:x+60+k*45,dy:90+Math.sin(k/4*Math.PI)*70,got:0})}
  for(let x=1300;x<T.len-300;x+=T.obs*(.7+rnd()*.7))if(!this.ramps.some(q=>x>q-260&&x<q+260)&&!this.zones.some(z=>x>z-100&&x<z+1550))this.obs.push({x,t:rnd()<.5?0:1,s:(.8+rnd()*.5)*1.25});
  for(let x=1000;x<T.len;x+=600+rnd()*400)this.coins.push({x,dy:30,got:0});
  for(const z of this.zones)for(let x=z+100;x<z+1400;x+=110)this.coins.push({x,dy:36,got:0});
  this.h_=h;this.ph=ph;this.reset();this.on=true}
 reset(){const T=this.T;Object.assign(this,{x:80,v:0,vx:0,vy:0,ang:0,av:0,air:false,rot:0,crash:0,inv:0,score:0,money:0,mult:1,crashes:0,t:0,airT:0,bestAir:0,jumps:0,flips:0,coinsGot:0,boost:1,pose:0,lean:0,bal:0,combo:'',trickT:0,wh:0,fin:false,shake:0,jb:0,co:0,jl:0});
  this.y=this.gb(this.x);this.cx=this.x;this.cy=this.y;this.tr=[];this.parts=[];this.pop=[];this.coins.forEach(c=>c.got=0)}
 gy(x){const i=Math.max(0,x/10),a=Math.floor(i),f=i-a,h=this.h_;return h[a]*(1-f)+h[Math.min(a+1,h.length-1)]*f}
 sl(x){return Math.atan2(this.gy(x+34)-this.gy(x-34),68)}
 gb(x){return(this.gy(x-34)+this.gy(x+34))/2}
 tt(x){return this.T.types[(Math.floor(x/900)*2654435761>>>0)%this.T.types.length]}
 say(t,c='#ffd23f'){this.pop.push({t,c,l:1.4,y:0})}
 add(p){this.score+=p}
 boom(){this.wh=0;this.crash=1.2;this.crashes++;this.mult=Math.max(.5,this.mult*.9);this.shake=.5;this.vx*=.6;this.vy=-300;this.av=(Math.random()>.5?1:-1)*8;this.score*=.96;A.sfx('crash');this.say('WIPEOUT  rewards x'+this.mult.toFixed(1),'#ff5d8f');this.combo=''}
 step(dt){const k=this.k,T=this.T,s=this.st;this.t+=dt;if(k.Space&&!this.jl)this.jb=.14;this.jb=Math.max(0,(this.jb||0)-dt);
  const up=k.KeyW||k.ArrowUp,dn=k.KeyS||k.ArrowDown,L=k.KeyA||k.ArrowLeft,R=k.KeyD||k.ArrowRight,lean=(R?1:0)-(L?1:0);
  if(this.crash>0){this.crash-=dt;this.vy+=G*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.ang+=this.av*dt;const g=this.gy(this.x);if(this.y>g){this.y=g;this.vy*=-.3;this.vx*=.7;this.av*=.6}
   if(this.crash<=0){this.x+=30;this.y=this.gb(this.x);this.v=120;this.ang=this.sl(this.x);this.air=false;this.inv=2.2;this.rot=0}return}
  this.inv=Math.max(0,this.inv-dt);this.lean+=(lean-this.lean)*Math.min(1,10*dt);
  const boosting=(k.ShiftLeft||k.ShiftRight)&&s.boost&&this.boost>0&&up;if(boosting)this.boost=Math.max(0,this.boost-dt/3);else this.boost=Math.min(1,this.boost+dt/12);
  if(!this.air){const a=this.sl(this.x),ty=this.tt(this.x),grip=GRIP[ty]+(this.u.tires||0)*.05;
   let acc=GS*Math.sin(a)*.8,vmax=s.top*(boosting?1.3:1)*(ty==2?.8:1);
   if(up)acc+=(s.acc+(boosting?420:0))*Math.max(0,1-this.v/vmax)*grip;
   if(dn)acc-=s.brk*Math.min(1,grip+.2);
   acc-=.0007*this.v*this.v*(.6+.4*(1-a))+DRAG[ty]*this.v*(up?.6:1);
   this.v=Math.max(0,this.v+acc*dt);if(this.v>vmax*1.5)this.v=vmax*1.5;
   // balance: rough ground wobbles the rider, A/D corrects
   this.bal+=(Math.random()-.5)*BUMP[ty]*(this.v/500)*(1.9-s.stab*.12)*dt*4+(lean*-.9*0)+(lean?-lean*0:0);this.bal+=(-this.bal*.6+ -lean*0)*dt;
   if(lean)this.bal-=Math.sign(this.bal||lean)*Math.abs(lean)*dt*1.8;
   if(Math.abs(this.bal)>1.7&&!this.inv){this.boom();return}
   this.vx=this.v*Math.cos(a);this.vy=this.v*Math.sin(a);const nx=this.x+this.vx*dt,ny=this.y+this.vy*dt,g=this.gb(nx);
   const wl=L&&this.v>110;const tgt=a-(wl?.62:0);this.ang+=(tgt-this.ang)*Math.min(1,10*dt);if(wl){this.wh+=dt;this.add(dt*140*this.mult)}else if(this.wh>0){if(this.wh>.6){const p=Math.floor(this.wh*120*this.mult);this.add(p);this.say('WHEELIE '+this.wh.toFixed(1)+'s  +'+p,'#2ec4b6');A.sfx('trick')}this.wh=0}
   if(g>ny+1.5+(BUMP[ty]?0:0)&&this.v>60){this.air=true;this.x=nx;this.y=ny;this.rot=0;this.airT=0;this.av=0;this.jumps++;A.sfx('jump')}
   else{this.x=nx;this.y=g}
   this.co=.1;if(this.jb>0){this.jb=0;this.air=true;this.vy-=380+s.jmp*26;this.vx=this.v*Math.cos(a);this.rot=0;this.airT=0;this.av=0;this.jumps++;A.sfx('jump');this.y-=2}
   if(this.v>200&&Math.random()<dt*30)this.parts.push({x:this.x-20,y:this.y,vx:-this.v*.2,vy:-40-Math.random()*60,l:.6,c:ty==2?'#4a3020':'#d9b98a'});
   this.add(this.v*dt*.012+this.vx*dt*.1)
  }else{
   this.wh=0;this.co-=dt;if(this.jb>0&&this.co>0){this.jb=0;this.co=0;this.vy=Math.min(this.vy,0)-(380+s.jmp*26)*.8;this.jumps++;A.sfx('jump')}this.vy+=G*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.airT+=dt;
   const tq=(16+s.han*2.2+s.jmp*1.2)*lean;this.av+=tq*dt;if(!lean)this.av*=1-3.2*dt;this.av=Math.max(-7.5,Math.min(7.5,this.av));this.ang+=this.av*dt;this.rot+=this.av*dt;
   this.pose=k.KeyQ?1:k.KeyE?2:k.KeyF?3:0;if(this.pose){this.trickT+=dt;this.add(dt*[0,160,260,200][this.pose])}
   const g=this.gb(this.x);if(!lean&&!this.pose&&this.y>g-150&&Math.abs(this.rot)<2.5)this.av+=wrap(this.sl(this.x)-this.ang)*10*dt;
   if(this.y>=g&&this.vy>0){const a=this.sl(this.x),d=wrap(this.ang-a),tol=(.95+s.stab*.06+s.sus*.03)*(this.pose?.75:1);
    const fl=Math.floor(Math.abs(this.rot-d)/TAU+.2),at=this.airT;this.y=g;
    if(Math.abs(d)<tol*1.5){this.air=false;this.v=Math.max(0,this.vx*Math.cos(a)+this.vy*Math.sin(a))*(.9+s.sus*.012)*(Math.abs(d)>tol?.6:Math.abs(d)>tol*.65?.85:1);this.ang=a+d*.3;this.pose=0;
     let p=0,tx=[];if(at>.5){p+=Math.floor(at*120);tx.push('AIR '+at.toFixed(1)+'s')}if(fl){p+=fl*600;this.flips+=fl;tx.push(fl+(fl>1?' FLIPS':' FLIP'))}if(this.trickT>.2){p+=Math.floor(this.trickT*120);tx.push('STYLE')}
     const clean=Math.abs(d)<tol*.4;if(clean&&at>.3){p+=150;tx.push('CLEAN')}this.trickT=0;
     if(p){this.add(p*this.mult);this.say(tx.join(' + ')+'  +'+Math.floor(p),fl||this.trickT>0?'#2ec4b6':'#ffd23f');A.sfx(fl?'trick':'land')}else A.sfx('land');
     this.bestAir=Math.max(this.bestAir,at);this.shake=Math.min(.3,at*.2);this.boost=Math.min(1,this.boost+(clean?.25:0))
    }else if(!this.inv){this.boom()}else{this.air=false;this.v=this.vx*.7}
   }
  }
  // obstacles
  for(const o of this.obs){if(this.inv>0||this.crash>0||Math.abs(o.x-this.x)>90)continue;const h=(o.t?14:20)*o.s,hw=(o.t?22:18)*o.s;for(const d of[-34,34]){const wx=this.x+Math.cos(this.ang)*d,wb=this.y+Math.sin(this.ang)*d;if(Math.abs(wx-o.x)<hw+10&&wb>this.gy(o.x)-h+3){if(this.v>430-s.stab*10)this.boom();else{this.v*=.7;this.x+=hw*2+24;this.inv=.5}break}}}
  for(const c of this.coins)if(!c.got&&Math.abs(c.x-this.x)<46&&Math.abs(this.gy(c.x)-c.dy-(this.y-21))<52){c.got=1;this.coinsGot++;this.money+=15;this.add(40);A.sfx('coin')}
  if(this.x>=T.len){this.finish(true)}
  A.ride(this.v||Math.hypot(this.vx,this.vy),!this.air&&this.crash<=0);
  this.jl=k.Space;this.shake=Math.max(0,this.shake-dt)}
 finish(fin){if(!this.on)return;this.on=false;A.hush();const T=this.T,m=Math.floor(this.score*.25*T.rew*this.mult)+this.coinsGot*15+(fin?Math.floor(120*T.rew):0);
  this.h.end({fin,score:Math.floor(this.score),money:m,dist:Math.floor(this.x/10),xp:Math.floor(this.score/18*Math.sqrt(T.rew))+(fin?60*T.star:0),crashes:this.crashes,jumps:this.jumps,flips:this.flips,air:this.bestAir,coins:this.coinsGot,time:this.t,trail:T.id})}
 loop(t){if(!this.on)return;const now=t/1000,dt=Math.min(.033,now-(this.last||now));this.last=now;if(!this.fin){this.step(dt/2);if(this.on)this.step(dt/2)}this.pop.forEach(p=>{p.l-=dt;p.y+=dt*30});this.pop=this.pop.filter(p=>p.l>0);this.parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;p.l-=dt});this.parts=this.parts.filter(p=>p.l>0);this.tr.push({x:this.x,y:this.y-21,a:this.air});if(this.tr.length>28)this.tr.shift();this.draw();requestAnimationFrame(t=>this.loop(t))}
 run(){this.last=0;requestAnimationFrame(t=>this.loop(t))}
 draw(){const c=this.c,T=this.T,P=T.pal,W=this.cv.width/this.sc,H=720;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.cv.width,this.cv.height);c.setTransform(this.sc,0,0,this.sc,0,0);
  const sp=Math.hypot(this.vx,this.vy);this.cx+=(this.x+120+sp*.22-this.cx)*.1;this.cy+=(this.y-90-this.cy)*.1;
  const sh=this.shake*(Math.random()-.5)*14,ox=this.cx-W*.4+sh,oy=this.cy-H*.55+sh;
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,P[0]);g.addColorStop(1,P[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(W*.78,130,48,0,TAU);c.fill();
  const mt=(sp_,col,amp,base,fr)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20){const wx=x+ox*sp_;let y=base-Math.abs(Math.sin(wx/fr+this.ph[0])*amp+Math.sin(wx/(fr*.43)+this.ph[1])*amp*.4);if(T.th=='mesa')y=Math.max(y,base-amp*.7);c.lineTo(x,y-oy*sp_*.3)}c.lineTo(W+20,H);c.fill()};
  mt(.08,P[2],170,430,260);mt(.2,P[3],120,520,170);
  // far trees
  for(let i=Math.floor((ox*.5-100)/70);i<(ox*.5+W+100)/70;i++){if(T.th=='mesa'){continue}const x=i*70-ox*.5+W*0,hs=(i*2654435761>>>0)%50;const y=560-oy*.5*.3+(((i*97)%13)-6);c.fillStyle=P[6];c.globalAlpha=.55;c.beginPath();c.moveTo(x,y);c.lineTo(x+16,y-80-hs);c.lineTo(x+32,y);c.fill();c.globalAlpha=1}
  c.save();c.translate(-ox,-oy);const x0=ox-40,x1=ox+W+40;
  // terrain
  c.beginPath();c.moveTo(x0,oy+H+200);for(let x=Math.floor(x0/10)*10;x<=x1;x+=10)c.lineTo(x,this.gy(x));c.lineTo(x1,oy+H+200);c.closePath();g=c.createLinearGradient(0,oy,0,oy+H*1.4);g.addColorStop(0,P[4]);g.addColorStop(1,'#1a1033');c.fillStyle=g;c.fill();
  c.lineWidth=7;c.lineCap='butt';const tc=[P[5],'#a8a39a','#5a3a22','#7d6f66'];for(let x=Math.floor(x0/10)*10;x<x1;x+=10){c.strokeStyle=tc[this.tt(x)];c.beginPath();c.moveTo(x,this.gy(x)-1);c.lineTo(x+11,this.gy(x+10)-1);c.stroke()}
  // roots/rocks texture
  c.fillStyle='rgba(0,0,0,.12)';for(let x=Math.floor(x0/60)*60;x<x1;x+=60)c.fillRect(x+((x*7)%30),this.gy(x)+20+(x*13)%50,20,5);
  // near trees
  for(let x=Math.floor(x0/130)*130;x<x1;x+=130){const hs=(x*2654435761>>>0)%60;if(hs%3==0||T.th=='mesa')continue;const y=this.gy(x+20)+4;c.fillStyle='#3a2a1a';c.fillRect(x+17,y-14,6,16);c.fillStyle=P[6];for(let j=0;j<3;j++){c.beginPath();c.moveTo(x-6+j*3,y-14-j*30);c.lineTo(x+20,y-70-j*30-hs*.5);c.lineTo(x+46-j*3,y-14-j*30);c.fill()}if(T.th=='snow'){c.fillStyle='#fff';c.beginPath();c.moveTo(x+12,y-84-hs*.5);c.lineTo(x+20,y-100-hs*.5);c.lineTo(x+28,y-84-hs*.5);c.fill()}}
  // ramps highlight
  c.strokeStyle='#ffd23f';c.lineWidth=3;for(const r of this.ramps)if(r>x0-100&&r<x1){c.beginPath();c.moveTo(r,this.gy(r)-6);c.lineTo(r+100,this.gy(r+100)-6);c.stroke()}
  c.textBaseline='alphabetic';c.textAlign='left';for(const z of this.zones)if(z>x0-300&&z<x1){c.fillStyle='#ffd23f';c.fillRect(z,this.gy(z)-80,6,80);c.font='22px Bungee,Impact';c.strokeStyle='#1a1033';c.lineWidth=5;c.strokeText('WHEELIE ZONE',z+14,this.gy(z)-56);c.fillStyle='#fff4e0';c.fillText('WHEELIE ZONE',z+14,this.gy(z)-56)}
  for(const o of this.obs){if(o.x<x0||o.x>x1)continue;const y=this.gy(o.x);c.fillStyle=o.t?'#6b3d24':'#8a8a99';c.strokeStyle='#1a1033';c.lineWidth=3;c.beginPath();if(o.t){c.roundRect(o.x-22*o.s,y-14*o.s,44*o.s,16*o.s,6);}else{c.moveTo(o.x-20*o.s,y+2);c.lineTo(o.x-8*o.s,y-20*o.s);c.lineTo(o.x+10*o.s,y-17*o.s);c.lineTo(o.x+22*o.s,y+2)}c.fill();c.stroke()}
  for(const k of this.coins){if(k.got||k.x<x0||k.x>x1)continue;const y=this.gy(k.x)-k.dy;c.fillStyle='#ffd23f';c.strokeStyle='#1a1033';c.lineWidth=3;c.beginPath();c.ellipse(k.x,y+Math.sin(this.t*4+k.x)*3,Math.abs(Math.cos(this.t*3+k.x))*9+3,10,0,0,TAU);c.fill();c.stroke()}
  // finish
  const fx=T.len,fy=this.gy(fx);c.fillStyle='#1a1033';c.fillRect(fx-4,fy-150,8,150);c.fillRect(fx+196,fy-150,8,150);for(let i=0;i<20;i++){c.fillStyle=i%2?'#fff4e0':'#1a1033';c.fillRect(fx+i*10,fy-150,10,24)}
  for(const p of this.parts){c.globalAlpha=Math.max(0,p.l);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,4,0,TAU);c.fill()}c.globalAlpha=1;
  if(this.tr.length>2){c.lineCap='round';for(let i=1;i<this.tr.length;i++){const p=this.tr[i],q=this.tr[i-1];c.globalAlpha=i/this.tr.length*(p.a?.9:.3);c.strokeStyle=RC.helmet;c.lineWidth=2+i/3;c.beginPath();c.moveTo(q.x,q.y);c.lineTo(p.x,p.y);c.stroke()}c.globalAlpha=1}
  let dx=this.x,dy=this.y;if(!this.air&&this.crash<=0){const a=this.sl(this.x),rx=this.x-Math.cos(a)*34,ry=this.y-Math.sin(a)*34;dx=rx+Math.cos(this.ang)*34;dy=ry+Math.sin(this.ang)*34}
  if(!(this.inv>0&&Math.floor(this.t*14)%2))drawBike(c,dx,dy,this.ang,this.col,this.air?this.pose:0,this.lean,this.u,1.5);
  c.restore();
  // speed lines
  if(sp>520){c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=2;for(let i=0;i<14;i++){const y=(i*53+this.t*900)%H,x=(i*191)%W;c.beginPath();c.moveTo(x,y);c.lineTo(x+60+sp*.05,y);c.stroke()}}
  this.hud(c,W,H,sp)}
 hud(c,W,H,sp){const T=this.T;c.textBaseline='top';const tx=(s,x,y,sz,col='#fff4e0',al='left')=>{c.font=`${sz}px Bungee,Impact`;c.textAlign=al;c.lineWidth=sz/6;c.strokeStyle='#1a1033';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
  tx(Math.round(sp*.11)+'',24,18,64);tx('km/h',28,86,22,'#ffd23f');
  tx('SCORE '+Math.floor(this.score),W-24,18,32,'#fff4e0','right');tx('$'+(Math.floor(this.score*.25*T.rew*this.mult)+this.coinsGot*15)+(this.mult<1?'  x'+this.mult.toFixed(1):''),W-24,58,26,'#2ec4b6','right');
  tx(Math.floor(this.x/10)+' m',W-24,92,22,'#fff4e0','right');tx(T.n,W/2,14,22,'#ffd23f','center');
  if(this.wh>.3)tx('WHEELIE '+this.wh.toFixed(1)+'s',W/2,84,26,'#2ec4b6','center');if(this.air)tx('AIR '+this.airT.toFixed(1)+'s',W/2,48,30,'#ff5d8f','center');
  if(this.st.boost){c.fillStyle='#1a1033';c.fillRect(24,122,140,14);c.fillStyle='#ff7a1a';c.fillRect(26,124,136*this.boost,10)}
  const pw=W-80,pr=Math.min(1,this.x/T.len);c.fillStyle='#1a1033';c.fillRect(40,H-30,pw,12);c.fillStyle='#ffd23f';c.fillRect(42,H-28,(pw-4)*pr,8);c.fillStyle='#ff5d8f';c.beginPath();c.arc(42+(pw-4)*pr,H-24,10,0,TAU);c.fill();
  this.pop.slice(-3).forEach((p,i)=>tx(p.t,W/2,150+i*40-p.y,Math.min(46,24+p.l*18),p.c,'center'));
  if(this.t<4)tx('W pedal  S brake  A wheelie/rotate  D rotate  SPACE jump  Q tabletop  E superman  F no-hander',W/2,H-80,20,'#fff4e0','center')}
}
