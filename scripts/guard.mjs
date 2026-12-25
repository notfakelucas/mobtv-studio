// Guarda anti-ban do servidor. Lê/escreve state/post-log.json (commitado).
// Impõe: kill-switch, teto diário, espaçamento mínimo. NUNCA insiste após erro.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';

const LOG = 'state/post-log.json';
const PAUSE = 'state/PAUSE'; // crie este arquivo (ou SAFE_PAUSED=1) para parar tudo

const envInt = (k, d) => { const v = parseInt(process.env[k], 10); return Number.isFinite(v) ? v : d; };
export const MAX_PER_DAY = envInt('SAFE_MAX_PER_DAY', 5);
export const MIN_GAP_MIN = envInt('SAFE_MIN_GAP_MIN', 60);

async function exists(p){ try{ await access(p); return true; }catch{ return false; } }
async function readLog(){ try{ return JSON.parse(await readFile(LOG,'utf8')); }catch{ return { posts: [] }; } }

export async function canPost(){
  if (process.env.SAFE_PAUSED === '1' || await exists(PAUSE))
    return { ok:false, reason:'Kill-switch ativo (SAFE_PAUSED / state/PAUSE). Nada será postado.' };
  const { posts } = await readLog();
  const now = Date.now();
  const last24 = posts.filter(p => now - p.t < 86400000);
  if (last24.length >= MAX_PER_DAY)
    return { ok:false, reason:`Teto diário atingido (${last24.length}/${MAX_PER_DAY} em 24h).` };
  if (posts.length){
    const gapMin = (now - Math.max(...posts.map(p=>p.t))) / 60000;
    if (gapMin < MIN_GAP_MIN)
      return { ok:false, reason:`Muito cedo desde o último post (${gapMin|0}min < ${MIN_GAP_MIN}min).` };
  }
  return { ok:true, reason:`Liberado (${last24.length}/${MAX_PER_DAY} nas últimas 24h).` };
}

export async function record(mediaId){
  const log = await readLog();
  log.posts.push({ t: Date.now(), id: mediaId||null });
  log.posts = log.posts.filter(p => Date.now() - p.t < 7*86400000).slice(-200); // guarda 7 dias
  await mkdir('state', { recursive: true });
  await writeFile(LOG, JSON.stringify(log, null, 2));
}
