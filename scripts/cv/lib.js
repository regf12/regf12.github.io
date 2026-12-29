'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

function resolveRel(rel) {
  return path.resolve(ROOT, rel);
}

function exists(rel) {
  return fs.existsSync(resolveRel(rel));
}

function readText(rel) {
  return fs.readFileSync(resolveRel(rel), 'utf8');
}

function readJson(rel) {
  return JSON.parse(readText(rel));
}

function writeText(rel, text) {
  const abs = resolveRel(rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, text, 'utf8');
}

function writeJson(rel, value) {
  writeText(rel, JSON.stringify(value, null, 2) + '\n');
}

function norm(value) {
  return String(value == null ? '' : value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokens(value) {
  const t = norm(value);
  return t ? t.split(' ') : [];
}

function loadSynonyms() {
  return readJson('scripts/cv/synonyms.json');
}

function buildVariants(keywords, extra) {
  const base = readJson('scripts/cv/synonyms.json');
  const variants = new Set();
  /* Solo se expanden las keywords pedidas. Incluir todas las claves de
   * `extra` hacia que cada keyword heredara los sinonimos de las demas y
   * producia falsos positivos de cobertura. */
  const all = [].concat(keywords || []);
  for (const keyword of all) {
    const n = norm(keyword);
    if (!n) continue;
    variants.add(n);
    const key = Object.keys(base).find(k => norm(k) === n);
    if (key) base[key].forEach(v => variants.add(norm(v)));
    if (extra && extra[keyword]) extra[keyword].forEach(v => variants.add(norm(v)));
  }
  return variants;
}

function countMatches(text, variants) {
  const words = tokens(text);
  if (!words.length || !variants.size) return 0;
  const set = new Set(words);
  let count = 0;
  for (const v of variants) {
    if (!v) continue;
    if (v.includes(' ')) {
      if (containsPhrase(words, v)) count += 1;
    } else if (set.has(v)) {
      count += 1;
    }
  }
  return count;
}

function containsPhrase(words, phrase) {
  const parts = phrase.split(' ');
  for (let i = 0; i <= words.length - parts.length; i++) {
    let ok = true;
    for (let j = 0; j < parts.length; j++) {
      if (words[i + j] !== parts[j]) { ok = false; break; }
    }
    if (ok) return true;
  }
  return false;
}

/* Coincidencia por palabra o frase exacta. Evita que "ai" marque "email" o
 * que "api" marque "capital" al calcular cobertura. */
function matches(text, variants) {
  return countMatches(text, variants) > 0;
}

/* Coincidencia literal: el termino aparece como palabra o frase exacta dentro
 * del texto (sin depender de sinonimos). Sirve para los ATS que comparan la
 * cadena de la oferta contra la del CV. */
function literalMatches(text, keyword) {
  const t = norm(text);
  const k = norm(keyword);
  if (!t || !k) return false;
  const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('(^|[^a-z0-9])' + escaped + '([^a-z0-9]|$)').test(t);
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(value) {
  return norm(value).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'cv';
}

/* Nombre estable del PDF generado: "Rafael Guzman CV.pdf".
 * Usa el primer nombre y el apellido, sin acentos ni caracteres invalidos. */
function cvPdfName(cv) {
  const about = (cv && cv.nombre) || {};
  const first = String(about.first || '').trim().split(/\s+/)[0];
  const last = String(about.last || '').trim();
  const raw = [first, last].filter(Boolean).join(' ') || 'Rafael Guzman';
  const safe = raw.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return (safe || 'Rafael Guzman') + ' CV.pdf';
}

/* Formatos de pagina admitidos para el CV. Carta es el formato base; oficio
 * (8.5 x 13 in, estandar en Venezuela) se usa solo cuando el contenido no cabe
 * en una pagina carta. */
const PAGE_SIZES = {
  carta: { id: 'carta', label: 'Carta', css: '8.5in 11in', widthPt: 612, heightPt: 792 },
  oficio: { id: 'oficio', label: 'Oficio', css: '8.5in 13in', widthPt: 612, heightPt: 936 },
};

function pageSizeFor(name) {
  const key = String(name || 'carta').trim().toLowerCase();
  return PAGE_SIZES[key] || PAGE_SIZES.carta;
}

const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
};

function formatDateParts(parts, idioma) {
  if (!parts || (!parts.month && !parts.year)) return '';
  const lang = idioma === 'es' ? 'es' : 'en';
  const raw = String(parts.month == null ? '' : parts.month).trim();
  let month = '';
  if (/^\d{1,2}$/.test(raw)) {
    const index = Number(raw) - 1;
    if (index >= 0 && index < 12) month = MONTHS[lang][index];
  } else if (raw) {
    const index = MONTHS.en.findIndex(name => name.toLowerCase() === raw.toLowerCase());
    month = index >= 0 ? MONTHS[lang][index] : raw;
  }
  const year = parts.year ? String(parts.year) : '';
  return (month + ' ' + year).trim();
}

function fail(message) {
  throw new Error(message);
}

module.exports = {
  ROOT,
  resolveRel,
  exists,
  readText,
  readJson,
  writeText,
  writeJson,
  norm,
  tokens,
  loadSynonyms,
  buildVariants,
  countMatches,
  matches,
  literalMatches,
  escapeHtml,
  slugify,
  cvPdfName,
  formatDateParts,
  PAGE_SIZES,
  pageSizeFor,
  MONTHS,
  fail,
};
