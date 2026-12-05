import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Voz de TINA con ElevenLabs Text-to-Speech.
 * Doc: https://elevenlabs.io/docs/api-reference/text-to-speech/convert
 *   POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128
 *   header xi-api-key · body { text, model_id }
 *
 * La clave vive solo en el servidor. Sin ELEVENLABS_API_KEY o ELEVENLABS_VOICE_ID
 * responde 501 y el cliente usa la voz del navegador (Web Speech API).
 */

const API = "https://api.elevenlabs.io/v1/text-to-speech";
const MAX_CARACTERES = 2500; // tope para no gastar créditos en textos enormes

function config() {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  // Voz por defecto: "Katty - Warm, Natural" (chilena, ElevenLabs Voice Library)
  const voiceId = process.env.ELEVENLABS_VOICE_ID?.trim() || "rydssQ600JSAmdsCmuQu";
  const modelId = process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_multilingual_v2";
  return apiKey && voiceId ? { apiKey, voiceId, modelId } : null;
}

/** Permite al cliente saber qué voz usará, sin exponer la clave. */
export async function GET() {
  const c = config();
  return NextResponse.json(
    { elevenlabs: Boolean(c), modelo: c?.modelId ?? null },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  const c = config();
  if (!c) {
    return NextResponse.json(
      { error: "Voz ElevenLabs no configurada (faltan ELEVENLABS_API_KEY o ELEVENLABS_VOICE_ID)." },
      { status: 501 },
    );
  }

  let texto = "";
  try {
    const body = (await req.json()) as { texto?: unknown };
    texto = typeof body.texto === "string" ? body.texto.trim() : "";
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }
  if (!texto) return NextResponse.json({ error: "Falta 'texto'." }, { status: 400 });
  if (texto.length > MAX_CARACTERES) texto = texto.slice(0, MAX_CARACTERES);

  let res: Response;
  try {
    res = await fetch(`${API}/${encodeURIComponent(c.voiceId)}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: {
        "xi-api-key": c.apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({ text: texto, model_id: c.modelId }),
    });
  } catch (e) {
    console.error("[voz] no se pudo contactar ElevenLabs", e);
    return NextResponse.json({ error: "No se pudo contactar ElevenLabs." }, { status: 502 });
  }

  if (!res.ok || !res.body) {
    console.error("[voz] ElevenLabs respondió", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ error: `ElevenLabs respondió ${res.status}.` }, { status: 502 });
  }

  return new Response(res.body, {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "no-store",
    },
  });
}
