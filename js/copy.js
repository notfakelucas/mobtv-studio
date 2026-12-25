// Copy generator — 100% offline, $0. Optional free-tier AI refinement.
import { BRAND, CATALOG, CATEGORIES, ALL_TITLES, pick } from './brand.js';

export const ANGLES = [
  { id:'lancamento', label:'🎬 Lançamento / Novidade' },
  { id:'maratona',   label:'🍿 Maratona / Indicação' },
  { id:'terror',     label:'😱 Terror / Suspense' },
  { id:'acao',       label:'💥 Ação / Adrenalina' },
  { id:'familia',    label:'👨‍👩‍👧 Família / Comédia' },
  { id:'dorama',     label:'💗 Doramas / Novelas' },
  { id:'aovivo',     label:'🔴 Ao Vivo agora' },
  { id:'oferta',     label:'⚡ Vantagem / Tudo num lugar' },
  { id:'fomo',       label:'👀 Todo mundo assistindo' }
];

const HOOKS = {
  lancamento:['CHEGOU no MobTV 🍿','Acabou de entrar no catálogo 🎬','Novidade quentinha pra você','Já tá disponível AGORA','O lançamento que você esperava'],
  maratona:['Bora maratonar? 🍿','Sua próxima obsessão','Avisa quem vai assistir com você','A dica certeira pra hoje','Separa a pipoca que vem coisa boa'],
  terror:['Não assiste sozinho… 😱','Coragem pra encarar?','O terror que tira o sono','Marca aquele amigo medroso 👻','Luzes apagadas e bora'],
  acao:['Adrenalina pura 💥','Do início ao fim sem respirar','Explosão de ação no MobTV','Segura o coração 🔥','Ação que não dá trégua'],
  familia:['Risada garantida 😂','Pra ver com a família toda','O filme perfeito pro fim de semana','Comédia que todo mundo ama','Diversão pra galera'],
  dorama:['Prepara o lencinho 💗','O dorama que vai te viciar','Romance que arrasa o coração','Capítulo novo te esperando','Pro time que ama novela ❤️'],
  aovivo:['TÁ ROLANDO AGORA 🔴','Ao vivo neste momento','Não perde o que tá passando','Canais 24h no ar','Direto pra sua tela, ao vivo'],
  oferta:['Tudo num lugar só 📺','Por que pagar vários? 🤔','Filmes + séries + ao vivo','O streaming completo','Cansou de ficar trocando de app?'],
  fomo:['Todo mundo tá vendo 👀','O assunto do momento','Já viu? Todo mundo comentando','Entra pra conversa','Virou febre no MobTV 🔥']
};

const BODIES = {
  lancamento:['{title} já está disponível no {brand}. Dá o play e não para mais.','Chegou {title} e a maratona começa hoje. Corre que é novidade!','{title} entrou pro catálogo do {brand}. Seu fim de semana tá salvo.'],
  maratona:['{title} é a indicação de hoje no {brand}. Separa a pipoca! 🍿','Se você ama {cat}, {title} precisa entrar na sua lista.','Tá sem saber o que ver? {title} resolve. Direto no {brand}.'],
  terror:['{title} vai te deixar sem dormir. Encara? 😱','Se você curte {cat}, {title} é parada obrigatória no {brand}.','{title}: aquele arrepio que a gente ama. Só no {brand}.'],
  acao:['{title} é adrenalina do começo ao fim. Já tá no {brand}! 💥','Ação de verdade é com {title}. Dá o play no {brand}.','{title}: perseguição, explosão e zero tédio. Bora?'],
  familia:['{title} pra ver com todo mundo e rir junto. 😂','Fim de semana em família pede {title}. Tá no {brand}!','{title} é diversão garantida pra galera toda.'],
  dorama:['{title} vai mexer com o seu coração. 💗 Já no {brand}.','Pro time dos doramas: {title} é o novo vício. Confere!','{title}: romance, drama e emoção. Só no {brand}.'],
  aovivo:['{title} tá passando AGORA no {brand}. 🔴 Não perde!','Ao vivo neste momento: {title}. Entra já no {brand}.','Canais ao vivo 24h no {brand}. {title} rolando agora.'],
  oferta:['Filmes, séries, doramas e ao vivo — tudo no {brand}. Um app só. 📺','Por que ter vários apps? O {brand} tem tudo num lugar só.','Catálogo gigante, ao vivo e novidade toda semana. Só no {brand}.'],
  fomo:['{title} virou febre no {brand}. Já viu? 👀','Todo mundo comentando {title}. Entra pra conversa!','{title} é o assunto do momento. Corre ver no {brand}.']
};

const CTAS = {
  lancamento:['▶ Assiste agora no MobTV','Dá o play — link na bio','Corre que é novidade 🍿'],
  maratona:['▶ Começa a maratona no MobTV','Salva pra ver depois 🔖','Link na bio pra assistir'],
  terror:['▶ Encara no MobTV','Assiste com as luzes apagadas 👻','Link na bio (se tiver coragem)'],
  acao:['▶ Dá o play no MobTV','Segura essa ação 🔥','Link na bio pra assistir'],
  familia:['▶ Reúne a família no MobTV','Bora rir junto 😂','Link na bio'],
  dorama:['▶ Vicia no MobTV','Prepara o lencinho 💗','Link na bio pra assistir'],
  aovivo:['🔴 Entra ao vivo no MobTV','Assiste agora — link na bio','Não perde!'],
  oferta:['▶ Assina o MobTV','Testa o app — link na bio','Tudo num lugar só 📺'],
  fomo:['▶ Vem pro MobTV','Já tá todo mundo lá 👀','Link na bio pra assistir']
};

const BASE_TAGS = ['#MobTV','#streaming','#filmes','#séries','#oquever','#cinema','#maratona','#pipoca','#aovivo','#diadefilme'];
const CAT_TAGS = {
  'Terror':['#terror','#filmedeterror','#horror','#medo'],
  'Ação':['#ação','#actionmovie','#adrenalina'],
  'Comédia':['#comédia','#rir','#diversão'],
  'Animação':['#animação','#desenho','#infantil'],
  'Doramas':['#dorama','#kdrama','#romance'],
  'Novelas':['#novela','#novelas'],
  'Drama':['#drama','#emoção'],
  'Lançamentos':['#lançamento','#novidade','#estreia'],
  'Ao Vivo':['#aovivo','#live','#tvaovivo'],
  '4K UHD':['#4k','#uhd','#qualidade'],
  'Séries':['#série','#seriado','#binge']
};

function fill(t, ctx){ return t.replace(/\{title\}/g,ctx.title).replace(/\{brand\}/g,ctx.brand).replace(/\{cat\}/g,ctx.cat); }
function sampleTags(cat,n=10){
  const pool=[...BASE_TAGS,...(CAT_TAGS[cat]||[])];
  const out=[]; const copy=[...pool];
  while(out.length<n && copy.length){ out.push(copy.splice(Math.floor(Math.random()*copy.length),1)[0]); }
  return out;
}

export function generateCopy({ angle, title, category } = {}){
  const a = angle && HOOKS[angle] ? angle : pick(ANGLES).id;
  let cat = category;
  let t = title;
  if(!cat){
    // infer category from title if given, else random
    if(t){ cat = Object.keys(CATALOG).find(c=>CATALOG[c].some(x=>x.toLowerCase()===t.toLowerCase())) || pick(CATEGORIES); }
    else cat = pick(CATEGORIES);
  }
  if(!t){ t = pick(CATALOG[cat] || ALL_TITLES); }
  const ctx = { title:t, brand:BRAND.name, cat };
  const headline = pick(HOOKS[a]);
  const caption = `${headline}\n\n${fill(pick(BODIES[a]), ctx)}`;
  const hashtags = sampleTags(cat, 10).join(' ');
  const cta = pick(CTAS[a]);
  return { angle:a, category:cat, title:t, headline, caption, hashtags, cta,
           full:`${caption}\n\n${cta}\n\n${hashtags}` };
}

// Optional: refine with a free-tier LLM. Returns refined caption or original on failure.
export async function enhanceWithAI(copy, { provider, key, lang='pt-BR' }){
  if(!provider || provider==='none' || !key) return copy;
  const prompt = `Reescreva esta legenda de Instagram para o streaming ${BRAND.name} de forma mais envolvente e natural, mantendo emojis, curta (máx 3 linhas), ${lang}. Responda só a legenda:\n\n${copy.caption}`;
  try{
    let text;
    if(provider==='groq'){
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',
        headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},
        body:JSON.stringify({model:'llama-3.1-8b-instant',messages:[{role:'user',content:prompt}],max_tokens:220})});
      const j=await r.json(); text=j.choices?.[0]?.message?.content?.trim();
    } else if(provider==='gemini'){
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,{method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
      const j=await r.json(); text=j.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    }
    if(text){ return { ...copy, caption:text, full:`${text}\n\n${copy.cta}\n\n${copy.hashtags}` }; }
  }catch(e){ console.warn('AI refine falhou, usando template',e); }
  return copy;
}
