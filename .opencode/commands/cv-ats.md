---
description: Generar un CV PDF optimizado para ATS a partir de una oferta pegada o adjunta como imagen
agent: cv-ats
---

Inicia el flujo `cv-ats`. Pide al usuario que pegue aqui mismo el texto completo
de la oferta o adjunte una o varias imagenes del anuncio (no como argumento del
comando). Sigue las seis pasos del agente: guardar la oferta, extraer meta.json,
detenerte para la primera aprobacion, construir cv.json y la vista previa,
detenerte para la segunda aprobacion, y finalmente renderizar y verificar con
los scripts de `scripts/cv/`. No escribas claves, no uses red, no hagas Git y no
modifiques la web publica ni las specs.

## Interaccion

Toda pregunta o confirmacion (dudas de la oferta, puerta 1, puerta 2, fallos de
`check.js`) se muestra con la herramienta de preguntas y opciones; nunca pidas
"responde apruebo" en prosa. Si el selector no esta disponible, dilo y usa texto
numerado.

## Entrada por imagen

- Transcribe solo lo visible con el modelo de la sesion; marca lo ilegible como
  `[ilegible]` y lo ausente como `[no consta]`, y registra cada marca en
  `senales_de_alerta` de `meta.json`. No inventes requisitos, funciones,
  horarios ni sueldos.
- Guarda el texto en `jobs/<slug>/job.txt` y declara
  `"origen_entrada": "imagen"` en `meta.json` cuando escribas el borrador
  (`"texto"` si fue pegado). Es metadato de auditoria: `build.js` y `check.js`
  no lo consumen.
- Si el modelo de la sesion no puede leer imagenes, pide la oferta como texto.
- Si la oferta no declara al menos 3 requisitos o funciones verificables, no
  escribas `meta.json` aprobado: aplica el cuestionario de completado y, si aun
  falta, detente. Un cartel con puestos y telefono no basta para optimizar un CV.

## Cuestionario de completado

Cuando falte informacion, usa la herramienta de preguntas con opciones
seleccionables, no una lista de texto: el humano debe poder marcar. Una sola
tanda, en el idioma de la oferta, maximo 8 preguntas y solo lo que no conste.
Usa `multiple: true` cuando se puedan marcar varias opciones.

1. Puesto: cada puesto de la oferta, mas "Ambos".
2. Funciones: atencion en tienda, venta, caja, inventario, reposicion y
   exhibicion.
3. Modalidad y horario: presencial completo, medio tiempo, fines de semana,
   otro.
4. Publico y metas: con metas, sin metas, sin atencion al publico.
5. Productos y sistemas: electronica y accesorios, electrodomesticos, camaras,
   dispositivos inteligentes, facturacion, inventario.
6. Requisitos: experiencia previa, estudios, manejo de caja, licencia, idiomas,
   ninguno.
7. Contrato y sueldo: fijo, comision, mixto, no se.
8. Postulacion: solo WhatsApp, WhatsApp y tienda, otro.

Guarda preguntas y respuestas en `jobs/<slug>/aclaraciones.md`. Lo confirmado
contextualiza la vacante y puede sumar keywords; nunca anade empresas, fechas,
tecnologias ni metricas al CV. No preguntes datos del candidato que ya estan en
`assets/data-resume.json`. Maximo dos rondas de preguntas; tras la segunda, pide
el texto completo y no generes. Si el selector no esta disponible, escribe el
cuestionario numerado como respaldo y dilo.

## Enfoque del CV

- Oferta de desarrollo: `"areas_incluidas": ["desarrollo", "datos",
  "automatizacion", "diseno"]`, 35 skills y 7 experiencias.
- Oferta de comercio, venta, almacen o soporte: `"enfoque": "comercial"`,
  `"max_experiencias": 1` o `2` y `"areas_incluidas": ["soporte"]`. El CV
  incluye solo skills de soporte, omite Tecnologias por puesto y rotula el
  bloque tecnico como Soporte Tecnico y Electronica.
- Puesto mixto: combina areas, por ejemplo `["soporte", "desarrollo"]`.
- QA Automation: `areas_incluidas: ["qa", "desarrollo"]`. Los anos reales de
  QA estan en `about.qa_years` (1-2); si la oferta pide 5 o mas, avisar y no
  inflar la experiencia.
- Las skills se agrupan por area; el orden de `areas_incluidas` ordena los
  bloques y las blandas van al final.
- Cada skill declara `type` y `area` como arrays; el primer valor es el
  primario. `type` agrupa la web y `area` selecciona el CV. Las blandas se
  agregan siempre.

Toda oferta hereda automaticamente los ajustes comunes de
`scripts/cv/defaults.json` y `templates/cv/cv.html`: PDF en una pagina, en
formato carta u oficio segun la cantidad de contenido, resumen y descripciones
concisas, 7 experiencias (1-2 con enfoque comercial),
2 bullets por rol, 35 skills
mas las 8 habilidades blandas en Skills, hasta 4 entradas de educacion, contacto
en 3 lineas (Email/Phone/Telegram, LinkedIn/Workana y
GitHub/GitLab/Portfolio) con el telefono como enlace de WhatsApp, cabecera con
Venezuela / America/Caracas (UTC-4) / Remoto, seccion Idiomas (Espanol nativo,
Ingles A2) y espaciado
uniforme entre secciones. Las lineas de los certificates largos se omiten en el
PDF para conservar una sola pagina; el dato sigue intacto en la fuente. No vuelvas a pedir esos valores en `meta.json`:
solo sobreescribelos si la oferta requiere algo distinto.

## Configuracion del PDF (no repetir en cada oferta)

- `templates/cv/cv.html`: `@page { size: {{PAGE_SIZE_CSS}}; margin: 0.28in; }`
  con `carta` (8.5 x 11 in) u `oficio` (8.5 x 13 in), cuerpo 8.2pt,
  interlineado 1.06, secciones con margen superior 7pt y linea inferior,
  experiencias y educacion con 6pt entre entradas, una sola columna, sin
  tablas, grid ni imagenes. Incluye cabecera de ubicacion/zona horaria/
  modalidad, seccion de Idiomas y meta `cv-page-size`.
- `scripts/cv/render.js`: detecta la cantidad de contenido y elige el formato:
  intenta primero carta y cambia a oficio solo si el contenido se desborda; si
  no cabe ni en oficio, falla y hay que reducir contenido. Usa
  `preferCSSPageSize: true` con `playwright-core` sobre Edge/Chrome local; no
  descarga navegadores, no usa red ni credenciales. Imprime `PAGE=carta` u
  `PAGE=oficio`.
- `scripts/cv/check.js`: 34 comprobaciones. Verifica la capa de texto, los
  encabezados y etiquetas en el idioma del CV, ubicacion/zona horaria/
  modalidad, Idiomas con nivel, cobertura literal de keywords >= 90%,
  must_haves cubiertos o con excepcion, fechas mes/anio, orden cronologico
  inverso, PDF <= 4 MB con texto seleccionable, una pagina en formato carta u
  oficio coherente con `cv.html`, ids genericos en `meta.json`, defaults y
  `cv.json`, y experiencias sin descripcion concreta.
- `scripts/cv/defaults.json`: resumen conciso, 35 skills + 8 blandas,
  2 bullets por rol, 7 experiencias, hasta 4 de educacion, contacto en 3 filas.

Objetivo: el PDF sale en **una pagina**, en formato **carta** si el contenido
cabe o **oficio** si necesita mas altura. Las URLs largas de certificates no
se imprimen porque no aportan al ATS y desplazan el ultimo bloque a la pagina 2.
Si una oferta nueva excede el espacio de una pagina oficio, reduce contenido
desde `meta.json` con aprobacion humana; no edites el PDF ni el reporte a mano.

## ATS de RecluIT

La plataforma acepta PDF o DOCX de 4 MB como maximo y filtra por palabras clave
tecnicas, formato legible y requisitos obligatorios. El generador cumple:

- PDF de una pagina en carta u oficio segun el contenido, texto seleccionable,
  sin imagenes ni escaneos.
- Una sola columna, encabezados estandar: Resumen Profesional, Habilidades
  Tecnicas, Experiencia Laboral, Educacion e Idiomas (o sus equivalentes en
  ingles: Professional Summary, Technical Skills, Work Experience, Education,
  Languages).
- Ubicacion, zona horaria, nivel de ingles y modalidad visibles en la cabecera.
- Experiencia en orden cronologico inverso con mes y anio de inicio y fin.
- Keywords literales de la oferta; los must_haves deben estar cubiertos o
  contar con una excepcion autorizada por el humano en `excepciones_ats`.

## Entrega

Al terminar `build.js` y al terminar `render.js` + `check.js`, entrega enlaces
clicables absolutos (sustituye `<raiz>` por la raiz del proyecto):

- [CV JSON](file:///<raiz>/jobs/<slug>/cv.json)
- [Vista previa](file:///<raiz>/cv-output/<slug>/cv.html)
- [PDF](file:///<raiz>/cv-output/<slug>/Rafael%20Guzman%20CV.pdf)
- [Reporte ATS](file:///<raiz>/cv-output/<slug>/ats-report.md)

Si el navegador del escritorio esta disponible, abre la vista previa o el PDF;
si no, dilo. No entregues solo rutas relativas.

## Criterio de reclutador

- Experiencias en orden cronologico inverso por fecha de fin; las que no tienen
  fecha, al final. `orden_experiencias: "relevancia"` es la excepcion.
- Skills relevantes: nada de listas de 40 para llenar espacio. El build incluye
  las que la oferta menciona y completa a un minimo de 12.
- Titular y resumen solo con tecnologias evidenciadas en los logros de
  experiencia. El build registra las que no lo estan en `gaps.md`.
- Si faltan `must_haves`, decirlo antes de construir y advertir el riesgo de
  filtro ATS; no prometerlos en el titular ni en el resumen.
- Keywords solo evidenciables: fuera modalidad, ubicacion, sueldo y titulos que
  no sean el tuyo.
- Cada skill trae `experiences` con las experiencias donde se uso; usalo para
  ubicar la tecnologia en el rol correcto.
- Un solo titular por CV, el que mejor se ajuste. Para WordPress, PHP, Laravel o
  APIs REST: `Desarrollador Full Stack Web | WordPress, PHP, Laravel y APIs REST`.
  Para QA Automation: `QA Automation | Playwright, APIs REST y GraphQL`.

## Reglas de calidad (orden obligatorio)

1. **Puerta ATS primero.** `check.js` debe terminar al 100% antes de mostrar o
   entregar el PDF. Hoy exige 34 comprobaciones: encabezados y etiquetas en el
   idioma del CV, una sola columna, sin imagenes, capa de texto, firma, extension
   y tamano PDF (maximo 4 MB), texto seleccionable, una pagina carta u oficio
   coherente con `cv.html`, sin claves
   internas visibles, ubicacion/zona horaria/modalidad, Idiomas con nivel,
   contacto en 3 filas sin duplicados, habilidades blandas visibles, ids
   descriptivos, experiencias descritas, email/telefono/URL, fechas mes/anio en
   el idioma del cuerpo, orden cronologico inverso, cobertura de keywords >= 70%,
   keywords literales >= 90%, must_haves cubiertos o con excepcion autorizada y
   campos propuestos aprobados y contados.
2. **Nunca exponer terminos internos.** No dejar salir al PDF claves como
   `TRANSVERSAL`, `FRONTEND_CLIENT`, `BACKEND_AI`, `DEVOPS_SERVER`,
   `source_index` ni etiquetas de otro idioma. Las etiquetas visibles permitidas
   son las de `labelsFor(idioma)` y `groupLabelsFor(idioma)` de
   `scripts/cv/template.js`, las de contacto y `Technologies`/`Tecnologías`.
   En espanol la etiqueta es "Habilidades Blandas"; en ingles, "Soft Skills".
3. **Prohibidos los datos genericos.** En `meta.json` las experiencias se
   refieren por el nombre real de la empresa (o por el id descriptivo de la
   fuente), nunca por marcadores como `work1`, `work4`, `job2` ni parecidos.
   `scripts/cv/quality.js` es la unica fuente de esta regla: resuelve por id,
   luego por empresa y solo por rol si el rol es unico; un rol repetido como
   "Full stack developer" no resuelve. La aplica `build.js` antes de escribir
   `cv.json` y `check.js` antes de entregar el PDF, incluidos defaults y
   `cv.json`.
4. **Toda experiencia laboral debe estar bien descrita.** Cada entrada del CV
   necesita rol real, empresa real y al menos un logro concreto de 40 o mas
   caracteres. Se rechazan frases comodin como "I developed web applications",
   "responsible for", "various tasks", "tareas varias" o texto que termine en
   "etc". Usa las descripciones especificas de `locale/<idioma>.json` o propón
   una version corta con tecnologia o resultado verificable en `bullets_propuestos`.
   `source_index` debe ser entero y apuntar a un bullet real de esa empresa;
   `quality.js` rechaza listas, textos vacios e indices fuera de rango.
5. **Puerta humana de coherencia despues.** Con el ATS en verde, el humano
   revisa: datos reales contra `assets/data-resume.json`, titular coherente con
   la oferta, contactos completos (WhatsApp y Portfolio incluidos), habilidades
   blandas con su etiqueta del idioma, que ninguna experiencia parezca relleno, fechas sin
   contradicciones, idioma del cuerpo y legibilidad en una pagina carta u oficio. El titular
   propuesto lleva `titular_origen` y `titular_aprobado` y cuenta como otro campo
   propuesto; `campos_propuestos` se calcula, nunca se edita a mano.
6. **Si algo falla**, volver a `meta.json` o a la plantilla, pedir nueva
   aprobacion y repetir build/render/check. No editar el PDF ni el reporte a mano.
