/**
 * Dependency-free packer for this project's restricted named-ES-module syntax.
 * Development uses native ES modules. Release inlines modules and CSS so file://
 * play needs no server, CDN, library or network. This is not a general JS bundler.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await readFile(resolve(root, 'scripts/modules.json'), 'utf8'));
const chunks = [];
for (const modulePath of manifest) {
    const source = await readFile(resolve(root, 'src', modulePath), 'utf8');
    // No aliases, external modules, dynamic imports or default exports are used.
    if (/\bimport\s*\(|\bexport\s+default\b/.test(source)) {
        throw new Error(`Unsupported module syntax in ${modulePath}`);
    }
    let body = source.replace(/^import\s*\{[^\n]*\}\s*from\s*['"][.][^'"\n]*['"];\s*$/gm, '');
    body = body.replace(/^export\s+(?=(?:const|let|function|class)\b)/gm, '');
    if (/^\s*(?:import|export)\b/m.test(body)) throw new Error(`Unpacked import/export in ${modulePath}`);
    chunks.push(`// SOURCE: src/${modulePath}\n${body}`);
}
const bundle = `(() => {\n'use strict';\n${chunks.join('\n\n')}\n})();\n`;
new vm.Script(bundle, { filename: 'game.bundle.js' });
const styleFiles = ['game.css', 'materials.css'];
const css = (await Promise.all(styleFiles.map(name => readFile(resolve(root, 'src/styles', name), 'utf8')))).join('\n');
const template = await readFile(resolve(root, 'src/ui/shell.html'), 'utf8');
const html = template.replace('<!-- STYLES -->', `<style>\n${css}\n</style>`)
    .replace('<!-- SCRIPTS -->', `<script>\n${bundle.replace(/<\/script/gi, '<\\/script')}\n</script>`);
const dev = template.replace('<!-- STYLES -->', styleFiles.map(name => `<link rel="stylesheet" href="./src/styles/${name}">`).join('\n'))
    .replace('<!-- SCRIPTS -->', '<script type="module" src="./src/main.js"></script>');
await mkdir(resolve(root, 'dist'), { recursive: true });
await writeFile(resolve(root, 'dist/index.html'), html);
await writeFile(resolve(root, 'index.html'), dev);
await writeFile(resolve(root, 'EONTRACE_v0.3.1.html'), html);
console.log(`Built offline HTML: ${Buffer.byteLength(html).toLocaleString('en-US')} bytes; ${manifest.length} modules.`);
