'use strict';

const zlib = require('zlib');

/*
 * check.js - Verificacion heuristica ATS.
 * Analiza la capa de texto del HTML que alimenta el PDF, porque es la fuente
 * autoritativa del texto que se imprime. No afirma que un ATS concreto apruebe.
 */

const {
  readJson, readText, writeText, exists, fail, norm,
  buildVariants, matches, literalMatches, slugify, MONTHS, cvPdfName, PAGE_SIZES,
} = require('./lib');
const { labelsFor, groupLabelsFor } = require('./template');
const {
  GENERIC_ID_RE, problemasExperiencia, camposPropuestosPendientes, contarCamposPropuestos,
} = require('./quality');

const slugArg = (process.argv[2] || '').trim();
if (!slugArg) fail('Uso: node scripts/cv/check.js <slug>');

const slug = slugify(slugArg);
const cvRel = 'jobs/' + slug + '/cv.json';
const metaRel = 'jobs/' + slug + '/meta.json';
const htmlRel = 'cv-output/' + slug + '/cv.html';
if (!exists(cvRel)) fail('Falta ' + cvRel);

const cvRaw = readText(cvRel);
const cv = readJson(cvRel);
const namedPdfRel = 'cv-output/' + slug + '/' + cvPdfName(cv);
const legacyPdfRel = 'cv-output/' + slug + '/cv.pdf';
const pdfRel = exists(namedPdfRel) ? namedPdfRel : legacyPdfRel;
for (const rel of [metaRel, htmlRel, pdfRel]) {
  if (!exists(rel)) fail('Falta ' + rel);
}

const meta = readJson(metaRel);
const defaults = readJson('scripts/cv/defaults.json');
const html = readText(htmlRel);
const pdf = require('fs').readFileSync(require('path').resolve(__dirname, '..', '..', pdfRel));

function stripTags(value) {
  return value.replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/* Comprueba que el PDF tenga capa de texto real, no solo una imagen escaneada:
 * fuentes embebidas y operadores de texto (Tj/TJ) en los streams. */
function pdfHasTextLayer(buffer) {
  const raw = buffer.toString('latin1');
  if (!/\/Font\b/.test(raw)) return false;
  let index = 0;
  let textOperators = 0;
  while ((index = raw.indexOf('stream', index)) !== -1) {
    let start = index + 'stream'.length;
    if (raw[start] === '\r') start += 1;
    if (raw[start] === '\n') start += 1;
    const end = raw.indexOf('endstream', start);
    if (end === -1) break;
    index = end + 'endstream'.length;
    const chunk = buffer.subarray(start, end);
    let data = chunk;
    try {
      data = zlib.inflateSync(chunk);
    } catch (error) {
      /* Stream sin compresion o con otro filtro: se revisa tal cual. */
    }
    if (/\bTj\b|\bTJ\b/.test(data.toString('latin1'))) textOperators += 1;
  }
  return textOperators > 0;
}

/* Lee las cajas de pagina del PDF (MediaBox) para identificar el formato. */
function pdfPageBoxes(buffer) {
  const raw = buffer.toString('latin1');
  const boxes = raw.match(/\/MediaBox\s*\[\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s*\]/g) || [];
  return boxes.map(box => {
    const values = box.match(/-?[\d.]+/g).map(Number);
    return {
      width: Math.abs(values[2] - values[0]),
      height: Math.abs(values[3] - values[1]),
    };
  });
}

const text = stripTags(html);
const textNorm = norm(text);
const checks = [];
function add(id, ok, detail) {
  checks.push({ id, ok: !!ok, detail });
}

/* Encabezados y etiquetas en el idioma del CV. El cuerpo y la estructura
 * siguen el idioma de la oferta; no se exige ingles si la oferta es espanol. */
const labels = labelsFor(cv.idioma || meta.idioma, cv.enfoque === 'comercial' ? 'comercial' : 'tecnico');
const headings = [
  labels.headings.summary,
  labels.headings.skills,
  labels.headings.experience,
  labels.headings.education,
  labels.headings.languages,
];
for (const heading of headings) {
  add('heading:' + heading, text.includes(heading), 'Encabezado estandar presente');
}

/* Ubicacion, zona horaria y modalidad deben estar visibles en la parte
 * superior, antes del resumen, porque los reclutadores filtran por pais,
 * zona horaria y modalidad. */
const fields = labels.fields || {};
const datosCabecera = [
  [fields.location, cv.ubicacion],
  [fields.timezone, cv.zona_horaria],
  [fields.availability, cv.modalidad],
];
const cabeceraOK = datosCabecera.every(par => par[0] && par[1] && text.includes(par[1]));
const indiceCabecera = fields.location ? text.indexOf(fields.location) : -1;
const indiceResumen = text.indexOf(labels.headings.summary);
add('ubicacion-disponibilidad', cabeceraOK && indiceCabecera >= 0 && indiceResumen > indiceCabecera,
  cabeceraOK ? 'Ubicacion, zona horaria y modalidad presentes en la cabecera' : 'Falta ubicacion, zona horaria o modalidad');

/* La seccion Idiomas debe existir y declarar cada idioma con su nivel. */
const idiomas = Array.isArray(cv.idiomas) ? cv.idiomas : [];
const idiomasOK = idiomas.length > 0 && text.includes(labels.headings.languages)
  && idiomas.every(item => item.nombre && text.includes(item.nombre)
    && (!item.nivel || text.includes(item.nivel)));
add('idiomas-visibles', idiomasOK,
  idiomasOK ? idiomas.length + ' idiomas con nivel visible' : 'Falta la seccion Idiomas o algun nivel');

add('single-column', !/column-count|display\s*:\s*grid|display\s*:\s*flex|<table/i.test(html),
  'Sin tablas, grid ni columnas para maquetar');
add('no-images', !/<img|\.png|\.jpg|\.svg|fa fa-/i.test(html), 'Sin imagenes ni iconos como contenido');
add('text-layer', stripTags(html).length > 400, 'Capa de texto suficiente');
add('pdf-signature', pdf.slice(0, 5).toString() === '%PDF-', 'Cabecera PDF valida');
add('pdf-extension', /\.pdf$/i.test(pdfRel), 'Extension PDF: ' + pdfRel.split('/').pop());
add('pdf-size', pdf.length > 8000, 'PDF mayor que 8 KB (' + pdf.length + ' bytes)');
const MAX_PDF_BYTES = 4 * 1024 * 1024;
add('pdf-max-size', pdf.length <= MAX_PDF_BYTES,
  'PDF de ' + (pdf.length / 1024 / 1024).toFixed(2) + ' MB (maximo 4 MB)');
add('pdf-text-layer', pdfHasTextLayer(pdf), 'PDF con fuentes y texto seleccionable');
const pageCount = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
add('pdf-pages', pageCount === 1, 'Paginas: ' + pageCount + ' (objetivo: 1 pagina carta u oficio)');

/* El formato debe ser carta u oficio y coincidir con el que render.js declaro
 * en cv.html tras detectar la cantidad de contenido. */
const boxes = pdfPageBoxes(pdf);
const firstBox = boxes[0];
const declaredPage = (html.match(/<meta\s+name="cv-page-size"\s+content="([^"]+)"/i) || [])[1] || '';
const declaredSize = PAGE_SIZES[declaredPage] || null;
const matchedSize = firstBox
  ? Object.values(PAGE_SIZES).find(size => Math.abs(firstBox.width - size.widthPt) <= 2
    && Math.abs(firstBox.height - size.heightPt) <= 2)
  : null;
const pageSizeOK = !!matchedSize && !!declaredSize && matchedSize.id === declaredSize.id;
add('pdf-page-size', pageSizeOK,
  firstBox
    ? 'Formato PDF: ' + (matchedSize ? matchedSize.label : 'desconocido')
      + ' (' + firstBox.width.toFixed(0) + ' x ' + firstBox.height.toFixed(0) + ' pt)'
      + '; declarado en cv.html: ' + (declaredSize ? declaredSize.label : (declaredPage || 'ninguno'))
    : 'No se pudo leer el MediaBox del PDF');

/* Etiquetas visibles: solo las definidas por la plantilla, mas las de contacto. */
const allowedLabels = new Set([]
  .concat(Object.values(labels.areas || {}), Object.values(groupLabelsFor(cv.idioma || meta.idioma, cv.enfoque === 'comercial' ? 'comercial' : 'tecnico')),
    Object.values(labels.fields || {}), [labels.technologies],
    (cv.contacto || []).map(c => c.display || c.label)));
const visibleLabels = (html.match(/<b>([\s\S]*?)<\/b>/g) || [])
  .map(b => b.replace(/<\/?b>/g, '').replace(/:$/, '').trim());
const unexpectedLabels = visibleLabels.filter(label => label && !allowedLabels.has(label));
add('labels-estandar', unexpectedLabels.length === 0,
  unexpectedLabels.length
    ? 'Etiquetas no estandar: ' + unexpectedLabels.join(', ')
    : 'Solo etiquetas estandar del idioma del CV');

/* Ninguna clave interna debe filtrarse al texto visible del PDF. */
const internalTokens = ['TRANSVERSAL', 'FRONTEND_CLIENT', 'BACKEND_AI', 'DEVOPS_SERVER',
  'AUTOMATION_AI', 'source_index', 'softskills', '{{', '}}'];
const leakedTokens = internalTokens.filter(token => text.toLowerCase().includes(token.toLowerCase()));
add('sin-jerga-interna', leakedTokens.length === 0,
  leakedTokens.length ? 'Claves internas visibles: ' + leakedTokens.join(', ') : 'Sin claves internas visibles');

/* El contacto debe conservar las tres filas acordadas, sin perder ni duplicar datos. */
const lineasContacto = Array.isArray(cv.contacto_lineas) ? cv.contacto_lineas : [];
const etiquetasLineas = [].concat(...lineasContacto);
const etiquetasContacto = (cv.contacto || []).map(c => c.label);
const lineasEnHtml = (html.match(/class="contact-line"/g) || []).length;
const contactoOK = lineasContacto.length > 0
  && lineasEnHtml === lineasContacto.length
  && etiquetasLineas.length === etiquetasContacto.length
  && etiquetasContacto.every(label => etiquetasLineas.filter(x => x === label).length === 1);
add('contacto-lineas', contactoOK,
  contactoOK ? lineasContacto.length + ' filas, sin duplicados' : 'Las filas no cubren todos los contactos');

/* Las habilidades blandas deben aparecer con una etiqueta clara en Skills. */
const softTitles = (cv.habilidades || [])
  .filter(h => (Array.isArray(h.tipos) ? h.tipos : [h.tipo]).includes('TRANSVERSAL'))
  .map(h => h.titulo);
const softLabel = (labels.areas && labels.areas.blandas) || labels.groups.TRANSVERSAL;
const softOK = softTitles.length > 0 && text.includes(softLabel)
  && softTitles.every(titulo => text.includes(titulo));
add('soft-skills-visibles', softOK,
  softOK ? softTitles.length + ' habilidades blandas visibles' : 'Falta la seccion ' + softLabel + ' o alguna habilidad');

/* Ninguna referencia de relleno (work1, job2, ...) llega a meta, defaults ni cv.json. */
const refsExperiencia = [].concat(
  meta.experiencias_incluidas || [],
  Object.keys(meta.bullets_propuestos || {}),
  defaults.experiencias_incluidas || [],
  Object.keys(defaults.bullets_concisos || {}),
  (cv.experiencia || []).map(job => job.id),
);
const refsGenericas = refsExperiencia.map(String).filter(ref => GENERIC_ID_RE.test(ref));
const idsEnTexto = cvRaw.match(new RegExp('\\b(?:' + GENERIC_ID_RE.source.slice(1, -1) + ')\\b', 'gi')) || [];
const genericos = refsGenericas.concat(idsEnTexto);
add('ids-descriptivos', genericos.length === 0,
  genericos.length ? 'Referencias genericas: ' + Array.from(new Set(genericos)).join(', ')
    : 'Experiencias referidas por nombre real');

/* Toda experiencia del CV debe tener rol, empresa y logros concretos. */
const experienciasMalas = (cv.experiencia || [])
  .map(job => ({ id: job.id, problems: problemasExperiencia(job) }))
  .filter(item => item.problems.length);
add('experiencias-descritas', experienciasMalas.length === 0,
  experienciasMalas.length
    ? experienciasMalas.map(item => item.id + ': ' + item.problems.join(', ')).join('; ')
    : (cv.experiencia || []).length + ' experiencias con rol, empresa y logros concretos');

const emailMatch = text.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/);
add('contact-email', !!emailMatch, emailMatch ? emailMatch[0] : 'No encontrado');
add('contact-phone', /\+?\d{9,13}/.test(text), 'Telefono en texto plano');
add('contact-url', /linkedin\.com|github\.com/.test(text), 'URL profesional en texto plano');

const mesesEn = text.match(new RegExp('\\b(?:' + MONTHS.en.join('|') + ')\\s+\\d{4}\\b', 'g')) || [];
const mesesEs = text.match(new RegExp('\\b(?:' + MONTHS.es.join('|') + ')\\s+\\d{4}\\b', 'g')) || [];
const fechasCorrectas = cv.idioma === 'es' ? mesesEs : mesesEn;
const fechasIncorrectas = cv.idioma === 'es' ? mesesEn : mesesEs;
const fechasOK = fechasCorrectas.length > 0 && fechasIncorrectas.length === 0;
add('fechas-idioma', fechasOK,
  'es=' + mesesEs.length + ' en=' + mesesEn.length
  + (fechasIncorrectas.length ? ';Incorrectas=' + fechasIncorrectas.join(', ') : ''));

/* Cada puesto con fechas debe declarar mes y anio de inicio y fin. Las
 * entradas sin fecha (proyectos propios) se permiten, como maximo una, al final. */
const mesesCv = cv.idioma === 'es' ? MONTHS.es : MONTHS.en;
function parseDate(value) {
  if (!value) return null;
  const text = String(value).trim();
  if (/^(Actualidad|Present)$/i.test(text)) return Infinity;
  const pattern = new RegExp('^(' + mesesCv.join('|') + ')\\s+(\\d{4})$', 'i');
  const match = text.match(pattern);
  if (!match) return NaN;
  const month = mesesCv.findIndex(name => name.toLowerCase() === match[1].toLowerCase());
  return month >= 0 ? Number(match[2]) * 12 + month : NaN;
}
const erroresFecha = [];
let sinFechas = 0;
const esIndependiente = job => /independiente|autodidacta/i.test(job.id + ' ' + job.rol);
for (const job of cv.experiencia || []) {
  if (!job.desde && !job.hasta) {
    if (esIndependiente(job)) {
      sinFechas += 1;
    } else {
      erroresFecha.push(job.id + ' sin fechas');
    }
    continue;
  }
  for (const campo of ['desde', 'hasta']) {
    const valor = job[campo];
    if (!valor) {
      erroresFecha.push(job.id + '.' + campo + ' vacio');
      continue;
    }
    const fecha = parseDate(valor);
    if (fecha === null || Number.isNaN(fecha)) {
      erroresFecha.push(job.id + '.' + campo + '="' + valor + '"');
    }
  }
}
add('fechas-mes-anio', erroresFecha.length === 0,
  erroresFecha.length
    ? 'Fechas sin mes/anio: ' + erroresFecha.join(', ')
    : (cv.experiencia || []).length - sinFechas + ' puestos con mes y anio; sin fecha=' + sinFechas);

/* Orden cronologico inverso: de la fecha de fin mas reciente a la mas antigua;
 * las entradas sin fecha quedan al final. */
let anterior = null;
let sinFechaVista = false;
const desorden = [];
for (const job of cv.experiencia || []) {
  const fin = parseDate(job.hasta);
  const inicio = parseDate(job.desde);
  const valor = fin !== null && !Number.isNaN(fin)
    ? fin
    : (inicio !== null && !Number.isNaN(inicio) ? inicio : null);
  if (valor === null) {
    sinFechaVista = true;
    continue;
  }
  if (sinFechaVista) desorden.push(job.id + ' con fecha despues de una entrada sin fecha');
  if (anterior !== null && valor > anterior) desorden.push(job.id + ' rompe el orden');
  anterior = valor;
}
add('orden-cronologico-inverso', desorden.length === 0,
  desorden.length ? desorden.join('; ') : 'Experiencias de la mas reciente a la mas antigua');

const vistos = new Set();
const keywords = [].concat((meta.must_haves || []), (meta.keywords || [])).filter(k => {
  const n = norm(k);
  if (!n || vistos.has(n)) return false;
  vistos.add(n);
  return true;
});
/* La cobertura se mide sobre el contenido del CV, no sobre etiquetas o
 * enlaces del HTML. Asi build y check dan el mismo resultado. */
const cvTexto = [
  cv.titular,
  cv.resumen && cv.resumen.texto,
  cv.ubicacion,
  cv.zona_horaria,
  cv.modalidad,
  (cv.idiomas || []).map(i => i.nombre + ' ' + (i.nivel || '')).join(' '),
  (cv.habilidades || []).map(h => h.titulo).join(' '),
  (cv.experiencia || []).map(e => e.rol + ' ' + (e.empresa || '') + ' '
    + (e.bullets || []).map(b => b.texto).join(' ') + ' ' + (e.skills || []).join(' ')).join(' '),
  (cv.educacion || []).map(e => e.titulo + ' ' + (e.universidad || ' ') + ' ' + (e.descripcion || []).join(' ')).join(' '),
].join(' ');
const missing = [];
const found = [];
for (const keyword of keywords) {
  const variants = buildVariants([keyword], meta.sinonimos_adicionales || {});
  const hit = matches(cvTexto, variants);
  (hit ? found : missing).push(keyword);
}
const coverage = keywords.length ? Math.round(found.length / keywords.length * 100) : 0;
add('keyword-coverage', coverage >= 70, coverage + '% (' + found.length + '/' + keywords.length + ')');

/* Los ATS de RecluIT comparan la cadena literal de la oferta contra el CV.
 * Se mide por separado de la cobertura con sinonimos, para no dar por cubierta
 * una keyword que solo aparece como variante. Las excepciones autorizadas por
 * el humano se excluyen y quedan listadas en el reporte. */
const excepciones = Array.isArray(cv.cobertura && cv.cobertura.excepciones_ats)
  ? cv.cobertura.excepciones_ats
  : [];
const excepcionesNorm = new Set(excepciones.map(e => norm(e.keyword)));
const keywordsEstrictas = keywords.filter(k => !excepcionesNorm.has(norm(k)));
const literales = keywordsEstrictas.filter(k => literalMatches(cvTexto, k));
const missingLiteral = keywordsEstrictas.filter(k => !literalMatches(cvTexto, k));
const coberturaLiteral = keywordsEstrictas.length
  ? Math.round(literales.length / keywordsEstrictas.length * 100)
  : 100;
add('keywords-literal', coberturaLiteral >= 90,
  coberturaLiteral + '% (' + literales.length + '/' + keywordsEstrictas.length + ')'
  + (missingLiteral.length ? ';Sin literal=' + missingLiteral.join(', ') : ''));

/* Los must_haves son requisitos obligatorios del filtro: o aparecen literal o
 * existe una excepcion humana con motivo. No se pueden maquillar. */
const mustHaves = (cv.cobertura && cv.cobertura.must_haves) || meta.must_haves || [];
const mustFaltantes = mustHaves.filter(k => !excepcionesNorm.has(norm(k)) && !literalMatches(cvTexto, k));
add('must-haves', mustFaltantes.length === 0,
  mustFaltantes.length
    ? 'Requisitos obligatorios sin evidencia literal: ' + mustFaltantes.join(', ')
    : mustHaves.length + ' requisitos obligatorios cubiertos');

const keywordNorm = new Set(keywords.map(norm));
const excepcionesInvalidas = excepciones.filter(e => !e.keyword || !e.motivo
  || !keywordNorm.has(norm(e.keyword)));
add('excepciones-ats', excepcionesInvalidas.length === 0
  && excepciones.length === excepcionesNorm.size,
  excepcionesInvalidas.length
    ? 'Excepciones sin keyword declarada o sin motivo'
    : excepciones.length + ' excepciones autorizadas y auditables');

const pendientes = camposPropuestosPendientes(cv);
const contados = contarCamposPropuestos(cv);
const propuestosOK = pendientes.length === 0 && cv.campos_propuestos === contados;
add('proposed-approved', propuestosOK,
  propuestosOK
    ? 'Todos los ' + contados + ' campos propuestos estan aprobados y contados'
    : 'Pendientes: ' + (pendientes.join(', ') || 'ninguno')
      + '; declarados=' + cv.campos_propuestos + '; reales=' + contados);

const passed = checks.filter(c => c.ok).length;
const lines = [
  '# ATS report - ' + slug,
  '',
  'Generado: ' + new Date().toISOString(),
  'Idioma del cuerpo: ' + cv.idioma + ' | Encabezados y etiquetas: ' + cv.idioma,
  '',
  'Resultado: ' + passed + '/' + checks.length + ' comprobaciones OK',
  '',
  '| ID | Resultado | Detalle |',
  '|---|---|---|',
].concat(checks.map(c => '| ' + c.id + ' | ' + (c.ok ? 'OK' : 'FALLO') + ' | ' + c.detail + ' |'));
lines.push('', '## Keywords cubiertas', '', found.length ? found.map(k => '- ' + k).join('\n') : '- Ninguna');
lines.push('', '## Keywords ausentes', '', missing.length ? missing.map(k => '- ' + k).join('\n') : '- Ninguna');
lines.push('', '## Requisitos obligatorios', '',
  mustHaves.length ? mustHaves.map(k => '- ' + k + (mustFaltantes.includes(k) ? ' (AUSENTE)' : '')).join('\n') : '- Ninguno');
lines.push('', '## Excepciones ATS autorizadas', '',
  excepciones.length ? excepciones.map(e => '- ' + e.keyword + ': ' + e.motivo).join('\n') : '- Ninguna');
lines.push('', '## Orden de las puertas', '',
  '1. Puerta ATS automatica: este reporte debe quedar al 100% antes de mostrar el PDF.',
  '   Incluye ubicacion, zona horaria y modalidad; seccion Idiomas; encabezados estandar;',
  '   una sola columna; pdf de 4 MB como maximo con texto seleccionable; formato carta u oficio; ids descriptivos;',
  '   experiencias concretas; fechas mes/anio en el idioma del CV; orden cronologico inverso;',
  '   keywords literales al 90% o mas; must_haves cubiertos o con excepcion autorizada;',
  '   campos propuestos aprobados y una sola pagina en formato carta u oficio segun el contenido.',
  '2. Puerta humana de coherencia: revisar datos reales, idioma, contactos, habilidades blandas con su etiqueta del idioma,',
  '   fechas, que ninguna experiencia use texto generico y que el PDF sea legible.',
  'Si falla una comprobacion, corregir desde meta.json o la plantilla y repetir la aprobacion.', '');
lines.push('', '## Nota metodologica', '',
  'El texto se extrae de la capa HTML que genera el PDF y se inspecciona el PDF para',
  'confirmar fuentes embebidas y operadores de texto; no se usa un lector de PDF externo.',
  'Esta verificacion es heuristica: ningun resultado garantiza la decision de un ATS concreto.', '');
writeText('cv-output/' + slug + '/ats-report.md', lines.join('\n'));

console.log('CHECK slug=' + slug + ' OK=' + passed + '/' + checks.length + ' COVERAGE=' + coverage + '%');
console.log('LITERAL=' + coberturaLiteral + '% MUST_HAVES_FALTANTES='
  + (mustFaltantes.join(',') || 'none'));
console.log('REPORT=cv-output/' + slug + '/ats-report.md');
if (passed !== checks.length) {
  console.log('FALLOS=' + checks.filter(c => !c.ok).map(c => c.id).join(','));
  process.exitCode = 1;
}
