# MobTV Studio — Marketing automático ($0)

Sistema que **gera copy + reels animados** para o streaming **MobTV** e **agenda/posta no Instagram** — rodando com **custo zero**.

🔗 App: `index.html` (estático, roda em qualquer host). Deploy alvo: **Vercel** (fallback GitHub Pages).

---

## O que já está 100% funcional (sem configurar nada)

| Recurso | Status |
|---|---|
| **Gerar copy** (headline, legenda, hashtags, CTA em pt-BR) | ✅ offline, $0 |
| **Estúdio de Reels** — 6 estilos animados 1080×1920 | ✅ Canvas, $0 |
| → Cinético (After Effects), Title Card, **Desenho/Cartoon**, Top 5, Ao Vivo, Neon | ✅ |
| **Exportar vídeo** MP4/WebM direto no navegador | ✅ MediaRecorder, $0 |
| **Agenda 15/dia** — fila com horários 08:00→23:00, copy única por post | ✅ localStorage |
| Preview de qualquer slot no estúdio + download do vídeo + copiar legenda | ✅ |

Abra o app, clique **Preencher 15 slots** → **Ver/Vídeo** em qualquer card. É isso.

---

## O que precisa do SEU setup (o "robô" que posta sozinho)

O código está pronto e **desligado até você plugar as credenciais** — nada quebra sem elas.

### 1. Conta Instagram (obrigatório, só você faz)
1. Converta o perfil do MobTV para **Business** ou **Creator**.
2. Ligue-o a uma **Página do Facebook**.
3. Em [developers.facebook.com](https://developers.facebook.com): crie um app → produto **Instagram Graph API** → gere um **token de longa duração** (~60 dias) com `instagram_content_publish` e `pages_show_list`.
4. Pegue o **IG Business Account ID**.
5. No app → aba **Instagram** → cole ID + token → **Verificar conexão**.

### 2. Auto-post agendado (GitHub Actions — grátis)
Arquivos prontos em `.github/workflows/post-reels.yml` + `scripts/`.
Configure os **Secrets** no repositório GitHub:
- `IG_BUSINESS_ID`, `IG_ACCESS_TOKEN`
- (opcional) `GROQ_API_KEY` para copy com IA

O workflow roda em horários distribuídos, gera os reels (headless Chromium) e publica via **API oficial** do Instagram. Detalhes em `scripts/README-robo.md`.

---

## ⚠️ Avisos honestos
- **15 reels/dia é volume alto.** A API aceita (limite 50/24h), mas o anti-spam do Instagram pode dar shadowban com conteúdo repetitivo. O sistema já varia estilo + copy ao máximo. **Recomendo começar com 3–5/dia e escalar.**
- **Token expira em ~60 dias** — precisa renovar (há job de refresh no workflow).
- **Vídeo é motion-graphics por código** (não IA de vídeo paga). É o que mantém o custo em $0.
- Credenciais ficam **só no seu navegador** (localStorage) e, no robô, só como **Secrets do GitHub** — nunca no site público.

---

## Stack (tudo $0, aprovado por pesquisa + gatekeeper)
- **Copy:** motor de templates pt-BR (offline) + Groq free tier opcional
- **Reels:** Canvas 2D próprio (estilo After Effects) + visual hand-drawn (cartoon)
- **Export:** MediaRecorder / WebCodecs (MP4 real no navegador)
- **Post:** Instagram Graph API oficial (ToS-safe), upload resumável
- **Agendador:** GitHub Actions cron
- **Host:** Vercel (estático) / GitHub Pages

## Rodar local
```bash
cd mobtv-marketing
python3 -m http.server 8911
# abra http://localhost:8911
```
Sem build, sem npm. É só estático.
