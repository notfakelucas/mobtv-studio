// Publica o último reel (scripts/last.json) — SÓ se a camada de segurança liberar.
// Env: IG_BUSINESS_ID, IG_ACCESS_TOKEN, VIDEO_BASE_URL, SAFE_MAX_PER_DAY, SAFE_MIN_GAP_MIN, SAFE_PAUSED
import { readFile } from 'node:fs/promises';
import { postReel } from './post.mjs';
import { canPost, record, MAX_PER_DAY, MIN_GAP_MIN } from './guard.mjs';

const VIDEO_BASE = (process.env.VIDEO_BASE_URL || '').replace(/\/?$/, '/');
if (!VIDEO_BASE || !process.env.IG_BUSINESS_ID || !process.env.IG_ACCESS_TOKEN) {
  console.log('ℹ️ Faltam secrets (IG_BUSINESS_ID / IG_ACCESS_TOKEN / VIDEO_BASE_URL). Nada publicado.');
  process.exit(0);
}

console.log(`🛡️ Guarda: máx ${MAX_PER_DAY}/dia, espaçamento ${MIN_GAP_MIN}min.`);
const guard = await canPost();
if (!guard.ok) {
  console.log('🛡️ Post BLOQUEADO pela segurança:', guard.reason);
  process.exit(0); // sai limpo — não é erro, é proteção
}

const { file, caption } = JSON.parse(await readFile('scripts/last.json', 'utf8'));
try {
  const id = await postReel(VIDEO_BASE + file, caption);
  await record(id);
  console.log('✅ Publicado no IG:', id, '—', guard.reason);
} catch (e) {
  // Se a API acusar limite/spam, ABORTA e não insiste (anti-ban).
  console.error('❌ Erro ao publicar — robô ABORTA sem reenviar:', e.message);
  process.exit(1);
}
