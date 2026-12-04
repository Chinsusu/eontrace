"""Checks both local serving modes and build determinism, then writes qa/server-and-build-results.json.
Dev serves named ES modules; preview serves the packed bundle. Needs only python3 and node.
"""
from pathlib import Path
import hashlib
import json
import os
import socket
import subprocess
import time
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
BASELINE = ROOT.parents[1] / 'release/v0.3.1/EONTRACE_v0.3.1.html'


def free_port():
    with socket.socket() as probe:
        probe.bind(('127.0.0.1', 0))
        return probe.getsockname()[1]


def serve(args, port):
    process = subprocess.Popen(['node', 'scripts/serve.mjs'] + args, cwd=ROOT, env=dict(os.environ, PORT=str(port)),
                               stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    deadline = time.time() + 10
    while time.time() < deadline:
        try:
            with socket.create_connection(('127.0.0.1', port), 0.2):
                return process
        except OSError:
            if process.poll() is not None:
                raise SystemExit(f'server failed: {process.stderr.read().decode()}')
            time.sleep(0.1)
    process.terminate()
    raise SystemExit('server did not start in time')


def request(port, path, method='GET'):
    try:
        with urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{port}{path}', method=method)) as response:
            return response.status, response.headers.get('Content-Type', ''), response.read()
    except urllib.error.HTTPError as error:
        return error.code, error.headers.get('Content-Type', ''), error.read()


def transport_checks(port):
    """404 for a missing path, HEAD with no body, 405 for anything but GET/HEAD."""
    missing = request(port, '/tests/fixtures/does-not-exist.bin')[0] == 404
    head = request(port, '/index.html', 'HEAD')
    post = request(port, '/index.html', 'POST')[0]
    return missing and head[0] == 200 and head[2] == b'' and post == 405


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def main():
    checks = []
    dev_port, preview_port = free_port(), free_port()
    servers = [serve([], dev_port), serve(['dist'], preview_port)]
    try:
        status, _, dev_html = request(dev_port, '/index.html')
        module_type = request(dev_port, '/src/main.js')[1]
        checks.append({'name': 'Development HTML serves named ES modules with JavaScript MIME',
                       'pass': status == 200 and b'type="module" src="./src/main.js"' in dev_html and module_type.startswith('text/javascript')})
        css_status, css_type, css_body = request(dev_port, '/src/styles/game.css')
        checks.append({'name': 'Development CSS is reachable', 'pass': css_status == 200 and css_type.startswith('text/css') and len(css_body) > 0})
        checks.append({'name': 'dev handles missing files, HEAD and disallowed methods', 'pass': transport_checks(dev_port)})

        packed = (ROOT / 'dist/index.html').read_bytes()
        status, _, served = request(preview_port, '/')
        checks.append({'name': 'Preview returns exact release bytes',
                       'pass': status == 200 and served == packed == (ROOT / 'EONTRACE_v0.3.1.html').read_bytes()})
        checks.append({'name': 'preview handles missing files, HEAD and disallowed methods', 'pass': transport_checks(preview_port)})

        subprocess.run(['npm', 'run', 'build'], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
        rebuilt = (ROOT / 'dist/index.html').read_bytes()
        checks.append({'name': 'Rebuild is byte-identical and both release files match',
                       'pass': rebuilt == packed and (ROOT / 'EONTRACE_v0.3.1.html').read_bytes() == rebuilt
                       and (ROOT / 'index.html').read_bytes() != rebuilt})
        checks.append({'name': 'Built bundle matches the handover HTML byte for byte',
                       'pass': BASELINE.is_file() and rebuilt == BASELINE.read_bytes()})
    finally:
        for process in servers:
            process.terminate()
    report = {'checks': checks, 'sha256': sha256(ROOT / 'dist/index.html')}
    (ROOT / 'qa').mkdir(exist_ok=True)
    (ROOT / 'qa/server-and-build-results.json').write_text(json.dumps(report, indent=2) + '\n')
    for check in checks:
        print(('PASS' if check['pass'] else 'FAIL'), check['name'])
    print('sha256', report['sha256'])
    return 0 if all(check['pass'] for check in checks) else 1


if __name__ == '__main__':
    raise SystemExit(main())
