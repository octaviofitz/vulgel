// Prerenderizado de la página después de `react-scripts build`.
//
// 1. Arma el HTML de la página con React en Node, para que el contenido llegue listo
//    (se ve antes en el navegador y lo leen los buscadores y rastreadores de IA, que no ejecutan JavaScript).
// 2. Saca del CSS las reglas que la página no usa (sobre todo de Bootstrap) y lo incrusta en el HTML,
//    así el primer dibujo no espera otro archivo.
// 3. Precarga la foto de portada y las fuentes.
//
// Si algo falla, el build termina con error para no publicar una página rota.

import { build } from 'esbuild';
import { PurgeCSS } from 'purgecss';
import { createHash } from 'node:crypto';
import { readFile, writeFile, rm, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const carpetaBuild = path.join(raiz, 'build');
const manifiesto = JSON.parse(await readFile(path.join(carpetaBuild, 'asset-manifest.json'), 'utf8')).files;

// Las imágenes y fuentes que importa el código se resuelven a la misma URL que generó el build
const assetsDelBuild = {
  name: 'assets-del-build',
  setup(b) {
    b.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' }));
    b.onLoad({ filter: /\.(webp|png|jpe?g|svg|gif|woff2?|otf|ttf)$/ }, async ({ path: archivo }) => {
      const url = manifiesto[`static/media/${path.basename(archivo)}`];
      if (url) return { contents: `export default ${JSON.stringify(url)};`, loader: 'js' };
      // Imágenes chicas que el build incrusta como data URI
      const tipo = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml' }[path.extname(archivo).slice(1)];
      if (!tipo) throw new Error(`No encuentro ${archivo} en asset-manifest.json`);
      const datos = (await readFile(archivo)).toString('base64');
      return { contents: `export default ${JSON.stringify(`data:${tipo};base64,${datos}`)};`, loader: 'js' };
    });
  },
};

const salidaSSR = path.join(carpetaBuild, '.prerender.cjs');
await build({
  stdin: {
    contents: `
      import React from 'react';
      import { renderToString } from 'react-dom/server';
      import App from './src/App';
      export const render = () => renderToString(React.createElement(App));
    `,
    resolveDir: raiz,
    loader: 'js',
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: salidaSSR,
  loader: { '.js': 'jsx' },
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [assetsDelBuild],
  logLevel: 'error',
});

const { render } = createRequire(import.meta.url)(salidaSSR);
const contenido = render();
await rm(salidaSSR);

const rutaHTML = path.join(carpetaBuild, 'index.html');
let html = await readFile(rutaHTML, 'utf8');
if (!html.includes('<div id="root"></div>')) throw new Error('index.html no tiene <div id="root"></div>');
html = html.replace('<div id="root"></div>', `<div id="root">${contenido}</div>`);

// CSS: se quitan las reglas sin uso y se incrusta en el HTML
const rutaCSS = path.join(carpetaBuild, manifiesto['main.css']);
const scripts = (await readdir(path.join(carpetaBuild, 'static/js'))).filter((f) => f.endsWith('.js'));
const [purgado] = await new PurgeCSS().purge({
  content: [{ raw: html, extension: 'html' }, ...scripts.map((f) => path.join(carpetaBuild, 'static/js', f))],
  css: [rutaCSS],
  fontFace: false,
  keyframes: true,
  variables: true,
  safelist: {
    // Clases que se agregan con JavaScript después de cargar (menú, animaciones, formulario)
    standard: ['animado', 'revelar', 'visible', 'conSombra', 'conError', 'show', 'collapsing', 'collapsed', 'active'],
    greedy: [/^efecto/],
  },
});
const cssOriginal = await readFile(rutaCSS, 'utf8');
// Las rutas relativas del CSS (fuentes, imágenes) se escriben respecto del archivo CSS;
// al incrustarlo en el HTML hay que reescribirlas respecto de la página
const carpetaCSS = path.posix.dirname(manifiesto['main.css'].replace(/^\.?\//, ''));
const css = purgado.css
  .replace(/\/\*# sourceMappingURL=.*?\*\//g, '')
  .replace(/url\((['"]?)(?!data:|https?:|\/|#)([^'")]+)\1\)/g, (_, comillas, ruta) =>
    `url(${comillas}./${path.posix.normalize(path.posix.join(carpetaCSS, ruta))}${comillas})`);
const enlaceCSS = `<link href="${manifiesto['main.css']}" rel="stylesheet">`;
if (!html.includes(enlaceCSS)) throw new Error('No encuentro el link al CSS principal en index.html');
html = html.replace(enlaceCSS, `<style>${css}</style>`);

// Precargas: foto de portada (según el ancho de pantalla) y fuentes del primer pantallazo
const url = (nombre) => {
  const u = manifiesto[`static/media/${nombre}`];
  if (!u) throw new Error(`Falta ${nombre} en el build`);
  return u;
};
const fuentes = Object.entries(manifiesto)
  .filter(([clave]) => /static\/media\/(NeueMontreal-(Bold|Medium)\.woff2|saira-condensed-latin-700-normal\.woff2)$/.test(clave))
  .map(([, u]) => `<link rel="preload" href="${u}" as="font" type="font/woff2" crossorigin>`);
const precargas = [
  `<link rel="preload" as="image" href="${url('Banner-movil.webp')}" media="(max-width: 767px)" fetchpriority="high">`,
  `<link rel="preload" as="image" imagesrcset="${url('Banner-1280.webp')} 1280w, ${url('Banner.webp')} 2000w" imagesizes="100vw" media="(min-width: 768px)" fetchpriority="high">`,
  ...fuentes,
].join('');
html = html.replace('</title>', `</title>${precargas}`);

await writeFile(rutaHTML, html);

const kb = (texto) => (Buffer.byteLength(texto) / 1024).toFixed(1);
const hash = createHash('sha256').update(html).digest('hex').slice(0, 8);
console.log(`Prerender listo (${hash}): HTML ${kb(html)} KB, CSS ${kb(cssOriginal)} KB → ${kb(css)} KB incrustado, ${fuentes.length} fuentes precargadas.`);
