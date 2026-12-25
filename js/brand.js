// MobTV brand tokens + catalog data (scraped from mobtvapp.vercel.app)
export const BRAND = {
  name: 'MobTV',
  url: 'https://mobtvapp.vercel.app',
  colors: {
    bg: '#070708', surface: '#121217', text: '#F6F6F8',
    muted: '#A2A2AD', red: '#FF2130', redDark: '#C8111D', blue: '#7db7ff'
  },
  font: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  taglines: [
    'Tudo num lugar só',
    'Seu cinema em casa',
    'Filmes, séries e ao vivo sem limites',
    'A maratona nunca para',
    'O melhor do streaming, do seu jeito'
  ]
};

export const CATEGORIES = [
  'Lançamentos','Ação','Terror','Comédia','Animação','Drama',
  'Doramas','Novelas','4K UHD','Ao Vivo','Séries'
];

// Sample real titles per category for authentic copy/reels
export const CATALOG = {
  'Lançamentos': ['A Casa da Armadilha','A Carta de Natal','10DANCE','A Casa do Engano','A Ascensão dos Mortos','A Arte das Oito Armas','A Armadilha do Diabo','A Corrida dos 100 Metros'],
  'Ação': ['007 Cassino Royale','007 Operação Skyfall','007 Sem Tempo para Morrer','+Velozes +Furiosos','007 Contra GoldenEye','007 Quantum of Solace','A Hora dos Valentes'],
  'Terror': ['(Re)Nascer','13 exorcismos','13 Fantasmas','[REC] 2 Possuídos','A Aldeia dos Amaldiçoados','A Autópsia','30 Dias de Noite','60 Minutos para Morrer'],
  'Comédia': ['10 Coisas que Eu Odeio em Você','100 Coisas','17 Outra Vez','2 Minutos de Fama','27 Noites','#PartiuFama'],
  'Animação': ['A Bela e a Fera','A Era do Gelo','A Dama e o Vagabundo','A Caminho da Lua','101 Dálmatas','A Era do Gelo 2','A Casa Monstro'],
  'Drama': ['12 Anos de Escravidão','12 Homens e Uma Sentença','127 Horas','1917','22 de Julho','3096 Dias de Cativeiro','A Batalha da Ilha Wallis'],
  'Doramas': ['25 Anos de Você','A Casa da Rainha','Flex x Cop','Match Point','Canção de Amor no Inverno','Duas Sonatas','Kiss or Kill'],
  'Novelas': ['A Candidata','A Casa','A Força do Querer','Terra Nostra'],
  '4K UHD': ['Harry Potter e a Pedra Filosofal','1917','007 Sem Tempo para Morrer','2 Corações','A Batalha da Ilha Wallis'],
  'Ao Vivo': ['Telecine Action','Telecine Premium','Canais 24h','Esportes ao vivo','Novelas ao vivo'],
  'Séries': ['13 Reasons Why','3%','#blackAF','(Des)encanto','A Agente','100 Humanos']
};

export const ALL_TITLES = Object.values(CATALOG).flat();

export function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
export function pickCategory(){ return pick(CATEGORIES); }
