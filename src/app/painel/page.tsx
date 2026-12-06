import type { Metadata } from "next";
import { BakerWorkspace } from "@/components/BakerWorkspace";
import { todayISO } from "@/lib/format";
import { getBootstrapData } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Painel da Confeiteira — Confeita",
  description:
    "Agenda de entregas, controle de encomendas, histórico de clientes e cardápio online.",
  robots: { index: false, follow: false },
};

const VALID_TABS = ["agenda", "orders", "customers", "menu"] as const;
type BakerTab = (typeof VALID_TABS)[number];

const VALID_FILTERS = ["all", "today", "pending", "saldo", "producao", "entrega", "retirada"] as const;
type AgendaFilter = (typeof VALID_FILTERS)[number];

export default async function PainelPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    view?: string;
    status?: string;
    filter?: string;
    date?: string;
    customer?: string;
    order?: string;
    modal?: string;
    q?: string;
    notice?: string;
    simulated?: string;
    assinatura?: string;
    cupom?: string;
    coupon?: string;
  }>;
}) {
  const [data, params] = await Promise.all([getBootstrapData(), searchParams]);
  const rawCupom = (params.cupom || params.coupon || "").trim().slice(0, 40);

  const rawTab = params.tab as BakerTab | undefined;
  const initialTab: BakerTab =
    rawTab && VALID_TABS.includes(rawTab) ? rawTab : "agenda";

  const initialOrdersView =
    params.view === "kanban"
      ? "kanban"
      : params.view === "list"
      ? "list"
      : undefined;
  const initialStatusFilter = params.status || "all";
  const rawFilter = params.filter as AgendaFilter | undefined;
  const initialAgendaFilter: AgendaFilter =
    rawFilter && VALID_FILTERS.includes(rawFilter) ? rawFilter : "all";

  const resolvedNotice =
    params.notice ||
    (params.assinatura === "sucesso"
      ? "Assinatura recebida! Assim que o Pix Recorrente ou cartão confirmar, seu plano Profissional libera automaticamente."
      : null);

  const resolvedModal =
    params.modal === "new-order" ||
    params.modal === "new-customer" ||
    params.modal === "new-product" ||
    params.modal === "upgrade"
      ? params.modal
      : rawCupom && !data.isDemoMode && !data.billing.isUnlimited
      ? "upgrade"
      : null;

  return (
    <BakerWorkspace
      initialData={data}
      initialToday={todayISO()}
      initialTab={initialTab}
      initialOrdersView={initialOrdersView}
      initialStatusFilter={initialStatusFilter}
      initialAgendaFilter={initialAgendaFilter}
      initialAgendaDate={params.date || null}
      initialCustomerId={params.customer || null}
      initialOrderId={params.order || null}
      initialModal={resolvedModal}
      initialSearch={params.q || ""}
      initialNotice={resolvedNotice}
      initialSimulatedCode={params.simulated || null}
      initialCoupon={rawCupom}
    />
  );
}
