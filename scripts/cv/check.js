'use strict';

/*
 * check.js - Verificacion heuristica ATS.
 * Analiza la capa de texto del HTML que alimenta el PDF, porque es la fuente
 * autoritativa del texto que se imprime. No afirma que un ATS concreto apruebe.
 */

const {
  readJson, readText, writeText, exists, fail, norm,
  buildVariants, matches, slugify, MONTHS, cvPdfName,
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
];
for (const heading of headings) {
  add('heading:' + heading, text.includes(heading), 'Encabezado estandar presente');
}

add('single-column', !/column-count|display\s*:\s*grid|display\s*:\s*flex|<table/i.test(html),
  'Sin tablas, grid ni columnas para maquetar');
add('no-images', !/<img|\.png|\.jpg|\.svg|fa fa-/i.test(html), 'Sin imagenes ni iconos como contenido');
add('text-layer', stripTags(html).length > 400, 'Capa de texto suficiente');
add('pdf-signature', pdf.slice(0, 5).toString() === '%PDF-', 'Cabecera PDF valida');
add('pdf-size', pdf.length > 8000, 'PDF mayor que 8 KB (' + pdf.length + ' bytes)');
const pageCount = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
add('pdf-pages', pageCount === 1, 'Paginas: ' + pageCount + ' (objetivo: 1 pagina A4)');

/* Etiquetas visibles: solo las definidas por la plantilla, mas las de contacto. */
const allowedLabels = new Set([]
  .concat(Object.values(labels.areas || {}), Object.values(groupLabelsFor(cv.idioma || meta.idioma, cv.enfoque === 'comercial' ? 'comercial' : 'tecnico')), [labels.technologies],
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
lines.push('', '## Orden de las puertas', '',
  '1. Puerta ATS automatica: este reporte debe quedar al 100% antes de mostrar el PDF.',
  '   Incluye ids descriptivos, experiencias concretas, fechas en el idioma del CV,',
  '   campos propuestos aprobados y una sola pagina A4.',
  '2. Puerta humana de coherencia: revisar datos reales, idioma, contactos, habilidades blandas con su etiqueta del idioma,',
  '   fechas, que ninguna experiencia use texto generico y que el PDF sea legible.',
  'Si falla una comprobacion, corregir desde meta.json o la plantilla y repetir la aprobacion.', '');
lines.push('', '## Nota metodologica', '',
  'El texto se extrae de la capa HTML que genera el PDF, no del PDF mediante un parser externo.',
  'Esta verificacion es heuristica: ningun resultado garantiza la decision de un ATS concreto.', '');
writeText('cv-output/' + slug + '/ats-report.md', lines.join('\n'));

console.log('CHECK slug=' + slug + ' OK=' + passed + '/' + checks.length + ' COVERAGE=' + coverage + '%');
console.log('REPORT=cv-output/' + slug + '/ats-report.md');
if (passed !== checks.length) {
  console.log('FALLOS=' + checks.filter(c => !c.ok).map(c => c.id).join(','));
  process.exitCode = 1;
}
