// Orquestra 1 post: gera conteúdo DINÂMICO (título/ângulo/copy/estilo variados) ->
// renderiza reel no Chromium headless -> (commit p/ URL pública) -> publica no IG.
// Env: APP_URL, IG_BUSINESS_ID, IG_ACCESS_TOKEN, VIDEO_BASE_URL
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';
import { postReel } from './post.mjs';
import { generateCopy } from '../js/copy.js';
import { copyToReelData } from '../js/schedule.js';
import { randomStyle } from '../js/reel.js';

const APP_URL = process.env.APP_URL;
const VIDEO_BASE = (process.env.VIDEO_BASE_URL || '').replace(/\/?$/, '/');

// Conteúdo novo a cada execução = máxima variedade (anti-robô).
const copy = generateCopy();                 // ângulo + título + legenda aleatórios
const reel = copyToReelData(copy);           // main/sub/badge/items p/ o visual
// estilo coerente com o ângulo, com toque aleatório
const styleByAngle = { aovivo: 'live', terror: 'neon', fomo: 'showcase', maratona: 'showcase' };
const item = { ...reel, style: styleByAngle[copy.angle] || randomStyle(), cap: copy.full };

async function generate(out) {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.goto(APP_URL, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__mobtv_ready === true, { timeout: 20000 });
  const b64 = await page.evaluate(async (it) => {
    const blob = await window.__mobtvRender(it);
    return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.readAsDataURL(blob); });
  }, item);
  await mkdir('public-reels', { recursive: true });
  await writeFile(out, Buffer.from(b64, 'base64'));
  await browser.close();
}

const file = `reel-${Date.now()}.mp4`;
await generate(`public-reels/${file}`);
await writeFile('scripts/last.json', JSON.stringify({ file, caption: item.cap }, null, 2));
console.log(`Gerado public-reels/${file} — "${copy.title}" [${item.style}/${copy.angle}]`);

// Posta aqui só se POST_NOW=1 (no workflow a publicação é passo separado, pós-commit).
if (process.env.POST_NOW === '1' && process.env.IG_BUSINESS_ID && process.env.IG_ACCESS_TOKEN && VIDEO_BASE) {
  console.log('✅ Publicado no IG:', await postReel(VIDEO_BASE + file, item.cap));
} else {
  console.log('ℹ️ Reel gerado. Publicação no passo de post (ou falta credencial/VIDEO_BASE_URL).');
}
