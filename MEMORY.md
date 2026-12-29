# Memoria del proyecto - Portfolio Rafael Emilio Guzman

## Raiz del proyecto
- Ruta: directorio de trabajo del repositorio (no se publica la ruta local del equipo)
- Resuelta desde: ruta proporcionada por el usuario (coordinator), confirmada contra el directorio real
- Resuelta el: 2026-11-20; ruta local saneada el 2026-12-29 por auditoria de seguridad

## Identidad
- Que es: portfolio y curriculum estatico de Rafael Emilio Guzman (repo regf12.github.io), con vistas en index.html y rafael-emilio-guzman/index.html. Basado en la solicitud inicial y en package.json.
- Que no es: no es un proyecto con framework JS ni con specs SDD+ activas; el bootstrap no creo ninguna spec.
- Stack: verificado en package.json. JavaScript vanilla, Bootstrap 4 beta, jQuery 3, Popper.js 1, devicons y simple-line-icons. Stack legado gulp 3 / browser-sync retirado el 2026-12-29 por vulnerabilidades de dependencias. Script serve: npx serve static -p 2000. Sin framework JS.
- Estructura: sitio estatico con vistas HTML, datos en assets/, estilos CSS y SCSS, scripts JS, locales es/en, imagenes, apps de ejemplo, PDF de CV en docs/ y librerias en vendor/.

## Arbol del proyecto
Raiz: directorio de trabajo del repositorio
Fecha de captura: 2026-12-29

```
404.html
AGENTS.md
CHANGELOG.md
LICENSE
README.md
app-ads.txt
index.html
package.json
short-links.json
sitemap.xml
redirect/
  index.html
scripts/
  cv/
    build.js
    check.js
    lib.js
    render.js
    template.js
  short-links/
    validate.js
templates/
  cv/
    cv.html
apps/
  gestion-de-gastos/
    index.html
  lancall/
    index.html
  my-alet/
    index.html
assets/
  data-resume.js
  data-resume.json
css/
  landing-effects.css
  resume.css
  resume.min.css
docs/
  Rafael Guzman Developer (en).pdf
  Rafael Guzman Developer (es).pdf
img/
  favicon.ico
  profile.jpg
  profile-160.webp
  profile-320.webp
  profile.webp
  profile1.jpg
  project-*.png (10 archivos verificados)
js/
  resume.js
  resume.min.js
  short-links.js
locale/
  en.js
  en.json
  es.js
  es.json
rafael-emilio-guzman/
  index.html
scss/
  _bootstrap-overrides.scss
  _global.scss
  _mixins.scss
  _nav.scss
  _resume-item.scss
  _variables.scss
  resume.scss
vendor/
  bootstrap/
  devicons/
  font-awesome/
  jquery-easing/
  jquery/
  lucide/
    lucide.min.js
  simple-line-icons/
```
Excluidos: .git y directorios generados ruidosos (node_modules, dist, build, coverage). Arbol construido con lecturas reales de directorios y glob.

## Estado actual
| Spec | Estado | Nota |
|---|---|---|
| Bootstrap | COMPLETADO | 5 artefactos creados el 2026-11-20; sin specs. Backup de AGENTS.md no creado por permiso denegado |
| 001-optimizacion-interfaz | COMPLETADA | 10 RF, 21 CA, 88 skills en 6 grupos; 21/21 CA cubiertos, 0 consumos huerfanos. T1-T5 VALIDATED. improvement de cierre ejecutado. Sin tareas en curso |
| 002-mejora-general | EN PROGRESO | Abierta 2026-11-20 por planner: 8 RF (RF-11..RF-18), 24 CA (CA-22..CA-45), 7 tareas (T1-T7), 17 ficheros. Conteo real 112 skills en 7 grupos al 2026-12-04 frente a 91 declaradas (ver FINDINGS `skills-count-drift-vs-spec-002` y spec 006); icono AWS, mejora visual, auditoria. T1, T2 y T4 VALIDATED; T3 IN PROGRESS (MT-1..MT-4 APROBADO, MT-5 en curso); T5-T7 PENDING |
| 003-cv-ats | IMPLEMENTADO | Flujo local de CV ATS por vacante: oferta pegada, extraccion con modelo de OpenCode, playwright-core + Edge, sin claves ni red. Puerta ATS ampliada a 22/22 comprobaciones: CX 83%, ejemplo-react 93% y Azkait 89% en diagnostico. Azkait sigue pendiente de la puerta humana 2. Sin SDD completo por decision de flujo directa aprobada |
| 004-cv-ats-imagen | COMPLETADO | Entrada por imagen en `/cv-ats`: transcripcion literal con el modelo de la sesion, `origen_entrada` en `meta.json`, `[ilegible]`/`[no consta]` en `senales_de_alerta` y puerta de suficiencia (minimo 3 requisitos o funciones) antes de generar. Cambio directo autorizado por el humano el 2026-12-04; reviewer T1 CON CAMBIOS (4 hallazgos), corregidos en reintento 1 y reenviados a revision |
| 005-cv-ats-cuestionario | COMPLETADO | Cuestionario de completado para ofertas incompletas: hasta 8 preguntas en una tanda (rol, funciones, modalidad, atencion en tienda, productos electronicos, requisitos, contrato, canal), respuestas en `jobs/<slug>/aclaraciones.md`, maximo dos rondas y sin tocar el esquema de `meta.json`. Cambio directo autorizado por el humano el 2026-12-04 |
| 006-cv-skills-soporte | COMPLETADO | Ocho skills declaradas por el humano: conocimiento de productos electronicos, configuracion de electronicos y electrodomesticos, camaras, dispositivos inteligentes, herramientas ofimaticas, sistemas de gestion, redes y software de facturacion. En `DEVOPS_SERVER`, titulos en ingles, variantes en `scripts/cv/synonyms.json`; `data-resume.js` regenerado. Total 112 skills |
| 007-cv-ats-preguntas-interactivas | COMPLETADO | El cuestionario de completado usa la herramienta de preguntas con opciones seleccionables (`question`, `multiple: true` donde aplica) y respaldo numerado solo si el selector no esta disponible. Corrige el texto plano reportado por el humano el 2026-12-04 |
| 008-cv-ats-titular-locale | COMPLETADO | `build.js` incluye `locale['home.title']` en la evidencia del titular; "Licenciado en Informática" se acepta sin caer al fallback. Corrige falso negativo detectado al construir el CV de Spartan Cumana |
| 009-cv-idioma-oferta | COMPLETADO | CV completo en el idioma de la oferta: encabezados y grupos por idioma, `title_es` en skills genericas, blandas desde `locale.skills.softskillsN`, resumen del locale y `check.js` por idioma. Supera RF-48 de la 003 para ofertas nuevas |
| 010-cv-enfoque-comercial | COMPLETADO | `meta.enfoque` tecnico/comercial: en comercial el CV incluye solo skills de soporte (`area: soporte`) o relevantes, limita a 1-2 experiencias recientes, omite Tecnologias y rotula el bloque como Soporte Tecnico y Electronica. Spartan: 16 skills, 2 roles; regresion tecnica: 43 skills, 7 roles |
| 011-skills-area | COMPLETADO | `area` en las 112 skills (desarrollo 76, datos 8, automatizacion 7, diseno 5, soporte 8, blandas 8) y `meta.areas_incluidas` para seleccionar por area. Refinada por 012: area pasa a array |
| 012-skills-multi-tipo | COMPLETADO | `type` y `area` como arrays; primer valor primario. Multi-type en WordPress, Ajax y AI Agents; multi-area en Google Sheets, redes y sistemas de gestion. Web renderiza en cada grupo; build agrupa por primario y filtra por interseccion de areas. Spartan 16/2; regresion tecnica 43/7 |
| 013-nestjs | COMPLETADO | NestJS agregado a las skills: `type: ["BACKEND_AI"]`, `area: ["desarrollo"]`, icono devicon verificado y variantes en `synonyms.json`. Total 113 skills; el CV comercial de Spartan no cambia |
| 014-cv-selector-siempre | COMPLETADO | Toda pregunta o confirmacion de `/cv-ats` usa la herramienta de preguntas con opciones: puerta 1 ("Aprobar y construir"), puerta 2 ("Aprobar y renderizar"), fallos de check y dudas. El texto queda solo como respaldo declarado |
| 015-cv-entrega-enlaces | COMPLETADO | La entrega de `/cv-ats` incluye enlaces clicables `file:///` a cv.json, gaps, vista previa, PDF y reporte ATS tras build y tras render/check, con apertura del navegador si esta disponible |
| 016-cv-credibilidad-reclutador | COMPLETADO | Correcciones tras analisis de reclutador: experiencias en orden cronologico inverso, skills sin relleno (minimo 12), cobertura honesta por keyword y palabra exacta, gaps cuando el titular/resumen no tiene evidencia en logros, roles traducidos en locale y keywords solo evidenciables. Revision Perceptual: 26 skills, 14/16 real |
| 017-experiencias-nestjs-microservicios | COMPLETADO | NestJS, Microservices y Automated Testing en el catalogo (115 skills) y en las experiencias Phercu, Xiomex, Cesticom y Workana, segun decision humana. Build traduce las tecnologias de experiencia al idioma del CV; revision Perceptual 28 skills y 16/16 real |
| 018-mapa-skill-experiencia | COMPLETADO | Las 115 skills declaran `experiences` con las experiencias donde se usaron (47 derivadas + 68 respuestas humanas; 8 blandas en todas). Build usa el mapa para completar Tecnologias y avisa si una skill no tiene respaldo en las experiencias incluidas. Revision Perceptual 28 skills, 16/16 |
| 019-auditoria-config-datos | COMPLETADO | Auditoria de agente y JSON: cobertura build/check unificada, sin `browser.preview`, areas validadas, idioma de cv.json, keywords deduplicadas y sinonimos comerciales. Datos: 115 skills, 12 experiencias, 0 errores, sync. E2E tecnico y comercial 22/22 |
| 020-titular-unico | COMPLETADO | El CV lleva un solo titular. Para WordPress, PHP, Laravel o APIs REST: "Desarrollador Full Stack Web \| WordPress, PHP, Laravel y APIs REST". Prueba: build acepta el titular con source meta y sin gap |
| 021-qa-automation | COMPLETADO | Area `qa` y skills QA Automation, Playwright, Cypress, Postman, Jest, Pytest y API Testing, mapeadas a Phercu, Full Sites y Workana. `about.qa_years=1-2`; la oferta de 5+ se marca como brecha. Prueba QA: 21 skills, 12/12, 22/22 |
| 022-cv-estructura-areas | COMPLETADO | La seccion Habilidades del CV agrupa por `area` (Desarrollo, Datos, Automatizacion, Diseno, Soporte, QA, Blandas) y ordena segun `areas_incluidas`, con blandas al final. Pruebas QA/Perceptual/Spartan: 22/22 y una pagina. La web sigue por `type` |
| 023-portfolio | COMPLETADO | Landing y SEO: CTA y facts en el hero, orden Experiencia > Skills > Portafolio, footer, back-to-top, metadatos y JSON-LD, OG con profile.jpg, AOS local, robots/sitemap y noindex en el redirect. Auditoria: 0 errores, 0 imagenes rotas, sin overflow movil |
| 024-sitio-qa | COMPLETADO | Seccion QA y Testing en SKILLS: 8 skills (Automated Testing, QA Automation, Playwright, Cypress, Postman, Jest, Pytest, API Testing) agrupadas por `area: qa` y excluidas de Frontend/Backend; locale es/en; icono propio para QA Automation |
| 025-navegacion-lateral | COMPLETADO | Se quitaron los CTA del hero, los enlaces del footer y el back-to-top; la unica navegacion es el panel lateral. Los iconos de contacto del About se mantienen. Auditoria sin errores ni overflow |
| 026-experiencia-independiente | COMPLETADO | Experiencia "Independiente / Autodidacta" en "Proyectos propios", sin fechas, con proyectos personales y skills reales. Sitio y CV bilingues: English "Independent / Self-taught" + "Personal projects"; Espanol "Independiente / Autodidacta" + "Proyectos propios" |
| 027-bingo-autodidacta | COMPLETADO | Bullet de plataforma completa de bingo (app, API, cron, sorteos automatizados y gestion de servidor) en Autodidacta, en es/en, con skills REST API y Cron. Sitio: 4 bullets; CV: 2 bullets sin errores |
| 028-auditoria-robustez | COMPLETADO | Mapa `experiences` completo con `independiente` en 16 skills; blandas mapeadas a las 13 experiencias; relleno de `min_skills` prioriza skills respaldadas; guard de locale. Datos 0/0, CV 22/22, sitemap OK |
| 029-scroll-panel | COMPLETADO | Scroll del panel lateral sin retardo: se quitaron `scroll-behavior: smooth`, jQuery easing y animate; rAF 450 ms, destino con `offsetTop`, offset movil 72 y secciones `fade-in`. Antes 2.300 ms con 900 ms de bloqueo; ahora ~500 ms y destino estable |
| 030-icono-wordpress | COMPLETADO | WordPress usa el icono de devicon indicado por el humano; `data-resume.js` sincronizado. El sitio lo renderiza como imagen en Frontend y Backend; URL SVG valida |
| 031-iconos-cdn | COMPLETADO | 20 habilidades usan iconos SVG de Iconify por CDN (sin assets locales): Ajax, Marketing, Landing, AI Agents, testing/QA/API, backups, DNS, SSL, hosting, VoIP, electronica, electrodomesticos, camaras, smart devices, ofimatica, gestion, redes y facturacion. Sitio: 22 imagenes cargadas, 0 rotas |
| 032-seo-nombre | COMPLETADO | SEO on-page por nombre: title con "Rafael Emilio Guzman | Desarrollador y Full-Stack Developer", H1 con acento, description/keywords con variantes, Person/WebSite JSON-LD (alternateName, alumniOf, knowsLanguage), rel=me y profile meta. Auditoria es/en sin errores |
| 034-nombre-pdf | COMPLETADO | `render.js` guarda el PDF como "Rafael Guzman CV.pdf" (primer nombre + apellido, sin acentos); `check.js` lo lee con fallback a `cv.pdf` para jobs antiguos; agente y comando entregan el enlace con `%20`. Prueba: 22/22 con nombre y con fallback |
| 033-proyecto-smartwater | RETIRADO | Landing SmartWater (https://smartwaterbo.com/) como primera tarjeta del portafolio: entrada `smartwater` en los dos datos, miniatura 1120x640 desde `img/SmartWater.png`, locale es/en en JSON y JS, badges Landing pages y Marketing campaigns. Verificado en headless: 9 tarjetas, imagen cargada, textos es/en y consola sin errores. Retirado el 2026-12-07: entrada, locale e imagenes eliminadas |
| 035-remove-smartwater | COMPLETADO | Retiro de SmartWater del portafolio: eliminada la entrada `awards`, claves `portfolio.smartwater.*` de es/en JSON/JS y las imagenes `project-smartwater.png` y `SmartWater.png`. Portafolio queda en 8 tarjetas, 0 errores |
| 036-cv-recluit-ats | IMPLEMENTADO | Compatibilidad ATS RecluIT: cabecera con Venezuela / America/Caracas (UTC-4) / Remoto, seccion Idiomas (Espanol nativo, Ingles A2), encabezados estandar, PDF <= 4 MB con texto seleccionable, keywords literales >= 90%, must_haves bloqueantes con excepcion auditada, fechas mes/anio y orden cronologico inverso. Java anadido (Independiente). Check sube a 33 comprobaciones. Pendiente humano: fechas de Acristo, Cesticom, Full Sites, Xiomex y Workana |

## Decisiones
| Decision | Motivo | Fecha | Reversible |
|---|---|---|---|
| Comunicaciones y registros en espanol | Regla de usuario vigente, ya presente en el AGENTS.md anterior de 2026-07-07 y confirmada por coordinator | 2026-11-20 | No |
| assets/data-resume.json es la fuente unica de verdad del CV | Decision humana; el AGENTS.md anterior ya la establecia | 2026-11-20 | No |
| Git de escritura solo con permiso humano explicito | El humano prohibio commits sin permiso el 2026-12-07 tras commits no autorizados; add/commit/push/tag/branch/reset/revert requieren autorizacion por accion y commit/push son permisos separados | 2026-12-07 | No |
| Presentarse como "desarrollador de software full-stack" | El humano quiere reemplazar el posicionamiento actual "Full-stack developer" y "Forward Deployment AI Engineer" | 2026-11-20 | Si |
| Skills agrupadas por area con pocos grupos | Pedido humano. Planner decidio 6 grupos: FRONTEND_CLIENT 32, BACKEND_AI 11, DATABASES 6, DEVOPS_SERVER 28, DESIGN 5, TRANSVERSAL 6. Suma 88, sin poda ni fusion. Registrado en specs/001-optimizacion-interfaz/spec.md | 2026-11-20 | Si |
| Generacion programatica de CV optimizado para ATS autorizada | El humano la pidio el 2026-11-20 con oferta pegada, modelo de OpenCode, idioma segun oferta, elementos nuevos veraces, playwright-core y carpetas ignoradas | 2026-11-20 | Si |
| `/cv-ats` acepta imagenes ademas de texto pegado | El humano pregunto si el flujo admite capturas y autorizo adaptar comando y agente el 2026-12-04; transcripcion con el modelo de la sesion, sin OCR ni red, con puerta de suficiencia y cuestionario de completado | 2026-12-04 | Si |
| Ocho skills de electronica, soporte y gestion en la fuente | El humano las declaro el 2026-12-04 como referencia para futuros CV: productos electronicos, configuracion de electronicos y electrodomesticos, camaras, dispositivos inteligentes, ofimatica, sistemas de gestion, redes y software de facturacion | 2026-12-04 | Si |
| El cuestionario de `/cv-ats` se muestra con opciones seleccionables | El humano reporto que el agente escribia las preguntas en texto plano; debe usar la herramienta de preguntas para decidir con opciones, con respaldo numerado solo si no esta disponible | 2026-12-04 | Si |
| El CV se genera completo en el idioma de la oferta | El humano detecto un CV en espanol con encabezados y skills en ingles; si la oferta no pide otro idioma, encabezados, grupos y titulos siguen el idioma de la oferta | 2026-12-04 | Si |
| Ofertas no tecnicas usan enfoque comercial | El humano indico que la experiencia de desarrollo no es relevante para atender comercios: priorizar electronica/soporte y dejar 1-2 experiencias recientes | 2026-12-04 | Si |
| `type` y `area` de las skills son arrays | El humano pidio permitir que una skill tenga mas de un tipo y mas de un area; el primer valor es el primario y el generador filtra por interseccion | 2026-12-04 | Si |
| NestJS forma parte del perfil | El humano lo declaro el 2026-12-06 como skill de backend; no se asocia a ninguna experiencia concreta | 2026-12-06 | Si |
| `/cv-ats` pregunta siempre con selector | El humano reporto aprobaciones en prosa ("si respondes apruebo contenido"); toda decision debe pasar por la herramienta de preguntas, con texto solo como respaldo declarado | 2026-12-06 | Si |
| `/cv-ats` entrega enlaces clicables | El humano pidio abrir el JSON o el PDF con un clic, o ver la vista previa, al terminar la generacion | 2026-12-06 | Si |
| El CV se corrige con criterio de reclutador | El humano pidio analizar el CV de Perceptual como reclutador y corregir: cronologia, skills sin relleno, cobertura honesta y evidencia en titular/resumen | 2026-12-06 | Si |
| NestJS, microservicios y pruebas en Phercu, Xiomex, Cesticom y Workana | El humano indico las experiencias donde uso las tres tecnologias; no se extendieron a otras | 2026-12-06 | Si |
| Las skills declaran sus experiencias | El humano mapeo una por una las 115 skills a sus puestos; las blandas quedan en todas y el build avisa si una skill no tiene respaldo | 2026-12-07 | Si |
| Un solo titular por CV y titulo WordPress | El humano pidio un unico titular ajustado a la oferta; para WordPress/PHP/Laravel/APIs REST se usa "Desarrollador Full Stack Web \| WordPress, PHP, Laravel y APIs REST" | 2026-12-06 | Si |
| QA Automation real de 1-2 anos, no 5+ | El humano declaro QA profesional de 1-2 anos con Playwright, Cypress, Postman, Jest, Pytest y APIs REST/GraphQL en Phercu, Full Sites y Workana; la brecha con la oferta se advierte, no se maquilla | 2026-12-06 | Si |
| El CV agrupa habilidades por area | El humano pidio actualizar la estructura del CV al modelo de areas de los JSON; la web conserva la agrupacion por type | 2026-12-07 | Si |
| Portfolio: landing, SEO y rendimiento | El humano pidio corregir, optimizar y mejorar la pagina para subir los cambios; se priorizo claridad del hero, orden comercial, metadatos, AOS local y accesibilidad | 2026-12-07 | Si |
| El sitio muestra QA y Testing | El humano pidio una seccion propia en SKILLS; se agrupa por area qa y se evita duplicar en Frontend/Backend | 2026-12-07 | Si |
| Navegacion solo por el panel lateral | El humano rechazo los CTA del hero; se quitaron tambien los enlaces del footer y el back-to-top para no duplicar navegacion | 2026-12-07 | Si |
| Experiencia independiente en el perfil | El humano pidio reflejar proyectos y habilidades autodidactas; se agrego una entrada sin inventar empresas ni fechas | 2026-12-07 | Si |
| Plataforma de bingo en Autodidacta | El humano declaro una plataforma completa de bingo con app, API, cron, sorteos automatizados y servidor; se agrego como bullet y skills REST API/Cron | 2026-12-07 | Si |
| Auditoria de robustez | El humano pidio revisar fallos; se completo el mapa skill-experiencia, se ajusto el relleno de skills y se protegio el locale | 2026-12-07 | Si |
| Scroll del panel lateral sin retardo | El humano reporto retardo de segundos; causa: CSS smooth + jQuery animate + AOS fade-up moviendo el destino; se reemplazo por rAF y offsetTop | 2026-12-07 | Si |
| Icono de WordPress desde devicon | El humano indico la URL exacta; se reemplazo el icono local `devicons-wordpress` por la imagen de devicon | 2026-12-07 | Si |
| Iconos genericos por CDN | El humano pidio iconos para 20 habilidades sin almacenarlos en la landing; se uso Iconify MDI por CDN | 2026-12-07 | Si |
| SEO on-page para el nombre | El humano pidio facilitar busquedas "rafael guzman", "rafael emilio guzman", "rafael desarrollador/developer"; se reforzo title/H1/descripcion/JSON-LD. El ranking externo depende de indexacion y backlinks | 2026-12-07 | Si |
| PDF generado con el nombre del candidato | El humano pidio que todos los CV generados lleven su nombre, por ejemplo "Rafael Guzman CV.pdf"; se deriva de cv.nombre y se mantiene compatibilidad con cv.pdf | 2026-12-07 | Si |
| La landing SmartWater figura en el portafolio | El humano aporto la captura y la URL y pidio reflejar el desarrollo; se agrego como proyecto mas reciente con miniatura propia y solo skills de catalogo (Landing pages, Marketing campaigns) para no inventar el stack | 2026-12-07 | Si |
| SmartWater retirado del portafolio | El humano pidio quitar la pagina de proyectos; se elimino la tarjeta, su locale y sus dos imagenes | 2026-12-07 | Si |
| Cadena canonica en ingles "Full-stack software developer" | Confirmada por humano el 2026-11-20 (Q1) | 2026-11-20 | Si |
| Los datos de ubicacion y disponibilidad se muestran en la cabecera del CV | El humano confirmo el 2026-12-10: Venezuela, America/Caracas (UTC-4), modalidad Remoto y Ingles A2 (coherente con el curso A2 English for Developers de 2025) | 2026-12-10 | Si |
| Java forma parte del catalogo de habilidades | El humano lo declaro el 2026-12-10 y indico que lo uso en Independiente / Autodidacta; se agrego a `BACKEND_AI`/desarrollo con `experiences: ["independiente"]` y los dos datos sincronizados | 2026-12-10 | Si |
| La puerta ATS bloquea must_haves sin evidencia | El humano eligio el 2026-12-10 bloquear el PDF y pedir decision humana; la excepcion se registra en `meta.excepciones_ats` con keyword y motivo, y queda visible en el reporte | 2026-12-10 | Si |
| Reglas ATS de RecluIT en el generador | Encabezados estandar, cabecera con pais/zona/modalidad/idiomas, PDF <= 4 MB con texto seleccionable, keywords literales >= 90%, fechas mes/anio y orden cronologico inverso; se documenta en la spec 036 | 2026-12-10 | Si |
| Cargos historicos de experiencia quedan fuera de alcance | Humano confirmo mantener RF-09 sin ampliacion (Q2) | 2026-11-20 | No |
| Verificacion en vivo sin servidor, abriendo HTML directamente | Humano indico "es html no necesita servidor" (Q3); RTA de RH-01 | 2026-11-20 | Si |
| Alcance actual: interfaz + generador ATS local | El humano amplio el alcance el 2026-11-20; ATS ya no esta diferido | 2026-11-20 | Si |
| El AGENTS.md previo se trato como migracion, no como bootstrap previo | Coordinator diagnostico que era un estado del sistema Antigravity, no un mapa SDD+ | 2026-11-20 | Si |
| Skill modern-web-guidance instalada y cargada | Humano la instalo el 2026-11-20 y pidio usarla para mejorar la pagina en general | 2026-11-20 | Si |
| Mejora general completa en spec 002 autorizada | Humano autorizo el 2026-11-20 una mejora general completa y delego el orden al coordinator | 2026-11-20 | Si |
| Orden: terminar 001 antes de abrir 002 | 001 entrega la estructura de contenido (posicionamiento y 6 grupos) que 002 mejora; invertir el orden duplicaria trabajo en HTML/JS y generaria deriva | 2026-11-20 | Si |
| 7 grupos finales y 91 skills en la spec 002 | Humano pidio 7o grupo de automatizaciones e IA sacando IA de BACKEND_AI, agregar Make/Activepieces/n8n/Zapier y WordPress. Confirmo: mover 5 actuales (AI Agents, Google AI Studio API, OpenAI API, Activepieces, Make), WordPress a FRONTEND_CLIENT, agregar n8n y Zapier. Conteos: FRONTEND_CLIENT 33, BACKEND_AI 7, DATABASES 6, DEVOPS_SERVER 27, DESIGN 5, TRANSVERSAL 6, AUTOMATION_AI 7 | 2026-11-20 | Si |
| Icono AWS se corrige a clase local devicons-aws | Humano reporto icono AWS roto. planner diseno pasar de URL wordmark rota a `devicons-aws` en ambos datos, con hoja local vendor/devicons/css/devicons.min.css enlazada en T3. Sin dependencia de CDN | 2026-11-20 | Si |
| Las URLs largas de certificates se omiten en el PDF ATS | Son ruido para un ATS y desplazaban la ultima entrada de educacion a la pagina 2; el dato permanece intacto en assets/data-resume.json | 2026-11-22 | Si |
| Endurecimiento de seguridad del sitio | Auditoria 2026-12-29: retirado stack gulp/browser-sync vulnerable, Lucide alojado local en vendor/lucide, iconos remotos fijados a version (devicon 2.18.0, lobehub 1.107.0, dashboard-icons commit), escape HTML y validacion de URLs en js/resume.js, secretos bloqueados en .gitignore y rutas locales saneadas de AGENTS/MEMORY/FINDINGS | 2026-12-29 | Si |
| Efectos visuales profesionales en la landing | Implementados con mejora progresiva en CSS/JS: tipografia cinetica en el nombre, blur en la navegacion lateral, barra de progreso de lectura y scrollytelling en la linea de tiempo de experiencia. Sin crossfade de retrato (profile1.jpg no corresponde al titular y no se usa), sin vista de despiece 3D del stack ni dialogo de proyecto (retirados por peticion humana). El foco por clic en el menu lateral no deja recuadro; :focus-visible se conserva para teclado. Respeta prefers-reduced-motion, ES/EN y accesibilidad | 2026-12-29 | Si |
| Accesibilidad y rendimiento movil de la landing | Contraste AA (texto #5f6b76, botones #0c4889, nav lateral .88 blanco, foco visible blanco en sidebar y azul en contenido), alt vacio en iconos decorativos de skills, imagenes de proyecto decorativas y enlaces desambiguados con sr-only; labels ARIA localizadas con claves a11y.* en los 4 locale; skip link y foco en main; scrollspy propio con aria-current; sin opacidad en scrollytelling. Rendimiento: CSS no bloqueante (Google Fonts, Font Awesome, Devicons, AOS), fuentes Font Awesome y devicons subseteadas a woff2 (2.7 KB y 0.4 KB), retrato responsivo profile-160/320.webp (2.9/6 KB, sin descarga en movil), sin jQuery ni Bootstrap JS (navegacion, menu y scrollspy vanilla), sin estilos inline en el DOM. La landing carga js/resume.min.js (12.7 KB, 4.2 KB gzip) generado desde js/resume.js. Axe 0 violaciones, consola limpia | 2026-12-29 | Si |

## Restricciones
- No se crearon specs, planes, grafos de tareas, checklists ni codigo de producto durante el bootstrap.
- Solo coordinator escribe estos cinco artefactos despues del bootstrap.
- improvement no pudo persistir sus informes en specs/improvements/ por Permission denied en write y shell pwsh denegado (post-implementer y post-reviewer). Su contenido estructurado se registro en FINDINGS.md. Coordinator documento que no ignora sus recomendaciones: alinear explorer/sdd-implement.md y agent/reviewer.md:33 con la skill requiere editar agent/*.md y command/*.md, fuera del allowlist de coordinator; queda pendiente de autorizacion humana. No escala a humano como bloqueo porque no afecta la spec 001 ni sus veredictos.
- FINDINGS.md: el hallazgo del reviewer sobre comas en la tabla se reclasifico de tipo "inconsistencia" (fuera de enum) a "inconsistencia_agente_skill", sin cambiar su recurrencia.
- `shell-pwsh-access-denied`: QA reporto una segunda observacion con el mismo recurrence_id pero NO reproduciendo el bloqueo (shell operativo, node EXITCODE=0). Coordinator decidio NO contarla como recurrencia 2 ni promover invariante: una observacion que niega el patron no confirma el patron. Estado del hallazgo queda EN REVISION; la limitacion real de coordinator sigue siendo que no tiene bash propio.
- improvement si pudo persistir su informe post-QA en specs/improvements/2026-11-20-12-00-00-qa-T1-instruccion-mcp-contradictoria.md via shell (write denegado, shell operativo en ese agente). Hallazgo `qa-mcp-instruccion-contradictoria` registrado; corregir agent/qa.md requiere permiso fuera del allowlist de coordinator.
- Los Markdown del framework se escriben en ASCII puro.
- No se pudo crear la copia de seguridad del AGENTS.md anterior: la herramienta denego la escritura en skills/sdd+/backups/. El contenido util se conservo en AGENTS.md y en este archivo; la copia fisica queda pendiente. Hallazgo registrado en FINDINGS.md con recurrence_id `backup-inicializer-permiso-denegado` (1 ocurrencia; umbral 2 no alcanzado).
- index.html (raiz) es solo un redirect a rafael-emilio-guzman/index.html (meta refresh linea 5 + window.location.href linea 7). La vista real es rafael-emilio-guzman/index.html.
- Datos verificados: rafael-emilio-guzman/index.html carga assets/data-resume.js (linea 374) y js/resume.js (linea 375). js/resume.js (lineas 374-389) usa window.resumeData si existe y solo hace fetch de assets/data-resume.json como fallback. Por tanto datos-resume.js es la fuente efectiva en la vista real; data-resume.json es la fuente unica declarada por decision humana pero no se consume directamente cuando el .js esta presente. Los primeros 20 fragmentos de ambos archivos coinciden.
- Todo cambio de datos del CV debe sincronizar data-resume.json y data-resume.js mientras no se unifique el consumo.
- Azkait: meta.json sigue aprobado (puerta 1), pero cv.json fue restaurado a "aprobado": false y con todos los campos propuestos pendientes. El diagnostico temporal alcanzo 22/22 y una pagina A4 sin entrenar la puerta humana 2; no se entrega PDF como aprobado.
- modern-web-guidance recomienda ejecutar `npx -y modern-web-guidance@latest` (search/retrieve). Coordinator no tiene bash; el shell pwsh esta denegado en su sesion (hallazgo `shell-pwsh-access-denied`), pero la skill esta instalada y sus guias son archivos Markdown locales legibles en el directorio local de skills del usuario (`modern-web-guidance/guides/`, 17 categorias). Coordinator consulta las guias por lectura directa sin inventar IDs ni citas. No se usa legacy-scan: la mejora es una actualizacion concreta, no un scan abierto.
- Mejora general autorizada el 2026-11-20 como spec 002 nueva, con alcance completo. No se amplia la spec 001 ni su RF-09. Orden decidido por coordinator: cerrar 001 (T2-T5) y despues abrir 002. tanto la implementacion de 002 como la divulgacion final deben incluir la seccion "Modern Web Guidance" con los IDs consultados.
- T1 cerro el 2026-11-20: los 3 veredictos APROBADO y supervisor BIEN. Coordinator sincronizo plan.md de T1 a VALIDATED, el grafo de la spec y las 5 MT de T1 a COMPLETADO. improvement post-supervisor devolvio CUMPLE sin hallazgos nuevos ni informe (no aplicaba).
- Pre-vuelo T2 LISTO. Coordinator paso T2 a IN_PROGRESS. Supervisor observo que specs/001-optimizacion-interfaz/plan.md:6 tiene Estado: PENDING mientras MEMORY.md marca la spec EN PROGRESO; coordinator no puede corregirlo: plan.md general es propiedad de planner y la edicion devolvio Permission denied. Fuera de allowlist, no bloquea T2; la fuente de verdad de estado sigue siendo MEMORY.md y el grafo.
- T2 implementer APROBADO (5 MT, 4 locale, diff 28 inserciones). improvement post-implementer CUMPLE; informe en specs/improvements/2026-11-20-13-30-00-implementer-T2-microtareas-invocacion-unica.md via shell.
- shell-pwsh-access-denied alcanzo recurrencia 2 (observaciones confirmatorias de implementer T1 e implementer T2; la de QA no reproducia y no conto). Coordinator promovio INV-03 a docs/constitution.md y registro ambas apariciones en FINDINGS.md. HUMANO: revision rapida pendiente del invariante promovido.
- Hallazgo mt-invocacion-unica-vs-un-por-mt (baja, 1 ocurrencia, T2): las 5 MT se ejecutaron en una invocacion frente a la cadencia de una por invocacion. Corregir agent/implementer.md:228/:240 y command/sdd-implement.md:63 requiere permiso fuera del allowlist de coordinator.
- AVISO HUMANO 2026-11-20: "desde hace rato no se ven las imagenes de las habilidades". Registrado en FINDINGS.md como `skills-images-not-rendering` (1 ocurrencia, funcion_incorrecta, media, sin causa ni tarea asignada). No se investigo ni arreglo aun: puede estar en datos (rutas de icono), en el renderer js/resume.js o en CSS. Se atendera dentro de la mejora general autorizada (spec 002) o segun determine la investigacion; no se altera la spec 001 por este aviso.
- T2 cerro VALIDATED el 2026-11-20: 3 veredictos APROBADO (CA-04, CA-16, CA-17) y supervisor BIEN. improvement post-supervisor CUMPLE sin informe. Coordinator sincronizo plan.md, grafo y 5 MT de T2.
- T3 pre-vuelo LISTO; coordinator paso a IN_PROGRESS. implementer APROBADO: 5 MT, unico fichero rafael-emilio-guzman/index.html (25 inserciones, 10 borrados en hero y #skills), changes.md y veredictos.
- improvement post-implementer T3 encontro desviacion: falta implementer-MT5.md aunque changes.md:84-86 e implementer-T3.md:6 declaran MT-5 hecha (hallazgo implementer-veredicto-MT-ausente, 1 ocurrencia). Coordinator NO marco T3 COMPLETADO; devuelve al implementer con CON CAMBIOS (reintento 1 de 2) para escribir ese veredicto antes de cerrar. T3 sigue IN_PROGRESS.
- reintento 1 T3: implementer escribio implementer-MT5.md (APROBADO, criterios CA-03/04/05/06/07/20, evidencia fichero:linea); improvement verifico correccion limpia sin cambios colaterales y dio hallazgo por resuelto. FINDINGS.md actualizado. Coordinator marca T3 COMPLETADO y sigue con reviewer.
- Causa del aviso de imagenes confirmada por coordinator via MCP: browser.evaluate tras reload da #skills img=0 y .list-icons img=0, consola sin errores. js/resume.js:131-133,188-190 escribe en ids viejos (skills-languages/tools/soft) mientras T3 dejo 6 ids nuevos; los getElementById devuelven null y no se renderiza nada. T4/plan.md:20-42 corrige el mapeo a los 6 contenedores, por lo que el aviso se atiende dentro de la spec 001 (T4), no requiere spec 002. Hipotesis alternativa CDN devicon NO verificable: webfetch Permission denied. Registrado en FINDINGS.md; recuento sigue en 1.
- T3: implementer hallazgo resuelto en reintento 1; reviewer APROBADO sin desviaciones (6 veredictos, CA-03/04/05/06/07/20); improvement post-reviewer CUMPLE con informe en specs/improvements/2026-11-20-14-30-00-reviewer-T3-lectura-veredictos-otros-agentes.md.
- INV-04 promovida por recurrencia 2 de reviewer-veredictos-lectura-todos-vs-solo-propios (T1 y T3): reviewer lee solo sus propios veredictos; integridad de veredictos ajenos es del supervisor. Registrado en docs/constitution.md y FINDINGS.md. HUMANO: revision rapida pendiente; corregir agent/reviewer.md:33 requiere autorizacion fuera del allowlist de coordinator.
- T3 QA APROBADO (CA-03/04/05/06/20 en PASA, consola limpia, cambio es/en correcto, CA-07 excluido por alcance=T4). improvement post-QA CUMPLE con informe specs/improvements/2026-11-20-15-00-00-qa-T3-MT1-desconocido-vs-aprobado.md, pero encontro qa-MT1.md:1 en DESCONOCIDO frente al APROBADO global (hallazgo qa-mt1-linea-base-no-verificable, 1 ocurrencia). Causa: tasks/T3/tasks.md:13-15 pide abrir la vista antigua, ya desaparecida tras MT-2..MT-4; solo queda changes.md:9-20. Coordinator pidio a QA reevaluar MT-1 con evidencia legitima sin alterar el criterion (propiedad de planner).
- Reevaluacion MT-1 resuelta: QA cambio qa-MT1.md a APROBADO apoyandose en changes.md:9-20 y en la evidencia en vivo (integral=1, fullstack=0, ai=0, title=1, ulCount=6), aclarando que no abrio la vista antigua. Hallazgo dado por resuelto en FINDINGS.md. Ya no hay DESCONOCIDO pendiente en T3; coordinator puede proceder al post-vuelo de supervisor.
- T3 cerro VALIDATED el 2026-11-20: supervisor BIEN (8 checks, recomendacion VALIDAR), 18 veredictos APROBADO, dos hallazgos de registro resueltos en reintento 1, INV-04 promovida. improvement post-supervisor CUMPLE sin informe. Coordinator sincronizo plan de tarea, 5 MT, grafo y MEMORY.md. Supervisor emitio hallazgo menor referencia_destino_aviso_imagenes (1 ocurrencia, changes.md:137-138 aun dice spec 002 frente a T4 vigente); registrado, no promovido.
- T4 pre-vuelo LISTO; coordinator paso a IN_PROGRESS. implementer APROBADO: 5 MT, unico fichero js/resume.js (70 inserciones, 42 borrados en lineas 130-219), changes.md y los 6 veredictos fisicos (leccion de T3 aplicada). node --check SYNTAX_OK; simulacion DOM 88 skills 32/11/6/28/5/6, CA11/14/15/21 true, oldStrings=[]; TABLE_MATCH true. Sin navegador (es de QA). Observacion tabla sin comas es hallazgo ya registrado tabla-asignacion-vs-titulo-de-dato; no duplicado.
- improvement post-implementer T4 CUMPLE sin informe; confirmo 2a ocurrencia de mt-invocacion-unica-vs-un-por-mt (T2 y T4). Coordinator promovio INV-05 (cadencia de una MT por invocacion) a docs/constitution.md y registro ambas apariciones en FINDINGS.md. HUMANO: revision rapida pendiente del invariante; corregir agent/implementer.md:228/:240 y command/sdd-implement.md:63 requiere autorizacion fuera del allowlist de coordinator.
- T4 reviewer APROBADO sin desviaciones de codigo, pero improvement post-reviewer devolvio NO CUMPLE: reviewer-T4.md:5 cita veredicts/implementer-MT5.md como evidencia y :6 afirma comprobar integridad ajena, infringiendo INV-04 (3a manifestacion del patron, ya promovido; recuento en FINDINGS.md subio a 3 sin re-promover). Coordinator devuelve al reviewer para reescribir reviewer-T4.md:5-6 sin veredictos ajenos, conservando APROBADO y evidencia estatica del codigo. T4 sigue COMPLETADO.
- Correccion INV04 de T4 verificada por improvement CUMPLE: reviewer-T4.md:5-6 reescrito sin citar/comprobar veredictos ajenos, APROBADO y CA-11/14/15/21 intactos. Hallazgo dado por resuelto en FINDINGS.md. Coordinator habilita QA de T4.
- T4 QA APROBADO (CA-11/14/15/21 PASA). Evidencia browser.reload gen 7: 81 <img> en el DOM real (antes 0), grupos li 32/11/6/28/5/6 e img 32/10/6/28/5/0, alt exactos (HTML5/PHP/SQL/NPM/Gimp), 6 fa-check y 6 spans softskills1..6 con textos es/en correctos, consola sin mensajes. AVISO skills-images-not-rendering CORREGIDO en el renderer. Hallazgo devicon-cdn-no-responde-entorno-pruebas (baja, 1 ocurrencia): 81 img stillPending (complete=0) porque el CDN no responde en el entorno de pruebas (webfetch Permission denied); no bloquea T4 (CA-21 evalua el alt generado), no es cambio de codigo ni spec.
- T4 cerro VALIDATED el 2026-11-20: supervisor BIEN (9 checks, recomendacion VALIDAR), 18 veredictos APROBADO, INV-05 promovida (2a ocurrencia cadencia MT) y 3a manifestacion de INV-04 resuelta en reintento 1. improvement post-supervisor CUMPLE. Coordinator sincronizo plan de tarea, 5 MT, grafo y MEMORY.md, y marco skills-images-not-rendering como CORREGIDO en FINDINGS.md (recurrencia no incrementada).
- T5 pre-vuelo LISTO; coordinator paso a IN_PROGRESS. T5 es solo lectura: no escribe producto, no emite veredictos de ejecucion ni cambia estados (plan.md:35-38); entrega scope-audit-v1. Ejecutadas 4 MT una por invocacion (INV-05): MT-1 lista de 8 ficheros coincide con plan.md:23-26; MT-2 CA-18 CUMPLE (dos PDF intactos, sin codigo ATS); MT-3 CA-19 CUMPLE (12 puntos 4 bloques x 3 lugares sin cambios, Q2 intacto); MT-4 contrato scope-audit-v1 con 4/4 campos. Sin hallazgos, sin Git (convenciones DESCONOCIDO). T5 paso a COMPLETADO.
- improvement post-implementer T5 CUMPLE (INV-05 respetada, 4 invocaciones separadas). reviewer T5 APROBADO sin desviaciones, 5 veredictos propios, INV-04 respetada. improvement post-reviewer CUMPLE con informe en specs/improvements/2026-11-20-16-00-00-reviewer-T5-auditoria-cumplimiento-inv04-redaccion.md: mencion residual a veredictos ajenos (baja, no incrementa INV-04 que sigue en 3); registrado sin promover. Coordinator habilita QA de T5. T5 sigue COMPLETADO.
- T5 cerro VALIDATED el 2026-11-20: supervisor BIEN (9 checks, cobertura 10/10 RF y 21/21 CA), reviewer/QA APROBADO, sin veredictos impl por diseno (Toca: -). improvement post-supervisor CUMPLE con inconsistencia baja de instruccion en agent/supervisor.md:431-437 (auditoria M exige 3 veredictos sin excepcion para tareas Toca: -), registrada en FINDINGS.md, requiere autorizacion humana (fuera de allowlist). Coordinator sincronizo plan de T5, 4 MT, grafo de la spec y MEMORY.md. Spec 001 queda COMPLETADA con T1-T5 VALIDATED.\n- improvement de cierre spec 001 CUMPLE con informe en specs/improvements/2026-11-20-17-00-00-cierre-spec-001-verificacion.md: cobertura 10/10 RF y 21/21 CA, sin DESCONOCIDO ni regresiones, sin hallazgos nuevos. Confirma no alterar la 001 con los pedidos nuevos (van a la 002).
- Spec 002: supervisor auditoria de cobertura LISTO (8/8 RF, 24/24 CA, 7 tareas, 35 MT, 0 huerfanos, aritmetica 91 verificada). Pre-vuelo T1 LISTO; coordinator paso T1 a IN_PROGRESS. implementer ejecuto 5 MT en 5 invocaciones (INV-05): AWS wordmark confirmado, solo linea 297 de ambos datos cambiada a devicons-aws (SHA restitucion=baseline, node --check limpio), SYNC_OK true OLD_URL false 88 entradas. improvement post-implementer NO CUMPLE: falta implementer-MT5.md (2a ocurrencia de implementer-veredicto-MT-ausente tras 001/T3). Coordinator promovio INV-06 a docs/constitution.md y registro recurrencia 2 en FINDINGS.md. HUMANO: revision rapida pendiente de INV-06. T1 devuelta a implementer con CON CAMBIOS (reintento 1/2) para escribir implementer-MT5.md. Reintento 1 resuelto: implementer-MT5.md escrito (1324 bytes, 6 campos, ASCII), hallazgo dado por resuelto en FINDINGS.md (INV-06 sigue promovida). reviewer APROBADO (5 veredictos, solopropios, mtime: solo 2 datos), improvement post-reviewer CUMPLE. QA DESCONOCIDO -> evidencia MCP coordinator (browser.reload gen 9, deviconsAwsCount=1, awsImgs=[], consola messages=[]) -> APROBADO, improvement post-QA CUMPLE. T1 cerro VALIDATED: supervisor BIEN (8 checks, RF-11/RF-17, CA-22/23/35), 16 veredictos APROBADO, sin hallazgos nuevos. Coordinator sincronizo plan de T1, 5 MT, grafo y MEMORY.md.
- T4 de la 002 cerro VALIDATED el 2026-11-20: 5 MT en 5 invocaciones (INV-05), 16 veredictos APROBADO, supervisor BIEN (0 fallos en 16 checks). improvement post-implementer/post-reviewer/post-QA/post-supervisor CUMPLE. Unico cambio de producto: los 2 datos (88 a 91 skills, 33/7/6/27/5/6/7, 7 miembros AUTOMATION_AI, WordPress en FRONTEND_CLIENT, devicons-aws conservado, sin wordmark, SYNC_OK/NO_PRUNE true). QA con MCP: consola limpia, AWS como clase devicons, WordPress presente; n8n/Zapier/AI Agents aun no renderizan por limitacion de etapa (T3/T5 PENDING, renderer mapea 6 tipos), no CON CAMBIOS de T4. INV-06 aplicada desde el inicio (sin reintento). Hallazgo H-1 (baja, 1 ocurrencia): el enunciado del coordinator atribuyo RF-13 a T4, pero RF-13 es de T3/T5 y a T4 le corresponden RF-11/RF-14/RF-17; registrado en FINDINGS.md sin promover, spec no alterada. Coordinator sincronizo plan, 5 MT, grafo y MEMORY.md.

- T2 de la 002 cerro VALIDATED el 2026-11-20: 5 MT en 5 invocaciones (INV-05), 18 veredictos APROBADO (6 impl, 6 reviewer, 6 qa), supervisor BIEN (0 fallos, recomendacion VALIDAR). improvement post-implementer/post-reviewer/post-QA/post-supervisor CUMPLE (informe post-QA en specs/improvements/2026-11-20-18-30-00-qa-T2-verificacion-post-qa.md). Unico cambio de producto: 4 ficheros locale, skills.backend.title="BACKEND" en es.json:104/es.js:105/en.json:103/en.js:104, ai.title y tools.title intactos, 125 claves sin duplicados, LOCALE_OK true/DUPLICATES false. CA-24/25/26 PASA. QA con MCP via coordinator: browser.reload gen 4, loadError null, exactBackendCount=1 en DIV.subheading mb-3, hasOldEs/hasOldEn=false, consola messages=[]. Contexto fuera de allowlist de T2: hasIA/hasAppliedAI/hasTools=false y FRONTEND AND CLIENT son estado actual de otros encabezados del renderer, no atribuidos a T2 (T3/T5 pendientes). INV-06 aplicada desde el inicio sin reintento. Sin hallazgos nuevos ni regresiones. Coordinator sincronizo plan, 5 MT, grafo y MEMORY.md.

- NUEVOS PEDIDOS HUMANOS (2026-11-20, cambian requisitos de la asignacion cerrada de la spec 001, ya validada): (1) icono de AWS roto - URL actual amazonwebservices-original-wordmark.svg en assets/data-resume.*:297; (2) agregar un 7o grupo de automatizaciones e IA y sacar la IA de BACKEND_AI; (3) en el nuevo grupo poner Make, Activepieces, etc.; (4) agregar WordPress a skills. Enrutamiento: spec NUEVA (002) gobernada por planner; NO alterar la spec 001 validada. Datos relevantes: BACKEND_AI tiene hoy AI Agents(fa-cogs), Google AI Studio API, OpenAI API y Activepieces; Make esta en DEVOPS_SERVER; BACKEND_AI tiene 11 skills. Coordinator espera decision humana sobre composicion del grupo, grupo de WordPress y alcance de "etc." antes de abrir la spec.""

## Grafo de tareas 002
| Tarea | Objetivo | Depende de | Expone | Estado |
|---|---|---|---|---|
| T1 | Corregir icono AWS en datos | - | aws-icon-fix-v1 | VALIDATED (impl/reviewer/QA APROBADO, supervisor BIEN; INV-06 por reintento MT5) |
| T2 | Ajustar claves de locale | - | locale-keys-v2 | VALIDATED (5 MT en 5 invocaciones INV-05, 18 veredictos APROBADO, supervisor BIEN; improvement post-impl/post-reviewer/post-QA/post-supervisor CUMPLE; distinta de T2 de la 001, locale-keys-v1) |
| T3 | Anadir contenedor 7o grupo y hoja devicons | T2 | skills-dom-v2 | IN PROGRESS (MT-1 en curso; distinta de T3 de la 001, skills-dom-v1) |
| T4 | Reestructurar datos a 7 grupos y 91 skills | T1 | skills-schema-v2 | VALIDATED (5 MT, 16 veredictos APROBADO, supervisor BIEN; improvement post-implementer/post-reviewer/post-QA CUMPLE; INV-06 aplicada desde el inicio) |
| T5 | Renderizar 7 grupos y clases devicons | T3, T4 | skills-render-v2 | PENDING |
| T6 | Mejora visual y de UX | T3, T5 | visual-ux-v1 | PENDING |
| T7 | Auditoria de alcance y cobertura | T1-T6 | scope-audit-v2 | PENDING |

Regla: T1 y T2 elegibles sin dependencias y sin solape de allowlist; coordinator invoca una a la vez. Consumos huerfanos 0. 5 MT por tarea, diseno con cadencia de una MT por invocacion (INV-05).

## Reglas de versionado
- Permiso: add, commit, push, tag, branch, reset y revert requieren autorizacion humana explicita para esa accion. Commit y push son permisos separados. Solo lectura (status, diff, log) es libre.
- Nombres de ramas: DESCONOCIDO - requiere confirmacion humana.
- Formato de mensajes de commit: DESCONOCIDO - requiere confirmacion humana.
- Formato de tags: DESCONOCIDO - requiere confirmacion humana.
- Rama base para ramas de tarea: DESCONOCIDO - requiere confirmacion humana.

## Grafo de tareas 001
| Tarea | Objetivo | Depende de | Expone | Estado |
|---|---|---|---|---|
| T1 | Datos: posicionamiento y esquema de 6 grupos | - | group-schema-v1 | VALIDATED (impl/reviewer/QA APROBADO, supervisor BIEN) |
| T2 | Locale: 7 claves nuevas en 4 archivos | - | locale-keys-v1 | VALIDATED (impl/reviewer/QA APROBADO, supervisor BIEN) |
| T3 | HTML: hero unificado y 6 grupos accesibles | T1, T2 | skills-dom-v1 | VALIDATED (impl/reviewer/QA APROBADO, supervisor BIEN) |
| T4 | Renderizado de 6 grupos en js/resume.js | T1, T2, T3 | skills-render-v1 | VALIDATED (impl/reviewer/QA APROBADO, supervisor BIEN) |
| T5 | Auditoria de delimitacion de alcance | T1-T4 | scope-audit-v1 | VALIDATED (reviewer/QA APROBADO, supervisor BIEN, sin veredictos impl por diseno) |

Regla: T1 y T2 son elegibles sin dependencias y no solapan allowlist; el coordinator solo invoca una tarea a la vez. Verificacion sin servidor, abriendo rafael-emilio-guzman/index.html.

## Preguntas abiertas
- Fechas de Acristo, Cesticom, Full Sites, Xiomex y Workana: DESCONOCIDO - el humano debe declarar mes y anio de inicio y fin. Sin ellas, `check.js` bloquea los CV que incluyan esos puestos (spec 036).
- Convenciones de Git (ramas, commits, tags y rama base): bloquea cualquier operacion de version-control.
- Q1 RESUELTA 2026-11-20: humano confirmo "Full-stack software developer" como cadena canonica en ingles; es la canonical definitiva de RF-01/RF-02.
- Q2 RESUELTA 2026-11-20: humano decidio mantener las claves de experiencia como cargos historicos, fuera de alcance por RF-09. No se amplia la spec. Hallazgo `posicionamiento-vs-cargo-historico` queda registrado con 1 ocurrencia sin promocion.
- Q3 RESUELTA 2026-11-20: humano indico "es html no necesita servidor". QA debe verificar abriendo rafael-emilio-guzman/index.html directamente; si el fetch de locale/* falla por esquema file://, reportar limitacion de entorno (ENTORNO DEFICIENTE), no cambiar la spec.
- Sincronizacion entre assets/data-resume.json y assets/data-resume.js: resuelta como restriccion operativa (ambos deben actualizarse); la unificacion del consumo no esta autorizada en la spec de interfaz actual.
- Aplicacion del posicionamiento "desarrollador de software full-stack" en los datos del CV: requiere una spec autorizada.
- Mejora general RESUELTA 2026-11-20: humano pidio mejora completa, autorizo spec 002 nueva y delego el orden. Se cierra 001 (T2-T5) y luego se abre 002. Guías modern-web-guidance disponibles como archivos locales, consultables por lectura.
- Migracion completa de la landing del CV a Tailwind CSS (sin estilos inline): pendiente de definir version, compilacion y retiro de Bootstrap/jQuery.

## Como mantener este archivo
- Lee la raiz del proyecto antes de operar.
- Actualiza las decisiones duraderas y los cambios de estado significativos.
- Actualiza el arbol con fecha cuando la estructura cambie materialmente.
- No uses este archivo como registro de actividad tarea por tarea.
- Solo coordinator escribe este archivo despues del bootstrap.
