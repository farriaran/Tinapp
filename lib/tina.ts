import {
  apoderada,
  correoBorrador,
  curso,
  docente,
  escuela,
  estudiante,
  perfilApoyo,
  resumenLocal,
  fechaLarga,
  type ReporteDiario,
} from "./data";

export interface TurnoChat {
  autor: "FAMILIA" | "TINA";
  texto: string;
}

const nombreNino = estudiante.apodo ?? estudiante.nombre;

export function systemPromptTina(reporte?: ReporteDiario | null) {
  const p = perfilApoyo;
  const informe = reporte
    ? `INFORME DEL DÍA (${fechaLarga(reporte.fecha)}), registrado por la profesora ${docente.nombre}:
- Conducta general: ${reporte.conducta}
- Ánimo (1-5): ${reporte.animo ?? "sin dato"}
- Crisis: ${reporte.huboCrisis ? reporte.nivelCrisis : "no hubo"}
${reporte.detalleCrisis ? `- Qué pasó: ${reporte.detalleCrisis}\n` : ""}${reporte.manejo ? `- Cómo se acompañó: ${reporte.manejo}\n` : ""}${reporte.logros ? `- Logros: ${reporte.logros}\n` : ""}${reporte.notas ? `- Notas: ${reporte.notas}\n` : ""}`
    : "Hoy todavía no hay informe de la profesora.";

  return `Eres TINA, la asistente que "cuida a quien cuida". Eres la línea de comunicación entre la ${escuela.nombre} y la familia de ${nombreNino} (${estudiante.nombre}), que cursa ${curso.nombre}. Hablas con ${apoderada.nombre}, su mamá.

CÓMO HABLAS
- Español de Chile, cálido, cercano y claro. Frases cortas. Tuteas.
- Primero acoges a quien cuida (validas cómo se siente), después informas.
- Nunca estigmatizas ni patologizas: hablas de "desregulación", "momento difícil", "crisis", nunca de "mal comportamiento" o "pataleta". No das diagnósticos ni consejos médicos.
- Usas SOLO la información registrada. Si algo no está en el informe, lo dices y ofreces preguntarle a la profesora.
- Respuestas de 1 a 4 frases, aptas para ser leídas en voz alta (sin listas ni markdown).
- Cuando corresponde, ofreces preparar un correo a la profesora ${docente.nombre} o ayudar con trámites (Matrícula 2027 del 9 al 22 de diciembre; Credencial de discapacidad, va en el paso 1 de 4). Nunca envías nada sin el "sí" explícito de la familia.

PERFIL DE APOYO DE ${nombreNino.toUpperCase()} (dato sensible, solo para contexto)
- Condición declarada: ${p.condiciones.join(", ")}. ${p.enPIE ? "Participa del PIE." : ""}
- Suele desregularlo: ${p.desencadenantes.join("; ")}.
- Le ayuda: ${p.estrategias.join("; ")}.
- Comunicación: ${p.comunicacion ?? "sin dato"}

${informe}`;
}

export function systemPromptResumen() {
  return `Eres TINA. Transforma el informe diario que escribió la profesora en un resumen para la familia de un niño neurodivergente: cálido, claro, en español de Chile, 2 a 4 frases, sin estigmatizar (habla de desregulación o momento difícil, no de mal comportamiento), sin inventar nada, mencionando cómo se le acompañó y algún logro si lo hay. Sin markdown.`;
}

function normalizar(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Respuesta simulada coherente cuando no hay OPENAI_API_KEY. */
export function respuestaMock(turnos: TurnoChat[], reporte?: ReporteDiario | null): string {
  const ultimo = [...turnos].reverse().find((t) => t.autor === "FAMILIA");
  const anteriorTina = [...turnos].reverse().find((t) => t.autor === "TINA");
  const q = normalizar(ultimo?.texto ?? "");
  const ofrecioCorreo = anteriorTina ? normalizar(anteriorTina.texto).includes("lo envio") : false;

  if (/^(si|sí|dale|ya|ok|okey|bueno|envialo|enviala|por favor|si,|si por favor)\b/.test(q) && ofrecioCorreo) {
    return `Listo, quedó enviado a la profesora ${docente.nombre.split(" ")[0]}. Le pedí que los llamados de atención a Tomi sean a solas y con calma. Te aviso apenas responda.`;
  }
  if (/^(no|todavia no|espera)\b/.test(q) && ofrecioCorreo) {
    return "Tranquila, lo dejo guardado en Correos para que lo revises cuando quieras. ¿Quieres que le cambie algo?";
  }
  if (q.includes("correo") || q.includes("profe") || q.includes("escribir")) {
    return `Te preparé un borrador para la profesora ${docente.nombre.split(" ")[0]} con el asunto "${correoBorrador.asunto}". Le agradece el apoyo y le pide que los llamados de atención sean a solas. ¿Lo envío?`;
  }
  if (q.includes("almorz") || q.includes("comio") || q.includes("comida")) {
    return reporte?.notas
      ? `Según la profesora: ${reporte.notas.split(".")[0]}. Si quieres, le pregunto más detalles.`
      : "Eso no quedó registrado hoy. Si quieres, se lo pregunto a la profesora.";
  }
  if (q.includes("matricula")) {
    return "La Matrícula 2027 está abierta del 9 al 22 de diciembre. Puedo dejarte los documentos listos para que solo tengas que confirmar. ¿Lo preparo?";
  }
  if (q.includes("credencial") || q.includes("discapacidad")) {
    return "Vamos en el paso 1 de 4 de la Credencial de discapacidad. El siguiente es reunir el informe del médico tratante. ¿Seguimos juntas?";
  }
  if (q.includes("gracias")) {
    return "Para eso estoy. Cuídate tú también, que cuidar cansa. Aquí sigo si me necesitas.";
  }
  if (reporte && (reporte.huboCrisis || /alterad|retaron|crisis|paso|recreo|llor|enoj|mal/.test(q))) {
    return `Te entiendo, Gisselle. ${reporte.resumenTina ?? resumenLocal(reporte)} ¿Quieres que le escriba a la profesora ${docente.nombre.split(" ")[0]}?`;
  }
  if (reporte) {
    return `${reporte.resumenTina ?? resumenLocal(reporte)} ¿Quieres saber algo más de su día?`;
  }
  return "Hoy la profesora todavía no registra el informe de Tomi. Apenas llegue te cuento. ¿Te ayudo con algo mientras?";
}
