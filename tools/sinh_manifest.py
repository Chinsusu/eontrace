#!/usr/bin/env python3
"""Sinh FILE_MANIFEST.json và SHA256SUMS.txt cho một gói bàn giao trong games/.

Định dạng lấy đúng khuôn gói 0.3.0 (đã đối chiếu byte bằng --check):
  - manifest: app, version, date, note, files; file sắp theo đường dẫn POSIX;
    JSON indent 2, ensure_ascii False, kết thúc bằng xuống dòng;
    manifest loại chính nó và SHA256SUMS.txt.
  - SHA256SUMS.txt: `<sha256><2 space><đường dẫn>` mỗi file một dòng, sắp theo đường dẫn,
    gồm cả FILE_MANIFEST.json (manifest bị chốt hash) nhưng không gồm chính file sums.
Hash và số byte tính từ nội dung thật trên đĩa, đường dẫn tương đối trong gói.
Ngày bàn giao giữ nguyên nếu manifest cũ đã có; gói lần đầu nhận ngày hiện tại.

Cách dùng:
  python3 tools/sinh_manifest.py games/v0.3.1
  python3 tools/sinh_manifest.py games/v0.3 --check    # so với manifest đã commit, không ghi

`--check` thoát khác 0 nếu manifest hoặc sums lệch với nội dung trên đĩa, nên CI dùng làm cổng.
"""
import argparse
import datetime
import hashlib
import json
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
EXCLUDE = {'FILE_MANIFEST.json', 'SHA256SUMS.txt'}
SKIP_DIRS = {'__pycache__', '.git', '.wrangler', 'node_modules'}
NOISE_FILES = {'.DS_Store'}
NOTE = 'Manifest excludes itself and SHA256SUMS.txt.'


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def package_files(root: Path):
    for path in sorted(root.rglob('*')):
        if not path.is_file():
            continue
        rel = path.relative_to(root).as_posix()
        parts = rel.split('/')
        if any(part in SKIP_DIRS for part in parts[:-1]):
            continue
        if parts[-1] in EXCLUDE or parts[-1] in NOISE_FILES:
            continue
        yield rel, path


def manifest_date(root: Path) -> str:
    """Giữ ngày của manifest đã commit; gói lần đầu nhận ngày hiện tại."""
    existing = root / 'FILE_MANIFEST.json'
    if existing.is_file():
        try:
            return json.loads(existing.read_text())['date']
        except (ValueError, KeyError):
            pass
    return datetime.date.today().isoformat()


def manifest_text(root: Path) -> str:
    version = json.loads((root / 'package.json').read_text())['version']
    files = {rel: {'bytes': path.stat().st_size, 'sha256': sha256(path)} for rel, path in package_files(root)}
    data = {'app': 'EONTRACE', 'version': version, 'date': manifest_date(root), 'note': NOTE, 'files': files}
    return json.dumps(data, indent=2, ensure_ascii=False) + '\n'


def sums_text(root: Path, manifest: str) -> str:
    entries = [(sha256(path), rel) for rel, path in package_files(root)]
    entries.append((hashlib.sha256(manifest.encode('utf-8')).hexdigest(), 'FILE_MANIFEST.json'))
    return ''.join(f'{digest}  {rel}\n' for digest, rel in sorted(entries, key=lambda item: item[1]))


def build(root: Path):
    manifest = manifest_text(root)
    return manifest, sums_text(root, manifest)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('package', help='thư mục gói, ví dụ games/v0.3.1')
    parser.add_argument('--check', action='store_true', help='so với file đã commit, không ghi')
    args = parser.parse_args()
    given = Path(args.package)
    root = (REPO / args.package).resolve() if not given.is_absolute() else given.resolve()
    if not (root / 'package.json').is_file():
        raise SystemExit(f'không phải gói có package.json: {root}')
    manifest, sums = build(root)
    count = len(json.loads(manifest)['files'])
    if args.check:
        problems = []
        for name, generated in (('FILE_MANIFEST.json', manifest), ('SHA256SUMS.txt', sums)):
            target = root / name
            committed = target.read_text() if target.is_file() else ''
            if committed != generated:
                problems.append(f'{name} lệch với nội dung trên đĩa')
        for problem in problems:
            print('FAIL ' + problem)
        if not problems:
            print(f'PASS: manifest và sums của {root.name} khớp nội dung trên đĩa ({count} file).')
        return 1 if problems else 0
    (root / 'FILE_MANIFEST.json').write_bytes(manifest.encode('utf-8'))
    (root / 'SHA256SUMS.txt').write_bytes(sums.encode('utf-8'))
    print(f'Đã ghi FILE_MANIFEST.json ({count} file) và SHA256SUMS.txt cho {root}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
