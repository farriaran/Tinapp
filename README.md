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
| `POST /api/voz` | Voz de TINA: `{ texto }` → `audio/mpeg` generado con ElevenLabs. Sin clave responde `501`. `GET /api/voz` dice si ElevenLabs está configurado (`{ elevenlabs: boolean }`), sin exponer la clave. |

### Conversación

- **Escribir**: abre un campo de texto.
- **Te escucho**: dictado con Web Speech API (`es-CL`) si el navegador lo soporta (Chrome/Edge/Safari). Si no, abre el campo de texto.
- **Voz de TINA**: cada respuesta se reproduce con **ElevenLabs** (vía `/api/voz`, la clave queda en el servidor). Mientras suena, el orbe y las ondas se animan como "hablando". Si el servidor no tiene ElevenLabs configurado (`501`) o la llamada falla, TINA usa la voz del navegador (`speechSynthesis`, prefiriendo "Catalina" o una voz `es-CL`). El chip de arriba indica cuál se está usando: **Voz ElevenLabs** (punto verde) o **Voz Catalina · navegador** (punto ámbar).
- **Silenciar**: detiene el audio en curso y desactiva la voz hasta tocar "Activar voz".
- `/api/tina` llama a un LLM compatible con la API de OpenAI usando un *system prompt* de TINA (cálida, clara, sin estigmatizar) con el perfil de apoyo y el informe del día. **Sin `OPENAI_API_KEY` responde con un mock coherente.**

### Correr en local

```bash
npm install
cp .env.example .env.local   # opcional: agrega OPENAI_API_KEY y ELEVENLABS_*
npm run dev                  # http://localhost:3000
```

`npm run build && npm start` para probar la versión de producción.

Variables de entorno (todas opcionales):

| Variable | Uso |
| --- | --- |
| `OPENAI_API_KEY` | Clave del proveedor LLM. Sin ella, TINA usa respuestas mock. |
| `OPENAI_MODEL` | Modelo (por defecto `gpt-4o-mini`). |
| `OPENAI_BASE_URL` | URL base compatible OpenAI (por defecto `https://api.openai.com/v1`; sirve OpenRouter, Groq, etc.). |
| `ELEVENLABS_API_KEY` | Clave de ElevenLabs (*Developers → API Keys* en elevenlabs.io). Solo servidor: **no** le pongas prefijo `NEXT_PUBLIC_`. Sin ella, voz del navegador. |
| `ELEVENLABS_VOICE_ID` | ID de la voz (obligatorio junto a la clave). Cópialo en *Voices → (tu voz) → ID*, o lístalo con `GET https://api.elevenlabs.io/v1/voices`. Para español chileno, elige una voz de la Voice Library con acento latino/chileno y agrégala a "My Voices". |
| `ELEVENLABS_MODEL_ID` | Modelo TTS (por defecto `eleven_multilingual_v2`, buena calidad en español; `eleven_flash_v2_5` es más rápido y barato). |

### Desplegar en Vercel

1. En [vercel.com/new](https://vercel.com/new) importa el repo `farriaran/Tinapp`.
2. Framework: **Next.js** (se detecta solo). Sin cambios en build/output.
3. (Opcional) En *Settings → Environment Variables* agrega `OPENAI_API_KEY` y `OPENAI_MODEL`.
4. (Opcional, voz ElevenLabs) En el mismo lugar agrega `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` y, si quieres otro modelo, `ELEVENLABS_MODEL_ID`. Marca los entornos *Production* y *Preview*. Puedes marcar la clave como *Sensitive*.
5. Deploy. Cada push a `main` vuelve a desplegar. **Si agregas o cambias variables después, haz *Redeploy*** (Deployments → ⋯ → Redeploy): Vercel solo las lee al desplegar.

O con la CLI: `npx vercel` (preview) y `npx vercel --prod`. Las variables también se pueden cargar así:

```bash
npx vercel env add ELEVENLABS_API_KEY production
npx vercel env add ELEVENLABS_VOICE_ID production
npx vercel env add ELEVENLABS_MODEL_ID production   # opcional
```

Para verificar: abre `https://<tu-app>.vercel.app/api/voz` y debería responder `{"elevenlabs":true,...}`.

### Qué es mock en este MVP

- Familia, estudiante, perfil de apoyo, informes de la semana, correos, agenda y trámites: `lib/data.ts`.
- Informes nuevos de `/docente`: `localStorage` del navegador (no hay BD todavía; Prisma queda listo en `prisma/schema.prisma`).
- Envío del correo a la profesora y notificación inmediata a la familia: simulados en la interfaz.
- Respuestas de TINA sin `OPENAI_API_KEY`: reglas simples en `lib/tina.ts`.
- Voz sin `ELEVENLABS_API_KEY`: voz del navegador (Web Speech API).
- Sin autenticación ni roles todavía.

### Estructura

```
app/            rutas (App Router), /api/tina y /api/voz
components/     UI (orbe, ondas, tarjetas, navegación)
lib/data.ts     datos mock + tipos alineados a Prisma
lib/tina.ts     system prompt de TINA y respuestas mock
lib/reportes.ts persistencia local de informes (localStorage)
prisma/         modelo de datos (PostgreSQL)
docs/, modulos/ arquitectura y módulos del track
```

### Privacidad

Datos de salud y de menores = datos sensibles. Ver la sección de privacidad en `docs/arquitectura.md` (Ley 21.719 y Ley 21.545 / Ley TEA).
