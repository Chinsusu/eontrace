/** Syntax, module-link and architecture checks; no package installation needed. */
import { readFile, readdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const modules = JSON.parse(await readFile(resolve(root, 'scripts/modules.json'), 'utf8'));
async function findModules(directory, prefix = '') {
    const found = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const path = prefix + entry.name;
        if (entry.isDirectory()) found.push(...await findModules(resolve(directory, entry.name), path + '/'));
        else if (entry.name.endsWith('.js')) found.push(path);
    }
    return found;
}
const actual = await findModules(resolve(root, 'src'));
if (new Set(modules).size !== modules.length) throw new Error('Duplicate module in build manifest.');
if (actual.some(file => !modules.includes(file)) || modules.some(file => !actual.includes(file))) {
    throw new Error('scripts/modules.json must contain every src/**/*.js module exactly once.');
}
for (const script of ['build.mjs', 'check.mjs', 'serve.mjs']) {
    const result = spawnSync(process.execPath, ['--check', resolve(root, 'scripts', script)], { encoding: 'utf8' });
    if (result.status !== 0) throw new Error(result.stderr);
}
let checked = 0;
for (const relative of modules) {
    const file = resolve(root, 'src', relative);
    const code = await readFile(file, 'utf8');
    const syntax = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (syntax.status !== 0) throw new Error(syntax.stderr);
    if (/^import[^\n]*\bas\b/m.test(code)) throw new Error(`Offline packer does not support import aliases: ${relative}`);
    if (/\beval\s*\(|new\s+Function\s*\(/.test(code)) throw new Error(`Dynamic code is forbidden: ${relative}`);
    if (relative !== 'main.js') await import(pathToFileURL(file).href);
    if (['simulation/ecology.js', 'simulation/materials.js'].includes(relative)) {
        if (/\b(document|window|localStorage|Date\.now|Math\.random|runtime)\b/.test(code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ''))) {
            throw new Error(`Pure domain module has an environmental dependency: ${relative}`);
        }
    }
    checked++;
}
console.log(`PASS: ${checked} modules parse and link. Domain rules have no DOM, storage or ambient randomness.`);
