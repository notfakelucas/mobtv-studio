// Publica um Reel no Instagram via Graph API oficial (ToS-safe).
// Uso: node post.mjs <videoUrl_publico> "<legenda>"
// Env: IG_BUSINESS_ID, IG_ACCESS_TOKEN
const GRAPH = 'https://graph.facebook.com/v21.0';
const IG = process.env.IG_BUSINESS_ID;
const TOKEN = process.env.IG_ACCESS_TOKEN;

async function api(path, params, method='GET') {
  const url = new URL(`${GRAPH}/${path}`);
  if (method === 'GET') Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const opt = { method };
  if (method === 'POST') { url.searchParams.set('access_token', TOKEN); opt.body = new URLSearchParams(params); }
  else url.searchParams.set('access_token', TOKEN);
  const r = await fetch(url, opt);
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(JSON.stringify(j.error || j));
  return j;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function postReel(videoUrl, caption) {
  if (!IG || !TOKEN) throw new Error('Defina IG_BUSINESS_ID e IG_ACCESS_TOKEN.');
  // 1) criar container
  const { id: creationId } = await api(`${IG}/media`, { media_type: 'REELS', video_url: videoUrl, caption, share_to_feed: 'true' }, 'POST');
  // 2) aguardar processamento
  for (let i = 0; i < 30; i++) {
    const st = await api(`${creationId}`, { fields: 'status_code,status' });
    if (st.status_code === 'FINISHED') break;
    if (st.status_code === 'ERROR') throw new Error('Falha ao processar o vídeo: ' + st.status);
    await sleep(5000);
  }
  // 3) publicar
  const pub = await api(`${IG}/media_publish`, { creation_id: creationId }, 'POST');
  return pub.id;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [, , videoUrl, caption] = process.argv;
  if (!videoUrl) { console.error('Uso: node post.mjs <videoUrl> "<legenda>"'); process.exit(1); }
  postReel(videoUrl, caption || '')
    .then(id => console.log('✅ Publicado. media id:', id))
    .catch(e => { console.error('❌', e.message); process.exit(1); });
}
