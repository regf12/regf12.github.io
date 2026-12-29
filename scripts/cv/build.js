'use strict';

/*
 * build.js - Construye un CV ATS a partir de:
 *   jobs/<slug>/meta.json  (extraido por el agente y aprobado por el humano)
 *   assets/data-resume.json
 *   locale/<es|en>.json
 * Salidas:
 *   jobs/<slug>/cv.json
 *   jobs/<slug>/gaps.md
 *   cv-output/<slug>/cv.html  (vista previa)
 * El contenido nuevo queda marcado como propuesto y aprobado=false.
 */

const {
  readJson, writeJson, writeText, exists, fail, norm, tokens,
  buildVariants, countMatches, matches, literalMatches, slugify, formatDateParts,
} = require('./lib');
const { renderHtml } = require('./template');
const {
  resolveExperienciaRef, normalizarPropuestos, validarExperiencias, contarCamposPropuestos,
} = require('./quality');

const slugArg = (process.argv[2] || '').trim();
if (!slugArg) fail('Uso: node scripts/cv/build.js <slug>');

const slug = slugify(slugArg);
const metaRel = 'jobs/' + slug + '/meta.json';
if (!exists(metaRel)) fail('No existe ' + metaRel);

const meta = readJson(metaRel);
if (meta.aprobado !== true) {
  fail('meta.json no aprobado. Revisa ' + metaRel + ' y pon "aprobado": true.');
}

/* Los ajustes comunes viven en defaults.json; meta.json puede sobreescribirlos. */
const defaults = readJson('scripts/cv/defaults.json');
const cfg = Object.assign({}, defaults, meta);

const idioma = meta.idioma;
if (idioma !== 'es' && idioma !== 'en') {
  fail('meta.json debe declarar idioma "es" o "en".');
}
const locale = readJson('locale/' + idioma + '.json');
const data = readJson('assets/data-resume.json');

/* Cabecera ATS: ubicacion, zona horaria, modalidad e idiomas. La fuente es
 * assets/data-resume.json#about y meta.json puede sobreescribir cada dato. */
const acercaDe = data.about || {};
const ubicacion = String(meta.ubicacion || acercaDe.location || '').trim();
const zonaHoraria = String(meta.zona_horaria || acercaDe.timezone || '').trim();
const modalidad = String(meta.modalidad || acercaDe.availability || '').trim();
const idiomasFuente = Array.isArray(meta.idiomas) && meta.idiomas.length
  ? meta.idiomas
  : (acercaDe.languages || []);
const idiomas = idiomasFuente.map((item, i) => {
  const objeto = item && typeof item === 'object';
  return {
    nombre: String(objeto ? (idioma === 'es' ? item.name : (item.name_en || item.name)) : item).trim(),
    nivel: String(objeto ? (idioma === 'es' ? item.level : (item.level_en || item.level)) : '').trim(),
    origen: 'copiado',
    source: Array.isArray(meta.idiomas) && meta.idiomas.length
      ? 'meta.idiomas[' + i + ']'
      : 'assets/data-resume.json#about.languages[' + i + ']',
  };
}).filter(item => item.nombre);

const vistos = new Set();
const keywords = [].concat(meta.must_haves || [], meta.keywords || []).filter(k => {
  const n = norm(k);
  if (!n || vistos.has(n)) return false;
  vistos.add(n);
  return true;
});
const variants = buildVariants(keywords, meta.sinonimos_adicionales || {});

/* Requisitos obligatorios y excepciones autorizadas por el humano. Una
 * excepcion solo puede referirse a una keyword declarada y debe llevar motivo;
 * queda escrita en cv.json y en el reporte ATS para que sea auditable. */
const mustHaves = [].concat(meta.must_haves || []).filter(Boolean);
const mustNorm = new Set(mustHaves.map(norm));
const keywordNorm = new Set(keywords.map(norm));
const excepcionesAts = (Array.isArray(meta.excepciones_ats) ? meta.excepciones_ats : []).map((item, i) => {
  const objeto = item && typeof item === 'object' ? item : { keyword: item };
  const keyword = String(objeto.keyword || '').trim();
  const motivo = String(objeto.motivo || '').trim();
  if (!keyword) fail('meta.excepciones_ats[' + i + '] debe declarar keyword.');
  if (!keywordNorm.has(norm(keyword))) {
    fail('meta.excepciones_ats[' + i + ']: "' + keyword + '" no esta declarada en must_haves ni keywords.');
  }
  if (!motivo) fail('meta.excepciones_ats[' + i + '] debe declarar motivo.');
  return { keyword, motivo };
});
const excepcionesNorm = new Set(excepcionesAts.map(e => norm(e.keyword)));
const maxSkills = Number(cfg.max_skills) > 0 ? Number(cfg.max_skills) : 35;
const maxBullets = Number(cfg.max_bullets_por_rol) > 0 ? Number(cfg.max_bullets_por_rol) : 2;
const enfoque = cfg.enfoque === 'comercial' ? 'comercial' : 'tecnico';
const maxExperiencias = Number(cfg.max_experiencias) > 0 ? Number(cfg.max_experiencias) : 2;

function fechaFin(exp) {
  const f = exp && exp.date_end;
  if (!f || !f.year) return -1;
  const t = new Date((f.month || 'January') + ' 1, ' + f.year).getTime();
  return Number.isFinite(t) ? t : -1;
}

/* Referencias legibles: se acepta el id descriptivo o el nombre de la empresa.
 * Enfoque comercial: sin lista explicita, se usan las experiencias mas
 * recientes, porque la trayectoria de desarrollo no es el eje del CV. */
let experienciasIncluidas = null;
if (Array.isArray(meta.experiencias_incluidas) && meta.experiencias_incluidas.length) {
  experienciasIncluidas = meta.experiencias_incluidas.map(ref => resolveExperienciaRef(data, ref).id);
} else if (enfoque === 'comercial') {
  experienciasIncluidas = (data.experience || []).slice()
    .sort((a, b) => fechaFin(b) - fechaFin(a))
    .slice(0, maxExperiencias)
    .map(e => e.id);
} else if (Array.isArray(cfg.experiencias_incluidas) && cfg.experiencias_incluidas.length) {
  experienciasIncluidas = cfg.experiencias_incluidas.map(ref => resolveExperienciaRef(data, ref).id);
}

const gaps = [];

/* Titular: solo se acepta si hay evidencia en los datos del CV. */
const evidence = [
  (data.about && data.about.titles || []).join(' '),
  locale['home.title'] || '',
  locale['home.text1'] || '',
  locale['home.text2'] || '',
  (data.skills || []).map(s => s.title).join(' '),
  (data.experience || []).map(e => e.role + ' ' + (e.description || []).join(' ')).join(' '),
].join(' ');
const normEvidence = norm(evidence);
const headlineTokens = tokens(meta.titular_propuesto || '').filter(t => t.length > 2);
const headlineHits = headlineTokens.filter(t => normEvidence.includes(t)).length;
let titular = String(meta.titular_propuesto || '').trim();
let titularSource = 'meta.titular_propuesto';
if (!titular || headlineHits === 0) {
  titular = locale['home.role.integral'] || (data.about.titles || [])[1] || (data.about.titles || [])[0] || '';
  titularSource = 'locale/home.role.integral';
  gaps.push('El titular propuesto no tiene evidencia en los datos del CV; se uso el titular real mas cercano.');
}
const titularEsPropuesto = titularSource === 'meta.titular_propuesto';

/* Resumen: propuesto por el agente o, por defecto, texto del locale.
 * El resumen base de defaults.json esta en ingles: solo se usa para CV en
 * ingles; en espanol manda el texto del locale del idioma. */
const resumenPropuesto = String(
  meta.resumen_propuesto || (idioma === 'en' ? cfg.resumen_base : '') || '',
).trim();
const resumen = resumenPropuesto ? {
  texto: resumenPropuesto,
  origen: 'propuesto',
  source: meta.resumen_propuesto ? 'meta.resumen_propuesto' : 'scripts/cv/defaults.json#resumen_base',
  aprobado: false,
} : {
  texto: [locale['home.text1'], locale['home.text2']].filter(Boolean).join(' '),
  origen: 'locale',
  source: 'locale/' + idioma + '.json#home.text1',
  aprobado: true,
};

/* Contacto: texto plano, sin iconos ni imagenes. */
const contacto = ((data.about && data.about.contacts) || []).map((item, i) => {
  const title = item.title || '';
  const link = item.link || '';
  const t = norm(title);
  let label = title;
  let value = link;
  if (t === 'email' || link.startsWith('mailto:')) {
    label = 'Email';
    value = link.replace(/^mailto:/, '');
  } else if (t === 'whatsapp') {
    const match = link.match(/phone=(\d+)/);
    label = 'Phone';
    value = match ? '+' + match[1] : link;
  } else if (t === 'telegram') {
    label = 'Telegram';
  } else if (t === 'linkedin') {
    label = 'LinkedIn';
  } else if (t === 'github') {
    label = 'GitHub';
  }
  const display = idioma === 'es' && label === 'Phone' ? 'Teléfono' : label;
  return {
    label,
    display,
    value,
    url: t === 'whatsapp' ? link : null,
    origen: 'copiado',
    source: 'assets/data-resume.json#about.contacts[' + i + ']',
  };
});

/* Skills: se ordenan por relevancia y se recorta segun max_skills.
 * Las habilidades blandas (TRANSVERSAL) se anaden siempre, aunque no entren
 * en el recorte por relevancia: la seccion Skills debe mostrarlas en todo CV.
 * El titulo visible sigue el idioma del CV: title_es o locale softskillsN. */
let softIdx = 0;
const tiposDe = skill => (Array.isArray(skill.type) ? skill.type : [skill.type]).filter(Boolean);
const areasDe = skill => (Array.isArray(skill.area) ? skill.area : [skill.area]).filter(Boolean);
const todasLasSkills = (data.skills || []).map((skill, i) => {
  const tipos = tiposDe(skill);
  const areas = areasDe(skill);
  const esSoft = tipos.includes('TRANSVERSAL');
  if (esSoft) softIdx += 1;
  return {
    titulo: skill.title,
    tituloEs: esSoft
      ? (locale['skills.softskills' + softIdx] || skill.title)
      : (skill.title_es || skill.title),
    tipo: tipos[0] || null,
    tipos,
    area: areas[0] || null,
    areas,
    experiences: skill.experiences || [],
    soporte: areas.includes('soporte'),
    score: countMatches(skill.title, variants),
    origen: 'copiado',
    source: 'assets/data-resume.json#skills[' + i + '].title',
    indice: i,
  };
});
/* Enfoque comercial: solo skills de soporte/electronica o las que la oferta
 * menciona; no se rellena con stack de desarrollo que no viene al caso.
 * Si meta.areas_incluidas existe, manda la lista explicita de areas. */
const areasIncluidas = Array.isArray(meta.areas_incluidas)
  ? meta.areas_incluidas.map(norm).filter(Boolean)
  : [];
const AREAS_VALIDAS = ['desarrollo', 'datos', 'automatizacion', 'diseno', 'soporte', 'blandas', 'qa'];
const areasInvalidas = areasIncluidas.filter(a => !AREAS_VALIDAS.includes(a));
if (areasInvalidas.length) {
  fail('areas_incluidas invalidas: ' + areasInvalidas.join(', ')
    + '. Valores permitidos: ' + AREAS_VALIDAS.join(', '));
}
const candidatas = areasIncluidas.length
  ? todasLasSkills.filter(s => s.areas.some(a => areasIncluidas.includes(norm(a))))
  : (enfoque === 'comercial'
    ? todasLasSkills.filter(s => s.soporte || s.score > 0)
    : todasLasSkills);
const skillsRelevantesBase = candidatas.filter(s => s.score > 0);
const minimoSkills = Number(cfg.min_skills) > 0 ? Number(cfg.min_skills) : 12;
const expSeleccionadas = new Set(experienciasIncluidas || []);
const relleno = candidatas
  .filter(s => s.score === 0)
  .sort((a, b) => {
    const aMatch = (a.experiences || []).some(id => expSeleccionadas.has(id)) ? 0 : 1;
    const bMatch = (b.experiences || []).some(id => expSeleccionadas.has(id)) ? 0 : 1;
    return aMatch - bMatch || a.indice - b.indice;
  })
  .slice(0, Math.max(0, minimoSkills - skillsRelevantesBase.length));
const skillsRelevantes = skillsRelevantesBase
  .concat(relleno)
  .sort((a, b) => b.score - a.score || a.indice - b.indice)
  .slice(0, maxSkills);
const softSkills = cfg.incluir_soft_skills !== false
  ? todasLasSkills.filter(s => s.tipos.includes('TRANSVERSAL')).slice(0, Number(cfg.max_soft_skills) || 8)
  : [];
const habilidades = skillsRelevantes
  .concat(softSkills.filter(s => !skillsRelevantes.some(h => h.titulo === s.titulo)))
  .map(({ indice, tituloEs, ...rest }) => {
    if (idioma === 'es' && tituloEs) rest.titulo = tituloEs;
    return rest;
  });

/* Traduccion de las tecnologias que aparecen en cada experiencia. */
const skillTitleEs = new Map((data.skills || []).map(s => [s.title, s.title_es || s.title]));

/* Experiencia: bullets se seleccionan y se pueden proponer. El orden por
 * defecto es cronologico inverso; `orden_experiencias: "relevancia"` lo
 * cambia a relevancia. Las experiencias sin fecha quedan al final. */
const ordenExperiencias = meta.orden_experiencias === 'relevancia' ? 'relevancia' : 'cronologico';
const propuestos = normalizarPropuestos(
  data,
  Object.assign({}, defaults.bullets_concisos || {}, meta.bullets_propuestos || {}),
);

/* Un bullet propuesto no puede introducir tecnologias no declaradas en los datos. */
const declaredRaw = []
  .concat(meta.stack_detectado || [], meta.must_haves || [], meta.keywords || [])
  .filter(Boolean);
const declaredVariants = buildVariants(declaredRaw, meta.sinonimos_adicionales || {});
for (const [jobId, list] of Object.entries(propuestos)) {
  const role = (data.experience || []).find(e => e.id === jobId);
  for (const proposed of list) {
    const original = ((role && role.description) || [])[Number(proposed.source_index)] || '';
    const allowedText = norm([((role && role.skills) || []).join(' '), original].join(' '));
    const proposedText = norm(proposed.text || '');
    for (const variant of declaredVariants) {
      if (!variant || !proposedText.includes(variant)) continue;
      if (!allowedText.includes(variant)) {
        gaps.push('Bullet propuesto en ' + jobId + ' introduce "' + variant + '" no declarado en ese rol.');
      }
    }
  }
}

const experiencia = (data.experience || []).map((job, i) => {
  const jobText = [job.role, job.bussiness, (job.description || []).join(' '), (job.skills || []).join(' ')].join(' ');
  const roleKey = 'experience.' + job.id + '.role';
  const rol = locale[roleKey] || job.role;
  const businessKey = 'experience.' + job.id + '.business';
  const empresa = locale[businessKey] || job.bussiness;
  const bullets = (job.description || []).map((original, j) => {
    const textKey = 'experience.' + job.id + '.text' + (j + 1);
    const propuesta = (propuestos[job.id] || []).find(p => Number(p.source_index) === j);
    const texto = propuesta ? String(propuesta.text) : (locale[textKey] || original);
    return {
      texto,
      origen: propuesta ? 'propuesto' : (locale[textKey] ? 'locale' : 'copiado'),
      source: propuesta
        ? 'meta.bullets_propuestos.' + job.id + '[' + j + ']'
        : (locale[textKey] ? 'locale/' + idioma + '.json#' + textKey : 'assets/data-resume.json#experience[' + i + '].description[' + j + ']'),
      aprobado: propuesta ? false : true,
      score: countMatches(texto, variants),
      indice: j,
    };
  }).sort((a, b) => b.score - a.score || a.indice - b.indice)
    .slice(0, maxBullets)
    .map(({ score, indice, ...rest }) => rest);
  /* Tecnologias del rol: lista curada + mapa skill-experiencia (sin blandas). */
  const mapeadas = (data.skills || [])
    .filter(s => !(s.area || []).includes('blandas'))
    .filter(s => (s.experiences || []).includes(job.id))
    .map(s => s.title);
  const techTitles = Array.from(new Set([].concat(job.skills || [], mapeadas)));
  const skills = techTitles.map(title => ({
    title: idioma === 'es' ? (skillTitleEs.get(title) || title) : title,
    score: countMatches(title, variants),
  })).sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 10)
    .map(s => s.title);
  const desde = formatDateParts(job.date_start, idioma);
  const hasta = formatDateParts(job.date_end, idioma)
    || (desde ? (idioma === 'es' ? 'Actualidad' : 'Present') : '');
  return {
    id: job.id,
    rol,
    rol_source: locale[roleKey] ? 'locale/' + idioma + '.json#' + roleKey : 'assets/data-resume.json#experience[' + i + '].role',
    empresa,
    empresa_source: locale[businessKey] ? 'locale/' + idioma + '.json#' + businessKey : 'assets/data-resume.json#experience[' + i + '].bussiness',
    desde,
    hasta,
    bullets,
    skills,
    score: countMatches(jobText, variants),
    fechaOrden: fechaFin(job),
    indice: i,
  };
}).filter(job => !experienciasIncluidas || experienciasIncluidas.includes(job.id))
  .sort((a, b) => ordenExperiencias === 'relevancia'
    ? (b.score - a.score || a.indice - b.indice)
    : (b.fechaOrden - a.fechaOrden || a.indice - b.indice))
  .map(({ score, indice, fechaOrden, ...rest }) => rest);
if (!experiencia.length) {
  fail('experiencias_incluidas no resolvio ninguna experiencia. Revisa meta.json y defaults.json.');
}

/* Puerta de calidad: ninguna experiencia generica o incompleta llega a cv.json. */
validarExperiencias(experiencia, 'Experiencias del CV');

/* Coherencia del mapa skill-experiencia: una skill del CV debe estar respaldada
 * por al menos una de las experiencias incluidas. Las blandas estan mapeadas a
 * todas, asi que no generan aviso. */
const idsExperiencia = new Set(experiencia.map(e => e.id));
for (const h of habilidades) {
  const ids = h.experiences || [];
  if (!ids.length) continue;
  if (!ids.some(id => idsExperiencia.has(id))) {
    gaps.push('La skill "' + h.titulo + '" no esta respaldada por ninguna experiencia incluida.');
  }
}

/* Evidencia: una tecnologia citada en el titular o el resumen debe aparecer en
 * los logros, no solo en la lista de skills. Se registra en gaps; el agente
 * decide si la retira o consigue evidencia antes de la puerta humana. */
const logrosTexto = experiencia
  .map(e => (e.bullets || []).map(b => b.texto).join(' '))
  .join(' ');
const afirmaciones = [titular, resumen.texto].join(' ');
for (const skill of (data.skills || [])) {
  const n = norm(skill.title);
  if (!n) continue;
  const variant = new Set([n]);
  if (!matches(afirmaciones, variant)) continue;
  if (!matches(logrosTexto, variant)) {
    gaps.push('Titular o resumen menciona "' + skill.title + '" sin mencion en los logros de experiencia.');
  }
}

/* Educacion: estructura intacta; solo se traduce el texto cuando existe clave de locale. */
const maxEducacion = Number(cfg.max_educacion) > 0 ? Number(cfg.max_educacion) : 4;
const educacion = (data.education || []).slice(0, maxEducacion).map((item, i) => {
  const titleKey = 'education.' + item.id + '.title';
  const uniKey = 'education.' + item.id + '.university';
  return {
    titulo: locale[titleKey] || item.title,
    universidad: locale[uniKey] || item.university,
    fecha: formatDateParts(item.date_end, idioma),
    descripcion: (item.description || [])
      .filter(Boolean)
      .filter(linea => !/^certificate\s*:/i.test(String(linea).trim())),
    origen: 'copiado',
    source: 'assets/data-resume.json#education[' + i + ']',
  };
});

/* Cobertura: keywords de la oferta que no aparecen en el CV generado. */
const cvTexto = [
  titular, resumen.texto,
  ubicacion, zonaHoraria, modalidad,
  idiomas.map(i => i.nombre + ' ' + i.nivel).join(' '),
  habilidades.map(h => h.titulo).join(' '),
  experiencia.map(e => e.rol + ' ' + (e.empresa || '') + ' '
    + e.bullets.map(b => b.texto).join(' ') + ' ' + e.skills.join(' ')).join(' '),
  educacion.map(e => e.titulo + ' ' + (e.universidad || '') + ' ' + e.descripcion.join(' ')).join(' '),
].join(' ');
const textoNorm = norm(cvTexto);
const cubiertas = [];
const noCubiertas = [];
for (const keyword of keywords) {
  const match = buildVariants([keyword], meta.sinonimos_adicionales || {});
  const found = matches(cvTexto, match);
  (found ? cubiertas : noCubiertas).push(keyword);
}
const noCubiertasSinExcepcion = noCubiertas.filter(k => !excepcionesNorm.has(norm(k)));
const mustHavesNoCubiertas = mustHaves.filter(k => !excepcionesNorm.has(norm(k))
  && !literalMatches(cvTexto, k));
for (const k of noCubiertasSinExcepcion) {
  gaps.push((mustNorm.has(norm(k)) ? 'Requisito obligatorio no cubierto: ' : 'Keyword de la oferta no cubierta: ') + k);
}
for (const k of mustHavesNoCubiertas) {
  if (!noCubiertasSinExcepcion.some(item => norm(item) === norm(k))) {
    gaps.push('Requisito obligatorio sin coincidencia literal: ' + k);
  }
}

const cv = {
  esquema: 'cv-ats-v1',
  slug,
  generado_en: new Date().toISOString(),
  idioma,
  enfoque,
  areas_incluidas: areasIncluidas,
  nombre: {
    first: data.about.first_name,
    last: data.about.last_name,
  },
  ubicacion,
  zona_horaria: zonaHoraria,
  modalidad,
  idiomas,
  titular,
  titular_source: titularSource,
  titular_origen: titularEsPropuesto ? 'propuesto' : 'locale',
  titular_aprobado: !titularEsPropuesto,
  contacto,
  contacto_lineas: cfg.contacto_lineas || null,
  resumen,
  habilidades,
  experiencia,
  educacion,
  cobertura: {
    total: keywords.length,
    cubiertas,
    no_cubiertas: noCubiertas,
    must_haves: mustHaves,
    must_haves_no_cubiertas: mustHavesNoCubiertas,
    excepciones_ats: excepcionesAts,
  },
  gaps,
  campos_propuestos: 0,
  aprobado: false,
};
cv.campos_propuestos = contarCamposPropuestos(cv);

writeJson('jobs/' + slug + '/cv.json', cv);
const gapsText = [
    '# Gaps - ' + slug,
    '',
    'Generado: ' + cv.generado_en,
    '',
    '## Keywords no cubiertas',
    '',
    noCubiertas.length ? noCubiertas.map(k => '- ' + k).join('\n') : '- Ninguna',
    '',
    '## Notas',
    '',
    gaps.filter(g => !g.startsWith('Keyword')).map(g => '- ' + g).join('\n') || '- Ninguna',
    '',
    '## Campos propuestos pendientes de aprobacion',
    '',
    '- Revisa `cv.json` y confirma cada texto propuesto antes de renderizar.',
    '- No se han anadido empresas, fechas, titulos historicos ni tecnologias no declaradas.',
    '',
  ].join('\n');
writeText('jobs/' + slug + '/gaps.md', gapsText);
writeText('cv-output/' + slug + '/cv.html', renderHtml(cv));

console.log('BUILD OK slug=' + slug);
console.log('IDIOMA=' + idioma + ' SKILLS=' + habilidades.length + ' ROLES=' + experiencia.length);
console.log('KEYWORDS=' + cv.cobertura.total + ' CUBIERTAS=' + cubiertas.length + ' NO_CUBIERTAS=' + noCubiertas.length);
console.log('CAMPOS_PROPUESTOS=' + cv.campos_propuestos);
console.log('CV_JSON=jobs/' + slug + '/cv.json');
console.log('PREVIEW=cv-output/' + slug + '/cv.html');
console.log('GAPS=jobs/' + slug + '/gaps.md');
