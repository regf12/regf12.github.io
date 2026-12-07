'use strict';

/*
 * quality.js - Reglas unicas de calidad de datos para el pipeline de CV.
 * build.js las aplica antes de escribir cv.json y check.js antes de entregar
 * el PDF. Asi la puerta ATS y el contenido comparten la misma definicion de
 * "experiencia bien descrita" y no dependen de que el humano recuerde la regla.
 */

const { fail, norm } = require('./lib');

/* Identificadores de relleno que no deben aparecer en artefactos legibles. */
const GENERIC_ID_RE = /^(work|job|item|exp|experience|empresa|company|puesto|role|trabajo|tarea)[-_ ]?\d+$/i;

/* Frases comodin que no describen un logro verificable. */
const GENERIC_TEXT_RE = /\b(i developed|i worked|i made|worked on|responsible for|various tasks|diverse tasks|tareas (varios|varias|diversas)|trabaje en varios|trabaje en tareas|colabore en tareas|developed (and maintained )?(web |software |mobile )?(applications?|systems?|sites?)|desarrolle aplicaciones|desarrolle sistemas)\b|\betc\b$/i;

/* Resuelve una referencia solo cuando es inequivoca. El rol se usa como ultimo
 * recurso porque "Full stack developer" se repite en varias experiencias. */
function resolveExperienciaRef(data, ref) {
  const value = String(ref == null ? '' : ref).trim();
  const clean = norm(value);
  if (!value) fail('Referencia de experiencia vacia.');
  if (GENERIC_ID_RE.test(value)) {
    fail('Referencia generica no permitida: "' + value + '". Usa el id descriptivo o el nombre real de la empresa.');
  }
  const jobs = (data && data.experience) || [];
  const unique = (list, tipo) => {
    if (list.length === 1) return list[0];
    if (list.length > 1) {
      fail('Referencia ambigua por ' + tipo + ': "' + value + '". Usa el nombre real de la empresa.');
    }
    return null;
  };
  const found = unique(jobs.filter(e => e.id === value || norm(e.id) === clean), 'id')
    || unique(jobs.filter(e => norm(e.bussiness) === clean), 'empresa')
    || unique(jobs.filter(e => norm(e.role) === clean), 'rol');
  if (!found) {
    fail('Experiencia no encontrada: "' + value + '". Usa el id descriptivo o el nombre real de la empresa.');
  }
  return found;
}

/* Valida y normaliza los bullets propuestos antes de que build.js los use. */
function normalizarPropuestos(data, bulletsPorRef) {
  const source = bulletsPorRef == null ? {} : bulletsPorRef;
  if (Array.isArray(source) || typeof source !== 'object') {
    fail('bullets_propuestos debe ser un objeto con nombres de empresa o ids descriptivos.');
  }
  const result = {};
  for (const [ref, list] of Object.entries(source)) {
    const job = resolveExperienciaRef(data, ref);
    if (!Array.isArray(list)) {
      fail('bullets_propuestos.' + ref + ' debe ser una lista.');
    }
    result[job.id] = list.map((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        fail('Bullet propuesto invalido en ' + ref + '[' + index + '].');
      }
      const sourceIndex = Number(item.source_index);
      const available = (job.description || []).length;
      if (!Number.isInteger(sourceIndex) || sourceIndex < 0 || sourceIndex >= available) {
        fail('source_index fuera de rango en ' + ref + '[' + index + '].');
      }
      const text = String(item.text == null ? '' : item.text).trim();
      if (text.length < 20) {
        fail('Texto propuesto demasiado corto o vacio en ' + ref + '[' + index + '].');
      }
      return Object.assign({}, item, { source_index: sourceIndex, text });
    });
  }
  return result;
}

/* Devuelve la lista de defectos de una experiencia ya construida. */
function problemasExperiencia(job) {
  const item = job || {};
  const problems = [];
  if (GENERIC_ID_RE.test(item.id || '')) problems.push('id generico');
  if (!item.rol) problems.push('sin rol');
  if (!item.empresa) problems.push('sin empresa');
  const bullets = Array.isArray(item.bullets) ? item.bullets : [];
  if (!bullets.length) problems.push('sin logros');
  if (bullets.some(b => !b || !b.texto || String(b.texto).trim().length < 40)) problems.push('logro demasiado corto');
  if (bullets.some(b => b && GENERIC_TEXT_RE.test(norm(b.texto || '')))) problems.push('texto generico');
  return problems;
}

/* Falla temprano con un mensaje accionable si alguna experiencia no sirve. */
function validarExperiencias(lista, etiqueta) {
  const mal = (lista || []).map(job => ({ job: job || {}, problems: problemasExperiencia(job) }))
    .filter(item => item.problems.length);
  if (mal.length) {
    const detalle = mal.map(item => (item.job.id || '(sin id)') + ' (' + item.problems.join(', ') + ')').join('; ');
    fail((etiqueta || 'Experiencias') + ' incompletas o genericas: ' + detalle);
  }
}

/* Lista de campos propuestos. Con soloPendientes=true devuelve los que aun
 * no tienen aprobacion humana, incluido el titular propuesto. */
function listarCamposPropuestos(cv, soloPendientes) {
  const found = new Set();
  const visit = (value, path) => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      value.forEach((item, index) => visit(item, path + '[' + index + ']'));
      return;
    }
    if (value.origen === 'propuesto' && (!soloPendientes || value.aprobado !== true)) {
      found.add(path);
    }
    for (const key of Object.keys(value)) {
      if (key === 'origen' || key === 'aprobado') continue;
      visit(value[key], path ? path + '.' + key : key);
    }
  };
  visit(cv, '');
  if (cv && cv.titular_origen === 'propuesto'
      && (!soloPendientes || cv.titular_aprobado !== true)) {
    found.add('titular');
  }
  return Array.from(found);
}

function camposPropuestosPendientes(cv) {
  return listarCamposPropuestos(cv, true);
}

function contarCamposPropuestos(cv) {
  return listarCamposPropuestos(cv, false).length;
}

module.exports = {
  GENERIC_ID_RE,
  GENERIC_TEXT_RE,
  resolveExperienciaRef,
  normalizarPropuestos,
  problemasExperiencia,
  validarExperiencias,
  camposPropuestosPendientes,
  contarCamposPropuestos,
};
