// Publica o último reel gerado (scripts/last.json) usando a URL pública já commitada.
// Env: IG_BUSINESS_ID, IG_ACCESS_TOKEN, VIDEO_BASE_URL
import { readFile } from 'node:fs/promises';
import { postReel } from './post.mjs';

const VIDEO_BASE = (process.env.VIDEO_BASE_URL || '').replace(/\/?$/, '/');
if (!VIDEO_BASE || !process.env.IG_BUSINESS_ID || !process.env.IG_ACCESS_TOKEN) {
  console.log('ℹ️ Faltam secrets (IG_BUSINESS_ID / IG_ACCESS_TOKEN / VIDEO_BASE_URL). Nada publicado.');
  process.exit(0);
}
const { file, caption } = JSON.parse(await readFile('scripts/last.json', 'utf8'));
const id = await postReel(VIDEO_BASE + file, caption);
console.log('✅ Publicado no IG:', id);
