# AGENTS.md - Portfolio Rafael Emilio Guzman

## Nombre del proyecto
Portfolio personal de Rafael Emilio Guzman (repo regf12.github.io).

## Raiz del proyecto
- Ruta: directorio de trabajo del repositorio (no se publica la ruta local del equipo).
- Fuente persistente: MEMORY.md (raiz, arbol, estado, decisiones y reglas de versionado).

## Descripcion
Sitio estatico de curriculum. Vistas en index.html y rafael-emilio-guzman/index.html; datos en assets/data-resume.json, declarado por decision humana como fuente unica de verdad del CV; estilos en css/ y scss/; scripts vanilla JS en js/; textos en locale/es.json y locale/en.json; imagenes en img/; apps de ejemplo en apps/; dos PDF de CV en docs/.

## Stack
- Verificado en package.json: JavaScript vanilla, Bootstrap 4 beta, jQuery 3, Popper.js 1, devicons y simple-line-icons. Sin framework JS.
- Herramientas: script serve (npx serve static -p 2000). El stack legado gulp 3 / browser-sync se retiro el 2026-12-29 por vulnerabilidades de dependencias.

## Restricciones
- Comunicaciones y registros en espanol, sin excepciones.
- Markdown ASCII puro en artefactos del framework (sin acentos ni enye).
- assets/data-resume.json es la fuente unica de verdad de los datos del CV.
- Alcance actual: optimizacion de la interfaz y generador local de CV ATS por vacante. El generador usa oferta pegada, modelo de la sesion de OpenCode y playwright-core con Edge local; sin claves ni red.
- Solo coordinator cierra tareas, escribe MEMORY.md y FINDINGS.md, y promueve invariantes.
- spec.md es la verdad funcional; el codigo se adapta a la spec.

## Preguntas abiertas
- Agrupacion de skills por area (front, back, design, BD, server, etc.): el humano pidio investigar la mejor opcion con pocos grupos. Sin decidir.
- Posicionamiento: usar "desarrollador de software full-stack" en lugar de "Full-stack developer" o "Forward Deployment AI Engineer". Pendiente de aplicar.
- Convenciones de Git (ramas, commits, tags y rama base): DESCONOCIDO - requiere confirmacion humana.
- Sincronizacion entre assets/data-resume.json y assets/data-resume.js: DESCONOCIDO - requiere confirmacion.

## Metodo SDD+ y ubicacion real
- Skill obligatoria sdd+, instalada en el directorio de skills de OpenCode (sdd+). Cada agente la invoca antes de actuar en cada turno.
- Comandos confirmados en la skill: /sdd-init, /sdd-spec, /sdd-plan, /sdd-implement, /sdd-validate, /sdd-status, /sdd-migrate, /sdd-version.
- No se inventan rutas, comandos, skills ni agentes.

## Mapa de artefactos
| Artefacto | Propietario | Uso |
|---|---|---|
| AGENTS.md | coordinator | Mapa operativo cargado en cada turno |
| MEMORY.md | coordinator | Raiz, arbol, estado, decisiones y reglas de Git |
| FINDINGS.md | coordinator | Recurrencias e invariantes promovidos |
| docs/constitution.md | coordinator | Invariantes vigentes |
| specs/README.md | coordinator | Convencion de specs y propiedad de archivos |
| scripts/cv/ | coordinator | Pipeline local de CV ATS: build, render, check |
| .opencode/agents/cv-ats.md | coordinator | Agente que orquesta el flujo de CV ATS |
| .opencode/commands/cv-ats.md | coordinator | Comando /cv-ats |
| specs/NNN-slug/spec.md | planner | Verdad funcional en formato EARS |
| specs/NNN-slug/plan.md | planner | Plan tecnico y contratos |
| specs/NNN-slug/tasks.md | planner | Grafo de tareas |
| specs/NNN-slug/tasks/Tn/* | planner, implementer, coordinator | Plan, microtareas y cambios por tarea |

## Responsabilidades
| Agente | Responsabilidad |
|---|---|
| coordinator | Orquesta, controla estados, registra hallazgos y autoriza transiciones |
| planner | Define requisitos EARS, contratos, tareas y criterios de aceptacion |
| implementer | Implementa una tarea dentro del alcance aprobado y registra cambios |
| reviewer | Revision estatica de contratos, alcance y calidad de tests |
| qa | Ejecuta el proyecto en dev y verifica comportamiento observable |
| supervisor | Comprueba integridad de artefactos y coordina auditorias |
| version-control | Gestiona ramas, commits y tags via Git local o GitHub segun configuracion (DESCONOCIDO); nunca publica ramas ni crea PR sin permiso humano; tampoco hace add, commit, push, tag, branch, reset ni revert sin permiso humano explicito para esa accion |
| improvement | Monitorea fallos del marco SDD+ y produce informes de mejora |
| initializer | Ejecuta el bootstrap una sola vez |

## Reglas globales
- Git de escritura prohibido sin permiso humano explicito: add, commit, push, tag, branch, reset y revert requieren autorizacion para esa accion. Commit y push son permisos separados. Solo lectura (status, diff, log) es libre.
- La raiz y el estado vigente estan en MEMORY.md; su lectura precede a cualquier otra exploracion.
- reviewer verifica estaticamente; qa verifica dinamicamente. reviewer va antes que qa.
- Depende de: declara aristas entre tareas dentro de la misma spec.
- Las versiones de dependencias tecnicas viven en manifiestos y configuracion, no en listas por tarea.
- DESCONOCIDO no equivale a aprobado y bloquea.
- Cada agente respeta su allowlist y la propiedad de escritura de cada artefacto.
- Ningun agente modifica una spec para justificar su implementacion.

## Politica de skills
- Antes de cada tarea, evaluar si hay skills relevantes y cargar sus instrucciones completas con el mecanismo que ofrezca OpenCode.
- Tener una skill instalada no significa que sus instrucciones esten cargadas; no afirmar que se uso sin evidencia.
- No cargar skills irrelevantes. Si una skill necesaria no puede descubrirse o leerse, informar de la limitacion.
- Una skill complementa al agente: no anula permisos, allowlist ni reglas SDD+.
- La skill sdd+ es obligatoria en todos los turnos. Su disponibilidad para cada agente depende de permisos; no se asume.

## Navegacion documental y Codebase Memory MCP
- Empezar por AGENTS.md y MEMORY.md; en tareas SDD+, seguir de spec.md a plan.md, tasks.md y registros de tarea.
- Leer el contenido de los documentos antes de decidir; conocer una ruta no equivale a conocer su contenido.
- No leer todos los Markdown indiscriminadamente; seguir referencias utiles.
- Para arquitectura, simbolos, llamadas o impacto, comprobar si Codebase Memory MCP esta disponible (en esta sesion: DESCONOCIDO), identificar el proyecto correcto y contrastar el grafo con el codigo fuente.
- No asumir que Markdown, specs o skills estan indexados. Si el indice falla, usar la fuente directa y reportar la limitacion.
- Conservar referencias de archivo, simbolo y linea; reutilizar hallazgos vigentes cuando sean verificables.
