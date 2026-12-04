/** Local-only static development server. No dependencies and no game backend. */
import http from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = await realpath(resolve(project, process.argv[2] || '.'));
const port = Number(process.env.PORT || 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be 1..65535.');
const mime = new Map([
    ['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
    ['.mjs', 'text/javascript; charset=utf-8'], ['.css', 'text/css; charset=utf-8'],
    ['.json', 'application/json; charset=utf-8'], ['.png', 'image/png'],
    ['.svg', 'image/svg+xml'], ['.ico', 'image/x-icon'], ['.txt', 'text/plain; charset=utf-8'],
]);
const inside = file => file === root || file.startsWith(root + sep);
const server = http.createServer(async (request, response) => {
    const reply = (status, text) => {
        response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        response.end(request.method === 'HEAD' ? undefined : text);
    };
    if (!['GET', 'HEAD'].includes(request.method)) {
        response.setHeader('Allow', 'GET, HEAD');
        reply(405, 'Method not allowed.');
        return;
    }
    try {
        const url = new URL(request.url, 'http://localhost');
        const path = decodeURIComponent(url.pathname);
        let file = resolve(root, '.' + path);
        if (!inside(file)) return reply(403, 'Forbidden.');
        if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
        file = await realpath(file);
        if (!inside(file)) return reply(403, 'Forbidden.');
        const contentType = mime.get(extname(file));
        if (!contentType) return reply(403, 'This file type is not served.');
        const body = await readFile(file);
        response.writeHead(200, { 'Content-Type': contentType, 'Content-Length': body.length,
            'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
        response.end(request.method === 'HEAD' ? undefined : body);
    } catch (error) {
        if (['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code)) reply(404, 'Not found.');
        else if (error instanceof URIError || error instanceof TypeError) reply(400, 'Invalid request.');
        else { console.error(error); reply(500, 'Server error.'); }
    }
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
server.listen(port, '127.0.0.1', () => console.log(`EONTRACE: http://127.0.0.1:${port}\nRoot: ${root}\nCtrl+C to stop.`));
