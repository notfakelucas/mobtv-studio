// Orquestra 1 post: escolhe conteúdo -> gera reel -> (commit p/ URL pública) -> publica no IG.
// Env: APP_URL (estúdio deployado), IG_BUSINESS_ID, IG_ACCESS_TOKEN, VIDEO_BASE_URL (ex: https://cdn.jsdelivr.net/gh/USER/REPO@main/public-reels/)
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';
import { postReel } from './post.mjs';

const APP_URL = process.env.APP_URL;
const VIDEO_BASE = (process.env.VIDEO_BASE_URL || '').replace(/\/?$/, '/');

// Pequeno banco de conteúdo (varie à vontade / ou gere com Groq)
const CONTENT = [
  { style: 'titlecard', main: '007 CASSINO ROYALE', sub: 'Ação sem trégua', badge: 'AÇÃO', cap: '007 CASSINO ROYALE já está no MobTV 🍿\n\nAdrenalina do começo ao fim. Dá o play!\n\n▶ Link na bio\n\n#MobTV #ação #filmes #007' },
  { style: 'live', main: 'TELECINE ACTION', sub: 'Ao vivo agora', badge: 'AO VIVO', cap: 'TÁ ROLANDO AGORA 🔴 no MobTV!\n\nCanais 24h ao vivo na sua tela.\n\n▶ Link na bio\n\n#MobTV #aovivo #tv' },
  { style: 'cartoon', main: 'A ERA DO GELO', sub: 'Pra ver em família', badge: 'ANIMAÇÃO', cap: 'Risada garantida 😂 A Era do Gelo tá no MobTV!\n\nPra ver com a família toda.\n\n▶ Link na bio\n\n#MobTV #animação #família' },
  { style: 'kinetic', main: 'A CASA DA ARMADILHA', sub: 'Agora no MobTV', badge: 'LANÇAMENTO', cap: 'CHEGOU no MobTV 🍿\n\nA Casa da Armadilha já está disponível. Corre!\n\n▶ Link na bio\n\n#MobTV #lançamento #filmes' },
];

const pick = a => a[Math.floor(Math.random() * a.length)];

async function generate(item, out) {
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

const item = pick(CONTENT);
const file = `reel-${Date.now()}.mp4`;
const path = `public-reels/${file}`;
await generate(item, path);
await writeFile('scripts/last.json', JSON.stringify({ file, caption: item.cap }, null, 2));
console.log('Gerado', path, '(+ scripts/last.json)');

// Posta aqui só se POST_NOW=1 (no workflow a publicação é um passo separado,
// depois do commit, pra a URL pública já existir).
if (process.env.POST_NOW === '1' && process.env.IG_BUSINESS_ID && process.env.IG_ACCESS_TOKEN && VIDEO_BASE) {
  const id = await postReel(VIDEO_BASE + file, item.cap);
  console.log('✅ Publicado no IG:', id);
} else {
  console.log('ℹ️ Reel gerado. Publicação ocorrerá no passo de post (ou falta credencial/VIDEO_BASE_URL).');
}
