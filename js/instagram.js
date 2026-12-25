// Instagram connection helper (client-side verification only).
// Actual publishing runs server-side (GitHub Actions / serverless) — see /scripts/post.mjs.
const KEY='mobtv_ig_v1';
const GRAPH='https://graph.facebook.com/v21.0';

export function loadCreds(){ try{ return JSON.parse(localStorage.getItem(KEY))||{}; }catch(_){ return {}; } }
export function saveCreds(c){ localStorage.setItem(KEY,JSON.stringify(c)); }
export function clearCreds(){ localStorage.removeItem(KEY); }

export function isConnected(){ const c=loadCreds(); return !!(c.igId && c.token && c.verified); }

// Verify by reading the IG business account profile.
export async function verify(igId, token){
  if(!igId||!token) throw new Error('Preencha o IG Business ID e o token.');
  const url=`${GRAPH}/${encodeURIComponent(igId)}?fields=username,followers_count,media_count&access_token=${encodeURIComponent(token)}`;
  let res;
  try{ res=await fetch(url); }
  catch(e){ throw new Error('Falha de rede/CORS ao falar com a Graph API. A verificação pode ser bloqueada pelo navegador — o post automático pelo servidor ainda funciona.'); }
  const j=await res.json().catch(()=>({}));
  if(!res.ok || j.error){ throw new Error(j.error?.message||`Erro ${res.status}. Confira o ID e o token.`); }
  return { username:j.username, followers:j.followers_count, media:j.media_count };
}
