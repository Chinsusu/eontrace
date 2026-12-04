"""Native-WebGL Chromium QA. Storage/input/RAF are deterministic test adapters.
Requires Playwright and Chromium. Linux headful testing can use Xvfb + Mesa.
No mock drawing calls are used in this suite. Never writes test hooks to dist.
"""
from pathlib import Path
import json
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SETUP = (ROOT / 'tests/browser_setup.js').read_text()
SOURCE = (ROOT / 'dist/index.html').read_text()
FIXTURES = {
    '__LEGACY_TEMPLATES__': json.loads((ROOT / 'tests/fixtures/legacy_v02_resources.json').read_text()),
    '__LEGACY_SAVE__': json.loads((ROOT / 'tests/fixtures/legacy_v02_save.json').read_text()),
    '__V021_SAVE__': json.loads((ROOT / 'tests/fixtures/legacy_v021_save.json').read_text()),
}

def warm_gpu(browser):
    """Chromium có thể báo lost context cho WebGL context đầu tiên của một GPU process còn nguội
    (đo trên Chromium 1255 macOS headless: build 0.3.0 cũng mất như 0.3.1 khi là trang đầu tiên).
    Tạo một context hy sinh ở trang riêng rồi đóng lại, để hai case kiểm sức khỏe context đo đúng
    bản chất game chứ không đo thứ tự khởi động của driver."""
    page = browser.new_page()
    page.goto('about:blank')
    page.evaluate("""() => { const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return false; gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return gl.getParameter(gl.VERSION); }""")
    page.wait_for_timeout(250)
    page.close()


def page_html(test=True, storage=None):
    source = SOURCE
    if test:
        source = source.replace("if (new URLSearchParams(location.search).get('test') === '1')", 'if (true)')
    setup = 'window.__INITIAL_STORAGE__=' + json.dumps(storage or {}) + ';\n' + SETUP
    setup += '\n' + '\n'.join(f'window.{name}={json.dumps(value, ensure_ascii=False)};' for name, value in FIXTURES.items())
    return source.replace('<script>', '<script>' + setup + '</script><script>', 1)

def make_page(browser, mobile=False, test=True, storage=None):
    kwargs = {'viewport': {'width': 390, 'height': 844}, 'is_mobile': True, 'has_touch': True} if mobile else {'viewport': {'width': 1440, 'height': 900}}
    page = browser.new_page(**kwargs)
    page.errors = []
    page.on('pageerror', lambda error: page.errors.append(str(error)))
    page.set_content(page_html(test, storage), wait_until='load')
    assert page.evaluate('!!window.EONTRACE'), page.locator('#loadingText').inner_text()
    page.wait_for_timeout(600)
    return page

if __name__ == '__main__':
    (ROOT / 'qa').mkdir(exist_ok=True)
    headless = os.getenv('BROWSER_HEADLESS', '').lower() in ('1', 'true', 'yes')
    with sync_playwright() as playwright:
        env = dict(os.environ, LIBGL_ALWAYS_SOFTWARE='1')
        browser = playwright.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH', '/usr/bin/chromium'), headless=headless,
            env=env, args=['--no-sandbox', '--use-gl=angle', '--use-angle=gl', '--enable-webgl', '--ignore-gpu-blocklist'])
        warm_gpu(browser)
        page = make_page(browser)
        startup = page.evaluate("""()=>{const gl=EONTRACE.test.gpuStatus();return{version:gl.version,shadowOK:gl.shadowOK,contextLost:gl.contextLost,error:gl.error};}""")
        results = page.evaluate((ROOT / 'tests/browser_cases.js').read_text())
        gpu = page.evaluate("()=>{const gl=document.getElementById('world').getContext('webgl2');const e=gl.getExtension('WEBGL_debug_renderer_info');return{version:gl.getParameter(gl.VERSION),renderer:e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),error:gl.getError()};}")
        for result in results:
            print(('PASS' if result['pass'] else 'FAIL'), result['name'], result.get('error', ''), flush=True)
        page.evaluate("EONTRACE.test.reset();EONTRACE.test.setNatureSeed(821);EONTRACE.test.start();EONTRACE.test.render();")
        page.wait_for_timeout(700)
        page.screenshot(path=str(ROOT / 'qa/01_gameplay.png'))
        page.evaluate("EONTRACE.test.grantKinds({twig:3,branch:5,pole:2},3);EONTRACE.test.openPanel('bag')")
        page.screenshot(path=str(ROOT / 'qa/02_material_inventory.png'))
        page.evaluate("EONTRACE.test.closePanel(false);EONTRACE.test.reset();EONTRACE.test.start();EONTRACE.test.grantKinds({pole:4});EONTRACE.test.teleport(10,2,0,-.2);EONTRACE.test.interact();EONTRACE.test.grantKinds({branch:3},1);EONTRACE.test.interact();EONTRACE.test.grantKinds({branch:2},2);EONTRACE.test.interact();EONTRACE.test.grantKinds({branch:1},1);EONTRACE.test.craftTorch();EONTRACE.test.setFuel(1000);EONTRACE.test.teleport(5,4,0,0);EONTRACE.test.toggleTorch();EONTRACE.test.setClock(1190);EONTRACE.test.teleport(8,8,-.42,-.06);EONTRACE.test.render()")
        page.wait_for_timeout(100)
        page.screenshot(path=str(ROOT / 'qa/03_evening_camp.png'))
        page.evaluate("EONTRACE.test.reset();EONTRACE.test.start();EONTRACE.test.teleport(-13,-12,-.75,-.12);EONTRACE.test.render()")
        page.wait_for_timeout(100)
        page.screenshot(path=str(ROOT / 'qa/04_ice.png'))
        page.evaluate("EONTRACE.test.reset();EONTRACE.test.start();EONTRACE.test.teleport(8,19,0,-.1);EONTRACE.test.selectTool('shelter');EONTRACE.test.render()")
        page.screenshot(path=str(ROOT / 'qa/05_construction.png'))
        construction_layout = """()=>{const p=document.getElementById('prompt').getBoundingClientRect(); const sub=document.getElementById('promptSub').getBoundingClientRect(); const b=document.getElementById('buildInfo').getBoundingClientRect();const q=document.getElementById('quickbar').getBoundingClientRect();return b.top>=sub.bottom && p.bottom<=q.top && p.left>=0 && p.right<=innerWidth;}"""
        results.append({'name': 'Desktop construction instructions have no overlapping panels', 'pass': page.evaluate(construction_layout)})
        # Check that debug mutation hooks are not present in an ordinary shipped session.
        normal = make_page(browser, test=False)
        results.append({'name': 'Mutation hooks absent in ordinary release play', 'pass': normal.evaluate('!EONTRACE.test')})
        normal.close()
        mobile = make_page(browser, mobile=True)
        mobile.evaluate("EONTRACE.test.start();EONTRACE.test.grantKinds({twig:2,branch:3,pole:1},2);EONTRACE.test.render()")
        mobile.wait_for_timeout(700)
        mobile.screenshot(path=str(ROOT / 'qa/06_mobile_gameplay.png'))
        results.append({'name': 'Mobile gameplay fits viewport', 'pass': mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')})
        # Exercise actual touch toolbar interaction.
        mobile.locator('#bagButton').click(force=True)
        results.append({'name': 'Mobile inventory opens through touch toolbar', 'pass': mobile.evaluate("EONTRACE.snapshot().modal === 'bag'")})
        mobile.screenshot(path=str(ROOT / 'qa/07_mobile_inventory.png'))
        results.append({'name': 'Mobile inventory fits viewport', 'pass': mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')})
        mobile.locator('#fuel-pole').click(force=True)
        results.append({'name': 'Touch fuel selection updates simulation', 'pass': mobile.evaluate("EONTRACE.snapshot().state.fuelKind === 'pole'")})
        mobile.evaluate("EONTRACE.test.closePanel(false);EONTRACE.test.render()")
        mobile.set_viewport_size({'width': 844, 'height': 390})
        mobile.evaluate('EONTRACE.test.setQuality("auto");EONTRACE.test.render()')
        mobile.screenshot(path=str(ROOT / 'qa/08_mobile_landscape.png'))
        results.append({'name': 'Landscape mobile fits viewport', 'pass': mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')})
        mobile.set_viewport_size({'width':390,'height':844})
        mobile.wait_for_timeout(150)
        mobile.evaluate("EONTRACE.test.teleport(8,19,0,-.1);EONTRACE.test.selectTool('shelter');EONTRACE.test.render()")
        results.append({'name': 'Portrait construction instructions fit above toolbar', 'pass': mobile.evaluate(construction_layout)})
        mobile.screenshot(path=str(ROOT / 'qa/09_mobile_construction.png'))
        mobile.set_viewport_size({'width':844,'height':390})
        mobile.wait_for_timeout(150)
        mobile.evaluate('EONTRACE.test.render()')
        results.append({'name': 'Landscape construction instructions fit above toolbar', 'pass': mobile.evaluate(construction_layout)})
        mobile.screenshot(path=str(ROOT / 'qa/10_landscape_construction.png'))
        # 0.3.1 forest shots: close detail on a hero tree and a wide batching view.
        hero = page.evaluate("""()=>{const trees=EONTRACE.test.forestTrees(); const pick=(trees.filter(t=>t.hero).length?trees.filter(t=>t.hero):trees).sort((a,b)=>b.heightM-a.heightM)[0];
            EONTRACE.test.teleport(pick.x+7, pick.z+7, Math.PI/4, .12); const stats=EONTRACE.test.warmForest(30);
            return {id:pick.id, heightM:pick.heightM, near:stats.near, cacheEntries:stats.cacheEntries, cacheBytes:stats.cacheBytes, maxCacheBytes:stats.maxCacheBytes};}""")
        page.wait_for_timeout(120)
        page.screenshot(path=str(ROOT / 'qa/11_forest_lod.png'))
        results.append({'name': 'Hero tree renders near detail with bounded cache', 'pass': hero['near'] >= 1 and hero['cacheEntries'] >= 1 and hero['cacheBytes'] <= hero['maxCacheBytes'] and not page.errors})
        wide = page.evaluate("""()=>{const trees=EONTRACE.test.forestTrees(); const pick=trees.filter(t=>!t.hero).sort((a,b)=>b.heightM-a.heightM)[0];
            EONTRACE.test.teleport(pick.x+34, pick.z+34, Math.PI/4, .06); const stats=EONTRACE.test.warmForest(6);
            return {far:stats.far, draws:stats.draws, triangles:stats.triangles};}""")
        page.wait_for_timeout(120)
        page.screenshot(path=str(ROOT / 'qa/12_forest_wide.png'))
        results.append({'name': 'Wide forest batches far tier into chunk spans', 'pass': wide['far'] > 20 and wide['draws'] >= 1 and wide['triangles'] > 10000})
        results.append({'name': 'No uncaught JavaScript errors on desktop or mobile', 'pass': not page.errors and not mobile.errors})
        report = {'mode': f"Native WebGL 2 through Chromium {'headless' if headless else 'headful'} on a software rasterizer (see gpu.renderer), "
                          'deterministic storage/RAF/input adapters, GPU warm-up page before the measured page',
            'startup': startup, 'gpu': gpu, 'passed': sum(item['pass'] for item in results), 'total': len(results), 'errors': page.errors + mobile.errors, 'results': results}
        (ROOT / 'qa/browser-results.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
        print('TOTAL', report['passed'], '/', report['total'], 'GPU', gpu, flush=True)
        browser.close()
        if report['passed'] != report['total'] or report['errors']:
            raise SystemExit(1)
