# Hallazgos globales - Portfolio Rafael Emilio Guzman

> Registro global de recurrencias. coordinator mantiene este archivo.
> Los agentes devuelven hallazgos estructurados; solo coordinator
> los registra.

## Indice de recurrencias
| recurrence_id | Patron | Ocurrencias | Specs | Estado |
|---|---|---|---|---|
| backup-inicializer-permiso-denegado | No se puede crear copia de seguridad del AGENTS.md previo por permiso denegado en skills/sdd+/backups/ | 1 | null | ABIERTO |
| posicionamiento-vs-cargo-historico | Texto de posicionamiento anterior interpretado como cargo historico en claves de experiencia | 1 | 001 | ABIERTO |
| shell-pwsh-access-denied | El shell pwsh no puede spawnear (Access is denied), impide comandos y validacion de sintaxis | 2 | 001 | PROMOVIDO a INV-03 (2 observaciones confirmatorias T1 y T2; la de QA no reproducia y no conto) |
| explorer-fallback-no-existe | La politica de exploracion prescribe un subagente explorer inexistente y prohibido para implementer | 1 | 001 | ABIERTO |
| sdd-implement-estado-inprogress-vs-skill | sdd-implement.md mantiene IN_PROGRESS hasta reviewer/qa, en contradiccion con la maquina de estados de la skill | 1 | 001 | ABIERTO |
| tabla-asignacion-vs-titulo-de-dato | La tabla de asignacion de la spec omite comas en un titulo que el dato conserva; la implementacion sigue el dato | 1 | 001 | ABIERTO |
| reviewer-veredictos-lectura-todos-vs-solo-propios | agent/reviewer.md se contradice sobre lectura de veredictos: linea 33 autoriza todos, linea 132 y skill exigen solo propios | 3 | 001 | PROMOVIDO a INV-04 (T1, T3 y T4; 3a manifestacion tras la promocion, no re-promueve; corregir agent/reviewer.md:33 requiere autorizacion humana) |
| hallazgo-tipo-fuera-de-enum | FINDINGS.md registro un hallazgo con tipo "inconsistencia", fuera del enum unificado de la skill | 1 | 001 | CERRADO (reclasificado) |
| qa-mcp-instruccion-contradictoria | agent/qa.md se contradice sobre uso de MCP directo entre lineas 102-103 y 109/117-120 | 1 | 001 | ABIERTO |
| mt-invocacion-unica-vs-un-por-mt | Las 5 MT se ejecutaron en una invocacion (T2 y T4), frente a la cadencia de una MT por invocacion | 2 | 001 | PROMOVIDO a INV-05 (T2 y T4; corregir agent/implementer.md:228/:240 y command/sdd-implement.md:63 requiere autorizacion humana) |
| implementer-veredicto-MT-ausente | El implementer declaro una MT completada pero no escribio su veredicto fisico implementer-MTn.md | 2 | 001, 002 | PROMOVIDO a INV-06 (001/T3 y 002/T1 ambos resueltos en reintento 1) |
| skills-images-not-rendering | Las imagenes/iconos de las habilidades no se ven en la vista real (reporte humano, "desde hace rato") | 1 | 001 | CORREGIDO en T4: renderer pasa de 0 a 81 <img> en el DOM real; recurrencia no incrementada |
| qa-mt1-linea-base-no-verificable | El criterio QA de MT-1 exige abrir la vista antigua, ya desaparecida tras MT-2..MT-4; MT-1 quedo DESCONOCIDO frente al APROBADO global | 1 | 001 | RESUELTO: QA reevaluo MT-1 a APROBADO con registro historico (changes.md:9-20) + estado actual en vivo; criterio no alterado |
| referencia_destino_aviso_imagenes | changes.md de T3 aun atribuye el aviso de imagenes a la spec 002, cuando la verdad vigente lo ubica en T4 de la spec 001 | 1 | 001 | ABIERTO (baja, no bloquea; umbral 2 no alcanzado) |
| devicon-cdn-no-responde-entorno-pruebas | Las 81 imagenes de skills quedan stillPending porque el CDN de devicon no responde en el entorno de pruebas | 1 | 001 | ABIERTO (baja, entorno/red; no bloquea T4: CA-21 evalua el atributo alt generado) |
| supervisor-auditoria-M-sin-excepcion-toca-ninguno | agent/supervisor.md:431-437 exige 3 veredictos por nivel sin excepcion, pero T5 (Toca: -) no emite veredictos de ejecucion | 1 | 001 | ABIERTO (baja, inconsistencia de instruccion no de ejecucion; corregir agent/supervisor.md requiere autorizacion humana) |
| codebase-memory-mcp-no-disponible | Codebase Memory MCP no disponible; no se pudo consultar el grafo del proyecto | 1 | 002 | ABIERTO (baja, entorno; lectura directa aplicada, limitacion reportada) |
| browser-desconectado | Browser de escritorio desconectado; no se pudo verificar en vivo la URL alternativa del icono AWS durante la planificacion | 1 | 002 | ABIERTO (media, entorno; QA debe verificar en vivo con navegador conectado) |
| devicons-hoja-no-enlazada | El HTML original no enlaza devicons.min.css, por lo que la clase devicons-aws no tendria fuente sin el cambio planificado | 1 | 002 | ABIERTO (media, dependencia; ya cubierto por T3 MT-3 en el plan) |
| cobertura_rf_t4_enunciado_vs_spec | El enunciado de ejecucion atribuye RF-13 a T4, pero los registros lo asignan a T3 y T5 (a T4 le corresponden RF-11, RF-14 y RF-17) | 1 | 002 | ABIERTO (baja, error de redaccion del enunciado del coordinator; no altera la spec ni la cobertura real) |
| cv-ats-aprobacion-diagnostico-sin-puerta | cv.json de Azkait quedo aprobado para render de diagnostico sin OK humano de contenido | 1 | 003 | CORREGIDO (restaurado a aprobado=false) |
| cv-ats-ref-rol-ambiguo | resolveExperienciaRef resolvia por rol repetido y podia seleccionar otra empresa | 1 | 003 | CORREGIDO (rol solo si es unico) |
| cv-ats-campos-propuestos-manuales | campos_propuestos se escribia a mano y contaba bullets no usados | 1 | 003 | CORREGIDO (calculado desde cv.json) |
| cv-ats-fechas-no-localizadas | Meses en ingles aparecian en CV en espanol y check solo contaba meses ingleses | 1 | 003 | CORREGIDO (formatDateParts y check por idioma) |
| cv-ats-certificado-desplaza-pagina | URLs largas de certificates empujaban la ultima educacion a la pagina 2 | 1 | 003 | CORREGIDO (omitidas al imprimir) |
| cv-ats-slug-inconsistente | build usaba slugify pero render/check conservaban mayusculas y longitud distinta | 1 | 003 | CORREGIDO (slugify compartido) |
| cv-ats-cobertura-falso-positivo | check/build marcaban 16/16 al heredar sinonimos de todas las keywords y comparar subcadenas | 1 | 003, 016 | CORREGIDO (variantes por keyword y `matches` por palabra/frase) |
| cv-ats-skills-relleno | El CV incluia 43 skills, muchas sin relacion con la oferta, por rellenar hasta 35 | 1 | 016 | CORREGIDO (solo relevantes, minimo 12) |
| cv-ats-orden-experiencias | El orden por relevancia ponia una experiencia sin fecha primero y la mas reciente segunda | 1 | 016 | CORREGIDO (cronologico inverso por defecto; sin fecha al final) |
| cv-ats-titular-sin-evidencia | Titular y resumen nombraban TypeScript, Next.js, PostgreSQL o Docker sin mencion en los logros | 1 | 016 | MITIGADO (build lo registra en gaps; el agente debe retirarlo o evidenciarlo) |
| cv-ats-coverage-build-vs-check | build y check calculaban cobertura distinta (6/10 vs 7/10) por contar etiquetas, contacto y sinonimos heredados | 1 | 016, 019 | CORREGIDO (mismo contenido y coincidencia exacta) |
| cv-ats-browser-preview-inexistente | El agente referenciaba `browser.preview`, herramienta que no existe en V2 | 1 | 015, 019 | CORREGIDO (herramienta de navegador generica + enlace) |
| cv-ats-areas-sin-validar | Un typo en `areas_incluidas` podia dejar el CV sin skills sin avisar | 1 | 019 | CORREGIDO (fail-fast con valores permitidos) |
| cv-ats-keywords-duplicadas | Una keyword repetida en must_haves y keywords inflaba el denominador de cobertura | 1 | 019 | CORREGIDO (dedupe normalizado) |
| skills-count-drift-vs-spec-002 | El conteo real de skills en assets/data-resume.json (104) ya superaba el esperado por la spec 002 (91) y sube a 112 con la spec 006; T7 audita contra 91 | 1 | 002, 006 | ABIERTO (media, afecta a T7 de la 002; no mutar la spec, requiere decision humana) |
| skill-type-array-vs-spec-002-T5 | La spec 002 T5 (render de 7 grupos) sigue PENDING y su plan asume un `type` escalar; el dato ya usa `type` y `area` como arrays | 1 | 002, 012 | ABIERTO (media, afecta a T5; no mutar la spec; js/resume.js ya recorre arrays) |

## Detalle de hallazgos
| Fecha | Spec | Tarea | Origen | Tipo | Severidad | Evidencia |
|---|---|---|---|---|---|---|
| 2026-11-20 | null | null | initializer | permiso_inadecuado | media | Permission denied: edit para skills/sdd+/backups/backup-2026-11-20/AGENTS.md y E:/Development/Personal/.opencode/skills/sdd+/backups/backup-2026-11-20/AGENTS.md |
| 2026-11-20 | 001 | null | planner | cobertura | media | locale/es.json:28, locale/en.json:29; spec.md RF-09/Q2 |
| 2026-11-20 | 001 | T1 | implementer | entorno | media | failed to spawn C:\Users\regf1\AppData\Local\Microsoft\WindowsApps\pwsh.exe: Access is denied (os error 5) |
| 2026-11-20 | 001 | T1 | improvement | inconsistencia_agente_skill | media | agent/implementer.md:41-43 prescribe explorer; :61 lo prohibe; no existe agent/explorer.md; changes.md:7-8,19-20 |
| 2026-11-20 | 001 | T1 | improvement | inconsistencia_agente_skill | baja | command/sdd-implement.md:99 vs skills/sdd+/SKILL.md flujo paso 4 y maquina de estados |
| 2026-11-20 | 001 | T1 | reviewer | inconsistencia_agente_skill | baja | spec.md:248 vs assets/data-resume.json:470; changes.md:51-52 |
| 2026-11-20 | 001 | T1 | improvement | inconsistencia_agente_skill | baja | agent/reviewer.md:33 vs :132; skills/sdd+/SKILL.md tabla nueve agentes; reviewer-T1.md:6 |
| 2026-11-20 | 001 | T3 | improvement | inconsistencia_agente_skill | baja | reviewer-T3.md:6 afirma presencia de 6 veredictos implementer (incluido MT5); comprobacion de integridad ajena prohibida por skill regla 2; agent/reviewer.md:33 vs :132 y :47 |
| 2026-11-20 | 001 | T4 | improvement | inconsistencia_agente_skill | media | RESUELTO en reintento 1: reviewer-T4.md:5-6 reescrito sin veredictos ajenos, APROBADO y CA-11/14/15/21 intactos; 3a manifestacion de INV-04 (no re-promueve) |
| 2026-11-20 | 001 | T1 | improvement | inconsistencia_agente_skill | baja | FINDINGS.md:25 tipo "inconsistencia" fuera del enum de la skill |
| 2026-11-20 | 001 | T1 | qa | entorno | baja | QA_SHELL_PROBE_OK; node EXITCODE=0; no se reproduce Access is denied |
| 2026-11-20 | 001 | T1 | improvement | inconsistencia_agente_skill | media | agent/qa.md:102-103 vs :109 y :117-120; veredictos qa-T1.md:18,25 |
| 2026-11-20 | 001 | T2 | implementer | entorno | baja | failed to spawn pwsh.exe: Access is denied (os error 5); mitigado con node child_process; FINDINGS.md:12,25 |
| 2026-11-20 | 001 | T2 | improvement | flujo_incumplido | baja | agent/implementer.md:228 vs :240; command/sdd-implement.md:63; changes.md:11-148 |
| 2026-11-20 | 001 | T4 | improvement | flujo_incumplido | baja | 5 MT en una invocacion; changes.md:5-104; agent/implementer.md:228,:240; command/sdd-implement.md:63; 2a ocurrencia confirmada del patron |
| 2026-11-20 | null | null | humano | funcion_incorrecta | media | Reporte humano en conversacion: no se ven las imagenes de las habilidades; sin causa confirmada ni fichero:linea aun |
| 2026-11-20 | 001 | T3 | improvement | flujo_incumplido | media | changes.md:84-86 e implementer-T3.md:6 declaran MT-5 hecha; falta implementer-MT5.md en veredicts/; agent/implementer.md:215-216,318 |
| 2026-11-20 | 001 | T4 | coordinator | funcion_incorrecta | media | browser.evaluate tras reload: #skills img=0, .list-icons img=0, consola sin errores; js/resume.js:131-133,188-190 usa ids viejos skills-languages/tools/soft frente a los 6 ids nuevos de T3; T4/plan.md:20-42 corrige el mapeo. Hipotesis CDN devicon NO verificable: webfetch Permission denied |
| 2026-11-20 | 001 | T3 | implementer | flujo_incumplido | media | RESUELTO: implementer-MT5.md:1-6 escrito en reintento 1, verificado por improvement (criterios y fichero:linea reales, sin cambios colaterales) |
| 2026-11-20 | 001 | T3 | improvement | flujo_incumplido | baja | qa-MT1.md:1,6 (DESCONOCIDO) vs qa-T3.md:1 (APROBADO); tasks/T3/tasks.md:13-15 pide vista antigua ya inexistente; changes.md:9-20 registro historico |
| 2026-11-20 | 001 | T3 | qa | flujo_incumplido | baja | RESUELTO: qa-MT1.md reevaluado a APROBADO con cambio de campo YAML; observaciones explican apoyo en registro historico + evidencia en vivo; sin vista antigua inventada |
| 2026-11-20 | 001 | T3 | supervisor | inconsistencia_agente_skill | baja | changes.md:137-138 atribuye aviso de imagenes a spec 002 frente a MEMORY.md:127 y FINDINGS.md:21,42 (T4 de spec 001) |
| 2026-11-20 | 001 | T4 | qa | entorno | baja | browser.evaluate 2a pasada {"total":81,"complete":0,"loaded":0,"broken":0,"stillPending":81}; webfetch coordinator Permission denied; consola messages=[] |
| 2026-11-20 | 001 | T5 | improvement | inconsistencia_agente_skill | baja | Mencion residual a veredictos ajenos en reviewer-MT4.md:6 y reviewer-T5.md:6; no es lectura ni comprobacion de integridad ajena; NO incrementa INV-04 (sigue en 3); corregir agent/reviewer.md:33 requiere autorizacion humana |
| 2026-11-20 | 002 | null | planner | entorno | baja | search({query:"codebase memory mcp server available tools"}) -> items: []; lectura directa aplicada |
| 2026-11-20 | 002 | null | planner | entorno | media | tools.browser.tabs.open -> [browser.disconnected] No desktop browser is connected to this session; diseno usa vendor/devicons/css/devicons.css:717 |
| 2026-11-20 | 002 | T3 | planner | dependencia | media | grep 'devicons' en rafael-emilio-guzman/index.html -> No matches found; vendor/devicons/css/devicons.css:717 define .devicons-aws:before |
| 2026-11-20 | 002 | T1 | improvement | flujo_incumplido | media | RESUELTO en reintento 1: implementer-MT5.md escrito (1324 bytes, 6 campos, ASCII); 2a ocurrencia promovida a INV-06 |
| 2026-11-20 | 002 | T4 | supervisor | cobertura | baja | Enunciado del coordinator atribuyo RF-13 a T4; spec.md:128 y plan.md:82 asignan RF-13 a T3/T5; a T4 le corresponden RF-11/RF-14/RF-17. Redaccion del resumen, no requiere rehacer implementacion ni alterar spec |
| 2026-11-22 | 003 | null | coordinator | flujo_incumplido | alta | jobs/azkait-fullstack-engineer/cv.json tenia aprobado=true y 9 campos aprobados sin OK humano de contenido; restaurado a false tras el diagnostico |
| 2026-11-22 | 003 | null | coordinator | funcion_incorrecta | alta | quality.js:26-29 usaba find por rol y "Full stack developer" se repite en 7 experiencias; ahora el rol solo resuelve si es unico |
| 2026-11-22 | 003 | null | coordinator | funcion_incorrecta | media | build.js calculaba campos_propuestos con todos los bullets generados, no con los visibles; Azkait 8 manual frente a 13 generados; ahora se calcula desde cv.json |
| 2026-11-22 | 003 | null | coordinator | funcion_incorrecta | media | cv-output/azkait.../cv.html mostraba June 2025 y September 2019 con lang=es; formatDateParts y check.js ahora usan MONTHS por idioma |
| 2026-11-22 | 003 | null | coordinator | calidad | media | diagnostico pdf-pages=2; page 2 solo tenia la URL del certificate; al omitir esas lineas el PDF quedo en 1 pagina y check 22/22 |
| 2026-11-22 | 003 | null | coordinator | funcion_incorrecta | baja | build.js usaba slugify pero render.js:18 y check.js:19 conservaban mayusculas; ahora comparten slugify |
| 2026-12-04 | 002, 006 | null | coordinator | cobertura | media | assets/data-resume.json: 36/8/8/32/7/5/8 = 104 skills antes de la spec 006 y 112 con las ocho nuevas; specs/002-mejora-general/tasks.md:10 y MEMORY.md declaran 91; T7 PENDING |
| 2026-12-04 | 002, 012 | null | coordinator | cobertura | media | assets/data-resume.json: `type` y `area` son arrays; specs/002-mejora-general/tasks.md:11 T5 PENDING y su plan asume type escalar; js/resume.js renderSkills ya recorre cada type |
| 2026-12-06 | 016 | null | coordinator | calidad | alta | CV perceptual: 43 skills, Cesticom sin fecha primero, mas reciente segundo; cobertura 16/16 con microservicios y pruebas automatizadas ausentes; titular con TypeScript/Next.js/PostgreSQL sin evidencia en logros |
| 2026-12-06 | 016 | null | coordinator | funcion_incorrecta | alta | lib.js:56 incluia Object.keys(extra) en toda llamada y check.js:161 usaba textNorm.includes; corregido a variantes por keyword y matches por palabra/frase |
| 2026-12-07 | 019 | null | coordinator | funcion_incorrecta | alta | build.js coverage 6/10 frente a check.js 7/10 en Spartan; check contaba "Electrónica" de la etiqueta de grupo y URLs; corregido a contenido del CV |
| 2026-12-07 | 019 | null | coordinator | funcion_incorrecta | media | agent/cv-ats.md:279 referenciaba browser.preview inexistente; reemplazado por herramienta de navegador generica y enlace file:/// |
| 2026-12-07 | 019 | null | coordinator | calidad | media | areas_incluidas sin validar y keywords duplicadas; build ahora falla con areas invalidas y deduplica keywords |

## Invariantes promovidos
| recurrence_id | Ocurrencias | Fecha de promocion | Invariante |
|---|---|---|---|
| shell-pwsh-access-denied | 2 | 2026-11-20 | INV-03: usar node child_process para Git/verificacion cuando pwsh devuelva Access is denied; no es deriva ni autoriza cambiar la spec |
| reviewer-veredictos-lectura-todos-vs-solo-propios | 2 | 2026-11-20 | INV-04: reviewer lee solo sus propios veredictos; la comprobacion de integridad de veredictos ajenos es del supervisor |
| mt-invocacion-unica-vs-un-por-mt | 2 | 2026-11-20 | INV-05: implementer ejecuta una microtarea por invocacion y escribe su veredicto fisico antes de la siguiente; agruparlas rompe la cadencia aunque se conserven los veredictos |
| implementer-veredicto-MT-ausente | 2 | 2026-11-20 | INV-06: implementer escribe implementer-MTn.md por cada MT terminada, ademas del veredicto de nivel tarea; el veredicto de tarea no sustituye al de la ultima MT |

## Uso
- Esta es la fuente global de verdad para los recuentos de recurrencia.
- recurrence_id identifica el patron subyacente, no la redaccion
  exacta.
- coordinator anade hallazgos y actualiza los recuentos de
  recurrencia.
- La promocion sigue el umbral fijo de 2 ocurrencias definido en la
  skill sdd+.
- Los hallazgos no mutan directamente una spec.
- Solo coordinator escribe este archivo despues del bootstrap.
