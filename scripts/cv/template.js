'use strict';

const fs = require('fs');
const { escapeHtml: esc, resolveRel, fail, pageSizeFor } = require('./lib');

/* Etiquetas del CV por idioma. El cuerpo y los encabezados siguen el idioma
 * de la oferta; no se mezclan secciones en ingles con contenido en espanol. */
const LABELS = {
  en: {
    headings: {
      contact: 'Contact',
      summary: 'Professional Summary',
      skills: 'Technical Skills',
      experience: 'Work Experience',
      education: 'Education',
      languages: 'Languages',
    },
    fields: {
      location: 'Location',
      timezone: 'Time zone',
      availability: 'Availability',
    },
    groups: {
      FRONTEND_CLIENT: 'Frontend and Client',
      BACKEND_AI: 'Backend and AI',
      AUTOMATION_AI: 'Applied AI and Automation',
      DATABASES: 'Databases',
      DEVOPS_SERVER: 'DevOps and Server',
      DESIGN: 'Design',
      TRANSVERSAL: 'Soft Skills',
    },
    areas: {
      desarrollo: 'Development',
      datos: 'Data',
      automatizacion: 'Automation',
      diseno: 'Design',
      soporte: 'Technical Support and Electronics',
      qa: 'QA and Testing',
      blandas: 'Soft Skills',
    },
    technologies: 'Technologies',
  },
  es: {
    headings: {
      contact: 'Contacto',
      summary: 'Resumen Profesional',
      skills: 'Habilidades Técnicas',
      experience: 'Experiencia Laboral',
      education: 'Educación',
      languages: 'Idiomas',
    },
    fields: {
      location: 'Ubicación',
      timezone: 'Zona horaria',
      availability: 'Disponibilidad',
    },
    groups: {
      FRONTEND_CLIENT: 'Frontend y Cliente',
      BACKEND_AI: 'Backend e IA',
      AUTOMATION_AI: 'IA Aplicada y Automatización',
      DATABASES: 'Bases de Datos',
      DEVOPS_SERVER: 'DevOps y Servidor',
      DESIGN: 'Diseño',
      TRANSVERSAL: 'Habilidades Blandas',
    },
    areas: {
      desarrollo: 'Desarrollo',
      datos: 'Datos',
      automatizacion: 'Automatización',
      diseno: 'Diseño',
      soporte: 'Soporte Técnico y Electrónica',
      qa: 'QA y Testing',
      blandas: 'Habilidades Blandas',
    },
    technologies: 'Tecnologías',
  },
};

const GROUP_ORDER = Object.keys(LABELS.en.groups);
const AREA_ORDER = ['desarrollo', 'datos', 'automatizacion', 'diseno', 'soporte', 'qa', 'blandas'];

/* Enfoque comercial: el CV no es de desarrollo, asi que el bloque tecnico se
 * presenta como soporte y electronica. */
const COMERCIAL_GROUPS = {
  en: { DEVOPS_SERVER: 'Technical Support and Electronics' },
  es: { DEVOPS_SERVER: 'Soporte Técnico y Electrónica' },
};

function labelsFor(idioma, enfoque) {
  const lang = LABELS[idioma] ? idioma : 'en';
  const base = LABELS[lang];
  if (enfoque !== 'comercial') return base;
  return {
    headings: base.headings,
    groups: Object.assign({}, base.groups, COMERCIAL_GROUPS[lang]),
    areas: base.areas,
    fields: base.fields,
    technologies: base.technologies,
  };
}

function groupLabelsFor(idioma, enfoque) {
  return labelsFor(idioma, enfoque).groups;
}

function buildContact(items, lineas) {
  const all = items || [];
  const span = item => {
    const value = item.url
      ? '<a href="' + esc(item.url) + '">' + esc(item.value) + '</a>'
      : esc(item.value);
    return '<span><b>' + esc(item.display || item.label) + ':</b> ' + value + '</span>';
  };
  if (!Array.isArray(lineas) || !lineas.length) {
    return all.map(span).join(' | ');
  }
  const grupos = lineas.map(nombres => nombres.map(nombre => all.find(item => item.label === nombre)).filter(Boolean));
  const usados = new Set([].concat(...lineas));
  const resto = all.filter(item => !usados.has(item.label));
  if (resto.length) grupos.push(resto);
  return grupos.filter(grupo => grupo.length)
    .map(grupo => '<div class="contact-line">' + grupo.map(span).join(' | ') + '</div>')
    .join('\n');
}

function buildLocation(cv) {
  const labels = labelsFor(cv.idioma || 'en', cv.enfoque).fields;
  const parts = [
    [labels.location, cv.ubicacion],
    [labels.timezone, cv.zona_horaria],
    [labels.availability, cv.modalidad],
  ].filter(par => par[1])
    .map(par => '<span><b>' + esc(par[0]) + ':</b> ' + esc(par[1]) + '</span>');
  return parts.length ? '<p class="location">' + parts.join(' | ') + '</p>' : '';
}

function buildLanguages(items) {
  return (items || [])
    .filter(item => item && (item.nombre || item.name))
    .map(item => esc(item.nombre || item.name) + ': ' + esc(item.nivel || item.level || ''))
    .join(' | ');
}

function buildSkills(skills, idioma, enfoque, areas) {
  const labels = labelsFor(idioma, enfoque).areas;
  const base = (Array.isArray(areas) && areas.length ? areas : AREA_ORDER)
    .filter(area => labels[area]);
  const order = base.filter(area => area !== 'blandas').concat(['blandas']);
  const groups = new Map();
  for (const skill of skills || []) {
    const skillAreas = Array.isArray(skill.areas) ? skill.areas : (skill.area ? [skill.area] : []);
    const area = order.find(a => skillAreas.includes(a)) || skillAreas[0] || 'desarrollo';
    if (!groups.has(area)) groups.set(area, []);
    groups.get(area).push(skill.titulo);
  }
  return order.filter(area => groups.has(area)).map(area => {
    const label = esc(labels[area]);
    const values = groups.get(area).map(esc).join(', ');
    return '<p class="skills-line"><b>' + label + ':</b> ' + values + '</p>';
  }).join('\n');
}

function buildExperience(items, idioma, enfoque) {
  const techLabel = labelsFor(idioma, enfoque).technologies;
  const mostrarTecnologias = enfoque !== 'comercial';
  return (items || []).map(job => {
    const head = esc(job.rol) + (job.empresa ? ' - ' + esc(job.empresa) : '');
    const dates = [job.desde, job.hasta].filter(Boolean).map(esc).join(' - ');
    const bullets = (job.bullets || []).map(b => '<li>' + esc(b.texto) + '</li>').join('\n');
    const tech = mostrarTecnologias && (job.skills || []).length
      ? '<p class="job-meta"><b>' + esc(techLabel) + ':</b> ' + job.skills.map(esc).join(', ') + '</p>'
      : '';
    return [
      '<div class="job">',
      '<p class="job-head">' + head + '</p>',
      dates ? '<p class="job-meta">' + dates + '</p>' : '',
      tech,
      bullets ? '<ul>' + bullets + '</ul>' : '',
      '</div>',
    ].filter(Boolean).join('\n');
  }).join('\n');
}

function buildEducation(items) {
  return (items || []).map(item => {
    const head = esc(item.titulo) + (item.universidad ? ' - ' + esc(item.universidad) : '');
    const lines = (item.descripcion || []).filter(Boolean).map(esc);
    return [
      '<div class="edu">',
      '<p class="job-head">' + head + '</p>',
      item.fecha ? '<p class="job-meta">' + esc(item.fecha) + '</p>' : '',
      lines.length ? '<p>' + lines.join('<br />') + '</p>' : '',
      '</div>',
    ].filter(Boolean).join('\n');
  }).join('\n');
}

function renderHtml(cv, options) {
  const templatePath = resolveRel('templates/cv/cv.html');
  let html = fs.readFileSync(templatePath, 'utf8');
  const idioma = cv.idioma || 'en';
  const enfoque = cv.enfoque === 'comercial' ? 'comercial' : 'tecnico';
  const labels = labelsFor(idioma, enfoque);
  const page = pageSizeFor(options && options.pageSize);
  const vars = {
    LANG: idioma,
    PAGE_SIZE_CSS: page.css,
    PAGE_SIZE_ID: page.id,
    NAME: esc([(cv.nombre || {}).first, (cv.nombre || {}).last].filter(Boolean).join(' ')),
    HEADLINE: esc(cv.titular),
    H_CONTACT: esc(labels.headings.contact),
    LOCATION: buildLocation(cv),
    H_SUMMARY: esc(labels.headings.summary),
    H_SKILLS: esc(labels.headings.skills),
    H_EXPERIENCE: esc(labels.headings.experience),
    H_EDUCATION: esc(labels.headings.education),
    H_LANGUAGES: esc(labels.headings.languages),
    CONTACT: buildContact(cv.contacto, cv.contacto_lineas),
    SUMMARY: esc(cv.resumen && cv.resumen.texto),
    SKILLS: buildSkills(cv.habilidades, idioma, enfoque, cv.areas_incluidas),
    EXPERIENCE: buildExperience(cv.experiencia, idioma, enfoque),
    EDUCATION: buildEducation(cv.educacion),
    LANGUAGES: buildLanguages(cv.idiomas),
    FOOTNOTE: cv.footnote ? '<p class="footnote">' + esc(cv.footnote) + '</p>' : '',
  };
  for (const key of Object.keys(vars)) {
    html = html.split('{{' + key + '}}').join(vars[key]);
  }
  const leftover = html.match(/\{\{[A-Z_]+\}\}/g);
  if (leftover) fail('Marcadores sin resolver en la plantilla: ' + leftover.join(', '));
  return html;
}

module.exports = { renderHtml, labelsFor, groupLabelsFor, GROUP_ORDER };
