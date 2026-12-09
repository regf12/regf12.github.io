'use strict';

/*
 * render.js - Genera el PDF ATS con playwright-core sobre Edge/Chrome local.
 * No descarga navegadores y no necesita credenciales.
 */

const { chromium } = require('playwright-core');
const { pathToFileURL } = require('url');
const {
  readJson, writeText, resolveRel, exists, fail, slugify, cvPdfName,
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

const html = renderHtml(cv);
const htmlRel = 'cv-output/' + slug + '/cv.html';
const pdfName = cvPdfName(cv);
const pdfRel = 'cv-output/' + slug + '/' + pdfName;
writeText(htmlRel, html);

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
    await page.goto(pathToFileURL(resolveRel(htmlRel)).href);
    await page.pdf({
      path: resolveRel(pdfRel),
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
    });
    const bytes = require('fs').statSync(resolveRel(pdfRel)).size;
    console.log('RENDER OK slug=' + slug);
    console.log('PDF=' + pdfRel);
    console.log('HTML=' + htmlRel);
    console.log('BYTES=' + bytes);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error('RENDER FAIL: ' + error.message);
  process.exitCode = 1;
});
