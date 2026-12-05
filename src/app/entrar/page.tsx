import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/AuthScreen";
import { getSessionFromServerCookies } from "@/lib/auth";
import { isGoogleAuthConfigured } from "@/lib/google-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Entrar ou Criar Conta — Confeita",
  description:
    "Crie o link exclusivo da sua confeitaria ou entre no seu painel Confeita.",
  robots: { index: false, follow: false },
};

export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string;
    error?: string;
    cupom?: string;
    coupon?: string;
  }>;
}) {
  const [session, params] = await Promise.all([
    getSessionFromServerCookies(),
    searchParams,
  ]);

  const rawCupom = (params.cupom || params.coupon || "").trim().slice(0, 40);

  if (session) {
    if (rawCupom) {
      redirect(`/painel?modal=upgrade&cupom=${encodeURIComponent(rawCupom)}`);
    }
    redirect("/painel");
  }

  const initialMode = params.mode === "login" ? "login" : "register";
  return (
    <AuthScreen
      initialMode={initialMode}
      initialError={params.error || null}
      initialCoupon={rawCupom}
      googleEnabled={isGoogleAuthConfigured()}
    />
  );
}
