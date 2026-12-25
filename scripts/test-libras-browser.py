#!/usr/bin/env python3
"""Exercise the actual Cordel pages with Chromium/Firefox/WebKit."""
import argparse, json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
P=argparse.ArgumentParser()
P.add_argument('--browser',default='chromium',choices=['chromium','firefox','webkit'])
P.add_argument('--base',default='http://127.0.0.1:8765')
P.add_argument('--output',default='libras-inspecao')
A=P.parse_args();ROOT=Path(__file__).resolve().parent.parent
base=A.base.rstrip('/');data=json.loads((ROOT/'assets/elementos-fichas.json').read_text());out=Path(A.output);out.mkdir(parents=True,exist_ok=True)
checks=[];failures=[]
representatives=[data[i-1] for i in [1,6,11,26,53,92,104,118]]
with sync_playwright() as pw:
 browser=getattr(pw,A.browser).launch(headless=True)
 for width,height,items in [(1440,900,data if A.browser=='chromium' else representatives),(390,844,representatives),(320,568,[data[i-1] for i in [1,6,11,118]])]:
  ctx=browser.new_context(viewport={'width':width,'height':height},service_workers='block',reduced_motion='reduce')
  page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for row in items:
   errors.clear()
   try:
    page.goto(base+'/elementos/'+row['slug']+'/#libras',wait_until='domcontentloaded',timeout=15000)
    section=page.locator('#libras'); assert section.count()==1
    assert page.locator('.ep-chapters a[href="#libras"]').inner_text().strip().startswith('04')
    page.locator('#libras .ep-libras-gallery').scroll_into_view_if_needed(timeout=5000)
    page.locator('#libras img').evaluate_all("(imgs) => imgs.forEach(i=>i.loading='eager')")
    page.wait_for_function("Array.from(document.querySelectorAll('#libras img')).every(i=>i.complete && i.naturalWidth>0)",timeout=10000)
    assert page.locator('#libras .ep-libras-art').count()==4
    assert page.locator('#libras .ep-letter').count()==len(row['symbol'])
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), 'horizontal overflow'
    assert not errors, errors
    if row['z'] in [6,11,118] and width in [1440,390]:
      section.screenshot(path=str(out/f'{row["slug"]}-{width}.png'),animations='disabled')
    checks.append((width,row['z']))
   except Exception as err:failures.append((width,row['z'],str(err)))
  try:
   page.goto(base+'/',wait_until='domcontentloaded')
   page.locator('#home-menu summary').click()
   page.locator('#home-menu a[href="#libras"]').click()
   page.locator('#libras .home-libras-picker summary').click()
   page.locator('#libras-search').fill('carbono')
   assert page.locator('.home-libras-list li:visible').count()==1
   page.locator('.home-libras-list li:visible a').click()
   page.wait_for_url('**/elementos/carbono/#libras')
   assert page.locator('#libras h2').inner_text()=='O elemento em Libras'
   page.locator('body').evaluate("(b)=>b.dataset.theme='dark'")
   page.locator('#libras').screenshot(path=str(out/f'carbono-dark-{width}.png'),animations='disabled')
  except Exception as err: failures.append((width,'home',str(err)))
  ctx.close()
 # HTML chapters must still work without JS.
 ctx=browser.new_context(viewport={'width':390,'height':844},java_script_enabled=False,service_workers='block')
 page=ctx.new_page();page.goto(base+'/elementos/carbono/#libras')
 assert page.locator('#libras .ep-libras-art').count()==4
 ctx.close();browser.close()
result={'browser':A.browser,'pages_checked':len(checks),'failures':failures}
(out/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False))
assert not failures
