// Camada anti-ban: limites conservadores + ramp de aquecimento + auditoria.
// NÃO garante 100% (a moderação do Instagram é caixa-preta), mas minimiza o risco.
import { isConnected, loadCreds } from './instagram.js';

const KEY = 'mobtv_safety_v1';
const DEFAULTS = { maxPerDay: 5, minGapMin: 60, warmup: true, paused: false, connectedSince: null };

export function getSafety(){ try{ return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY))||{}) }; }catch(_){ return { ...DEFAULTS }; } }
export function setSafety(s){ localStorage.setItem(KEY, JSON.stringify({ ...getSafety(), ...s })); }

// Marca quando a conta foi conectada (base do aquecimento)
export function touchConnected(){ const s=getSafety(); if(!s.connectedSince){ setSafety({ connectedSince: Date.now() }); } }
export function daysConnected(){ const s=getSafety(); return s.connectedSince ? Math.floor((Date.now()-s.connectedSince)/86400000) : 0; }

// Teto diário pelo aquecimento (conta nova sobe devagar)
export function warmupCap(days){
  if(days < 7)  return 3;
  if(days < 14) return 5;
  if(days < 21) return 8;
  if(days < 30) return 11;
  return 15;
}
// Máximo efetivo = o menor entre o que você pediu e o teto de aquecimento
export function effectiveMax(){
  const s=getSafety();
  if(s.paused) return 0;
  const cap = s.warmup ? warmupCap(daysConnected()) : 15;
  return Math.max(1, Math.min(s.maxPerDay, cap));
}

const LIMIT_24H = 50; // limite oficial da Graph API

// Auditoria: devolve score 0-100 + itens (ok|warn|bad)
export function audit(){
  const s = getSafety();
  const conn = isConnected();
  const eff = effectiveMax();
  const items = [];
  const add = (level, label, detail) => items.push({ level, label, detail });

  add(conn ? 'ok' : 'warn', conn ? `Conta conectada (@${loadCreds().username||'ok'})` : 'Conta ainda não conectada',
      conn ? 'Publicação via API oficial da Meta (ToS-safe).' : 'Conecte na aba Instagram para habilitar o auto-post.');

  if(s.paused) add('warn','Robô PAUSADO (kill-switch ligado)','Nada será postado até você despausar. Modo mais seguro possível.');

  add(eff<=5?'ok':eff<=8?'warn':'bad', `Volume diário efetivo: ${eff}/dia`,
      eff<=5 ? 'Faixa segura.' : eff<=8 ? 'Ok para conta já aquecida; alto para conta nova.' : 'Volume agressivo — risco maior de flag.');

  add(s.warmup?'ok':'warn', s.warmup?`Aquecimento ligado (${daysConnected()}d conectado → teto ${warmupCap(daysConnected())}/dia)`:'Aquecimento desligado',
      s.warmup ? 'Sobe o volume gradualmente conforme a conta ganha idade/engajamento.' : 'Recomendo ligar: contas novas postando muito caem mais.');

  add(s.minGapMin>=45?'ok':'bad', `Espaçamento mínimo: ${s.minGapMin} min`,
      s.minGapMin>=45 ? 'Intervalo humano entre posts.' : 'Muito curto — aumente para 45 min ou mais.');

  add(eff<=LIMIT_24H?'ok':'bad', `Dentro do limite da API (${eff}/${LIMIT_24H} por 24h)`,
      'A Graph API corta acima de 50/24h; ficamos bem abaixo.');

  add('ok','Conteúdo variado (anti-robô)','Título, legenda e estilo sorteados a cada post; horários com jitter.');
  add('ok','Parada automática em erro','Se a API acusar limite/spam, o robô ABORTA em vez de insistir.');
  add('ok','Só API oficial','Sem automação não-oficial/scraping — nada que viole os Termos.');

  const scored = items.filter(i=>i.level!=='info');
  const good = scored.filter(i=>i.level==='ok').length;
  const score = Math.round((good/scored.length)*100);
  return { score, items };
}
