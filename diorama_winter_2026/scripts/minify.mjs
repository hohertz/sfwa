// Writes a minified copy of diorama_winter_2026.html next to it and uses it as index.html.
// three.js still comes from the CDN.
// Usage: npm install (once), then npm run minify
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { minify } from 'terser';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME = 'diorama_winter_2026.html';
const TARGET = 'diorama_winter_2026.min.html';
const source = fs.readFileSync(path.join(root, NAME), 'utf8').replace(/\r\n/g, '\n');

function must(value, what){
  if (!value) throw new Error(`Minify stopped: ${what} not found in ${NAME}`);
  return value;
}

const style = must(source.match(/<style>([\s\S]*?)<\/style>/), '<style>')[1];
const importMap = must(source.match(/<script type="importmap">([\s\S]*?)<\/script>/), 'import map')[1];
const code = must(source.match(/<script type="module">([\s\S]*?)<\/script>/), 'module script')[1];

const css = (await esbuild.transform(style, { loader: 'css', minify: true, charset: 'utf8' })).code.trim();
const json = JSON.stringify(JSON.parse(importMap));
const js = (await minify(code, {
  module: true, compress: { passes: 3, ecma: 2020 }, mangle: true, format: { comments: false, ecma: 2020 }
})).code.replace(/<\/script/gi, '<\\/script');

// Style and scripts are set aside, so that only markup is touched by the whitespace rules
const blocks = [];
const keep = block => `\0${blocks.push(block) - 1}\0`;
const markup = source
  .replace(/<style>[\s\S]*?<\/style>/, () => keep(`<style>${css}</style>`))
  .replace(/<script type="importmap">[\s\S]*?<\/script>/, () => keep(`<script type="importmap">${json}</script>`))
  .replace(/<script type="module">[\s\S]*?<\/script>/, () => keep(`<script type="module">${js}</script>`))
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\n\s*/g, '\n')
  .replace(/^<!doctype html>\n/i, '<!doctype html>\n<!-- Copyright (c) 2026 Mark Hohertz. All rights reserved. See LICENSE. -->\n');
const output = markup.replace(/\0(\d+)\0/g, (_, index) => blocks[index]);

fs.writeFileSync(path.join(root, TARGET), output);
fs.copyFileSync(path.join(root, TARGET), path.join(root, 'index.html'));

const kb = text => (Buffer.byteLength(text) / 1024).toFixed(0) + ' KB';
console.log(`${TARGET} and index.html: ${kb(output)} (source: ${kb(source)})`);
