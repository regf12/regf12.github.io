'use strict';

/*
 * validate.js - Valida short-links.json. La redireccion es dinamica:
 * 404.html y redirect/index.html leen este indice en el navegador, sin generar
 * carpetas por cada codigo.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const INDEX_FILE = path.join(ROOT, 'short-links.json');
const SITE_ORIGIN = 'https://regf12.github.io';
const CODE_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;

function fail(message) {
  console.error('SHORT-LINKS FAIL: ' + message);
  process.exit(1);
}

function normalizeTarget(rawTarget, code) {
  const value = String(rawTarget == null ? '' : rawTarget).trim();
  if (!value) fail('URL vacia para el codigo "' + code + '"');
  let url;
  try {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
      url = new URL(value);
    } else {
      url = new URL(value, SITE_ORIGIN + '/');
    }
  } catch (error) {
    fail('URL invalida para el codigo "' + code + '": ' + value);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    fail('Solo se permiten URLs http(s) para el codigo "' + code + '": ' + value);
  }
  return url.href;
}

if (!fs.existsSync(INDEX_FILE)) fail('No existe short-links.json');
let config;
try {
  config = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'));
} catch (error) {
  fail('short-links.json no es JSON valido: ' + error.message);
}
if (!config || typeof config !== 'object' || Array.isArray(config)) {
  fail('short-links.json debe ser un objeto { "codigo": "url" }');
}

const codes = new Set();
const entries = [];
for (const [rawCode, rawTarget] of Object.entries(config)) {
  const code = String(rawCode).trim();
  if (!CODE_RE.test(code)) {
    fail('Codigo invalido "' + rawCode + '": usa letras, numeros, guion o guion bajo (max 64)');
  }
  if (codes.has(code)) fail('Codigo duplicado: ' + code);
  /* Un codigo no puede chocar con una ruta existente del sitio; la carpeta
   * redirect/ es el redireccionador (/redirect/?c=<codigo>) y queda reservada. */
  if (code === 'redirect'
    || fs.existsSync(path.join(ROOT, code))
    || fs.existsSync(path.join(ROOT, code + '.html'))) {
    fail('El codigo "' + code + '" choca con una ruta existente del sitio');
  }
  const target = normalizeTarget(rawTarget, code);
  codes.add(code);
  entries.push({ code, target });
}

console.log('SHORT-LINKS OK enlaces=' + entries.length);
for (const { code, target } of entries) {
  console.log('  ' + code + ' -> ' + target);
}
