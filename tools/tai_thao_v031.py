#!/usr/bin/env python3
"""Tái tạo nguồn ES modules của EONTRACE 0.3.1 từ HTML một file đã bàn giao.

Bối cảnh: bản 0.3.1 chỉ được bàn giao dưới dạng HTML đóng gói (`scripts/build.mjs` đã nối
36 module thành một IIFE). Packer ghi lại dấu `// SOURCE: src/<đường dẫn>` trên từng khối,
xóa dòng `import {...} from './x.js';` và bỏ từ khóa `export ` đầu dòng khai báo. Ba việc
đảo ngược đó là nội dung của tool này:

  1. Tách bundle theo dấu `// SOURCE:` -> body byte-chuẩn của từng module + shell + CSS.
  2. Suy lại dòng import: tên nào một chunk đọc mà không tự khai báo, và chỉ một module
     khác khai báo, thì chunk đó phải import tên ấy từ module kia. Tên cần import lại ở
     module khác suy ra `export` của module cung cấp; các export không ai dùng trong bundle
     (`len`, `dot`, `rawHeight`…) phục hồi theo luật khai báo của 0.3.0: mọi declaration
     `const|let|function|class` ở cột 0 đều có `export` (đo trên 32 module, 0 ngoại lệ).
  3. Định vị dòng import: packer để lại đúng số dòng trắng bằng số dòng import (dòng import
     cuối ăn trọn dãy dòng trắng sau nó, chừa lại một xuống dòng), nên số dòng trắng sau
     khối import là thông tin mất hẳn trong bundle. Tool dò mọi cách chèn mà
     `strip(chi_duoc) == chunk`, rồi chọn layout chuẩn của dự án (import ngay sau comment
     đầu file, cách một dòng trắng). Build từ file tái tạo vì vậy luôn khớp byte, kể cả
     chỗ nguồn thật dùng số dòng trắng khác.

Mỗi giả định đều được kiểm bằng byte, không bằng mắt: chạy `--calibrate` để dựng lại 32
module của 0.3.0 TỪ CHỈ bundle của nó (không nhìn file nguồn thật), build bằng packer thật
và so byte với `dist/index.html`; đồng thời so từng file tái tạo với file nguồn thật.
Nếu cả hai khớp thì cùng dụng cụ đó được dùng cho 0.3.1, và bằng chứng cuối là build lại
0.3.1 khớp byte với HTML đã bàn giao.

Cách dùng:
  python3 tools/tai_thao_v031.py --calibrate   # chỉ tự kiểm trên 0.3.0
  python3 tools/tai_thao_v031.py --verify      # kiểm cây 0.3.1 đang commit, không ghi nguồn
  python3 tools/tai_thao_v031.py --write       # dựng games/v0.3.1/ (src + scripts) và build
  python3 tools/tai_thao_v031.py               # báo cáo phân tích, không ghi file
`--verify` thoát khác 0 nếu bất kỳ bằng chứng byte nào lệch, nên CI dùng nó làm cổng.
"""
from __future__ import annotations

import argparse
import difflib
import hashlib
import json
import os
import posixpath
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OLD = REPO / 'games/v0.3'
NEW = REPO / 'games/v0.3.1'
# Ưu tiên ảnh chụp trong repo (CI chỉ có repo); file gốc ở Downloads là bản gốc cùng byte.
RELEASED = REPO / 'release/v0.3.1/EONTRACE_v0.3.1.html'
if not RELEASED.is_file():
    RELEASED = Path('/Users/macbook/Downloads/EONTRACE_Rung_Tuyet_v0.3.1.html')
SCRATCH = Path(os.environ.get('EONTRACE_SCRATCH') or (Path(tempfile.gettempdir()) / 'eontrace-tai-thao'))

MARK = re.compile(r'^// SOURCE: (src/\S+)$', re.M)
IIFE_HEAD = "(() => {\n'use strict';\n"
IIFE_TAIL = "\n})();\n"
IMPORT_STRIP_RE = re.compile(r"^import\s*\{[^\n]*\}\s*from\s*['\"][.][^'\"\n]*['\"];\s*$", re.M)
EXPORT_STRIP_RE = re.compile(r'^export\s+(?=(?:const|let|function|class)\b)', re.M)
DECL_RE = re.compile(r'^(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)')
WORD_RE = re.compile(r'[A-Za-z_$][\w$]*')
KEYWORDS = set('''await break case catch class const continue debugger default delete do else enum
export extends false finally for function if implements import in instanceof interface let new
null of package private protected public return static super this throw true try typeof var void
while with yield'''.split())
GLOBALS = set('''undefined NaN Infinity Object Function Boolean Symbol BigInt Number String RegExp Array
TypedArray Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array
Float32Array Float64Array ArrayBuffer DataView Map Set WeakMap WeakSet Promise Proxy Reflect JSON
Math Date Intl Error EvalError RangeError ReferenceError SyntaxError TypeError URIError encodeURIComponent
decodeURIComponent encodeURI decodeURI escape unescape isNaN parseInt parseFloat console globalThis
queueMicrotask structuredClone performance navigator document window localStorage sessionStorage
fetch URL URLSearchParams Blob TextEncoder TextDecoder crypto atob btoa setTimeout clearTimeout
setInterval clearInterval requestAnimationFrame cancelAnimationFrame Image Audio Event
CustomEvent addEventListener removeEventListener WebSocket WebGL2RenderingContext WebGLRenderingContext
GPU CanvasRenderingContext2D DOMParser XMLHttpRequest location history screen alert confirm
self top frames'''.split())


def strip_source(text: str) -> str:
    """Mô phỏng đúng hai bước packer trong games/v0.3/scripts/build.mjs."""
    return EXPORT_STRIP_RE.sub('', IMPORT_STRIP_RE.sub('', text))


def read_html(path: Path) -> str:
    raw = path.read_bytes()
    if b'\r' in raw:
        raise SystemExit(f'{path} dùng CRLF; tool giả định LF.')
    return raw.decode('utf-8')


def between(html: str, open_tag: str, close_tag: str) -> str:
    """Đoạn packer chèn giữa hai thẻ, trừ đúng một xuống dòng mà packer thêm trước thẻ đóng."""
    start = html.index(open_tag) + len(open_tag)
    end = html.index(close_tag)
    chunk = html[start:end]
    if not chunk.endswith('\n'):
        raise SystemExit(f'{open_tag} không kết thúc bằng xuống dòng như packer sinh ra')
    return chunk[:-1]


def shell_of(html: str) -> str:
    """shell.html: hoàn nguyên bằng cách thay phần style/script đã điền bằng placeholder."""
    body = re.sub(r'<style>\n.*\n</style>', '<!-- STYLES -->', html, flags=re.S)
    return re.sub(r'<script>\n.*\n</script>', '<!-- SCRIPTS -->', body, flags=re.S)


def css_of(html: str) -> str:
    return between(html, '<style>\n', '</style>')


def split_bundle(html: str):
    """Tách bundle thành body byte-chuẩn của từng module, giữ nguyên thứ tự pack."""
    script = between(html, '<script>\n', '</script>').replace('<\\/script', '</script')
    if not (script.startswith(IIFE_HEAD) and script.endswith(IIFE_TAIL)):
        raise SystemExit('bundle không đúng khuôn IIFE của packer')
    inner = script[len(IIFE_HEAD):-len(IIFE_TAIL)]
    marks = list(MARK.finditer(inner))
    if not marks:
        raise SystemExit('bundle không có dấu // SOURCE:')
    bodies, order = {}, []
    for index, mark in enumerate(marks):
        if index + 1 < len(marks):
            following = marks[index + 1]
            boundary = following.start() - 2
            if inner[boundary:following.start()] != '\n\n':
                raise SystemExit(f'khớp nối trước {following.group(1)} không phải xuống dòng đôi')
            body = inner[mark.end() + 1:boundary]
        else:
            body = inner[mark.end() + 1:]
        bodies[mark.group(1)] = body
        order.append(mark.group(1))
    return bodies, order


def denoise(code: str) -> str:
    """Xóa comment, chuỗi, template literal; giữ nguyên số dòng và nội dung trong `${}`.

    Chỉ phần mã thật mới đọc tên binding, nên những chỗ này phải được thay bằng khoảng
    trắng. Nội dung `${...}` bên trong template literal NGUỒN là mã thật (HUD dựng HTML
    bằng chuỗi), vì vậy nó được qui về xử lý đệ quy chứ không bị xóa theo phần còn lại
    của template.
    """
    out, i, n = [], 0, len(code)
    last_significant = ''
    in_template = False
    while i < n:
        char = code[i]
        following = code[i + 1] if i + 1 < n else ''
        if char == '\n':
            out.append('\n')
            i += 1
            continue
        if in_template:
            if char == '\\':
                out.append('  ')
                i += 2
                continue
            if char == '`':
                in_template = False
                out.append(' ')
                i += 1
                continue
            if char == '$' and following == '{':
                end = matching_brace(code, i + 1)
                out.append(denoise(code[i + 2:end]))
                i = end + 1
                continue
            out.append(' ')
            i += 1
            continue
        if char == '/' and following == '/':
            while i < n and code[i] != '\n':
                i += 1
            continue
        if char == '/' and following == '*':
            while i < n:
                if code[i] == '*' and code[i + 1:i + 2] == '/':
                    i += 2
                    break
                out.append('\n' if code[i] == '\n' else ' ')
                i += 1
            continue
        if char in '\'"':
            quote = char
            i += 1
            while i < n:
                if code[i] == '\\':
                    i += 2
                    continue
                if code[i] == quote:
                    i += 1
                    break
                out.append('\n' if code[i] == '\n' else ' ')
                i += 1
            continue
        if char == '`':
            in_template = True
            out.append(' ')
            i += 1
            continue
        if char == '/' and (not last_significant or last_significant in '(,=:[!&|?{};+-*<>%' or last_significant == 'return'):
            i += 1
            in_class = False
            while i < n:
                current = code[i]
                if current == '\\':
                    i += 2
                    continue
                if current == '[':
                    in_class = True
                elif current == ']':
                    in_class = False
                elif current == '/' and not in_class:
                    i += 1
                    break
                elif current == '\n':
                    break
                i += 1
            while i < n and code[i].isalpha():
                i += 1
            out.append(' ')
            last_significant = ')'
            continue
        out.append(char)
        if not char.isspace():
            last_significant = char
        i += 1
    return ''.join(out)


def matching_brace(code: str, open_index: int) -> int:
    """Vị trí `}` đóng tương ứng với `{" ở open_index, bỏ qua chuỗi và template lồng nhau."""
    depth, i, n = 0, open_index, len(code)
    while i < n:
        char = code[i]
        if char in '\'"':
            quote = char
            i += 1
            while i < n:
                if code[i] == '\\':
                    i += 2
                    continue
                if code[i] == quote:
                    break
                i += 1
        elif char == '`':
            i += 1
            while i < n:
                if code[i] == '\\':
                    i += 2
                    continue
                if code[i] == '`':
                    break
                if code[i] == '$' and code[i + 1:i + 2] == '{':
                    i = matching_brace(code, i + 1)
                i += 1
        elif char == '{':
            depth += 1
        elif char == '}':
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return n


def declared_names(body: str):
    """Tên binding cấp module mà một chunk cung cấp, kèm số dòng khai báo (0-based)."""
    found = {}
    for index, line in enumerate(body.split('\n')):
        match = DECL_RE.match(line)
        if match:
            found.setdefault(match.group(1), index)
            continue
        if re.match(r'^const\s+(?=[\[{(])', line):
            head = re.sub(r'^.*?=', '', line, count=1)
            for name in WORD_RE.findall(head):
                if name not in KEYWORDS:
                    found.setdefault(name, index)
    return found


def bound_names(body: str) -> set:
    """Tên ĐƯỢC GÁN ở bất kỳ phạm vi nào trong chunk: khai báo cấp module, biến cục bộ,
    tham số hàm và tham số mũi tên, `catch`, vòng lặp, cấu trúc hủy.

    Tên nào chunk tự gán thì tên đó không thể là binding của module khác, kể cả khi
    module khác cũng có tên trùng. Thiếu bước này sinh ra import giả (nhập những
    `start`, `load`, `frame`, `toast` mà module chỉ dùng làm biến cục bộ).
    """
    text = denoise(body)
    names = set(declared_names(body))
    patterns = [
        r'\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)',
        r'\bfunction\s+([A-Za-z_$][\w$]*)',
        r'\bcatch\s*\(\s*([A-Za-z_$][\w$]*)',
        r'\bclass\s+([A-Za-z_$][\w$]*)',
    ]
    for pattern in patterns:
        for match in re.finditer(pattern, text):
            names.add(match.group(1))
    # destructuring: const { a, b: c } = ... / const [x, y] = ...
    for match in re.finditer(r'\b(?:const|let|var)\s*[\[{]([^\]}]{0,400})[\]}]\s*=', text):
        for part in match.group(1).split(','):
            part = part.split(':')[0].strip().lstrip('.')
            token = re.match(r'^([A-Za-z_$][\w$]*)', part)
            if token and token.group(1) not in KEYWORDS:
                names.add(token.group(1))
    # tham số hàm thật: khai báo/thuật ngữ hàm, tham số mũi tên `(a, b) =>`, tham số
    # mũi tên một ngôi `item =>`, và phương thức định nghĩa ở đầu dòng `method(a, b) {`.
    # Không dùng mẫu "dấu đóng ngoặc rồi {" vì `if (runtime.x > 3) {` là điều kiện,
    # không phải danh sách tham số; nhận lầm sinh ra binding giả và mất dòng import thật.
    for match in re.finditer(r'\bfunction\s*[A-Za-z_$][\w$]*\s*\(([^()]*)\)', text):
        for part in match.group(1).split(','):
            token = re.match(r'\s*([A-Za-z_$][\w$]*)', part)
            if token and token.group(1) not in KEYWORDS:
                names.add(token.group(1))
    for match in re.finditer(r'\(([^()]*)\)\s*=>', text):
        for part in match.group(1).split(','):
            token = re.match(r'\s*([A-Za-z_$][\w$]*)', part)
            if token and token.group(1) not in KEYWORDS:
                names.add(token.group(1))
    # tham số mũi tên một ngôi: item => ...
    for match in re.finditer(r'(?<![\w$.])([A-Za-z_$][\w$]*)\s*=>', text):
        if match.group(1) not in KEYWORDS:
            names.add(match.group(1))
    # phương thức/dữ liệu dạng phương thức định nghĩa ở đầu dòng: constructor(gl) { ... }
    for match in re.finditer(r'^\s*[A-Za-z_$][\w$]*\s*\(([^()]*)\)\s*\{', text, re.M):
        name = match.group(0).split('(')[0].strip()
        if name in KEYWORDS or name in ('if', 'while', 'for', 'switch', 'catch'):
            continue
        for part in match.group(1).split(','):
            token = re.match(r'\\s*([A-Za-z_$][\\w$]*)', part)
            if token and token.group(1) not in KEYWORDS:
                names.add(token.group(1))
    return names


def referenced_names(body: str):
    """Tên được ĐỌC trong chunk; bỏ tên property (`.name`) và key object literal."""
    text = denoise(body)
    names = set()
    for match in WORD_RE.finditer(text):
        before = text[:match.start()].rstrip()
        after = text[match.end():].lstrip()
        if before.endswith('.'):
            continue
        if after.startswith(':') and before and before[-1] in '{,':
            continue
        names.add(match.group(0))
    return names


def source_exports(text: str) -> set:
    """Tên mà một file nguồn thật export ra ngoài (kể cả `export const { a, b } = ...`)."""
    names = set()
    for line in text.split('\n'):
        match = re.match(r'^export\s+(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)', line)
        if match:
            names.add(match.group(1))
            continue
        if re.match(r'^export\s+(?:const|let)\s+(?=[\[{(])', line):
            head = re.sub(r'^.*?=', '', line, count=1)
            names.update(WORD_RE.findall(head))
    return names


def dependency_graph(bodies: dict, order):
    """Suy import/export cho cả bundle từ nội dung các chunk, không đọc file nguồn."""
    holders = {}
    for path, body in bodies.items():
        for name in declared_names(body):
            holders.setdefault(name, []).append(path)
    needs = {path: {} for path in order}
    ambiguous = []
    unused_globals = set()
    for path in order:
        own = set(declared_names(bodies[path]))
        for name in referenced_names(bodies[path]) - bound_names(bodies[path]) - KEYWORDS - GLOBALS:
            sources = [holder for holder in holders.get(name, []) if holder != path]
            if len(sources) == 1:
                needs[path].setdefault(sources[0], set()).add(name)
            elif len(sources) > 1:
                ambiguous.append({'module': path, 'tên': name, 'nhà_cung_cấp': sorted(sources)})
            else:
                unused_globals.add(name)
    exports = {}
    for path in order:
        provided = set()
        for consumer, deps in needs.items():
            if path in deps:
                provided |= deps[path]
        exports[path] = provided
    return needs, exports, holders, ambiguous, sorted(unused_globals)


RUNTIME = 'src/core/runtime.js'


def import_line_order(path: str, target: str, rank: dict):
    """Quy ước thứ tự dòng import, đọc từ 27 module có import của 0.3.0:

    - `core/runtime.js` luôn đứng đầu (nếu module cần nó);
    - sau đó là các module khác xếp theo đường dẫn chuẩn hóa (A->Z);
    - riêng `main.js` là gốc ghép nối: theo đúng thứ tự manifest, tức thứ tự khởi tạo.
    """
    if path == 'src/main.js':
        return (rank.get(target, 999), target)
    return (0 if target == RUNTIME else 1, target)


def render_import_lines(path: str, deps: dict, body: str, order):
    """Dựng khối dòng import: một dòng cho mỗi module, tên trong dòng xếp A->Z."""
    rank = {p: i for i, p in enumerate(order)}
    items = sorted(deps.items(), key=lambda kv: import_line_order(path, kv[0], rank))
    lines = []
    for target, names in items:
        rel = posixpath.relpath(target, posixpath.dirname(path))
        if not rel.startswith('.'):
            rel = './' + rel
        lines.append(f"import {{ {', '.join(sorted(names))} }} from '{rel}';")
    return lines


def add_export_keywords(body: str, exports: set) -> str:
    """Gắn `export ` vào các khai báo cấp module theo quy ước khai báo của 0.3.0.

    Quy ước đọc từ 32 module 0.3.0: MỌI khai báo `const|let|function|class` ở cột 0 đều
    có `export` (0 ngoại lệ). Dùng quy tắc đó thay vì chỉ gắn cho tên có module khác import,
    vì những export không ai dùng trong bundle (`len`, `dot`, `rawHeight`, `pineTree`…)
    mất tích khỏi bundle khi packer xóa từ khóa, không có dấu vết nào để suy lại.
    Gắn `export` cho dòng trong chuỗi đa dòng (ví dụ GLSL bắt đầu bằng `const float`) là lỗi:
    vì vậy chỉ nhận dòng mà bản đã xóa comment/chuỗi (denoise) cũng bắt đầu bằng khai báo
    với đúng tên đó.
    """
    lines = body.split('\n')
    masked = denoise(body).split('\n')
    for index, line in enumerate(lines):
        match = DECL_RE.match(line)
        if not match or line.startswith('export '):
            continue
        if index >= len(masked) or not re.match(r'^(?:const|let|function|class)\s+' + re.escape(match.group(1)) + r'(?![\w$])', masked[index]):
            continue
        lines[index] = 'export ' + line
    return '\n'.join(lines)


def place_import_block(chunk: str, body: str, block: list):
    """Đặt khối dòng import vào chunk và trả file nguồn tái tạo.

    Quy tắc packer đã đo trên 0.3.0: mỗi dòng import trong chunk để lại đúng một dòng
    trắng; dòng import CUỐI trong khối ăn trọn dãy dòng trắng ngay sau nó nhưng chừa lại
    đúng một xuống dòng (`\\s*$` tham lam lùi một xuống dòng để khớp cuối dòng). Hệ quả:
    chunk có bao nhiêu dòng trắng đầu đúng bằng số dòng import, bất kể nguồn thật có 1, 2
    hay 3 dòng trắng sau khối import. Số dòng trắng đó là thông tin mất hẳn trong bundle
    (`app/diagnostics.js` nguồn 0.3.0 có 3 dòng trắng, bundle chỉ còn 23 = đúng số import).
    Tool chọn layout chuẩn của dự án: khối import ngay sau comment đầu file, một dòng
    trắng, rồi mã; chỉ nhận cách đặt mà strip() trả lại đúng chunk byte demi byte, nên
    build từ file tái tạo luôn khớp byte kể cả nơi số dòng trắng khác nguồn.
    """
    if not block:
        return body, {'dòng_import': 0, 'đặt_tại': None, 'số_cách_đặt': 1}
    lines = body.split('\n')
    passing = []
    index = 0
    while index < len(lines):
        if lines[index] != '':
            index += 1
            continue
        start = index
        while index < len(lines) and lines[index] == '':
            index += 1
        run = index - start
        if run < len(block):
            continue
        candidate = '\n'.join(lines[:start] + block + [''] + lines[index:])
        if strip_source(candidate) == chunk:
            passing.append((start, candidate))
    if not passing:
        # Cách chuẩn không khớp: thử chèn mà không xóa dòng trắng nào.
        for position in range(0, min(len(lines), 40) + 1):
            candidate = '\n'.join(lines[:position] + block + lines[position:])
            if strip_source(candidate) == chunk:
                return candidate, {'dòng_import': len(block), 'đặt_tại': position,
                                   'số_cách_đặt': 1, 'ghi_chú': 'giữ nguyên dòng trắng (ngoài quy ước)'}
        return None, {'lỗi': 'không có cách đặt khối import nào trả lại đúng chunk',
                      'dòng_import': len(block), 'số_dòng_trắng_đầu': _leading_blanks(lines),
                      'import_cần': {k: sorted(v) for k, v in {} if False}}
    start, candidate = passing[0]
    note = {'dòng_import': len(block), 'đặt_tại': start, 'số_cách_đặt': len(passing)}
    if len(passing) > 1:
        note['các_vị_trí_khác'] = [position for position, _ in passing[1:]]
    return candidate, note


def _leading_blanks(lines: list) -> int:
    count = 0
    for line in lines:
        if line != '':
            break
        count += 1
    return count


def reconstruct_module(path: str, body: str, deps: dict, exports: set, order):
    block = render_import_lines(path, deps, body, order)
    with_export = add_export_keywords(body, exports)
    source, note = place_import_block(body, with_export, block)
    note['module'] = path
    return source, note


def rebuild_tree(tree: Path) -> bytes:
    """Gọi packer thật của dự án trên một cây nguồn và trả byte của dist/index.html."""
    result = subprocess.run(['node', 'scripts/build.mjs'], cwd=tree, capture_output=True, text=True)
    if result.returncode != 0:
        raise SystemExit(f'build fail ở {tree}:\n{result.stdout}\n{result.stderr}')
    return (tree / 'dist/index.html').read_bytes()


def committed_tree_state(order: list, reconstructed: dict, html: str, old_css: str, game_css_real: str) -> dict:
    """Đối chiếu cây nguồn đã commit trong games/v0.3.1 với kết quả tái tạo và với HTML bàn giao.
    Không ghi file, trừ việc packer tự ghi output của nó khi build."""
    out = {'modules_match': 0, 'modules_differ': [], 'css_match': False, 'shell_match': False,
           'manifest_match': False, 'packer_match': False, 'build_matches_handover': False}
    for path in order:
        committed = NEW / path
        if path in reconstructed and committed.is_file() and committed.read_text() == reconstructed[path]:
            out['modules_match'] += 1
        else:
            out['modules_differ'].append(path)
    new_css = css_of(html)
    mapped = mapped_cut(old_css, new_css, len(game_css_real))
    out['css_match'] = (new_css[mapped:mapped + 1] == '\n'
        and (NEW / 'src/styles/game.css').read_text() == new_css[:mapped]
        and (NEW / 'src/styles/materials.css').read_text() == new_css[mapped + 1:])
    out['shell_match'] = (NEW / 'src/ui/shell.html').read_text() == shell_of(html)
    out['manifest_match'] = ((NEW / 'scripts/modules.json').read_text()
        == json.dumps([p[len('src/'):] for p in order], indent=2) + '\n')
    out['packer_match'] = ((NEW / 'scripts/build.mjs').read_text()
        == (OLD / 'scripts/build.mjs').read_text().replace("'EONTRACE_v0.3.html'", "'EONTRACE_v0.3.1.html'"))
    out['build_matches_handover'] = rebuild_tree(NEW) == html.encode('utf-8')
    return out


def verification_problems(report: dict, old_count: int, new_count: int) -> list:
    """Liệt kê những bằng chứng chưa đạt; rỗng nghĩa là dụng cụ và cây nguồn 0.3.1 đều khớp byte."""
    calibration, committed = report['calibration'], report['committed_tree']
    problems = []
    if calibration['module_dựng_được'] != old_count:
        problems.append(f"0.3.0: chỉ dựng được {calibration['module_dựng_được']}/{old_count} module từ bundle của chính nó")
    problems += [f'0.3.0: {note}' for note in calibration['lỗi'][:3]]
    for entry in calibration['sai']:
        if not entry['chấp_nhận_được']:
            problems.append(f"0.3.0: {entry['module']} lệch vượt hai loại đã biết ({entry['phân_loại'][0]})")
    for key, label in (('build_khớp_dist_0_3_0_byte', 'build từ module tái tạo không khớp dist/index.html bàn giao'),
                       ('CSS_nối_lại_khớp_byte', 'nối lại game.css + materials.css không khớp byte'),
                       ('shell_khớp_nguồn', 'shell.html dựng lại không khớp nguồn thật')):
        if not calibration.get(key):
            problems.append('0.3.0: ' + label)
    if committed['modules_match'] != new_count:
        problems.append(f"0.3.1: {committed['modules_match']}/{new_count} module đã commit khớp kết quả tái tạo"
                        f" (lệch: {', '.join(committed['modules_differ'][:6])})")
    for key, label in (('css_match', 'game.css + materials.css không tái tạo đúng HTML bàn giao'),
                       ('shell_match', 'src/ui/shell.html không khớp HTML bàn giao'),
                       ('manifest_match', 'scripts/modules.json không đúng thứ tự bundle'),
                       ('packer_match', 'packer của 0.3.1 không phải bản 0.3 đổi tên artifact'),
                       ('build_matches_handover', 'build từ games/v0.3.1 không khớp byte HTML bàn giao')):
        if not committed[key]:
            problems.append('0.3.1: ' + label)
    return problems


def write_file(path: Path, text: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    body = text if text.endswith('\n') else text + '\n'
    path.write_bytes(body.encode('utf-8'))


def only_blank_and_export_difference(real: str, mine: str) -> bool:
    """True nếu hai bản chỉ khác nhau dòng trắng và từ khóa `export` đầu khai báo —
    đúng hai loại thông tin bundle không còn giữ, nên build vẫn khớp byte."""
    def canonical(text):
        return [line for line in EXPORT_STRIP_RE.sub('', text).split('\n') if line.strip()]
    return canonical(real) == canonical(mine)


def classify_difference(real: str, mine: str) -> list:
    """Mô tả khác biệt giữa file tái tạo và file nguồn thật, theo loại và số dòng."""
    kinds = []
    real_lines, mine_lines = real.split('\n'), mine.split('\n')
    for index in range(max(len(real_lines), len(mine_lines))):
        left = real_lines[index] if index < len(real_lines) else '<hết file>'
        right = mine_lines[index] if index < len(mine_lines) else '<hết file>'
        if left == right:
            continue
        if left == 'export ' + right or right == 'export ' + left:
            kinds.append(f'export@dòng{index + 1}: gốc={left[:68]!r} ta={right[:68]!r}')
        elif left.startswith('import ') or right.startswith('import ') or not left.strip() or not right.strip():
            kinds.append(f'khối_import@dòng{index + 1}: gốc={left[:68]!r} ta={right[:68]!r}')
        else:
            kinds.append(f'khác_nội_dung@dòng{index + 1}: gốc={left[:68]!r} ta={right[:68]!r}')
    return kinds[:8]


def diff_summary(before: str, after: str) -> dict:
    diff = list(difflib.unified_diff(before.split('\n'), after.split('\n'), lineterm=''))
    return {
        'them': sum(1 for line in diff if line.startswith('+') and not line.startswith('+++')),
        'bo': sum(1 for line in diff if line.startswith('-') and not line.startswith('---')),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--calibrate', action='store_true', help='tái tạo 0.3.0 từ bundle của nó rồi so với nguồn thật')
    parser.add_argument('--write', action='store_true', help='ghi games/v0.3.1 (src + scripts) và build')
    parser.add_argument('--verify', action='store_true',
                       help='không ghi: kiểm 0.3.0 tái tạo khớp byte và cây 0.3.1 đã commit build đúng HTML bàn giao')
    args = parser.parse_args()

    if not (OLD / 'dist/index.html').is_file():
        # CI chỉ commit nguồn: bundle 0.3.0 là output, packer của chính gói đó dựng nó.
        rebuild_tree(OLD)
    old_html = read_html(OLD / 'dist/index.html')
    old_bodies, old_order = split_bundle(old_html)
    new_html = read_html(RELEASED)
    new_bodies, new_order = split_bundle(new_html)
    report = {'modules_0_3_0': len(old_bodies), 'modules_0_3_1': len(new_bodies)}

    # --- Hiệu chuẩn: dựng 32 module 0.3.0 chỉ từ bundle, không nhìn nguồn thật ---
    needs, exports, holders, ambiguous, unresolved = dependency_graph(old_bodies, old_order)
    calibration = {'module_dựng_được': 0, 'file_khớp_nguồn_chính_xác': 0, 'lỗi': [], 'sai': []}
    reconstructed_old = {}
    for path in old_order:
        source, note = reconstruct_module(path, old_bodies[path], needs.get(path, {}), exports.get(path, set()), old_order)
        if source is None:
            calibration['lỗi'].append(note)
            continue
        reconstructed_old[path] = source
        calibration['module_dựng_được'] += 1
        real = (OLD / path).read_text()
        if source == real:
            calibration['file_khớp_nguồn_chính_xác'] += 1
            continue
        calibration['sai'].append({'module': path, 'phân_loại': classify_difference(real, source),
                                   'chấp_nhận_được': only_blank_and_export_difference(real, source)})
    cal_tree = SCRATCH / 'calib_v030'
    if cal_tree.exists():
        shutil.rmtree(cal_tree)
    write_file(cal_tree / 'src/ui/shell.html', shell_of(old_html))
    write_file(cal_tree / 'scripts/modules.json', json.dumps([p[len('src/'):] for p in old_order], indent=2) + '\n')
    shutil.copy2(OLD / 'scripts/build.mjs', cal_tree / 'scripts/build.mjs')
    old_css = css_of(old_html)
    game_real = (OLD / 'src/styles/game.css').read_text()
    materials_real = (OLD / 'src/styles/materials.css').read_text()
    calibration['CSS_nối_lại_khớp_byte'] = old_css == game_real + '\n' + materials_real
    calibration['shell_khớp_nguồn'] = shell_of(old_html) == (OLD / 'src/ui/shell.html').read_text()
    write_file(cal_tree / 'src/styles/game.css', game_real)
    write_file(cal_tree / 'src/styles/materials.css', materials_real)
    for path in old_order:
        if path in reconstructed_old:
            write_file(cal_tree / path, reconstructed_old[path])
    if len(reconstructed_old) == len(old_order):
        try:
            rebuilt_old = rebuild_tree(cal_tree).decode('utf-8')
            calibration['build_khớp_dist_0_3_0_byte'] = rebuilt_old == old_html
        except SystemExit as error:
            calibration['build_lỗi'] = str(error)[:400]
    else:
        calibration['build_chạy_được'] = False
    report['calibration'] = calibration
    report['ambiguous_names_0_3_0'] = ambiguous[:8]
    report['names_không_tìm_thấy_nguồn_0_3_0'] = unresolved[:20]

    if args.calibrate:
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return

    # --- Dựng 0.3.1 bằng đúng dụng cụ vừa hiệu chuẩn ---
    needs_new, exports_new, holders_new, ambiguous_new, unresolved_new = dependency_graph(new_bodies, new_order)
    reconstructed_new, notes = {}, []
    for path in new_order:
        source, note = reconstruct_module(path, new_bodies[path], needs_new.get(path, {}), exports_new.get(path, set()), new_order)
        if source is None:
            notes.append(note)
            continue
        reconstructed_new[path] = source
        notes.append(note)
    report['reconstruct_0_3_1'] = {
        'module_dựng_được': len(reconstructed_new),
        'lỗi': [n for n in notes if 'lỗi' in n],
        'ambiguities': ambiguous_new[:12],
        'names_không_nguồn': unresolved_new[:20],
        'module_mới': [p for p in new_order if p not in old_bodies],
        'module_sửa': [p for p in new_order if p in old_bodies and old_bodies[p] != new_bodies[p]],
        'imports_suy_ra': {n['module']: n['dòng_import'] for n in notes if n.get('dòng_import')},
        'vị_trí_chèn_nhiều_ứng_viên': [n for n in notes if n.get('ứng_viên_khác')],
    }
    report['imports_khác_với_0_3_0'] = []
    for path in new_order:
        if path not in old_bodies:
            continue
        before = {k: sorted(v) for k, v in needs.get(path, {}).items()}
        after = {k: sorted(v) for k, v in needs_new.get(path, {}).items()}
        if before != after:
            report['imports_khác_với_0_3_0'].append({
                'module': path,
                'thêm': {k: sorted(set(v) - set(before.get(k, ()))) for k, v in after.items()},
                'bớt': {k: sorted(set(v) - set(after.get(k, ()))) for k, v in before.items()},
            })
    if args.verify:
        # Không ghi file: chỉ đo bằng chứng byte của cây nguồn đang commit.
        report['committed_tree'] = committed_tree_state(new_order, reconstructed_new, new_html, old_css, game_real)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        problems = verification_problems(report, len(old_order), len(new_order))
        for problem in problems:
            print('FAIL ' + problem, file=sys.stderr)
        if not problems:
            print(f'PASS: 0.3.0 tái tạo {calibration["module_dựng_được"]}/{len(old_order)} module khớp byte; '
                  f'cây 0.3.1 đã commit tái tạo và build đúng HTML bàn giao.')
        raise SystemExit(1 if problems else 0)

    if args.write:
        # Chỉ dựng lại phần mã: tests, qa, docs và tài liệu đã có trong games/v0.3.1
        # (chép từ 0.3 rồi sửa tay) phải được giữ nguyên.
        for sub in ('src', 'scripts'):
            if (NEW / sub).exists():
                shutil.rmtree(NEW / sub)
        write_file(NEW / 'src/ui/shell.html', shell_of(new_html))
        new_css = css_of(new_html)
        cut = len(game_real)
        mapped = mapped_cut(old_css, new_css, cut)
        if new_css[mapped:mapped + 1] != '\n' or new_css[:mapped] + '\n' + new_css[mapped + 1:] != new_css:
            raise SystemExit('không xác định được điểm nối game.css/materials.css của 0.3.1')
        write_file(NEW / 'src/styles/game.css', new_css[:mapped])
        write_file(NEW / 'src/styles/materials.css', new_css[mapped + 1:])
        for path in new_order:
            write_file(NEW / path, reconstructed_new[path])
        write_file(NEW / 'scripts/modules.json', json.dumps([p[len('src/'):] for p in new_order], indent=2) + '\n')
        packer = (OLD / 'scripts/build.mjs').read_text().replace("'EONTRACE_v0.3.html'", "'EONTRACE_v0.3.1.html'")
        write_file(NEW / 'scripts/build.mjs', packer)
        for rel in ('scripts/check.mjs', 'scripts/serve.mjs'):
            (NEW / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(OLD / rel, NEW / rel)
        built = rebuild_tree(NEW) if len(reconstructed_new) == len(new_order) else b''
        report['write'] = {
            'đường_dẫn': str(NEW),
            'byte_build': len(built),
            'byte_bàn_giao': len(new_html.encode()),
            'sha256_build': hashlib.sha256(built).hexdigest(),
            'sha256_bàn_giao': hashlib.sha256(new_html.encode()).hexdigest(),
            'khớp_byte': built == new_html.encode(),
            'css_thay_đổi': {
                'game.css': diff_summary(game_real, new_css[:mapped]),
                'materials.css': diff_summary(materials_real, new_css[mapped + 1:]),
            },
            'shell_thay_đổi': diff_summary((OLD / 'src/ui/shell.html').read_text(), shell_of(new_html)),
        }
    print(json.dumps(report, indent=2, ensure_ascii=False))


def mapped_cut(before: str, after: str, position: int) -> int:
    """Dịch vị trí nối CSS đã biết ở 0.3.0 sang bản 0.3.1 theo phần giống nhau."""
    matcher = difflib.SequenceMatcher(None, before, after, autojunk=False)
    for start_before, start_after, size in matcher.get_matching_blocks():
        if start_before <= position < start_before + size:
            return start_after + (position - start_before)
        if position < start_before:
            return start_after
    return len(after)


if __name__ == '__main__':
    main()
