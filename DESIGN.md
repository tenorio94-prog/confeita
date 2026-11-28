# Confeita — Contrato de Design ("Confeitaria Editorial Contemporânea")

Este documento trava os tokens, regras tipográficas, estados interativos, motion e padrões responsivos do **Confeita** para manter consistência visual entre Desktop (`1440px`) e Mobile (`390×780`), livre de *AI slop*.

---

## 1. Paleta em OKLCH (Neutros Matizados + Semântica Separada)

**Proibido:** preto puro (`#000000`) e cinza chapado sem matiz. Todos os pares texto/fundo respeitam contraste mínimo **WCAG AA ≥ 4.5:1**.

| Papel | Token CSS | Valor OKLCH | Uso |
| :--- | :--- | :--- | :--- |
| Papel creme quente | `--bg-page` | `oklch(0.975 0.006 85)` | Fundo principal plano de todas as telas |
| Areia suave | `--surface-subtle`, `--surface-sidebar` | `oklch(0.946 0.008 82)` | Sidebar, colunas Kanban, trilhos, blocos internos |
| Branco-leite porcelana | `--surface` | `oklch(0.996 0.003 85)` | Cards elevados, modais, bottom sheets e campos |
| Grafite quente principal | `--ink` | `oklch(0.22 0.02 255)` | Títulos, horários, nomes e texto principal (≥ 14:1) |
| Tinta de apoio | `--ink-soft` | `oklch(0.37 0.02 255)` | Subtítulos, descrições e labels de formulário (≥ 9:1) |
| Grafite secundário | `--ink-muted` | `oklch(0.49 0.018 255)` | Metadados, placeholders e legendas (≥ 5.5:1) |
| Borda sutil translúcida | `--border-warm` | `oklch(0.84 0.012 85 / 72%)` | Divisórias `1px` entre seções e cartões |
| Borda de controle | `--border-input` | `oklch(0.62 0.018 255)` | Campos de formulário e contornos ativos (≥ 3.5:1) |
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

Na **Vitrine Pública (`/[slug]`)**, `--brand` recebe dinamicamente a cor da confeitaria (ex.: `#8C1D40`), aplicada com parcimônia apenas no CTA principal, abas e detalhes de identidade.

---

## 2. Tipografia e Números

- **Display / Títulos / Nomes em destaque / KPIs / Wordmark:** `Fraunces` (`600`, `700`, `font-variation-settings: "SOFT" 50`)
- **UI / Metadados / Botões / Valores / Códigos:** `DM Sans` (`400`, `500`, `600`, `700`)
- **`tabular-nums` obrigatório** em valores monetários (`R$`), contadores (`2/5`), datas e códigos (`#CF-1042`).
- **`whitespace-nowrap` obrigatório** em códigos de pedido, badges de status e valores financeiros — nunca quebrar em 2 linhas.

---

## 3. Raios, Espaçamentos e Superfícies

- **Raios:** `--radius-card: 16px` (`rounded-2xl`), `--radius-sheet: 24px` (`rounded-3xl`), `--radius-control: 12px` (`rounded-xl`), `--radius-pill: 999px` (`rounded-full` em botões e badges).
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

## 5. Motion Funcional

- Transições e entradas de sheet/popover entre **`120ms` e `180ms`** com `ease-out`.
- Respeitar `@media (prefers-reduced-motion: reduce)` desabilitando animações e transições.

---

## 6. Regras Negativas (Anti-Slop)

1. **Proibido** borda superior espessa decorativa repetitiva (`border-top: 3px solid ...`).
2. **Proibido** gradientes decorativos roxo/azul/vinho ou palavras com gradiente em títulos.
3. **Proibido** eyebrows em `UPPERCASE` espaçado e setas `→` decorativas penduradas em botões/links.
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
