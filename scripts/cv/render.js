'use strict';

/*
 * render.js - Genera el PDF ATS con playwright-core sobre Edge/Chrome local.
 * No descarga navegadores y no necesita credenciales.
 */

const fs = require('fs');
const { chromium } = require('playwright-core');
const {
  readJson, writeText, resolveRel, exists, fail, slugify, cvPdfName, pageSizeFor,
} = require('./lib');
const { renderHtml } = require('./template');
const { camposPropuestosPendientes } = require('./quality');

const slugArg = (process.argv[2] || '').trim();
if (!slugArg) fail('Uso: node scripts/cv/render.js <slug>');

const slug = slugify(slugArg);
const cvRel = 'jobs/' + slug + '/cv.json';
if (!exists(cvRel)) fail('No existe ' + cvRel);

const cv = readJson(cvRel);
if (cv.aprobado !== true) {
  fail('cv.json no aprobado. Revisa la vista previa, marca los campos propuestos y pon "aprobado": true.');
}
const pendientes = camposPropuestosPendientes(cv);
if (pendientes.length) {
  fail('Quedan campos propuestos sin aprobar en cv.json: ' + pendientes.join(', ') + '.');
}

const htmlRel = 'cv-output/' + slug + '/cv.html';
const pdfName = cvPdfName(cv);
const pdfRel = 'cv-output/' + slug + '/' + pdfName;

function countPages(buffer) {
  return (buffer.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
}

/* Renderiza con el formato dado y devuelve HTML, PDF y numero de paginas. */
async function renderWith(page, pageKey) {
  const html = renderHtml(cv, { pageSize: pageKey });
  await page.setContent(html, { waitUntil: 'load' });
  const buffer = await page.pdf({ printBackground: true, preferCSSPageSize: true });
  return { html, buffer, pages: countPages(buffer) };
}

async function launch() {
  const candidates = [];
  if (process.env.CV_CHROME_PATH) {
    candidates.push({ executablePath: process.env.CV_CHROME_PATH });
  }
  if (process.env.CV_EDGE_PATH) {
    candidates.push({ executablePath: process.env.CV_EDGE_PATH });
  }
  candidates.push({ channel: 'msedge' });
  candidates.push({ channel: 'chrome' });
  const errors = [];
  for (const opts of candidates) {
    try {
      return await chromium.launch(Object.assign({ headless: true }, opts));
    } catch (error) {
      errors.push(JSON.stringify(opts) + ': ' + error.message.split('\n')[0]);
    }
  }
  fail('No se pudo iniciar Edge/Chrome. Prueba CV_CHROME_PATH con la ruta al ejecutable. ' + errors.join(' | '));
}

(async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    /* Detecta la cantidad de contenido: usa carta si cabe en una pagina y
     * sube a oficio solo cuando el contenido se desborda en carta. */
    let chosen = null;
    const attempts = [];
    for (const pageKey of ['carta', 'oficio']) {
      const result = await renderWith(page, pageKey);
      attempts.push(pageKey + '=' + result.pages + 'p');
      if (result.pages === 1) {
        chosen = Object.assign({ pageKey }, result);
        break;
      }
    }
    if (!chosen) {
      fail('El contenido no cabe en una pagina carta (8.5 x 11 in) ni oficio (8.5 x 13 in): '
        + attempts.join(', ') + '. Reduce contenido desde meta.json '
        + '(max_experiencias, max_skills, max_bullets_por_rol) con aprobacion humana.');
    }
    const pageInfo = pageSizeFor(chosen.pageKey);
    writeText(htmlRel, chosen.html);
    fs.writeFileSync(resolveRel(pdfRel), chosen.buffer);
    console.log('RENDER OK slug=' + slug);
    console.log('PAGE=' + pageInfo.id + ' (' + pageInfo.label + ', ' + pageInfo.css + ')');
    console.log('PAGES=' + chosen.pages);
    console.log('PDF=' + pdfRel);
    console.log('HTML=' + htmlRel);
    console.log('BYTES=' + chosen.buffer.length);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error('RENDER FAIL: ' + error.message);
  process.exitCode = 1;
});
