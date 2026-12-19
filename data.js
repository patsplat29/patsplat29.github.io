// stats order: speed, accel, handling, suspension, jump, stability, braking
export const STATS=['Top speed','Acceleration','Handling','Suspension','Jump control','Stability','Braking'];
export const BIKES=[
{id:'xc',name:'Sprout XC',price:0,s:[5,5,5,3,4,4,4],c:'#2ec4b6',d:'Light and quick. Forgiving on flats, shaky on big landings.'},
{id:'trail',name:'Rambler Trail',price:1200,s:[6,6,6,5,6,6,5],c:'#ffd23f',d:'The all-rounder. Good air control and decent landings.'},
{id:'enduro',name:'Bruiser Enduro',price:3600,s:[7,6,7,7,7,7,7],c:'#ff5d8f',d:'Eats rocks and roots. Built for rough terrain.'},
{id:'dh',name:'Hammer DH',price:8500,s:[9,7,6,9,6,9,9],c:'#7b5cff',d:'Gravity machine. Fast, stable, heavy on handling.'},
{id:'pro',name:'Phantom Pro',price:21000,s:[10,9,9,10,9,10,10],c:'#ff7a1a',d:'Race-spec carbon. Best at everything.'}];
export const UPS=[
{id:'drive',n:'Drivetrain',s:0,b:350,d:'+Top speed. Level 2 unlocks Boost.'},
{id:'frame',n:'Lighter frame',s:1,b:400,d:'+Acceleration'},
{id:'tires',n:'Tires',s:2,b:300,d:'+Handling, better grip on loose dirt'},
{id:'susp',n:'Suspension',s:3,b:320,d:'+Suspension, softer landings'},
{id:'shock',n:'Shock absorbers',s:4,b:300,d:'+Jump control'},
{id:'bars',n:'Handlebars',s:5,b:260,d:'+Stability'},
{id:'brake',n:'Brakes',s:6,b:250,d:'+Braking'}];
export const upCost=(u,l)=>Math.floor(u.b*Math.pow(1.75,l));
export const MAXUP=4;
// pal: sky top, sky bottom, far mtn, near mtn, dirt, grass, tree. types: 0 dirt 1 gravel 2 mud 3 rock
export const TRAILS=[
{id:'forest',n:'Beginner Forest',star:1,lvl:1,len:9000,slope:.1,rough:.6,gap:1500,jh:26,obs:520,rew:1,seed:7,types:[0],th:'pine',pal:['#8fd3ff','#ffe9b0','#7aa6c9','#4f8a7a','#7a4a2b','#4fbf5a','#1f6b46']},
{id:'pine',n:'Pine Ridge',star:2,lvl:2,len:11000,slope:.12,rough:1,gap:1200,jh:34,obs:330,rew:1.5,seed:13,types:[0,0,2],th:'pine',pal:['#ffb86b','#ffe0a0','#9b7fb8','#3f6f5c','#6b3d24','#6fae4a','#174a35']},
{id:'mtn',n:'Mountain Descent',star:3,lvl:3,len:13000,slope:.2,rough:1.2,gap:1100,jh:40,obs:300,rew:2.1,seed:21,types:[0,1,1],th:'snow',pal:['#6aa8ff','#d8ecff','#8aa0c8','#5d6f96','#6b5a52','#9fb36a','#2c5a4a']},
{id:'canyon',n:'Rocky Canyon',star:4,lvl:5,len:14000,slope:.17,rough:1.7,gap:950,jh:48,obs:240,rew:3,seed:33,types:[1,3,3,0],th:'mesa',pal:['#ff8a5c','#ffd9a0','#c9604a','#a14a3a','#8a4a30','#d99a5a','#a14a3a']},
{id:'alpine',n:'Alpine Summit',star:4,lvl:7,len:15500,slope:.22,rough:1.5,gap:850,jh:56,obs:240,rew:4,seed:44,types:[1,0,3],th:'snow',pal:['#2b3a8c','#9fc5ff','#b7c6e8','#e8f0ff','#5a5560','#dfe8f0','#456b7a']},
{id:'xtreme',n:'Extreme Downhill',star:5,lvl:10,len:18000,slope:.28,rough:2,gap:700,jh:64,obs:190,rew:6,seed:55,types:[3,1,2,0],th:'mesa',pal:['#1a1033','#ff5d8f','#7b5cff','#3a2a6e','#4a2a3a','#ff9a3d','#2a1a4a']}];
