// Gera 1 reel MP4 sem interface, abrindo o estúdio num Chromium headless (Playwright).
// Necessário porque o encode usa APIs do navegador (MediaRecorder/WebCodecs).
// Uso: node generate.mjs <baseUrl> <style> "<main>" "<sub>" "<badge>" <saida.mp4>
//   ex: node generate.mjs https://seu-app.vercel.app kinetic "007 CASSINO ROYALE" "Agora no MobTV" "AÇÃO" out.mp4
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';

const [, , baseUrl, style = 'kinetic', main = 'MOBTV', sub = 'Agora no MobTV', badge = 'MOBTV', out = 'reel.mp4'] = process.argv;

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext();
const page = await ctx.newPage();
await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__mobtv_ready === true, { timeout: 15000 });

const b64 = await page.evaluate(async ({ style, main, sub, badge }) => {
  const blob = await window.__mobtvRender({ style, main, sub, badge });
  return await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result.split(',')[1]); r.readAsDataURL(blob); });
}, { style, main, sub, badge });

await writeFile(out, Buffer.from(b64, 'base64'));
console.log('✅ Reel gerado:', out);
await browser.close();
