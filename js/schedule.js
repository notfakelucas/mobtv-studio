// Daily scheduling queue — localStorage, $0. Builds 15 reels/day plans.
import { generateCopy, ANGLES } from './copy.js';
import { randomStyle, STYLES } from './reel.js';
import { CATALOG, BRAND, pick } from './brand.js';

const KEY='mobtv_schedule_v1';
const uid=()=>Math.random().toString(36).slice(2,9);

function load(){ try{ return JSON.parse(localStorage.getItem(KEY))||{}; }catch(_){ return {}; } }
function save(all){ localStorage.setItem(KEY,JSON.stringify(all)); }

export function todayStr(d=new Date()){ return d.toISOString().slice(0,10); }

export function getDay(date){ return load()[date]||[]; }
export function setDay(date,slots){ const all=load(); all[date]=slots; save(all); }
export function clearDay(date){ const all=load(); delete all[date]; save(all); }

// Derive reel visual data from a copy object
export function copyToReelData(copy){
  const main=copy.title;
  const subMap={lancamento:'Agora no MobTV',maratona:'Bora maratonar',terror:'Se tiver coragem',acao:'Adrenalina pura',familia:'Pra ver em família',dorama:'Prepara o lencinho',aovivo:'Ao vivo agora',oferta:'Tudo num lugar só',fomo:'Todo mundo tá vendo'};
  const badgeMap={lancamento:'LANÇAMENTO',maratona:'INDICAÇÃO',terror:'TERROR',acao:'AÇÃO',familia:'COMÉDIA',dorama:'DORAMA',aovivo:'AO VIVO',oferta:'MOBTV',fomo:'EM ALTA'};
  const items=(CATALOG[copy.category]||[]).slice(0,5);
  return { main, sub:subMap[copy.angle]||BRAND.taglines[0], badge:copy.category?.toUpperCase()||badgeMap[copy.angle]||'MOBTV', items, cta:'ASSISTIR' };
}

// Spread N times across the day (8:00 -> 23:00)
function spreadTimes(n){
  const startM=8*60, endM=23*60; const times=[];
  for(let i=0;i<n;i++){ const m=Math.round(startM+(endM-startM)*(i/(n-1||1))); times.push(`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`); }
  return times;
}

// pick a style that fits the angle for variety, but mostly random
function styleForAngle(angle){
  if(angle==='aovivo') return 'live';
  if(angle==='fomo'||angle==='maratona') return pick(['showcase','kinetic']);
  if(angle==='terror') return pick(['neon','kinetic','titlecard']);
  return randomStyle();
}

export function generateDay(date, count=15){
  const times=spreadTimes(count);
  const usedTitles=new Set();
  const slots=[];
  // rotate through angles for maximum variety (anti-spam)
  const angles=ANGLES.map(a=>a.id);
  for(let i=0;i<count;i++){
    const angle=angles[i%angles.length];
    let copy=generateCopy({angle});
    let guard=0;
    while(usedTitles.has(copy.title)&&guard++<8){ copy=generateCopy({angle}); }
    usedTitles.add(copy.title);
    const style=styleForAngle(angle);
    slots.push({ id:uid(), time:times[i], style, status:'ready',
      copy:{headline:copy.headline,caption:copy.caption,hashtags:copy.hashtags,cta:copy.cta,full:copy.full,angle:copy.angle,category:copy.category,title:copy.title},
      reel:copyToReelData(copy) });
  }
  setDay(date,slots);
  return slots;
}

export function markPosted(date,id){ const slots=getDay(date); const s=slots.find(x=>x.id===id); if(s){s.status='posted';setDay(date,slots);} }
export function removeSlot(date,id){ setDay(date,getDay(date).filter(x=>x.id!==id)); }

export function counts(date){ const s=getDay(date); return { total:s.length, posted:s.filter(x=>x.status==='posted').length, ready:s.filter(x=>x.status==='ready').length }; }
