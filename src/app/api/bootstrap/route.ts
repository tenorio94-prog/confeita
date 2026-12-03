import { NextResponse } from "next/server";
import { getBootstrapData } from "@/lib/tenant";

export async function GET(request: Request) {
  try {
    const data = await getBootstrapData(request);
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/bootstrap error:", err);
    return NextResponse.json(
      { error: "Não foi possível carregar os dados do painel." },
      { status: 500 }
    );
  }
}
