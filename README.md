# SOLARIS — Portfólio Espacial Interativo

SOLARIS é um portfólio pessoal temático de sistema solar tridimensional desenvolvido com Three.js e GSAP. Cada planeta orbita o sol de forma independente e representa um projeto de desenvolvimento de software selecionado.

## Tecnologias Principais

- **Vite 5.x** — Bundler ultrarrápido
- **Three.js 0.165** — Engine 3D para rendering em WebGL
- **GSAP 3.12** + **ScrollTrigger** + **ScrollToPlugin** — Orquestração de câmera e animações orbitais
- **Howler.js 2.x** — Áudio ambiente espacial interativo
- **three-nebula 9.x** — Sistema de partículas GPU de alto desempenho
- **lil-gui** e **stats.js** — Painel de controle e monitoramento de desempenho (apenas desenvolvimento)

## Estrutura do Projeto

- `public/` — Ativos estáticos, áudio e favicons.
- `src/core/` — Inicialização do WebGL, ciclo de vida da cena, câmera base, clock e painel debug.
- `src/world/` — Cenografia 3D (Sol, estrelas, nebulosas, planetas e luas).
- `src/camera/` — Câmera cinemática orbital (Bezier).
- `src/scroll/` — Controle de progressão das animações baseado no scroll.
- `src/ui/` — Interface 2D de glassmorphism sobreposta ao canvas WebGL.
- `src/audio/` — Sonoplastia interativa.
- `src/data/` — Configurações físicas e dados dos projetos.
- `src/utils/` — Utilitários matemáticos e gerador de texturas procedurais.

## Como Executar

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
3. Construa a versão otimizada para produção:
   ```bash
   npm run build
   ```
