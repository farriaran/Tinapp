import { NextResponse } from "next/server";
import { HOY, reportesMock, resumenLocal, type ReporteDiario } from "@/lib/data";
import { respuestaMock, systemPromptResumen, systemPromptTina, type TurnoChat } from "@/lib/tina";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Cuerpo {
  modo?: "chat" | "resumen";
  mensajes?: TurnoChat[];
  /** Informe del día que tiene el cliente (puede venir de localStorage). */
  reporte?: ReporteDiario | null;
}

async function llamarLLM(system: string, mensajes: { role: "user" | "assistant"; content: string }[]) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  const base = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const effort =
    process.env.OPENAI_REASONING_EFFORT || (base.includes("googleapis.com") ? "low" : undefined);
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0.6,
      // Modelos con razonamiento (Gemini 3+) gastan tokens pensando: dejamos margen
      max_tokens: Number(process.env.OPENAI_MAX_TOKENS) || 2048,
      ...(effort ? { reasoning_effort: effort } : {}),
      messages: [{ role: "system", content: system }, ...mensajes],
    }),
  });
  if (!res.ok) {
    console.error("[tina] LLM respondió", res.status, await res.text().catch(() => ""));
    return null;
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content?.trim() || null;
}

export async function POST(req: Request) {
  let body: Cuerpo;
  try {
    body = (await req.json()) as Cuerpo;
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (body.modo === "resumen") {
    const r = body.reporte;
    if (!r) return NextResponse.json({ error: "Falta el reporte" }, { status: 400 });
    const texto = `Informe de la profesora:
Conducta: ${r.conducta}
Ánimo (1-5): ${r.animo ?? "sin dato"}
Crisis: ${r.huboCrisis ? r.nivelCrisis : "no hubo"}
Detalle de la crisis: ${r.detalleCrisis || "-"}
Manejo: ${r.manejo || "-"}
Logros: ${r.logros || "-"}
Notas: ${r.notas || "-"}`;
    try {
      const llm = await llamarLLM(systemPromptResumen(), [{ role: "user", content: texto }]);
      if (llm) return NextResponse.json({ resumen: llm, fuente: "llm" });
    } catch (e) {
      console.error("[tina] error LLM", e);
    }
    return NextResponse.json({ resumen: resumenLocal(r), fuente: "mock" });
  }

  const mensajes = (body.mensajes ?? []).slice(-16).filter((m) => m && typeof m.texto === "string");
  if (!mensajes.length) return NextResponse.json({ error: "Faltan mensajes" }, { status: 400 });
  const reporte = body.reporte ?? reportesMock.find((r) => r.fecha === HOY) ?? null;

  try {
    const llm = await llamarLLM(
      systemPromptTina(reporte),
      mensajes.map((m) => ({ role: m.autor === "FAMILIA" ? "user" : "assistant", content: m.texto.slice(0, 2000) })),
    );
    if (llm) return NextResponse.json({ respuesta: llm, fuente: "llm" });
  } catch (e) {
    console.error("[tina] error LLM", e);
  }
  return NextResponse.json({ respuesta: respuestaMock(mensajes, reporte), fuente: "mock" });
}
