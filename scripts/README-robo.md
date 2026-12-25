# 🤖 Robô de auto-post (opcional, $0)

Posta reels sozinho via **GitHub Actions** + **API oficial do Instagram**. Fica **desligado** até você configurar os segredos.

## Como funciona
1. O cron (`.github/workflows/post-reels.yml`) dispara em horários distribuídos.
2. `post-one.mjs` abre o estúdio deployado num **Chromium headless** (Playwright) e **gera um reel MP4** (precisa de navegador porque o encode usa MediaRecorder).
3. O workflow **commita** o MP4 em `public-reels/` → isso cria uma **URL pública** ($0, via raw GitHub/jsDelivr).
4. `publish-last.mjs` publica o reel no Instagram usando essa URL (API oficial, two-step REELS).

## Setup (uma vez)
No repositório GitHub → **Settings**:
- **Secrets**: `IG_BUSINESS_ID`, `IG_ACCESS_TOKEN`, (opcional) `GROQ_API_KEY`
- **Variables**:
  - `APP_URL` = URL do estúdio na Vercel (ex: `https://mobtv-studio.vercel.app`)
  - `VIDEO_BASE_URL` = `https://raw.githubusercontent.com/SEU_USER/SEU_REPO/main/public-reels/`

Teste manual: aba **Actions** → *MobTV auto-reels* → **Run workflow**.

## Testar local
```bash
cd scripts
npm install && npx playwright install chromium
APP_URL=http://localhost:8911 node post-one.mjs   # só gera (não posta sem secrets)
```

## Volume
O cron vem com **5 posts/dia** de propósito (anti-shadowban). Pra chegar a 15, adicione mais linhas `cron:` — mas suba gradualmente e observe o alcance.

## Token
O `IG_ACCESS_TOKEN` de longa duração dura ~60 dias. Renove antes de expirar (ou automatize um refresh mensal).
