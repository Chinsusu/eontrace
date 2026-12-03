"""Build one self-contained HTML file. Python 3, no extra packages required."""
from pathlib import Path
ROOT = Path(__file__).resolve().parent
HEAD = '''<!doctype html>
<html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#17303e">
<meta name="description" content="EONTRACE: bản mẫu sinh tồn góc nhìn thứ nhất trong thung lũng băng tuyết. Đồ họa sinh bằng code, chơi ngoại tuyến.">
<link rel="icon" href="data:,">
<title>EONTRACE · Thung lũng Trắng</title>
'''
def build():
    css = (ROOT/'src/style.css').read_text(encoding='utf-8')
    body = (ROOT/'src/body.html').read_text(encoding='utf-8')
    js = (ROOT/'src/game.js').read_text(encoding='utf-8')
    html = HEAD + '<style>\n' + css + '\n</style></head><body>\n' + body + '<script>\n' + js + '\n</script></body></html>\n'
    target = ROOT/'index.html'
    target.write_text(html, encoding='utf-8')
    public = ROOT/'public'
    public.mkdir(exist_ok=True)
    (public/'index.html').write_text(html, encoding='utf-8')
    print(f'Built {target.name}: {len(html.encode("utf-8")):,} bytes')
if __name__ == '__main__':
    build()
