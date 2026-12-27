#!/usr/bin/env python3
"""Verify the editorial paths and unchanged original text in Cordel's real fichas."""
import argparse, json, re
from pathlib import Path
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser()
p.add_argument('--browser',choices=['chromium','firefox','webkit'],default='chromium')
p.add_argument('--base',default='http://127.0.0.1:8765')
p.add_argument('--output',default='origem-inspecao')
p.add_argument('--executable')
p.add_argument('--all',action='store_true')
a=p.parse_args()
root=Path(__file__).resolve().parents[1]
rows=json.loads((root/'assets/elementos-fichas.json').read_text())
source=(root/'assets/element-page.js').read_text()
routes=json.loads(re.search(r'const allRoutes = (\{.*?\});\s*// ORIGIN_ROUTES_END',source,re.S).group(1))
assert set(routes)==set(map(str,range(1,119)))
assert all(len(r)==9 for group in routes.values() for r in group)
assert all(all(r[0]=='research' and r[5]=='isotope' for r in routes[str(z)]) for z in range(101,119))
assert len(routes['1'])==2 and len(routes['8'])==2
assert routes['26'][0][6]=='Ferro-gusa'
assert all('cordel-varal-v97-origem-visual' in (root/f).read_text() for f in ['sw.js','scripts/validate-libras.py','scripts/test-libras-pwa.py'])
out=Path(a.output);out.mkdir(parents=True,exist_ok=True)
representatives=[1,2,3,6,8,13,17,26,29,35,43,60,78,80,86,94,104,118]
captures=[1,3,6,8,13,26,29,43,60,86,118]
checks=[];failures=[]
with sync_playwright() as pw:
 opts={'headless':True}
 if a.executable: opts['executable_path']=a.executable
 browser=getattr(pw,a.browser).launch(**opts)
 for width,height in [(1440,900),(390,844),(320,568)]:
  ctx=browser.new_context(viewport={'width':width,'height':height},service_workers='block',reduced_motion='reduce')
  page=ctx.new_page();errors=[];page.on('pageerror', lambda e:errors.append(str(e)))
  # Only the origin section changes; avoid redownloading media during this inspection.
  page.route('**/*.mp4',lambda route:route.abort())
  items=rows if a.all and width in (1440,390) else [rows[z-1] for z in representatives]
  for row in items:
   z=row['z'];errors.clear()
   try:
    page.goto(a.base.rstrip('/')+'/elementos/'+row['slug']+'/#obtencao',wait_until='domcontentloaded',timeout=18000)
    section=page.locator('#obtencao')
    assert section.locator('.origin-editorial').get_attribute('data-origin-z')==str(z)
    assert section.locator('.origin-journey').count()==len(routes[str(z)])
    assert section.locator('.origin-journey .origin-step').count()==2*len(routes[str(z)])
    assert section.locator('.origin-process strong').count()==len(routes[str(z)])
    assert section.locator('.origin-details:not([open])').count()==1
    assert section.locator('.origin-details .ep-context').count()==1
    assert not section.locator('.origin-details .ep-context').is_visible()
    if z in representatives:
     section.locator('.origin-details summary').click()
     assert section.locator('.origin-details .ep-context').is_visible()
     section.locator('.origin-details summary').click()
    if z in captures and width in (1440,390):
     page.evaluate('document.fonts.ready')
     page.wait_for_function("Array.from(document.querySelectorAll('#obtencao img')).every(i=>i.complete&&i.naturalWidth>0)")
     section.screenshot(path=str(out/f'{z:03d}-{width}.png'),animations='disabled')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    overflow=section.locator('.origin-step,.origin-process,.origin-reaction,.origin-legend').evaluate_all('(els)=>els.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.textContent)')
    assert not overflow,overflow
    assert page.locator('#libras .ep-libras-gallery .ep-libras-art').count()==4
    assert not errors,errors
    if width==390 and z in (1,26,118):
     page.locator('body').evaluate("(b)=>b.dataset.theme='dark'")
     section.screenshot(path=str(out/f'{z:03d}-dark-{width}.png'),animations='disabled')
    checks.append([z,width])
   except Exception as ex: failures.append([z,width,str(ex)])
  ctx.close()
 ctx=browser.new_context(java_script_enabled=False,viewport={'width':390,'height':844},service_workers='block')
 pg=ctx.new_page();pg.goto(a.base.rstrip('/')+'/elementos/hidrogenio/#obtencao',wait_until='domcontentloaded')
 assert pg.locator('#obtencao > .ep-context').is_visible()
 ctx.close();browser.close()
result={'browser':a.browser,'elements':len(routes),'routes':sum(map(len,routes.values())),'checks':len(checks),'failures':failures}
(out/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False))
assert not failures
