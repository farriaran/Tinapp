# TINAPP

Plataforma modular para hackatones enfocada en **industrias olvidadas**. Cada módulo es presentable como un track independiente.

## Track 1: Educación pública (Chile)

**TINA** ("cuida a quien cuida") es un asistente basado en LLM que actúa como la línea comunicacional entre el establecimiento educacional y las familias. Foco inicial: **100% niños y niñas con condición neurodivergente** (TEA, TDAH, etc.). Enfoque: herramienta de solución estatal (SLEP / educación pública). Expansión futura: centros de salud.

## Procesos

1. **Familias** (`modulos/01-familias`): un apoderado (padre o madre) crea su cuenta, agrega a sus hijos estudiantes y se hace *match* con su escuela o colegio. Al crear la cuenta se instancia su TINA.
2. **Establecimientos** (`modulos/02-establecimientos`): administración de la información educacional con jerarquía **SLEP > Escuela > Encargado > Docentes**.
3. **TINA** (`modulos/03-tina`): informe diario de conducta y crisis por estudiante, que TINA resume para la familia; los apoderados (cuenta compartida o separada) entran a ver las novedades y preguntar.

Ver [`docs/arquitectura.md`](docs/arquitectura.md) y el modelo de datos en [`prisma/schema.prisma`](prisma/schema.prisma).

---

## MVP web

Next.js 15 (App Router) + TypeScript + Tailwind CSS. Corre **sin base de datos**: los datos de ejemplo están en [`lib/data.ts`](lib/data.ts), con tipos alineados al schema Prisma (`Familia`, `Estudiante`, `PerfilApoyo`, `ReporteDiario`, …).

### Rutas

| Ruta | Qué hay |
| --- | --- |
| `/` | **Hablar con TINA** (familia): orbe de voz, conversación en vivo, ánimo de la semana y "TINA preparó" (correo a la profesora, matrícula, credencial). |
| `/bitacora` | Feed de informes diarios: resumen de TINA, ánimo 1-5 y badge de crisis por nivel. Filtro "solo con crisis". |
| `/docente` | Formulario de la profesora para registrar el informe diario (campos de `ReporteDiario`). Se guarda en `localStorage` y aparece en `/bitacora` y en la pantalla de la familia. Crisis MODERADA/ALTA muestra el aviso de notificación inmediata. |
| `/animo` | Ánimo de la semana y perfil de apoyo (lo que ayuda / lo que desregula). |
| `/correos`, `/agenda`, `/tramites`, `/mas` | Pantallas de apoyo (contenido de ejemplo). |
| `POST /api/tina` | Conversación con TINA (`{ mensajes, reporte }`) o resumen de un informe (`{ modo: "resumen", reporte }`). |

### Conversación

- **Escribir**: abre un campo de texto.
- **Te escucho**: dictado con Web Speech API (`es-CL`) si el navegador lo soporta (Chrome/Edge/Safari). Si no, abre el campo de texto.
- **Silenciar**: apaga la voz de TINA (las respuestas se leen con `speechSynthesis`, prefiriendo la voz "Catalina" o una voz `es-CL`).
- `/api/tina` llama a un LLM compatible con la API de OpenAI usando un *system prompt* de TINA (cálida, clara, sin estigmatizar) con el perfil de apoyo y el informe del día. **Sin `OPENAI_API_KEY` responde con un mock coherente.**

### Correr en local

```bash
npm install
cp .env.example .env.local   # opcional: agrega OPENAI_API_KEY
npm run dev                  # http://localhost:3000
```

`npm run build && npm start` para probar la versión de producción.

Variables de entorno (todas opcionales):

| Variable | Uso |
| --- | --- |
| `OPENAI_API_KEY` | Clave del proveedor LLM. Sin ella, TINA usa respuestas mock. |
| `OPENAI_MODEL` | Modelo (por defecto `gpt-4o-mini`). |
| `OPENAI_BASE_URL` | URL base compatible OpenAI (por defecto `https://api.openai.com/v1`; sirve OpenRouter, Groq, etc.). |

### Desplegar en Vercel

1. En [vercel.com/new](https://vercel.com/new) importa el repo `farriaran/Tinapp`.
2. Framework: **Next.js** (se detecta solo). Sin cambios en build/output.
3. (Opcional) En *Settings → Environment Variables* agrega `OPENAI_API_KEY` y `OPENAI_MODEL`.
4. Deploy. Cada push a `main` vuelve a desplegar.

O con la CLI: `npx vercel` (preview) y `npx vercel --prod`.

### Qué es mock en este MVP

- Familia, estudiante, perfil de apoyo, informes de la semana, correos, agenda y trámites: `lib/data.ts`.
- Informes nuevos de `/docente`: `localStorage` del navegador (no hay BD todavía; Prisma queda listo en `prisma/schema.prisma`).
- Envío del correo a la profesora y notificación inmediata a la familia: simulados en la interfaz.
- Respuestas de TINA sin `OPENAI_API_KEY`: reglas simples en `lib/tina.ts`.
- Sin autenticación ni roles todavía.

### Estructura

```
app/            rutas (App Router) y /api/tina
components/     UI (orbe, ondas, tarjetas, navegación)
lib/data.ts     datos mock + tipos alineados a Prisma
lib/tina.ts     system prompt de TINA y respuestas mock
lib/reportes.ts persistencia local de informes (localStorage)
prisma/         modelo de datos (PostgreSQL)
docs/, modulos/ arquitectura y módulos del track
```

### Privacidad

Datos de salud y de menores = datos sensibles. Ver la sección de privacidad en `docs/arquitectura.md` (Ley 21.719 y Ley 21.545 / Ley TEA).
