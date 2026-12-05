# TINAPP

Plataforma modular para hackatones enfocada en **industrias olvidadas**. Cada módulo es presentable como un track independiente.

## Track 1: Educación pública (Chile)

**TINA** es un asistente basado en LLM que actúa como la línea comunicacional entre el establecimiento educacional y las familias. Enfoque inicial: herramienta de solución estatal (SLEP / educación pública). Expansión futura: centros de salud.

## Procesos

1. **Familias** (`modulos/01-familias`): un apoderado (padre o madre) crea su cuenta, agrega a sus hijos estudiantes y se hace *match* con su escuela o colegio. Al crear la cuenta se instancia su TINA.
2. **Establecimientos** (`modulos/02-establecimientos`): administración de la información educacional con jerarquía **SLEP > Escuela > Encargado > Docentes**.
3. **TINA** (`modulos/03-tina`): informe diario de conducta y crisis por estudiante, que TINA resume para la familia; los apoderados (cuenta compartida o separada) entran a ver las novedades y preguntar.

> Foco inicial: niños y niñas con condición neurodivergente.

Ver [`docs/arquitectura.md`](docs/arquitectura.md) y el modelo de datos en [`prisma/schema.prisma`](prisma/schema.prisma).

## Stack propuesto
- Web: Next.js (TypeScript)
- Datos: PostgreSQL + Prisma
- TINA: API de LLM con prompts por rol y contexto del establecimiento
