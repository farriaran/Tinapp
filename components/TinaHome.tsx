"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { TinaOrb } from "./TinaFace";
import { Waves } from "./Waves";
import { LiveChatCard, MoodCard, PreparedCard } from "./HomeCards";
import { EmailModal } from "./EmailModal";
import { HOY, apoderada, estudiante, fechaLarga, mensajesIniciales, reportesMock, tramites, type Mensaje, type ReporteDiario } from "@/lib/data";
import { EVENTO_REPORTES, todosLosReportes } from "@/lib/reportes";

type Estado = "reposo" | "escuchando" | "pensando" | "hablando";
/** Motor de voz: ElevenLabs (vía /api/voz) o la voz del navegador (Web Speech API). */
type MotorVoz = "verificando" | "elevenlabs" | "navegador";

// Tipos mínimos de Web Speech API (no vienen en lib.dom de TS)
interface ResultadoVoz {
  isFinal: boolean;
  0: { transcript: string };
}
interface EventoVoz {
  resultIndex: number;
  results: ArrayLike<ResultadoVoz>;
}
interface Reconocedor {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: EventoVoz) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

const nino = estudiante.apodo ?? estudiante.nombre;

function horaAhora() {
  return new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function mmss(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function TinaHome() {
  const [mensajes, setMensajes] = useState<Mensaje[]>(mensajesIniciales);
  const [estado, setEstado] = useState<Estado>("reposo");
  const [silenciado, setSilenciado] = useState(false);
  const [escribiendo, setEscribiendo] = useState(false);
  const [texto, setTexto] = useState("");
  const [parcial, setParcial] = useState("");
  const [segundos, setSegundos] = useState(42);
  const [aviso, setAviso] = useState<string | null>(null);
  const [correoAbierto, setCorreoAbierto] = useState(false);
  const [correoEnviado, setCorreoEnviado] = useState(false);
  const [reportes, setReportes] = useState<ReporteDiario[]>(reportesMock);
  const [ultimaTina, setUltimaTina] = useState<string | null>(null);
  const [motorVoz, setMotorVoz] = useState<MotorVoz>("verificando");

  const reconocedor = useRef<Reconocedor | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mensajesRef = useRef(mensajes);
  mensajesRef.current = mensajes;
  // audio de ElevenLabs en curso
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const vozAbortRef = useRef<AbortController | null>(null);
  const turnoVozRef = useRef(0); // invalida respuestas de voz viejas
  const elevenDisponible = useRef<boolean | null>(null);

  // ¿El servidor tiene ElevenLabs configurado? (la clave nunca llega al cliente)
  useEffect(() => {
    let vivo = true;
    fetch("/api/voz", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<{ elevenlabs?: boolean }>) : { elevenlabs: false }))
      .then((d) => {
        if (!vivo) return;
        elevenDisponible.current = Boolean(d.elevenlabs);
        setMotorVoz(d.elevenlabs ? "elevenlabs" : "navegador");
      })
      .catch(() => {
        if (!vivo) return;
        elevenDisponible.current = false;
        setMotorVoz("navegador");
      });
    return () => {
      vivo = false;
    };
  }, []);

  // cronómetro de la conversación
  useEffect(() => {
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // informes (mock + los que registró la profesora en /docente)
  useEffect(() => {
    const cargar = () => setReportes(todosLosReportes());
    cargar();
    window.addEventListener(EVENTO_REPORTES, cargar);
    window.addEventListener("storage", cargar);
    return () => {
      window.removeEventListener(EVENTO_REPORTES, cargar);
      window.removeEventListener("storage", cargar);
    };
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(null), 4200);
    return () => clearTimeout(id);
  }, [aviso]);

  useEffect(() => {
    if (escribiendo) inputRef.current?.focus();
  }, [escribiendo]);

  const reporteHoy = reportes.find((r) => r.fecha === HOY) ?? reportes[0] ?? null;

  /** Corta cualquier voz en curso (ElevenLabs o navegador). */
  const detenerVoz = useCallback(() => {
    turnoVozRef.current++;
    vozAbortRef.current?.abort();
    vozAbortRef.current = null;
    const a = audioRef.current;
    if (a) {
      a.onplaying = a.onended = a.onerror = a.onpause = null;
      a.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    setEstado((e) => (e === "hablando" ? "reposo" : e));
  }, []);

  useEffect(() => detenerVoz, [detenerVoz]);

  /** Voz del navegador (Web Speech API), como respaldo. */
  const hablarNavegador = useCallback((frase: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(frase);
    u.lang = "es-CL";
    const voces = synth.getVoices();
    const voz =
      voces.find((v) => /catalina/i.test(v.name)) ?? voces.find((v) => v.lang === "es-CL") ?? voces.find((v) => v.lang?.startsWith("es"));
    if (voz) u.voice = voz;
    u.rate = 1.02;
    u.onstart = () => setEstado("hablando");
    u.onend = () => setEstado((e) => (e === "hablando" ? "reposo" : e));
    synth.speak(u);
  }, []);

  const hablar = useCallback(
    async (frase: string) => {
      if (silenciado || typeof window === "undefined") return;
      detenerVoz();
      const turno = turnoVozRef.current;

      if (elevenDisponible.current !== false) {
        const ctrl = new AbortController();
        vozAbortRef.current = ctrl;
        try {
          const res = await fetch("/api/voz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ texto: frase }),
            signal: ctrl.signal,
          });
          if (turno !== turnoVozRef.current) return; // silenciado o reemplazado mientras cargaba
          if (res.status === 501) {
            // sin clave en el servidor: desde ahora, voz del navegador
            elevenDisponible.current = false;
            setMotorVoz("navegador");
          } else if (res.ok) {
            const blob = await res.blob();
            if (turno !== turnoVozRef.current) return;
            const url = URL.createObjectURL(blob);
            const audio = new Audio(url);
            audioRef.current = audio;
            audioUrlRef.current = url;
            const terminar = () => {
              if (audioRef.current !== audio) return;
              audioRef.current = null;
              URL.revokeObjectURL(url);
              audioUrlRef.current = null;
              setEstado((e) => (e === "hablando" ? "reposo" : e));
            };
            audio.onplaying = () => {
              if (audioRef.current === audio) setEstado("hablando");
            };
            audio.onended = terminar;
            audio.onerror = terminar;
            try {
              await audio.play();
              elevenDisponible.current = true;
              setMotorVoz("elevenlabs");
              return;
            } catch {
              // autoplay bloqueado u otro error: cae al navegador
              if (audioRef.current === audio) terminar();
              if (turno !== turnoVozRef.current) return;
            }
          }
          // otro error (502, etc.): esta vez usa el navegador, pero sigue intentando ElevenLabs
        } catch {
          if (turno !== turnoVozRef.current) return; // abortado por Silenciar
        } finally {
          if (vozAbortRef.current === ctrl) vozAbortRef.current = null;
        }
      }
      if (turno !== turnoVozRef.current) return;
      hablarNavegador(frase);
    },
    [silenciado, detenerVoz, hablarNavegador],
  );

  const enviar = useCallback(
    async (contenido: string) => {
      const limpio = contenido.trim();
      if (!limpio) return;
      const propio: Mensaje = { id: crypto.randomUUID(), autor: "FAMILIA", nombre: apoderada.nombre, texto: limpio, hora: horaAhora() };
      const historial = [...mensajesRef.current, propio];
      setMensajes(historial);
      setTexto("");
      setParcial("");
      setEstado("pensando");
      try {
        const res = await fetch("/api/tina", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mensajes: historial.map((m) => ({ autor: m.autor, texto: m.texto })),
            reporte: reporteHoy,
          }),
        });
        const data = (await res.json()) as { respuesta?: string };
        const respuesta = data.respuesta ?? "Perdona, se me cortó la idea. ¿Me lo repites?";
        setMensajes((prev) => [...prev, { id: crypto.randomUUID(), autor: "TINA", nombre: "TINA", texto: respuesta, hora: horaAhora() }]);
        setUltimaTina(respuesta);
        if (/qued[oó] enviado|lo envi[eé]|envi[eé] el correo/i.test(respuesta)) setCorreoEnviado(true);
        setEstado("reposo");
        void hablar(respuesta);
      } catch {
        setEstado("reposo");
        setAviso("No pude conectarme con TINA. Revisa tu conexión.");
      }
    },
    [hablar, reporteHoy],
  );

  const detenerEscucha = useCallback(() => {
    reconocedor.current?.stop();
  }, []);

  const escuchar = useCallback(() => {
    if (estado === "escuchando") {
      detenerEscucha();
      return;
    }
    const w = window as unknown as { SpeechRecognition?: new () => Reconocedor; webkitSpeechRecognition?: new () => Reconocedor };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      setAviso("Tu navegador no permite dictado por voz. Puedes escribirle a TINA.");
      setEscribiendo(true);
      return;
    }
    if (silenciado) setSilenciado(false);
    detenerVoz();
    const rec = new Ctor();
    rec.lang = "es-CL";
    rec.interimResults = true;
    rec.continuous = false;
    let final = "";
    rec.onresult = (e) => {
      let interino = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interino += r[0].transcript;
      }
      setParcial((final + " " + interino).trim());
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setAviso("Necesito permiso para usar el micrófono.");
      else if (e.error !== "no-speech" && e.error !== "aborted") setAviso("No te escuché bien. ¿Probamos de nuevo?");
    };
    rec.onend = () => {
      reconocedor.current = null;
      setEstado((s) => (s === "escuchando" ? "reposo" : s));
      if (final.trim()) void enviar(final);
      else setParcial("");
    };
    reconocedor.current = rec;
    setEstado("escuchando");
    setParcial("");
    try {
      rec.start();
    } catch {
      setEstado("reposo");
    }
  }, [estado, detenerEscucha, detenerVoz, enviar, silenciado]);

  const alternarSilencio = () => {
    const nuevo = !silenciado;
    setSilenciado(nuevo);
    if (nuevo) {
      detenerVoz();
      reconocedor.current?.abort();
      setEstado("reposo");
    }
  };

  const enviarCorreo = () => {
    setCorreoEnviado(true);
    setCorreoAbierto(false);
    const r = "Listo, le envié el correo a la profesora Carolina. Te aviso apenas responda.";
    setMensajes((prev) => [...prev, { id: crypto.randomUUID(), autor: "TINA", nombre: "TINA", texto: r, hora: horaAhora() }]);
    setUltimaTina(r);
  };

  const activoVoz = estado === "escuchando" || estado === "hablando";
  const intensidad = estado === "escuchando" ? 1 : estado === "hablando" ? 0.7 : estado === "pensando" ? 0.35 : 0;

  const titulo = estado === "escuchando" ? "Te escucho…" : estado === "pensando" ? "Pensando…" : "Hola, soy TINA.";
  const subtitulo =
    estado === "escuchando"
      ? parcial || `Cuéntame, ¿cómo estuvo ${nino} hoy?`
      : ultimaTina ?? `Cuéntame, ¿cómo estuvo ${nino} hoy?`;

  return (
    <div className="flex flex-col gap-4 xl:grid xl:h-full xl:grid-cols-[minmax(0,1fr)_378px] xl:gap-6">
      {/* ---------------- Centro: conversación activa ---------------- */}
      <section className="card relative flex flex-col overflow-hidden px-5 pb-6 pt-5 sm:px-8 xl:h-full xl:px-9 xl:pb-7 xl:pt-8" aria-label="Conversación activa">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] text-tina-cyan sm:text-[12.5px] sm:tracking-label">
            <Icon name="audio" className="h-4 w-4" strokeWidth={2} />
            Conversación activa
          </p>
          <span
            className="flex shrink-0 items-center gap-2 rounded-full border border-tina-line bg-white px-3 py-1.5 text-[12px] text-tina-ink/80 shadow-sm sm:px-4 sm:py-2 sm:text-[13px]"
            title={
              motorVoz === "elevenlabs"
                ? "TINA habla con una voz de ElevenLabs"
                : motorVoz === "navegador"
                  ? "TINA habla con la voz del navegador (Web Speech API)"
                  : "Revisando la voz disponible…"
            }
            aria-live="polite"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                silenciado ? "bg-tina-pink" : motorVoz === "elevenlabs" ? "bg-emerald-400" : motorVoz === "navegador" ? "bg-amber-400" : "bg-tina-soft"
              }`}
            />
            <span>
              {motorVoz === "elevenlabs" ? (
                <>
                  Voz ElevenLabs<span className="hidden sm:inline"> · Chile</span>
                </>
              ) : motorVoz === "navegador" ? (
                <>
                  Voz Catalina<span className="hidden sm:inline"> · navegador</span>
                </>
              ) : (
                "Voz…"
              )}
              {silenciado && <span className="hidden sm:inline"> · silenciada</span>}
            </span>
          </span>
        </div>
        <h1 className="mt-3 text-[27px] font-bold leading-tight tracking-[-0.01em] sm:text-[31px] xl:mt-2">Hola, {apoderada.nombre}</h1>
        <p className="mt-1.5 text-[14.5px] text-tina-muted sm:text-[15.5px] xl:mt-2.5">
          {fechaLarga(HOY)} · {nino}
        </p>
        <p className="mt-2 text-[16px] font-medium tabular-nums tracking-wide text-tina-cyan xl:mt-3 xl:text-[17px]" aria-label="Duración de la conversación">
          {mmss(segundos)}
        </p>

        {/* Orbe + ondas */}
        <div className="relative my-4 flex min-h-[250px] flex-1 items-center justify-center sm:min-h-[320px] xl:my-0 xl:min-h-0">
          <Waves
            intensidad={intensidad}
            className="pointer-events-none absolute -inset-x-5 top-1/2 h-[110px] w-[calc(100%+2.5rem)] -translate-y-1/2 sm:-inset-x-8 sm:w-[calc(100%+4rem)] xl:-inset-x-9 xl:h-[150px] xl:w-[calc(100%+4.5rem)] max-xl:hidden"
          />
          <Waves
            nudos={[0.15, 0.85]}
            ancho={0.085}
            intensidad={intensidad}
            className="pointer-events-none absolute -inset-x-5 top-1/2 h-[96px] w-[calc(100%+2.5rem)] -translate-y-1/2 sm:-inset-x-8 sm:w-[calc(100%+4rem)] xl:hidden"
          />
          <div
            className={`relative z-10 h-[188px] w-[188px] transition-all duration-300 sm:h-[230px] sm:w-[230px] ${
              escribiendo
                ? "xl:h-[180px] xl:w-[180px]"
                : "xl:h-[256px] xl:w-[256px] [@media(max-height:780px)]:xl:h-[200px] [@media(max-height:780px)]:xl:w-[200px]"
            }`}
          >
            {estado === "escuchando" && <span className="tina-pulse absolute inset-0 rounded-full border-2 border-tina-cyan/60" />}
            <div className={`h-full w-full ${activoVoz ? "" : "tina-breathe"}`}>
              <TinaOrb />
            </div>
          </div>
        </div>

        {/* Texto */}
        <div className="mx-auto w-full max-w-xl text-center">
          <h2 className="text-[22px] font-bold sm:text-[27px]">{titulo}</h2>
          <p className={`mx-auto mt-2 line-clamp-3 text-[15.5px] xl:line-clamp-2 leading-snug text-tina-muted sm:text-[18px] ${estado === "escuchando" && parcial ? "italic text-tina-ink/80" : ""}`}>
            {subtitulo}
          </p>
          {escribiendo && (
            <form
              className="mx-auto mt-4 flex w-full items-center gap-2 rounded-full border border-tina-line bg-white p-1.5 pl-4 shadow-card"
              onSubmit={(e) => {
                e.preventDefault();
                void enviar(texto);
              }}
            >
              <input
                ref={inputRef}
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Escríbele a TINA…"
                className="min-w-0 flex-1 bg-transparent text-[15.5px] outline-none placeholder:text-tina-soft"
                aria-label="Mensaje para TINA"
                enterKeyHint="send"
              />
              <button
                type="submit"
                disabled={!texto.trim() || estado === "pensando"}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-tina-cyan to-tina-violet text-white disabled:opacity-40"
                aria-label="Enviar"
              >
                <Icon name="send" className="h-[18px] w-[18px]" />
              </button>
            </form>
          )}
        </div>

        {/* Controles */}
        <div className="mt-6 flex items-start justify-center gap-8 sm:gap-14 xl:mt-8 xl:gap-[72px]">
          <button onClick={alternarSilencio} className="group flex w-20 flex-col items-center gap-2 pt-3 sm:pt-6" aria-pressed={silenciado}>
            <span
              className={`flex h-[64px] w-[64px] items-center justify-center rounded-full border bg-white shadow-sm transition group-hover:shadow-md sm:h-[76px] sm:w-[76px] ${
                silenciado ? "border-tina-pink/50 text-tina-pink" : "border-tina-line text-tina-ink/70"
              }`}
            >
              <Icon name={silenciado ? "mic" : "micOff"} className="h-[22px] w-[22px]" />
            </span>
            <span className="text-[13.5px] text-tina-ink/70 sm:text-[15px]">{silenciado ? "Activar voz" : "Silenciar"}</span>
          </button>

          <button onClick={escuchar} className="group flex w-28 flex-col items-center gap-2" aria-pressed={estado === "escuchando"}>
            <span
              className={`relative flex h-[90px] w-[90px] items-center justify-center rounded-full border-[3px] bg-white p-[9px] shadow-[0_10px_30px_-8px_rgba(34,184,207,0.45)] transition sm:h-[104px] sm:w-[104px] ${
                estado === "escuchando" ? "border-tina-pink" : "border-tina-cyan"
              }`}
            >
              {estado === "escuchando" && <span className="tina-pulse absolute -inset-1 rounded-full border-2 border-tina-cyan/50" />}
              <TinaOrb ring={false} glow={false} stroke={10} />
            </span>
            <span className="text-[14px] font-bold text-tina-ink sm:text-[15px]">{estado === "escuchando" ? "Toca para enviar" : "Te escucho"}</span>
          </button>

          <button onClick={() => setEscribiendo((v) => !v)} className="group flex w-20 flex-col items-center gap-2 pt-3 sm:pt-6" aria-pressed={escribiendo}>
            <span
              className={`flex h-[64px] w-[64px] items-center justify-center rounded-full border bg-white shadow-sm transition group-hover:shadow-md sm:h-[76px] sm:w-[76px] ${
                escribiendo ? "border-tina-violet/50 text-tina-violet" : "border-tina-line text-tina-ink/70"
              }`}
            >
              <Icon name="keyboard" className="h-[22px] w-[22px]" />
            </span>
            <span className="text-[13.5px] text-tina-ink/70 sm:text-[15px]">Escribir</span>
          </button>
        </div>

        {aviso && (
          <div role="status" className="absolute inset-x-4 bottom-4 z-20 mx-auto max-w-md rounded-2xl bg-tina-ink px-4 py-3 text-center text-[14px] text-white shadow-lg">
            {aviso}
          </div>
        )}
      </section>

      {/* ---------------- Derecha: tarjetas ---------------- */}
      <div className="flex min-h-0 flex-col gap-4 xl:gap-6">
        <LiveChatCard mensajes={mensajes} pensando={estado === "pensando"} className="max-h-[420px] xl:max-h-[340px] xl:shrink" />
        <MoodCard reportes={reportes} className="shrink-0" />
        <PreparedCard tramites={tramites} correoEnviado={correoEnviado} onRevisarCorreo={() => setCorreoAbierto(true)} className="shrink-0 xl:flex-1" />
      </div>

      <EmailModal abierto={correoAbierto} enviado={correoEnviado} onCerrar={() => setCorreoAbierto(false)} onEnviar={enviarCorreo} />
    </div>
  );
}
