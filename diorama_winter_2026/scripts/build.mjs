// Packs diorama_winter_2026.html and three.js into one small, self-extracting file that runs offline.
// Usage: npm install (once), then npm run build
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { minify } from 'terser';
import zopfli from '@gfx/zopfli';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME = 'diorama_winter_2026.html';
const source = fs.readFileSync(path.join(root, NAME), 'utf8').replace(/\r\n/g, '\n');

function must(value, what){
  if (!value) throw new Error(`Build stopped: ${what} not found in ${NAME}`);
  return value;
}

const title = must(source.match(/<title>([\s\S]*?)<\/title>/), '<title>')[1];
const css = must(source.match(/<style>([\s\S]*?)<\/style>/), '<style>')[1];
const body = must(source.match(/<body>([\s\S]*?)<\/body>/), '<body>')[1]
  .split(/<link |<script[ >]/)[0]
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\n\s*/g, '\n')
  .trim();
const code = must(source.match(/<script type="module">\n([\s\S]*?)<\/script>/), 'module script')[1];

// The CDN loader becomes a plain import, so three.js is bundled from node_modules
const loaderStart = code.indexOf('// Both CDNs serve');
const loaderEnd = 'const THREE = await loadThree();';
must(loaderStart >= 0 && code.includes(loaderEnd), 'three.js loader block');
const entry = code.slice(0, loaderStart) + "import * as THREE from 'three';" + code.slice(code.indexOf(loaderEnd) + loaderEnd.length);

const three = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/three/package.json'), 'utf8'));
const wanted = must(source.match(/three@([\d.]+)\/build/), 'three.js version')[1];
if (three.version !== wanted) throw new Error(`Build stopped: ${NAME} uses three@${wanted}, installed is ${three.version}`);

const bundle = await esbuild.build({
  stdin: { contents: entry, resolveDir: root },
  bundle: true, format: 'iife', minify: true, target: 'es2022', charset: 'utf8',
  legalComments: 'none', write: false
});
const minified = await minify(bundle.outputFiles[0].text, {
  compress: { passes: 3, ecma: 2020 }, mangle: true, format: { comments: false, ecma: 2020 }
});
// The MIT licence of three.js has to travel with the code
const licence = fs.readFileSync(path.join(root, 'node_modules/three/LICENSE'), 'utf8').trim();
const js = `/*! three.js r${three.version.split('.')[1]}\n${licence}\n*/\n"use strict";${minified.code}`;

const styles = (await esbuild.transform(css, { loader: 'css', minify: true, charset: 'utf8' })).code.trim();

const parts = [styles, body, js];
if (parts.some(part => part.includes('\0'))) throw new Error('Build stopped: content contains a NUL byte');
const packed = Buffer.from(await zopfli.gzipAsync(Buffer.from(parts.join('\0')), { numiterations: 50 }));

// basE91 is about 8 % smaller than Base64; "<" is swapped for "-" so the text can never close the script tag
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%&()*+,./:;-=>?@[]^_`{|}~"';
function encode(bytes){
  let out = '', bits = 0, count = 0;
  for (const byte of bytes){
    bits |= byte << count; count += 8;
    if (count > 13){
      let value = bits & 8191;
      const size = value > 88 ? 13 : 14;
      if (size === 14) value = bits & 16383;
      bits >>>= size; count -= size;
      out += ALPHABET[value % 91] + ALPHABET[Math.floor(value / 91)];
    }
  }
  if (count){
    out += ALPHABET[bits % 91];
    if (count > 7 || bits > 90) out += ALPHABET[Math.floor(bits / 91)];
  }
  return out;
}

// Runs in the browser; also used below to verify the payload
function decode(text, alphabet){
  const out = new Uint8Array(text.length);
  let length = 0, bits = 0, count = 0, value = -1;
  for (const char of text){
    const digit = alphabet.indexOf(char);
    if (value < 0){ value = digit; continue; }
    value += digit * 91;
    bits |= value << count;
    count += (value & 8191) > 88 ? 13 : 14;
    do { out[length++] = bits; bits >>>= 8; count -= 8; } while (count > 7);
    value = -1;
  }
  if (value >= 0) out[length++] = bits | value << count;
  return out.subarray(0, length);
}

const payload = encode(packed);
if (!Buffer.from(decode(payload, ALPHABET)).equals(packed) || zlib.gunzipSync(packed).toString() !== parts.join('\0'))
  throw new Error('Build stopped: payload does not unpack to the original');

const boot = `${decode.toString()}
(async () => {
  try {
    const stream = new Blob([decode('${payload}', '${ALPHABET}')]).stream().pipeThrough(new DecompressionStream('gzip'));
    const [css, html, js] = (await new Response(stream).text()).split('\\0');
    document.head.appendChild(document.createElement('style')).textContent = css;
    document.body.innerHTML = html;
    document.body.appendChild(document.createElement('script')).textContent = js;
  } catch (err){
    console.error(err);
    document.body.textContent = 'This browser cannot unpack the diorama. Please open the file in an up-to-date browser.';
  }
})();`;
// Only the loader itself is minified here, the payload string passes through unchanged
const bootMin = (await esbuild.transform(boot, { minify: true, charset: 'utf8' })).code.trim().replace(/<\/script/gi, '<\\/script');

const output = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>body{margin:0;padding:16px;background:#0b1020;color:#9aa7c2;font:14px system-ui,sans-serif}</style>
</head>
<body>
<!-- contains three.js, Copyright 2010-2026 three.js authors, MIT License -->
<noscript>This diorama needs JavaScript. Please open the file in a web browser.</noscript>
<script>${bootMin}</script>
</body>
</html>
`;

const target = path.join(root, 'dist', NAME);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, output);

const kb = bytes => (bytes / 1024).toFixed(0) + ' KB';
console.log(`dist/${NAME}: ${kb(Buffer.byteLength(output))} (three.js + app unpacked: ${kb(Buffer.byteLength(js))})`);
