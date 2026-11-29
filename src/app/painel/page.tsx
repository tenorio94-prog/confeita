import type { Metadata } from "next";
import { BakerWorkspace } from "@/components/BakerWorkspace";
import { todayISO } from "@/lib/format";
import { getBootstrapData } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Painel da Confeiteira — Confeita",
  description:
    "Agenda de entregas, controle de encomendas, histórico de clientes e cardápio online.",
};

const VALID_TABS = ["agenda", "orders", "customers", "menu"] as const;
type BakerTab = (typeof VALID_TABS)[number];

const VALID_FILTERS = ["all", "today", "pending", "producao", "entrega", "retirada"] as const;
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
  }>;
}) {
  const [data, params] = await Promise.all([getBootstrapData(), searchParams]);

  const rawTab = params.tab as BakerTab | undefined;
  const initialTab: BakerTab =
    rawTab && VALID_TABS.includes(rawTab)
      ? rawTab
      : params.order
      ? "orders"
      : "agenda";

  const initialOrdersView = params.view === "list" ? "list" : "kanban";
  const initialStatusFilter = params.status || "all";
  const rawFilter = params.filter as AgendaFilter | undefined;
  const initialAgendaFilter: AgendaFilter =
    rawFilter && VALID_FILTERS.includes(rawFilter) ? rawFilter : "all";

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
      initialModal={
        params.modal === "new-order" ||
        params.modal === "new-customer" ||
        params.modal === "new-product"
          ? params.modal
          : null
      }
      initialSearch={params.q || ""}
      initialNotice={params.notice || null}
      initialSimulatedCode={params.simulated || null}
    />
  );
}
