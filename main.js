import {BIKES,STATS,UPS,TRAILS,upCost,MAXUP} from './data.js';
import {load,save,reset,lvlOf} from './save.js';
import {Game,drawBike,bstat,RC} from './game.js';
import * as A from './audio.js';
let S=load(),view='home',res=null;
const ini=()=>{S.rider=Object.assign({skin:'#ffd9b0',jersey:'#fff4e0',pants:'#1a1033',helmet:'#ff5d8f'},S.rider);Object.assign(RC,S.rider)};ini();
const ui=document.getElementById('ui'),cv=document.getElementById('c'),game=new Game(cv,{end:onEnd});
const bike=()=>BIKES.find(b=>b.id===S.cur),trail=id=>TRAILS.find(t=>t.id===id),lv=()=>lvlOf(S.xp);
const up=id=>S.bikes[id]?(S.bikes[id].u||(S.bikes[id].u={})):{};
const bars=(id)=>STATS.map((n,i)=>{const v=bstat(id,up(id),i);return`<div class="st"><b>${n}</b><i><u style="width:${Math.min(100,v*9)}%"></u></i></div>`}).join('');
const hdr=()=>{const l=lv();return`<div class="bar"><span class="chip">$${S.money}</span><span class="chip">Level ${l.l} · ${l.cur}/${l.need} XP</span><span class="chip">Riding ${bike().name}</span></div>`};
const back=`<button class="btn k" data-a="v" data-i="home">Back</button>`;
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
function prev(id){return`<canvas class="pv" data-b="${id}" width="300" height="120"></canvas>`}
function render(){let h='';const L=lv().l;
 if(view=='home')h=`<h1>Steezy<br>Ridge</h1>${hdr()}<div class="menu"><button class="btn p" data-a="play">Play ${trail(S.last).n}</button><button class="btn" data-a="v" data-i="trails">Trails</button><button class="btn" data-a="v" data-i="garage">Garage</button><button class="btn" data-a="v" data-i="shop">Bike Shop</button><button class="btn" data-a="v" data-i="ups">Upgrades</button><button class="btn" data-a="v" data-i="rider">Rider</button><button class="btn" data-a="v" data-i="stats">Statistics</button><button class="btn" data-a="v" data-i="set">Settings</button></div>`;
 if(view=='trails')h=`<h2>Pick a trail</h2>${hdr()}<div class="grid">${TRAILS.map(t=>{const lock=L<t.lvl;return`<div class="card ${S.last==t.id?'sel':''} ${lock?'lock':''}"><h3>${t.n}</h3><p>${stars(t.star)}  Rewards x${t.rew}</p><p>${lock?'Reach level '+t.lvl+' to unlock':'Best '+(S.best[t.id]||0)+(S.done[t.id]?' · Completed':'')}</p><p>${(t.len/10)|0} m course</p><button class="btn p" data-a="pick" data-i="${t.id}" ${lock?'disabled':''}>Ride it</button></div>`}).join('')}</div><p>${back}</p>`;
 if(view=='garage')h=`<h2>Garage</h2>${hdr()}<div class="grid">${BIKES.filter(b=>S.bikes[b.id]).map(b=>`<div class="card ${S.cur==b.id?'sel':''}"><h3>${b.name}</h3>${prev(b.id)}<p>${b.d}</p>${bars(b.id)}<p><button class="btn p" data-a="use" data-i="${b.id}" ${S.cur==b.id?'disabled':''}>${S.cur==b.id?'Riding':'Ride this'}</button></p></div>`).join('')}</div><p>${back}</p>`;
 if(view=='shop')h=`<h2>Bike shop</h2>${hdr()}<div class="grid">${BIKES.map(b=>`<div class="card ${S.bikes[b.id]?'lock':''}"><h3>${b.name}</h3>${prev(b.id)}<p>${b.d}</p>${bars(b.id)}<p>${S.bikes[b.id]?'Owned':`<button class="btn" data-a="buy" data-i="${b.id}" ${S.money<b.price?'disabled':''}>Buy $${b.price}</button>`}</p></div>`).join('')}</div><p>${back}</p>`;
 if(view=='ups'){const b=bike(),u=up(b.id);h=`<h2>Upgrades · ${b.name}</h2>${hdr()}<div class="grid"><div class="card"><h3>${b.name}</h3>${prev(b.id)}${bars(b.id)}</div>${UPS.map(p=>{const l=u[p.id]||0,c=upCost(p,l);return`<div class="card"><h3>${p.n}</h3><p>${p.d}</p><div class="pips">${Array.from({length:MAXUP},(_,i)=>`<span class="${i<l?'on':''}"></span>`).join('')}</div><p><button class="btn" data-a="up" data-i="${p.id}" ${l>=MAXUP||S.money<c?'disabled':''}>${l>=MAXUP?'Maxed':'Upgrade $'+c}</button></p></div>`}).join('')}</div><p>${back}</p>`}
 if(view=='rider')h=`<h2>Rider & paint</h2>${hdr()}<div class="grid"><div class="card">${prev(S.cur)}</div><div class="card">${[['helmet','Helmet'],['jersey','Jersey'],['pants','Pants'],['skin','Skin']].map(x=>`<div class="row"><span>${x[1]}</span><input type="color" value="${S.rider[x[0]]}" data-c="${x[0]}"></div>`).join('')}<div class="row"><span>Bike paint</span><input type="color" value="${S.bikes[S.cur].col||bike().c}" data-c="paint"></div></div></div><p>${back}</p>`;
 if(view=='stats'){const t=S.st;h=`<h2>Statistics</h2>${hdr()}<div class="card" style="max-width:520px">${[['Lifetime earnings','$'+S.life],['Distance ridden',t.dist+' m'],['Runs',t.runs],['Trails completed',Object.keys(S.done).length+' / '+TRAILS.length],['Jumps',t.jumps],['Flips',t.flips],['Crashes',t.crashes],['Longest air',(t.air||0).toFixed(1)+' s'],['Coins',t.coins],...TRAILS.map(x=>['Best · '+x.n,S.best[x.id]||0])].map(r=>`<div class="row"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}</div><p>${back}</p>`}
 if(view=='set')h=`<h2>Settings</h2><div class="card" style="max-width:520px"><div class="row"><span>Music</span><input type="range" min="0" max="1" step=".05" value="${S.set.mus}" data-r="mus"></div><div class="row"><span>Sound effects</span><input type="range" min="0" max="1" step=".05" value="${S.set.sfx}" data-r="sfx"></div><div class="row"><span>Erase all progress</span><button class="btn k" data-a="wipe">Reset</button></div></div><p>${back}</p>`;
 if(view=='res'){const r=res;h=`<h1>${r.fin?'Sent it!':'Ride over'}</h1><div class="card" style="max-width:520px">${[['Score',r.score],['Money earned','$'+r.money],['XP',r.xp],['Distance',r.dist+' m'],['Wipeouts',r.crashes],['Flips',r.flips],['Longest air',r.air.toFixed(1)+' s']].map(x=>`<div class="row"><span>${x[0]}</span><span>${x[1]}</span></div>`).join('')}${r.rec?'<p>New personal best! +$'+r.bonus+'</p>':''}${r.lvl?'<p>Level up! Check for new trails.</p>':''}</div><div class="bar" style="margin-top:20px"><button class="btn p" data-a="play">Ride again</button><button class="btn" data-a="v" data-i="ups">Upgrades</button><button class="btn" data-a="v" data-i="trails">Trails</button><button class="btn k" data-a="v" data-i="home">Menu</button></div>`}
 ui.innerHTML=`<div class="w">${h}</div>`;ui.classList.remove('off');
 paint()}
function paint(){ui.querySelectorAll('canvas.pv').forEach(c=>{const x=c.getContext('2d'),b=BIKES.find(q=>q.id==c.dataset.b);x.clearRect(0,0,300,120);x.fillStyle='rgba(26,16,51,.25)';x.fillRect(0,100,300,6);x.save();x.scale(1.5,1.5);drawBike(x,100,66,-.05,(S.bikes[b.id]||{}).col||b.c,0,0,S.bikes[b.id]?up(b.id):{});x.restore()})}
function ride(){A.initAudio(S.set);const t=trail(S.last);if(lv().l<t.lvl)return;ui.classList.add('off');game.start(t,S.cur,up(S.cur),S.set);game.col=S.bikes[S.cur].col||bike().c;game.run()}
function onEnd(r){const t=trail(r.trail),prev=S.best[t.id]||0,L0=lv().l;r.rec=r.score>prev&&prev>0;r.bonus=r.rec?Math.floor(r.money*.15):0;r.money+=r.bonus;
 S.money+=r.money;S.life+=r.money;S.xp+=r.xp;if(r.score>prev)S.best[t.id]=r.score;if(r.fin)S.done[t.id]=1;
 const s=S.st;s.dist+=r.dist;s.runs++;s.jumps+=r.jumps;s.flips+=r.flips;s.crashes+=r.crashes;s.coins+=r.coins;s.air=Math.max(s.air||0,r.air);r.lvl=lv().l>L0;save(S);res=r;view='res';render()}
ui.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;A.initAudio(S.set);const a=el.dataset.a,i=el.dataset.i;A.sfx(a=='buy'||a=='up'?'buy':'click');
 if(a=='v')view=i;if(a=='play')return ride();
 if(a=='pick'){S.last=i;save(S);return ride()}
 if(a=='use'){S.cur=i}
 if(a=='buy'){const b=BIKES.find(q=>q.id==i);if(S.money>=b.price){S.money-=b.price;S.bikes[i]={};S.cur=i}}
 if(a=='up'){const p=UPS.find(q=>q.id==i),u=up(S.cur),l=u[i]||0,c=upCost(p,l);if(l<MAXUP&&S.money>=c){S.money-=c;u[i]=l+1}}
 if(a=='wipe'&&confirm('Erase all progress?')){S=reset();ini()}
 save(S);render()});
ui.addEventListener('input',e=>{const c=e.target.dataset.c;if(c){if(c=='paint')S.bikes[S.cur].col=e.target.value;else{S.rider[c]=e.target.value;Object.assign(RC,S.rider)}save(S);paint()}const k=e.target.dataset.r;if(k){S.set[k]=+e.target.value;A.applyVol();save(S)}});
addEventListener('keydown',e=>{if(e.code=='Enter'&&view=='home'&&!ui.classList.contains('off'))ride()});
render();
