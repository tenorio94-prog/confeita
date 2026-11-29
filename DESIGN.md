# Confeita — Contrato de Design ("Confeitaria Editorial Contemporânea")

Este documento trava os tokens, direção de arte v4 (evolução com **DNA Mistral AI** na geometria arquitetônica, grade hairline de receitas no Hero, alternância de faixas e espectro proprietário no rodapé + **DNA Amie** na leveza tátil e *joyful productivity* do `/painel`), tipografia, motion e padrões responsivos do **Confeita** entre Desktop (`1440px`) e Mobile (`390×780`).

---

## 1. Paleta em OKLCH (Neutros Matizados + Semântica Separada)

**Proibido:** preto puro (`#000000`) e cinza chapado sem matiz. Todos os pares texto/fundo respeitam contraste mínimo **WCAG AA ≥ 4.5:1**.

| Papel | Token CSS | Valor OKLCH | Uso |
| :--- | :--- | :--- | :--- |
| Papel creme quente | `--bg-page` | `oklch(0.972 0.014 82)` | Fundo principal plano quente de todas as telas |
| Areia baunilha quente | `--surface-subtle`, `--surface-sidebar` | `oklch(0.948 0.018 78)` | Sidebar, colunas Kanban, faixas secundárias |
| Branco-porcelana | `--surface` | `oklch(0.997 0.004 85)` | Cards ativos, histórico, modais e campos |
| Grafite quente principal | `--ink` | `oklch(0.22 0.02 255)` | Títulos, horários, nomes e texto principal (≥ 14:1) |
| Tinta de apoio | `--ink-soft` | `oklch(0.37 0.02 255)` | Subtítulos, descrições e labels de formulário (≥ 9:1) |
| Grafite secundário | `--ink-muted` | `oklch(0.49 0.018 255)` | Metadados, placeholders e legendas (≥ 5.5:1) |
| Borda sutil quente | `--border-warm` | `oklch(0.84 0.022 80 / 74%)` | Divisórias `1px` entre seções e cartões |
| Borda de controle | `--border-input` | `oklch(0.62 0.018 255)` | Campos de formulário e contornos ativos (≥ 3.5:1) |
| Espresso profundo (Clímax) | `--surface-espresso` | `oklch(0.20 0.018 55)` | Bloco de contraste escuro final da Landing |
| Papel sobre espresso | `--ink-on-espresso` | `oklch(0.975 0.006 85)` | Tipografia clara de alto contraste sobre espresso |
| Papel suave espresso | `--ink-on-espresso-muted` | `oklch(0.80 0.012 78)` | Subtítulos sobre espresso |
| Azul Louça (Marca) | `--brand` | `oklch(0.47 0.175 262)` | **Exclusivo** para 1 CTA primário por área e foco |
| Cobalto profundo (Hover) | `--brand-hover` | `oklch(0.40 0.17 262)` | Estado hover/pressed de `.btn-brand` |
| Névoa de louça | `--brand-soft` | `oklch(0.945 0.025 255)` | Realce tonal e botões secundários `.btn-tonal` |

### Semântica Operacional (Nunca usa `--brand`)
- **Pago / Pronto / Sucesso:** `--success: oklch(0.44 0.12 150)` sobre `--success-soft: oklch(0.945 0.035 150)`
- **Sinal / Orçamento / Atenção:** `--warning: oklch(0.48 0.12 65)` sobre `--warning-soft: oklch(0.955 0.045 82)`
- **Confirmado:** `--confirmed: oklch(0.36 0.04 252)` sobre `--confirmed-soft: oklch(0.935 0.018 252)`
- **Em Produção:** `--info: oklch(0.44 0.075 48)` sobre `--info-soft: oklch(0.945 0.022 60)`
- **Atraso / Dia cheio / Restrição / Excluir:** `--danger: oklch(0.49 0.175 25)` sobre `--danger-soft: oklch(0.95 0.03 22)`
- **WhatsApp (exclusivo):** `--zap: oklch(0.50 0.135 152)`, `--zap-hover: oklch(0.43 0.125 152)`

### Tintas Pastel-Quentes de Ateliê (Monogramas, Notas e Destaques)
- `--tint-butter: oklch(0.955 0.042 86)` (`--tint-butter-ink: oklch(0.36 0.08 72)`)
- `--tint-pistachio: oklch(0.945 0.036 146)` (`--tint-pistachio-ink: oklch(0.34 0.085 148)`)
- `--tint-raspberry: oklch(0.948 0.034 10)` (`--tint-raspberry-ink: oklch(0.38 0.12 12)`)
- `--tint-porcelain: oklch(0.945 0.032 255)` (`--tint-porcelain-ink: oklch(0.36 0.115 262)`)
- `--tint-peach: oklch(0.95 0.038 52)` (`--tint-peach-ink: oklch(0.38 0.095 45)`)

**Regra de hierarquia de superfície (Obrigatória):** cards de pedidos, histórico e produtos são **branco-porcelana (`--surface`)** sobre **creme-papel (`--bg-page`)** — proibido caixotes cinzas sobre branco.

### Peças Gráficas Autorais (`AtelierArt.tsx`) & v5
- `AtelierStamp`: carimbo vetorial de ateliê (`circular` no Hero e Vitrine; `rect` `PAGO 100%` / `PRONTO` na Ficha do pedido).
- `TicketNotchDivider`: divisória picotada com entalhes semicirculares laterais nas comandas.
- `ClientMonogram`: monograma em `Fraunces Italic` sobre os 5 tons pastel-quentes de ateliê.
- Landing: faixa tipográfica marquee editorial (pausável no hover, estática em `prefers-reduced-motion`) e bloco cromático em Azul Louça (`--brand`).
- Clientes: linha do tempo vertical editorial com nós coloridos por status + cards branco-porcelana.

### Espectro do Forno & Porcelana (Faixa de Assinatura Mistral-inspired)
6 degraus cromáticos nítidos em OKLCH (zero gradiente borrado):
1. Creme papel `oklch(0.965 0.012 85)`
2. Manteiga / baunilha `oklch(0.915 0.048 86)`
3. Caramelo dourado `oklch(0.76 0.115 68)`
4. Terracota / framboesa `oklch(0.56 0.14 28)`
5. Azul-louça `oklch(0.47 0.175 262)`
6. Espresso `oklch(0.20 0.018 55)`

Na **Vitrine Pública (`/[slug]`)**, `--brand` recebe dinamicamente a cor da confeitaria (ex.: `#8C1D40`), aplicada com parcimônia apenas no CTA principal, abas e detalhes de identidade.

---

## 2. Tipografia e Números

- **Display / Títulos / Nomes em destaque / KPIs / Wordmark:** `Fraunces` (`400`, `500`, `600`, `700`, normal e `italic`, `font-variation-settings: "SOFT" 50`). Títulos principais da Landing usam escala dramática (`clamp(2.65rem, 5vw, 4.65rem)`, `leading-[0.98]`, `tracking-[-0.03em]`) e **itálico serifado puro** em 1–2 palavras-chave (nunca gradiente).
- **Índices editoriais e atmosfera tátil:** marcadores de seção (`01 / RITMO DA COZINHA`, etc.) em `11px` uppercase `tracking-[0.14em]` com linha hairline `1px`; grão de papel artesanal SVG `<feTurbulence>` (`0.03` claro / `0.045` escuro, `pointer-events: none`) na Landing e Vitrine; assinatura de comanda picotada (`1.5px dashed`) no Hero e `Ficha do pedido`.
- **UI / Metadados / Botões / Valores / Códigos:** `DM Sans` (`400`, `500`, `600`, `700`)
- **`tabular-nums` obrigatório** em valores monetários (`R$`), contadores (`2/5`), datas e códigos (`#CF-1042`).
- **`whitespace-nowrap` obrigatório** em códigos de pedido, badges de status e valores financeiros — nunca quebrar em 2 linhas.

---

## 3. Raios, Espaçamentos e Superfícies

- **Raios e Geometria Arquitetônica (DNA Mistral):** `--radius-card: 16px` (`rounded-2xl`), `--radius-sheet: 24px` (`rounded-3xl`), `--radius-control: 12px` (`rounded-xl`), `--radius-cta: 10px` (`rounded-[10px]` em **todos os CTAs principais e secundários**, com seta `→` deslizando `3px` no hover nos CTAs principais). `rounded-full` fica reservado **exclusivamente** para badges pequenos de status, selos/carimbos, chips de filtro e botões circulares de ícone único.
- **Sombras difusas mínimas:** `0 1px 2px oklch(0.22 0.02 255 / 4%), 0 2px 6px oklch(0.22 0.02 255 / 4%)` em cartões; `0 10px 26px -8px oklch(0.22 0.02 255 / 10%)` em destaques.
- **Alvos de toque:** mínimo **`44×44px`** no mobile para todos os botões, seletores, abas, linhas clicáveis e botões de stepper.

---

## 4. Estados Interativos Obrigatórios

Todo botão, input, select customizado, aba, chip de filtro e card clicável implementa:
- `default` (contraste legível e borda nítida)
- `hover` (transição `150ms ease-out`)
- `focus-visible` (`outline: 3px solid var(--brand); outline-offset: 2px`)
- `active` (`transform: scale(0.985)` sutil em botões)
- `loading` (`[aria-busy="true"]` com cursor `wait` e feedback claro)
- `disabled` (`opacity: 0.55; cursor: not-allowed`)

---

## 5. Motion (Funcional no painel, Editorial na Landing/Vitrine)

**Regra técnica:** animar **apenas `transform` e `opacity`** (zero layout shift). CSS puro + `IntersectionObserver` leve; nenhuma dependência de motion.

| Token | Valor | Uso |
| :--- | :--- | :--- |
| `--ease-editorial` | `cubic-bezier(0.22, 1, 0.36, 1)` | Reveals da Landing/Vitrine, barras |
| `--ease-ui` | `cubic-bezier(0.2, 0, 0, 1)` | Micro-interações de UI |
| `--dur-fast` | `140ms` | Hover/active, troca de estado |
| `--dur-sheet` | `165ms` | Entrada de bottom sheet / modal |
| `--dur-editorial` | `560ms` | Hero e scroll reveal (`translateY 14px → 0` + `opacity`) |
| `--dur-bar` | `680ms` | Barras `scaleX(0 → 1)` |

### Classes utilitárias (`globals.css`)
- `.hero-reveal` (`--delay`): entrada coreografada do Hero, stagger 60–80ms.
- `.reveal-item` + `RevealOnScroll`: scroll reveal **uma única vez** (`threshold 0.14`); SSR renderiza visível, só esconde o que está abaixo da dobra e possui fallback de `scroll` — nunca deixa elemento preso em `opacity: 0`. Stagger de 60ms entre irmãos.
- `.bar-reveal` / `.bar-grow-x` (`--bar-delay`): barras de capacidade e caixa (`scaleX`, origem à esquerda).
- `HeroParallaxCard`: parallax do card flutuante, amplitude **-14px … +14px**, apenas `>= 1024px`, via `requestAnimationFrame` + `translate3d`.
- `.filter-fade` (150ms): troca de categoria na vitrine. `.collapse-row`: campo condicional (ex.: endereço) por `grid-template-rows` + `opacity` (180ms).
- `.modal-backdrop-enter/exit` (150/130ms) e `.sheet-enter/exit` (mobile: slide-up 16px; desktop: `scale(0.98 → 1)`).

### Coreografia Editorial v3 (Landing & Vitrine) e Precisão Things 3 (Painel)
- `ScrollProgressBar`: linha hairline `2px` azul-louça no topo da Landing via `requestAnimationFrame` + `scaleX`.
- `Masked Line Reveal`: `.masked-line-hero` / `.masked-line-scroll` (`translateY(105% → 0%)`, `700ms var(--ease-dramatic)`).
- `Image Clip-Path + Scale-Down`: `.hero-img-clip` / `.img-clip-frame` (`inset(8% 0 0 0 round 20px) → inset(0%)` + `scale(1.07 → 1)` em `800ms`).
- `EditorialStorySection`: split layout `sticky` (`>= 1024px`) em `01 / RITMO DA COZINHA` sincronizado com os 3 passos via `IntersectionObserver`.
- **DNA Mistral na Landing:** grade hairline `1px` estilo caderno de receitas com máscara radial atrás do Hero (`.hero-recipe-grid`), alternância nítida de faixas (`papel creme → areia suave → papel creme → espresso → espectro → rodapé`) e `OvenSpectrumBand` em degraus cromáticos (`stagger 40ms`).
- **DNA Amie no Painel (`/painel`):** calendário leve de 7 dias, barra lateral vertical `3px` arredondada por status em `Entregas e retiradas`, suavização visual (`opacity-65`) em pedidos `Entregues`, indicador deslizante suave no alternador `Kanban / Lista` (`150ms ease-out`) e micro-delight tátil (`.badge-pulse` + ícone de check `140–180ms`) ao avançar etapa.

### Regras
- **Painel (`/painel`, `/mobile`): sem scroll reveal em listas e formulários.** Somente micro-interações 120–180ms, barras e feedback tátil (`active:scale-[0.95–0.97]`, `✓ Copiado` por 2s).
- **Modais 100% opacos:** `.modal-surface` (`--surface` sólido) sobre `.modal-backdrop`; nunca vazar o fundo.
- `@media (prefers-reduced-motion: reduce)`: desativa animações/transições, remove deslocamentos e parallax; reveals ficam visíveis.

---
## 6. Regras Negativas (Anti-Slop)

1. **Proibido** borda superior espessa decorativa repetitiva (`border-top: 3px solid ...`).
2. **Proibido** gradientes decorativos roxo/azul/vinho ou palavras com gradiente em títulos.
3. **Proibido** setas `→` decorativas penduradas em textos genéricos (setas são permitidas apenas em micro-interações de avanço/CTA); índices editoriais de seção (`11px`, `tracking-[0.14em]`, uppercase + linha hairline) substituem eyebrows genéricos.
4. **Proibido** `<select>` nativo cru sem padding/tipografia do sistema ou inputs americanos (`mm/dd/yyyy`, `03:00 PM`) — usar `CustomSelect`, `PtBrDateField` (`DD/MM/AAAA`) e `PtBrTimeField` (`24h`).
5. **Proibido** scrollbars duplas em modais ou cortes de CTA inferior — todo modal usa `BottomSheetModal` com trava de scroll no `body`, cabeçalho e rodapé `sticky`.
6. **Proibido** pluralizações robóticas com `(s)` (`entrega(s)`) e parênteses duplos em itens (`(2 kg (20 fatias))`).

---

## 7. Padrões Responsivos (`1440px` vs `390×780`)

- **Modais longos (< 768px):** bottom sheets (`rounded-t-3xl`) com `sticky` header + `sticky` footer e corpo rolável.
- **Encomendas em Lista (< 768px):** cards verticais responsivos em vez de tabela horizontal espremida; tabela apenas em `md+`.
- **Encomendas em Kanban (`md+`):** colunas de largura fixa confortável (`272px`) com scroll horizontal suave e fade lateral, sem quebrar códigos nem valores.
- **Clientes (< 1024px):** lista dedicada que abre a ficha em tela inteira com barra superior `← Voltar para clientes`.
- **Faixas horizontais de chips/categorias:** `.scroll-fade-x` com fade sutil na borda direita.
- **Bottom nav mobile:** sempre reseta `scrollTop = 0` ao trocar de aba.
