# Arquitectura TINAPP · Track Educación

## Actores y jerarquía

```
SLEP (Servicio Local de Educación Pública)
 └── Escuela / Colegio (establecimiento, RBD)
      └── Encargado (director/a, UTP, convivencia)
           └── Docentes
                └── Cursos ── Estudiantes ── Apoderados (familias)
```

TINA se ubica entre docentes/establecimiento y apoderados.

## Proceso 1 · Alta de familia
1. Apoderado se registra (RUT, correo, teléfono).
2. Agrega a sus hijos (RUT estudiante, curso).
3. Match con el establecimiento: por RBD + RUT del estudiante contra la matrícula cargada por la escuela. Queda `PENDIENTE` hasta validación del encargado.
4. Al activarse la cuenta se crea la instancia **TINA** de la familia (contexto: hijos, cursos, establecimiento).

## Proceso 2 · Módulo establecimiento
- SLEP: ve y administra sus escuelas, reportes agregados.
- Escuela: carga matrícula, cursos y docentes; valida matches de apoderados.
- Encargado: gestiona docentes, comunicados institucionales, aprueba plantillas.
- Docente: ve sus cursos y se comunica con apoderados vía TINA.

## Proceso 3 · Comunicación vía TINA
- Docente escribe un mensaje (individual o por curso) → TINA lo adapta (tono claro, resumen, traducción si aplica) → llega al apoderado.
- Apoderado pregunta a TINA → TINA responde con información del establecimiento (calendario, reglamento, notas/asistencia si hay permiso) o deriva al docente/encargado.
- Toda conversación queda auditada por establecimiento.

## Pendiente por definir
- Tercer proceso exacto (¿es el de TINA o uno distinto?).
- Integraciones estatales (SIGE, Mineduc) y fuente de matrícula.
- Expansión a centros de salud (módulo futuro).
