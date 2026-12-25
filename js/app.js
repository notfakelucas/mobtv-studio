import { BRAND } from './brand.js';
import { ANGLES, generateCopy, enhanceWithAI } from './copy.js';
import { STYLES, styleById, ReelPlayer, randomStyle } from './reel.js';
import { recordReel, downloadBlob, exportSupported } from './recorder.js';
import * as Sched from './schedule.js';
import * as IG from './instagram.js';
import * as Safety from './safety.js';

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const SETTINGS_KEY='mobtv_settings_v1';
const STATS_KEY='mobtv_stats_v1';

let player;
let currentCopy=null;

/* ---------------- toast ---------------- */
let toastT;
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2600); }

/* ---------------- settings/stats ---------------- */
function getSettings(){ try{ return JSON.parse(localStorage.getItem(SETTINGS_KEY))||{}; }catch(_){ return {}; } }
function setSettings(s){ localStorage.setItem(SETTINGS_KEY,JSON.stringify(s)); }
function getStats(){ try{ return JSON.parse(localStorage.getItem(STATS_KEY))||{reels:0}; }catch(_){ return {reels:0}; } }
function bumpReels(){ const s=getStats(); s.reels=(s.reels||0)+1; localStorage.setItem(STATS_KEY,JSON.stringify(s)); }

/* ---------------- navigation ---------------- */
function initNav(){
  $$('.nav-item').forEach(b=>b.addEventListener('click',()=>{
    $$('.nav-item').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    const v=b.dataset.view;
    $$('.view').forEach(x=>x.classList.remove('active'));
    $('#view-'+v).classList.add('active');
    if(v==='dashboard') renderDashboard();
    if(v==='schedule') renderSchedule();
    if(v==='safety') renderSafety();
    if(v==='studio' && player) player.play();
    else if(player) player.stop();
  }));
}

/* ---------------- COPY view ---------------- */
function initCopy(){
  const sel=$('#copyAngle');
  sel.innerHTML='<option value="">🎲 Automático</option>'+ANGLES.map(a=>`<option value="${a.id}">${a.label}</option>`).join('');
  const gen=async(regen)=>{
    const angle=sel.value||undefined;
    const title=$('#copyTitle').value.trim()||undefined;
    let copy=generateCopy({angle,title});
    const st=getSettings();
    if(st.aiProvider&&st.aiProvider!=='none'&&st.aiKey){
      toast('Refinando com IA…');
      copy=await enhanceWithAI(copy,{provider:st.aiProvider,key:st.aiKey,lang:st.lang||'pt-BR'});
    }
    currentCopy=copy;
    $('#outHeadline').textContent=copy.headline;
    $('#outCaption').textContent=copy.caption;
    $('#outHashtags').textContent=copy.hashtags;
    $('#outCTA').textContent=copy.cta;
  };
  $('#btnCopyGen').addEventListener('click',()=>gen(false));
  $('#btnCopyRegen').addEventListener('click',()=>gen(true));
  $('#btnCopyClipboard').addEventListener('click',()=>{
    if(!currentCopy){ toast('Gere uma copy primeiro'); return; }
    navigator.clipboard.writeText(currentCopy.full).then(()=>toast('Copiado! ✓'));
  });
  gen();
}

/* ---------------- STUDIO view ---------------- */
function initStudio(){
  player=new ReelPlayer($('#reelCanvas'));
  const sel=$('#reelStyle');
  sel.innerHTML=STYLES.map(s=>`<option value="${s.id}">${s.label}</option>`).join('');
  const sync=()=>{
    player.setStyle(sel.value);
    player.setData({ main:$('#reelMain').value||'A CASA DA ARMADILHA', sub:$('#reelSub').value||'Agora no MobTV', badge:$('#reelBadge').value||'LANÇAMENTO' });
  };
  sel.addEventListener('change',()=>{sync();player.play();});
  ['#reelMain','#reelSub','#reelBadge'].forEach(id=>$(id).addEventListener('input',sync));
  $('#btnReelPlay').addEventListener('click',()=>{sync();player.play();toast('Pré-visualizando ▶');});
  $('#btnReelShuffle').addEventListener('click',()=>{ sel.value=randomStyle(); sync(); player.play(); toast('Estilo: '+styleById(sel.value).label); });
  $('#btnReelExport').addEventListener('click',()=>exportCurrent());
  if(!exportSupported()){ $('#btnReelExport').disabled=true; $('#btnReelExport').textContent='Export não suportado'; }
  sync();
}

async function exportCurrent(){
  const prog=$('#exportProgress'), bar=$('#exportBar'), lbl=$('#exportLbl');
  prog.classList.remove('hidden'); lbl.textContent='Gravando…';
  $('#btnReelExport').disabled=true;
  try{
    const {blob,ext}=await recordReel(player,p=>{ bar.style.width=(p*100).toFixed(0)+'%'; lbl.textContent='Gravando '+(p*100|0)+'%'; });
    const name=`mobtv_${player.styleId}_${Date.now()}.${ext}`;
    downloadBlob(blob,name); bumpReels();
    lbl.textContent='Pronto ✓ ('+(blob.size/1e6).toFixed(1)+' MB '+ext.toUpperCase()+')';
    toast('Vídeo exportado: '+name);
    renderDashboard();
    setTimeout(()=>prog.classList.add('hidden'),2500);
  }catch(e){ lbl.textContent='Erro'; toast(e.message||'Erro ao exportar'); prog.classList.add('hidden'); }
  finally{ $('#btnReelExport').disabled=false; player.play(); }
}

/* ---------------- SCHEDULE view ---------------- */
function initSchedule(){
  $('#schedDate').value=Sched.todayStr();
  $('#schedDate').addEventListener('change',renderSchedule);
  $('#btnFillDay').addEventListener('click',()=>{ const d=$('#schedDate').value; const n=Safety.effectiveMax(); if(n<1){ toast('⛔ Robô pausado (aba Segurança)'); return; } Sched.generateDay(d,n); toast(n<15?`${n} reels planejados (limite de segurança)`:'15 reels planejados ✓'); renderSchedule(); renderDashboard(); });
  $('#btnClearDay').addEventListener('click',()=>{ Sched.clearDay($('#schedDate').value); renderSchedule(); renderDashboard(); });
}
function renderSchedule(){
  const date=$('#schedDate').value||Sched.todayStr();
  const slots=Sched.getDay(date);
  $('#schedCount').textContent=`${slots.length} / 15`;
  const list=$('#scheduleList');
  if(!slots.length){ list.innerHTML='<div class="queue-empty">Nenhum reel planejado. Clique em “Preencher 15 slots”.</div>'; return; }
  list.innerHTML='';
  slots.forEach(s=>list.appendChild(slotEl(date,s)));
}
function slotEl(date,s){
  const el=document.createElement('div'); el.className='slot';
  el.innerHTML=`
    <div class="slot-time">${s.time}</div>
    <div class="slot-main">
      <div class="slot-title">${esc(s.copy.title)} <span class="slot-style">· ${styleById(s.style).label}</span></div>
      <div class="slot-cap">${esc(s.copy.headline)}</div>
    </div>
    <div class="slot-actions">
      <span class="slot-status ${s.status}">${s.status==='posted'?'postado':'pronto'}</span>
    </div>`;
  const actions=el.querySelector('.slot-actions');
  const mk=(t,fn)=>{ const b=document.createElement('button'); b.className='btn'; b.style.cssText='padding:7px 12px;font-size:12px;margin-left:6px'; b.textContent=t; b.onclick=fn; return b; };
  actions.appendChild(mk('▶ Ver',()=>{ loadSlotInStudio(s); }));
  actions.appendChild(mk('⤓ Vídeo',()=>exportSlot(s)));
  actions.appendChild(mk('⧉ Copy',()=>navigator.clipboard.writeText(s.copy.full).then(()=>toast('Copy copiada ✓'))));
  actions.appendChild(mk('✓',()=>{ Sched.markPosted(date,s.id); renderSchedule(); renderDashboard(); }));
  return el;
}
function loadSlotInStudio(s){
  $$('.nav-item').forEach(x=>x.classList.remove('active'));
  $('.nav-item[data-view="studio"]').classList.add('active');
  $$('.view').forEach(x=>x.classList.remove('active'));
  $('#view-studio').classList.add('active');
  $('#reelStyle').value=s.style; $('#reelMain').value=s.reel.main; $('#reelSub').value=s.reel.sub; $('#reelBadge').value=s.reel.badge;
  player.setStyle(s.style); player.setData(s.reel); player.play();
  toast('Carregado no estúdio');
}
async function exportSlot(s){
  const prev={style:player.styleId,data:{...player.data}};
  player.setStyle(s.style); player.setData(s.reel);
  toast('Gerando vídeo de '+s.copy.title+'…');
  try{
    const {blob,ext}=await recordReel(player,()=>{});
    downloadBlob(blob,`mobtv_${s.time.replace(':','')}_${s.style}.${ext}`); bumpReels(); renderDashboard();
    toast('Vídeo pronto ✓');
  }catch(e){ toast(e.message); }
  player.setStyle(prev.style); player.setData(prev.data);
}

/* ---------------- DASHBOARD ---------------- */
function renderDashboard(){
  const date=Sched.todayStr();
  const c=Sched.counts(date);
  $('#statQueued').textContent=c.ready;
  $('#statPosted').textContent=c.posted;
  $('#statReels').textContent=getStats().reels||0;
  $('#todayLabel').textContent=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  const q=$('#dashQueue'); const slots=Sched.getDay(date);
  if(!slots.length){ q.innerHTML='<div class="queue-empty">Nada na fila. Gere o lote do dia para ver os 15 reels aqui.</div>'; return; }
  q.innerHTML='';
  slots.slice(0,8).forEach(s=>{
    const el=document.createElement('div'); el.className='slot';
    el.innerHTML=`<div class="slot-time">${s.time}</div>
      <div class="slot-main"><div class="slot-title">${esc(s.copy.title)}</div><div class="slot-cap">${esc(s.copy.headline)} · ${styleById(s.style).label}</div></div>
      <span class="slot-status ${s.status}">${s.status==='posted'?'postado':'pronto'}</span>`;
    q.appendChild(el);
  });
  if(slots.length>8){ const more=document.createElement('div'); more.className='queue-empty'; more.textContent=`+ ${slots.length-8} na aba Agenda`; q.appendChild(more); }
}
function initDashboard(){
  $('#btnGenerateDay').addEventListener('click',()=>{
    const n=Safety.effectiveMax();
    if(n<1){ toast('⛔ Robô pausado (aba Segurança)'); return; }
    Sched.generateDay(Sched.todayStr(),n);
    toast(n<15?`Lote: ${n} reels (limite de segurança/aquecimento)`:'Lote do dia: 15 reels ✓');
    renderDashboard();
  });
}

/* ---------------- INSTAGRAM ---------------- */
function initInstagram(){
  const c=IG.loadCreds();
  if(c.token)$('#igToken').value=c.token; if(c.igId)$('#igId').value=c.igId;
  if(IG.isConnected()) showConnected(c);
  updateIgStatus();
  $('#btnIgConnect').addEventListener('click',connectIg);
  $('#btnIgClear').addEventListener('click',()=>{ IG.clearCreds(); $('#igToken').value=''; $('#igResult').classList.add('hidden'); $('#igRobo').classList.add('hidden'); $('#igMsg').textContent='Desconectado.'; updateIgStatus(); });
  $('#btnCopyCmds').addEventListener('click',()=>navigator.clipboard.writeText($('#igCmds').textContent).then(()=>toast('Comandos copiados ✓')));
}
async function connectIg(){
  const token=$('#igToken').value.trim();
  const manualId=$('#igId').value.trim();
  if(!token){ $('#igMsg').textContent='Cole o token do passo 2.'; return; }
  $('#igMsg').textContent='Conectando…';
  try{
    let info;
    if(manualId){ const v=await IG.verify(manualId,token); info={igId:manualId,username:v.username,followers:v.followers}; }
    else { info=await IG.discover(token); }
    IG.saveCreds({igId:info.igId,token,verified:true,username:info.username});
    Safety.touchConnected();
    showConnected(info); $('#igMsg').textContent='';
    toast('Conectado: @'+info.username);
  }catch(e){ $('#igMsg').textContent='⚠ '+e.message; }
  updateIgStatus();
}
function showConnected(info){
  $('#igResult').classList.remove('hidden');
  $('#igUser').textContent='@'+(info.username||'conta conectada');
  $('#igMeta').textContent=(info.followers!=null?info.followers+' seguidores · ':'')+'ID '+info.igId;
  $('#igRobo').classList.remove('hidden');
  $('#igCmds').textContent=
    'gh secret set IG_ACCESS_TOKEN -R notfakelucas/mobtv-studio --body "SEU_TOKEN_AQUI"\n'+
    'gh secret set IG_BUSINESS_ID  -R notfakelucas/mobtv-studio --body "'+info.igId+'"';
}
function updateIgStatus(){
  const pill=$('#igStatus'); const c=IG.loadCreds();
  if(IG.isConnected()){ pill.classList.add('ok'); pill.innerHTML=`<span class="dot"></span> Instagram: @${c.username||'conectado'}`; }
  else { pill.classList.remove('ok'); pill.innerHTML='<span class="dot"></span> Instagram: desconectado'; }
}

/* ---------------- SAFETY ---------------- */
function renderSafety(){
  const { score, items } = Safety.audit();
  const el=$('#safetyScore'); el.textContent=score;
  el.className='score-num '+(score>=80?'good':score>=55?'warn':'bad');
  $('#safetyVerdict').textContent = score>=80?'Configuração segura ✓' : score>=55?'Aceitável — dá pra reforçar' : 'Risco alto — ajuste abaixo';
  const list=$('#auditList'); list.innerHTML='';
  items.forEach(i=>{ const d=document.createElement('div'); d.className='audit-item '+i.level;
    const ic=i.level==='ok'?'✓':i.level==='warn'?'!':'✕';
    d.innerHTML=`<span class="audit-ic">${ic}</span><div><b>${esc(i.label)}</b><p>${esc(i.detail)}</p></div>`; list.appendChild(d); });
}
function initSafety(){
  const s=Safety.getSafety();
  $('#swWarmup').checked=s.warmup; $('#inMax').value=s.maxPerDay; $('#inGap').value=s.minGapMin; $('#swPause').checked=s.paused;
  $('#btnSaveSafety').addEventListener('click',()=>{
    Safety.setSafety({ warmup:$('#swWarmup').checked, maxPerDay:parseInt($('#inMax').value)||5, minGapMin:parseInt($('#inGap').value)||60, paused:$('#swPause').checked });
    toast('Proteção salva ✓'); renderSafety(); updateIgStatus();
  });
  $('#btnAuditRefresh').addEventListener('click',renderSafety);
}

/* ---------------- SETTINGS ---------------- */
function initSettings(){
  const s=getSettings();
  if(s.aiProvider)$('#aiProvider').value=s.aiProvider; if(s.aiKey)$('#aiKey').value=s.aiKey; if(s.lang)$('#lang').value=s.lang;
  $('#btnSaveSettings').addEventListener('click',()=>{
    setSettings({ aiProvider:$('#aiProvider').value, aiKey:$('#aiKey').value.trim(), lang:$('#lang').value });
    toast('Preferências salvas ✓');
  });
}

/* ---------------- util ---------------- */
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

/* ---------------- boot ---------------- */
async function boot(){
  try{ await Promise.all([document.fonts.load('900 100px Archivo'),document.fonts.load('800 50px Inter'),document.fonts.load('600 40px Inter')]); }catch(_){}
  initNav(); initCopy(); initStudio(); initSchedule(); initDashboard(); initInstagram(); initSafety(); initSettings();
  renderDashboard();
  player.play();

  // Headless render hook (usado pelo robô / scripts/generate.mjs)
  window.__mobtvRender = async ({ style, main, sub, badge, items }) => {
    player.stop();
    const prev = { style: player.styleId, data: { ...player.data } };
    player.setStyle(style || 'kinetic');
    player.setData({ main: main || 'MOBTV', sub: sub || 'Agora no MobTV', badge: badge || 'MOBTV', items: items || [] });
    const { blob } = await recordReel(player, () => {});
    player.setStyle(prev.style); player.setData(prev.data); player.play();
    return blob;
  };
  window.__mobtv_ready = true;
}
document.addEventListener('DOMContentLoaded',boot);
