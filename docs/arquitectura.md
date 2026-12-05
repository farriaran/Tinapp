# Arquitectura TINAPP · Track Educación

> **Foco inicial: 100% niños y niñas con condición neurodivergente** (TEA, TDAH, etc.). Todo el diseño prioriza el reporte diario de conducta/regulación y la detección de crisis, con lenguaje respetuoso y sin estigmatizar.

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

## Proceso 3 · Informe diario y comunicación vía TINA
- **Familia**: uno o más apoderados (padre, madre u otro) en una misma familia. Pueden compartir una cuenta o tener cuentas separadas; ambos ven lo mismo de sus hijos.
- **Informe diario** (por estudiante, una vez al día): la profesora encargada registra conducta general, ánimo (1-5), si hubo crisis (nivel, qué pasó, gatillante, cómo se acompañó), logros y notas.
- TINA transforma el informe en un resumen claro y cálido para la familia y lo publica en su feed diario. Si hubo crisis MODERADA/ALTA, notifica de inmediato.
- Los apoderados entran a TINA, ven las novedades del día y pueden preguntar ("¿cómo almorzó?", "¿qué la desreguló?"); TINA responde con lo registrado o deriva a la profesora.
- **Perfil de apoyo** por estudiante (condición, PIE, gatillantes, estrategias, forma de comunicación) para que docentes y TINA tengan contexto.

### Privacidad
Datos de salud y de menores = datos sensibles. Acceso por rol y vínculo validado, auditoría de lecturas, consentimiento explícito de la familia. Revisar Ley 21.719 (protección de datos) y Ley 21.545 (Ley TEA).

## Comunicación vía TINA (detalle)
- Docente escribe un mensaje (individual o por curso) → TINA lo adapta (tono claro, resumen, traducción si aplica) → llega al apoderado.
- Apoderado pregunta a TINA → TINA responde con información del establecimiento (calendario, reglamento, notas/asistencia si hay permiso) o deriva al docente/encargado.
- Toda conversación queda auditada por establecimiento.

## Pendiente por definir
- Integraciones estatales (SIGE, Mineduc) y fuente de matrícula.
- Expansión a centros de salud (módulo futuro).
