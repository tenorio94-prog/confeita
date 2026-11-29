# Confeita — Contrato de Design ("A Comanda Viva")

Este documento trava os tokens do Design System **"A Comanda Viva"** (Fase 1: *Espelho do Ateliê* + *Comandas Vivas* mobile-first) entre Desktop (`1440px`) e Mobile (`390×780`).

---

## 1. Paleta "A Comanda Viva" (Sem Azul Cobalto de SaaS)

| Papel | Token CSS | Valor | Uso |
| :--- | :--- | :--- | :--- |
| Papel manteiga | `--bg-page` | `#FAF6F0` | Fundo base plano de todas as telas |
| Branco porcelana | `--surface` | `#FFFFFF` | Cards/comandas ativas, modais e bottom sheets |
| Secundária sutil | `--surface-subtle`, `--surface-sidebar` | `#F3ECE2` | Sidebar, colunas Kanban, faixas secundárias |
| Borda fina quente | `--border-warm` | `#E8E0D5` | Divisórias `1px` entre comandas e seções |
| Tinta primária (carvão) | `--ink` | `#1A1816` | Títulos, horários, nomes e texto principal |
| Texto secundário | `--ink-soft` | `#5C554E` | Subtítulos, descrições e labels |
| Acento padrão (Terracota) | `--brand` | `#8C3B2B` | CTAs principais e indicadores ativos (hover `#732E21`) |
| Carvão espresso | `--surface-espresso` | `#1A1816` | Bloco de contraste escuro final da Landing |

### Semântica Funcional
- **Sinal Pago (`SINAL PAGO · PIX` / `Pronto`):** texto `#1F5B40` / fundo `#E6F3EC` / borda `#B6DEC9`
- **Alerta de Alergia (fita vermelha):** texto `#991B1B` / fundo `#FEE2E2` / borda `#FCA5A5`
- **Última vaga do forno (âmbar):** texto `#92400E` / fundo `#FEF3C7` / borda `#FCD34D`

### 4 Paletas Curadas da Vitrine
1. **Framboesa:** acento `#8E2A45`, fundo suave `#FDF2F5`
2. **Pistache:** acento `#2F5D46`, fundo suave `#F2F7F4`
3. **Cacau:** acento `#5C3A28`, fundo suave `#F7F2EE`
4. **Baunilha & Caramelo:** acento `#9A5B25`, fundo suave `#FBF6EE`

---

## 2. Tipografia e Números
- **Display:** `Fraunces` (`400`, `500`, `600`, `700`, normal e `italic`).
- **UI / Valores / Códigos:** `DM Sans` (`400`, `500`, `600`, `700`).
- **`tabular-nums` obrigatório** em preços (`R$`), contadores (`3/5`), datas e códigos (`#CF-1046`).
- **`whitespace-nowrap`** em códigos, badges de status e valores monetários.

---

## 3. Signature Moments & Responsividade
- **Espelho do Ateliê + Fluxo 30s (`/` → `/[slug]?teste=1` → `/painel`):** sandbox em `localStorage` + query params sem alterar Auth/DB.
- **Hoje na Cozinha (`< 768px`):** Termômetro de Forno no topo + lista vertical de Comandas Vivas agrupadas por urgência (*Hoje*, *Amanhã*, *Próximos dias*) com 1 botão primário contextual full-width.
- **Alergias:** regex client-side renderizando fita vermelha fixa no topo da comanda (`ALERTA · SEM LACTOSE`, etc.).
- **Carimbo Sinal Pago:** animação `scale(1.3 → 1.0) rotate(-4deg)` em `220ms` + `navigator.vibrate?.(15)` (respeitando `prefers-reduced-motion`).
- **WhatsApp Sheet:** prévia editável com toggle **Carinhoso / Direto**, cálculo automático dos 50% do Pix e ação de carimbar sinal pago.
- **Modais 100% opacos (`#FFFFFF`)** e alvos de toque `>= 44×44px` no mobile.