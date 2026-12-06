# ♟️ Xadrez P2P

Jogo de xadrez no navegador com **três modos**: Solo vs IA (Stockfish 20 níveis), PvP Local (hotseat) e PvP Remoto (WebRTC P2P). Zero backend, deploy estático.

## ✨ Funcionalidades

| Modo | Descrição | Tecnologia |
|------|-----------|------------|
| **Solo vs IA** | 20 níveis (Elo 400–2850), escolha de cor | Stockfish WASM em Web Worker |
| **PvP Local** | Dois jogadores, mesmo tabuleiro (hotseat) | chess.js apenas |
| **PvP Remoto** | Link de convite, WebRTC P2P direto | Trystero (WebTorrent trackers + TURN grátis) |

**Extras:**
- 📚 **Tutorial interativo** — 5 lições com setas animadas, highlights e prática guiada
- 🎨 **Três estilos de tabuleiro** — Clássico 2D, 2.5D e 3D realista (Three.js/WebGL, com fallback automático para 2.5D)
- 🔗 **Compartilhamento por QR Code** — Gera QR da sala para celular
- ☕ **Apoio via Pix** — BR Code estático + QR no navegador (opcional)
- ♿ **Acessível** — Tabuleiro SVG, navegação por teclado, ARIA labels
- 📱 **Responsivo** — Funciona em mobile (assistir/jogar)

## 🚀 Como rodar localmente

```bash
# Requisitos: Node.js 20+ e npm
npm install
npm run dev
```

Abra `http://localhost:5173` no navegador.

> ⚠️ **Não abra o `index.html` direto do disco (`file://`)** — o navegador bloqueia módulos ES e WebRTC. Sempre use servidor local (`npm run dev`) ou HTTPS.

### Testar PvP Remoto na mesma rede
O Vite já escuta na rede (`server.host: true`). Use `http://SEU-IP:5173` no outro dispositivo. Para WebRTC funcionar bem, prefira HTTPS (veja "Túnel HTTPS" abaixo).

### Testar pelo celular no 4G (ou qualquer rede externa)
Use um túnel HTTPS:

```bash
# Opção 1: Cloudflare Tunnel (grátis, sem conta)
npx cloudflared tunnel --url http://localhost:5173

# Opção 2: ngrok
npx ngrok http 5173
```

O túnel gera um `https://xxxx.trycloudflare.com` — use esse link para criar a sala e compartilhar no celular.

## 🏗️ Build de produção

```bash
npm run build
npm run preview  # testa localmente a build
```

O resultado fica em `dist/`. Publique essa pasta inteira.

## 🌐 Deploy (GitHub Pages / Netlify / Cloudflare Pages)

### GitHub Pages (recomendado — já configurado)

1. Crie um repositório no GitHub e faça push:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/xadrez-p2p.git
git push -u origin main
```

2. No GitHub: **Settings → Pages → Build and deployment → Source: "GitHub Actions"**

3. O workflow `.github/workflows/deploy.yml` já está incluso — a cada push na `main`, ele roda `npm ci && npm run build` e publica `dist/` automaticamente.

4. Seu jogo ficará em: `https://SEU-USUARIO.github.io/xadrez-p2p/`

> O `vite.config.js` usa `base: './'`, então funciona tanto na raiz quanto em subpasta (`usuario.github.io/repo/`).

### Netlify / Cloudflare Pages / Vercel
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Node version:** 20

Não há backend, variáveis secretas obrigatórias nem funções serverless.

## 💰 Apoio via Pix (opcional)

O card "Apoie via Pix" aparece na tela de entrada se configurado. O BR Code estático + QR são gerados **100% no navegador** — nada vai para servidor.

Configure via variáveis de ambiente (`.env.local` ou no painel do Netlify/Cloudflare/Vercel/GitHub Pages):

```bash
# .env.local
VITE_PIX_CHAVE=11987654321        # CPF/CNPJ (só números), celular +5511..., e-mail ou chave aleatória
VITE_PIX_NOME=Seu Nome            # até 25 caracteres (sem acento)
VITE_PIX_CIDADE=Sao Paulo         # até 15 caracteres (sem acento)
VITE_PIX_DESCRICAO=Apoio ao Xadrez P2P
```

Sem `VITE_PIX_CHAVE`, o card não aparece. Os dados atuais no `src/config.js` são placeholders.

## 🔗 Compartilhamento por QR Code

No modo **PvP Remoto**, ao criar a sala:
- O link `https://seu-dominio.com/?sala=CODIGO` aparece
- Botão **🔗 Compartilhar** no cabeçalho do jogo abre modal com QR Code
- Escaneie com a câmera do celular para abrir direto

O QR é gerado localmente via `qrcode-generator` — sem API externa.

## 🔧 TURN próprio (opcional)

O app já inclui TURN público gratuito (openrelay.metered.ca) como reserva. Para redes muito restritivas (CGNAT, NAT simétrico, VPN corporativa), configure seu próprio TURN (coturn, Metered, Twilio) — ele **substitui** o padrão:

```bash
# .env.local
VITE_TURN_URLS=turn:turn.exemplo.com:3478?transport=udp,turns:turn.exemplo.com:5349?transport=tcp
VITE_TURN_USERNAME=usuario
VITE_TURN_CREDENTIAL=senha
```

```bash
npm run build
```

> ⚠️ As variáveis `VITE_*` ficam **públicas no bundle**. Use credenciais efêmeras/curtas em produção, nunca credenciais permanentes com acesso amplo.

## 🎮 Controles

| Ação | Tecla / Mouse |
|------|---------------|
| Selecionar peça | Click |
| Mover peça | Click na casa destino **ou** Drag & Drop |
| Promoção | Click na peça desejada no modal |
| Virar tabuleiro | Botão "Virar" (quando disponível) |
| Som | 🔊 / 🔇 no cabeçalho |
| Tutorial | ❓ ou 📚 Tutorial Interativo |
| Compartilhar sala | 🔗 (modo remoto) |
| Chat (remoto) | Painel lateral |

## 📁 Estrutura do projeto

```
xadrez-p2p/
├── index.html                    # Entry point + UI
├── package.json                  # Dependências
├── vite.config.js               # Build config (base: './')
├── .github/workflows/deploy.yml # GitHub Pages deploy
├── public/
│   ├── favicon.svg
│   └── vendor/
│       ├── stockfish-lite.js    # Stockfish WASM (~2MB)
│       └── stockfish-lite.wasm
└── src/
    ├── main.js                  # Orquestrador (3 modos + tutorial + PIX + QR)
    ├── style.css                # Estilos completos
    ├── config.js                # Config: níveis IA, ICE/STUN/TURN, PIX
    ├── pix.js                   # BR Code estático + QR SVG
    ├── utils/qr.js              # QR Code para compartilhamento
    ├── core/
    │   ├── chess-engine.js      # Wrapper chess.js (regras, FEN, PGN)
    │   └── stockfish-worker.js  # Worker Stockfish 20 níveis
    ├── net/
    │   └── sala-xadrez.js       # Sala P2P via Trystero
    ├── modos/
    │   ├── solo.js              # Vs IA
    │   ├── local.js             # Hotseat
    │   └── remoto.js            # PvP Remoto
    └── ui/
        ├── board-renderer.js    # Tabuleiro SVG (drag/drop, highlights)
        ├── promocao-modal.js    # Modal promoção peão
        ├── sons.js              # AudioContext sintético
        └── tutorial.js          # 5 lições + prática guiada
```

## 🎯 Próximos passos (ideias)

- [ ] Relógio (controle de tempo: bullet, blitz, rápida)
- [ ] Rematch sincronizado no modo remoto
- [ ] Livro de aberturas (polyglot .bin)
- [ ] Variantes: Chess960, Rei da Colina, Três-check
- [ ] PWA completo (Service Worker + manifest + ícones 192/512)
- [ ] Análise de partida com Stockfish pós-jogo
- [ ] Exportar PGN / Importar PGN

## 📄 Licença

Uso pessoal/projeto livre. Dependências:
- `chess.js` — MIT
- `trystero` — MIT
- `stockfish` (WASM) — GPL-3.0 (engine Stockfish)
- `qrcode-generator` — MIT
- `three` — MIT (tabuleiro 3D)
- Peças Cburnett, de Colin M.L. Burnett — CC BY-SA 3.0 / GPLv2+ (SVGs embutidos)

O Trystero usa relays públicos Nostr/WebTorrent para sinalização — o vídeo WebRTC é criptografado em trânsito (DTLS-SRTP). O código da sala deve ser compartilhado em canal privado.

---

**Desenvolvido com** ☕ **e** ♟️ **— divirta-se jogando!**