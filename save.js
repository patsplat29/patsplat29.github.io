// Single persistence layer: swap these two functions for cloud saves later.
const K='steezy-ridge-v1';
const def=()=>({money:350,life:350,xp:0,cur:'xc',last:'forest',bikes:{xc:{}},best:{},done:{},st:{dist:0,jumps:0,flips:0,crashes:0,air:0,runs:0,coins:0},set:{mus:.5,sfx:.7}});
export function load(){try{return Object.assign(def(),JSON.parse(localStorage.getItem(K)))}catch{return def()}}
export function save(s){try{localStorage.setItem(K,JSON.stringify(s))}catch{}}
export function reset(){localStorage.removeItem(K);return def()}
export const xpNeed=l=>Math.floor(120*Math.pow(l,1.4));
export function lvlOf(xp){let l=1;while(xp>=xpNeed(l)){xp-=xpNeed(l);l++}return{l,cur:xp,need:xpNeed(l)}}
