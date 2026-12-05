// Datos mock del MVP. Los tipos siguen el modelo de prisma/schema.prisma
// (fechas como string ISO para poder serializarlas en el cliente).
// Cuando exista base de datos, estas constantes se reemplazan por consultas Prisma.

export type Rol = "SLEP_ADMIN" | "ESCUELA_ADMIN" | "ENCARGADO" | "DOCENTE" | "APODERADO";
export type EstadoMatch = "PENDIENTE" | "VALIDADO" | "RECHAZADO";
export type NivelCrisis = "NINGUNA" | "LEVE" | "MODERADA" | "ALTA";

export interface Escuela {
  id: string;
  rbd: string;
  nombre: string;
  slepId: string;
}

export interface Curso {
  id: string;
  nombre: string;
  escuelaId: string;
}

export interface Usuario {
  id: string;
  rut: string;
  nombre: string;
  email: string;
  telefono?: string | null;
  rol: Rol;
  escuelaId?: string | null;
  familiaId?: string | null;
}

export interface Familia {
  id: string;
  nombre?: string | null;
  apoderadoIds: string[]; // relación Familia.apoderados
}

export interface Estudiante {
  id: string;
  rut: string;
  nombre: string;
  cursoId: string;
  /** Solo UI: cómo lo llama la familia. No está en el schema. */
  apodo?: string;
}

export interface Vinculo {
  id: string;
  apoderadoId: string;
  estudianteId: string;
  estado: EstadoMatch;
}

export interface PerfilApoyo {
  id: string;
  estudianteId: string;
  condiciones: string[];
  enPIE: boolean;
  desencadenantes: string[];
  estrategias: string[];
  comunicacion?: string | null;
  actualizadoEn: string;
}

export interface ReporteDiario {
  id: string;
  estudianteId: string;
  autorId: string;
  fecha: string; // YYYY-MM-DD (@db.Date)
  conducta: string;
  animo?: number | null; // 1-5
  huboCrisis: boolean;
  nivelCrisis: NivelCrisis;
  detalleCrisis?: string | null;
  manejo?: string | null;
  logros?: string | null;
  notas?: string | null;
  resumenTina?: string | null;
  creadoEn: string;
  /** Solo UI: actividad destacada del día (no está en el schema). */
  actividad?: string;
}

export interface Mensaje {
  id: string;
  autor: "FAMILIA" | "TINA";
  nombre: string;
  texto: string;
  hora: string; // HH:mm
}

export interface Tramite {
  id: string;
  titulo: string;
  detalle: string;
  accion: string;
  tono: "rosa" | "cian";
  icono: "correo" | "mochila" | "credencial";
  href: string;
}

// ---------------------------------------------------------------------------

export const escuela: Escuela = {
  id: "esc_aromos",
  rbd: "1234-5",
  nombre: "Escuela Los Aromos",
  slepId: "slep_valparaiso",
};

export const curso: Curso = { id: "cur_3a", nombre: "3° básico", escuelaId: escuela.id };

export const docente: Usuario = {
  id: "usr_carolina",
  rut: "15.432.876-1",
  nombre: "Carolina Muñoz",
  email: "carolina.munoz@losaromos.cl",
  rol: "DOCENTE",
  escuelaId: escuela.id,
};

export const apoderada: Usuario = {
  id: "usr_gisselle",
  rut: "17.654.321-K",
  nombre: "Gisselle",
  email: "gisselle@ejemplo.cl",
  rol: "APODERADO",
  familiaId: "fam_1",
};

export const familia: Familia = { id: "fam_1", nombre: "Familia de Tomi", apoderadoIds: [apoderada.id] };

export const estudiante: Estudiante = {
  id: "est_tomi",
  rut: "25.123.456-7",
  nombre: "Tomás",
  apodo: "Tomi",
  cursoId: curso.id,
};

export const vinculo: Vinculo = {
  id: "vin_1",
  apoderadoId: apoderada.id,
  estudianteId: estudiante.id,
  estado: "VALIDADO",
};

export const perfilApoyo: PerfilApoyo = {
  id: "pa_tomi",
  estudianteId: estudiante.id,
  condiciones: ["TEA nivel 1"],
  enPIE: true,
  desencadenantes: ["ruidos fuertes", "cambios de rutina sin aviso", "sentirse expuesto frente al grupo"],
  estrategias: ["anticipar con calendario visual", "rincón de calma con audífonos", "pausas de movimiento", "hablarle a solas y con calma"],
  comunicacion: "Verbal; le ayudan los apoyos visuales y las instrucciones cortas.",
  actualizadoEn: "2026-11-02T12:00:00.000Z",
};

/** Fecha "de hoy" en la demo. */
export const HOY = "2026-11-24";

export const reportesMock: ReporteDiario[] = [
  {
    id: "rep_24",
    estudianteId: estudiante.id,
    autorId: docente.id,
    fecha: "2026-11-24",
    actividad: "Recreo",
    conducta:
      "Mañana tranquila en lenguaje. En el segundo recreo tuvo un conflicto con compañeros por un juego y un inspector le llamó la atención frente al grupo.",
    animo: 1,
    huboCrisis: true,
    nivelCrisis: "MODERADA",
    detalleCrisis:
      "Tras el llamado de atención se desreguló: lloró, gritó y se escondió bajo la mesa unos 15 minutos. Gatillante: sentirse expuesto frente al grupo.",
    manejo:
      "Lo acompañé al rincón de calma con audífonos, respiramos juntos y volvió a la sala después del almuerzo.",
    logros: "Pudo contar con palabras lo que sintió cuando ya estaba más tranquilo.",
    notas: "Almorzó la mitad. Conversaré con inspectoría para que los llamados de atención sean a solas.",
    resumenTina:
      "Hoy fue un día pesado para Tomi. En el recreo lo retaron frente a sus compañeros y se desreguló un rato. La profesora Carolina lo acompañó al rincón de calma y volvió más tranquilo a la sala. Algo lindo: después pudo poner en palabras lo que sintió.",
    creadoEn: "2026-11-24T16:10:00.000Z",
  },
  {
    id: "rep_23",
    estudianteId: estudiante.id,
    autorId: docente.id,
    fecha: "2026-11-23",
    actividad: "Taller PIE",
    conducta: "Buen día. Participó en el taller PIE de habilidades sociales y trabajó en parejas.",
    animo: 4,
    huboCrisis: false,
    nivelCrisis: "NINGUNA",
    logros: "Esperó su turno en el juego de mesa del taller sin ayuda.",
    notas: "Almorzó todo.",
    resumenTina:
      "¡Buen lunes! Tomi disfrutó el taller PIE, trabajó en pareja y esperó su turno solito en el juego de mesa. Almorzó todo.",
    creadoEn: "2026-11-23T16:00:00.000Z",
  },
  {
    id: "rep_20",
    estudianteId: estudiante.id,
    autorId: docente.id,
    fecha: "2026-11-20",
    actividad: "Prueba",
    conducta: "Prueba de matemáticas. Estuvo inquieto al inicio, se movió mucho en la silla.",
    animo: 3,
    huboCrisis: true,
    nivelCrisis: "LEVE",
    detalleCrisis: "Se frustró con un ejercicio y rompió la hoja. Duró pocos minutos.",
    manejo: "Pausa de movimiento de 5 minutos y le di la prueba en partes más cortas.",
    logros: "Terminó la prueba completa.",
    resumenTina:
      "Día de prueba: a Tomi le costó partir y tuvo un momento de frustración breve. Con una pausa de movimiento y la prueba en partes más cortas, logró terminarla completa.",
    creadoEn: "2026-11-20T16:05:00.000Z",
  },
  {
    id: "rep_19",
    estudianteId: estudiante.id,
    autorId: docente.id,
    fecha: "2026-11-19",
    actividad: "Ed. física",
    conducta: "Muy contento en educación física. Buena disposición todo el día.",
    animo: 4,
    huboCrisis: false,
    nivelCrisis: "NINGUNA",
    logros: "Ayudó a ordenar los materiales de educación física.",
    resumenTina:
      "Tomi tuvo un día muy alegre. En educación física se lució y además ayudó a ordenar los materiales.",
    creadoEn: "2026-11-19T16:00:00.000Z",
  },
  {
    id: "rep_18",
    estudianteId: estudiante.id,
    autorId: docente.id,
    fecha: "2026-11-18",
    actividad: "Tarea",
    conducta: "Día tranquilo. Presentó su tarea de ciencias frente al curso con apoyo visual.",
    animo: 5,
    huboCrisis: false,
    nivelCrisis: "NINGUNA",
    logros: "Expuso su tarea frente al curso por primera vez.",
    resumenTina:
      "¡Gran día! Tomi presentó su tarea de ciencias frente al curso por primera vez, usando sus apoyos visuales. Estaba feliz.",
    creadoEn: "2026-11-18T16:00:00.000Z",
  },
];

export const mensajesIniciales: Mensaje[] = [
  { id: "m1", autor: "FAMILIA", nombre: "Gisselle", texto: "Llegó muy alterado, lo retaron en el recreo.", hora: "10:42" },
  {
    id: "m2",
    autor: "TINA",
    nombre: "TINA",
    texto: "Te entiendo, fue un día pesado. Te dejé un correo para la profesora Carolina. ¿Lo envío?",
    hora: "10:42",
  },
];

export const tramites: Tramite[] = [
  { id: "t1", titulo: "Correo a Prof. Carolina", detalle: "Esperando tu sí", accion: "Revisar", tono: "rosa", icono: "correo", href: "/correos" },
  { id: "t2", titulo: "Matrícula 2027", detalle: "9 al 22 de diciembre", accion: "Preparar", tono: "cian", icono: "mochila", href: "/tramites" },
  { id: "t3", titulo: "Credencial discapacidad", detalle: "Paso 1 de 4", accion: "Seguir", tono: "cian", icono: "credencial", href: "/tramites" },
];

export const correoBorrador = {
  para: `${docente.nombre} <${docente.email}>`,
  asunto: "Sobre lo que pasó hoy con Tomi en el recreo",
  cuerpo: `Hola, profesora Carolina:

Gracias por acompañar a Tomi hoy en el rincón de calma. Llegó a la casa muy alterado y nos contó que lo retaron frente a sus compañeros en el recreo.

Como sabe, sentirse expuesto frente al grupo es algo que lo desregula. ¿Podríamos acordar que, cuando haya que llamarle la atención, se haga a solas y con calma? Así también se lo podemos pedir a inspectoría.

Quedo atenta por si podemos conversar esta semana.

Un abrazo,
Gisselle, mamá de Tomi`,
};

export const NIVEL_CRISIS_INFO: Record<NivelCrisis, { etiqueta: string; clase: string }> = {
  NINGUNA: { etiqueta: "Sin crisis", clase: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  LEVE: { etiqueta: "Crisis leve", clase: "bg-amber-50 text-amber-700 ring-amber-200" },
  MODERADA: { etiqueta: "Crisis moderada", clase: "bg-orange-50 text-orange-700 ring-orange-200" },
  ALTA: { etiqueta: "Crisis alta", clase: "bg-rose-50 text-rose-700 ring-rose-200" },
};

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function partes(fecha: string) {
  const [y, m, d] = fecha.split("-").map(Number);
  return { date: new Date(Date.UTC(y, m - 1, d)), y, m, d };
}

/** "Martes 24 de noviembre" */
export function fechaLarga(fecha: string) {
  const { date, m, d } = partes(fecha);
  const dia = DIAS[date.getUTCDay()];
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)} ${d} de ${MESES[m - 1]}`;
}

/** "24 nov" */
export function fechaCorta(fecha: string) {
  const { m, d } = partes(fecha);
  return `${d} ${MESES_CORTOS[m - 1]}`;
}

/** Resumen cálido local (respaldo si no hay LLM). */
export function resumenLocal(r: Pick<ReporteDiario, "conducta" | "animo" | "nivelCrisis" | "manejo" | "logros">, nombre = "Tomi") {
  const partesTexto: string[] = [];
  const animo = r.animo ?? 3;
  if (r.nivelCrisis === "NINGUNA") {
    partesTexto.push(animo >= 4 ? `${nombre} tuvo un buen día.` : `${nombre} tuvo un día tranquilo.`);
  } else if (r.nivelCrisis === "LEVE") {
    partesTexto.push(`${nombre} tuvo un momento difícil, breve, y logró regularse.`);
  } else {
    partesTexto.push(`Hoy fue un día pesado para ${nombre}: tuvo una crisis ${r.nivelCrisis === "ALTA" ? "intensa" : "moderada"}.`);
  }
  if (r.conducta) partesTexto.push(r.conducta.trim());
  if (r.manejo) partesTexto.push(`Cómo lo acompañaron: ${r.manejo.trim()}`);
  if (r.logros) partesTexto.push(`Algo lindo: ${r.logros.trim()}`);
  return partesTexto.join(" ");
}
