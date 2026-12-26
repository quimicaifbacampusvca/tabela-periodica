#!/usr/bin/env python3
"""Exercise the actual Cordel pages with Chromium/Firefox/WebKit."""
import argparse, json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
P=argparse.ArgumentParser()
P.add_argument('--browser',default='chromium',choices=['chromium','firefox','webkit'])
P.add_argument('--base',default='http://127.0.0.1:8765')
P.add_argument('--output',default='libras-inspecao')
P.add_argument('--all',action='store_true',help='Percorrer todas as fichas no desktop Chromium')

A=P.parse_args();ROOT=Path(__file__).resolve().parent.parent
base=A.base.rstrip('/');data=json.loads((ROOT/'assets/elementos-fichas.json').read_text());out=Path(A.output);out.mkdir(parents=True,exist_ok=True)
checks=[];failures=[];playback=[]
source_refs={x['z']:x for x in json.loads((ROOT/'assets/libras/referencias-ufsm.json').read_text())['elementos']}
refs={z:x['recorte'] for z,x in source_refs.items()}
representatives=[data[i-1] for i in [1,6,9,11,26,53,92,104,118]]
with sync_playwright() as pw:
 browser=getattr(pw,A.browser).launch(headless=True)
 for width,height,items in [(1440,900,data if A.all and A.browser=='chromium' else representatives),(390,844,representatives),(320,568,[data[i-1] for i in [1,6,11,118]])]:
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
    video=section.locator('video.ep-libras-player')
    assert video.count()==1 and video.locator('source').get_attribute('src')==refs[row['z']]['url']
    assert video.bounding_box()['height']>=200 and video.bounding_box()['width']>=200
    assert video.get_attribute('controls') is not None
    credit=section.locator('a.ep-libras-video-credit')
    assert credit.is_visible() and credit.get_attribute('href')==source_refs[row['z']]['url']
    assert credit.bounding_box()['y']>=video.bounding_box()['y']+video.bounding_box()['height']-1
    page.wait_for_function("v=>v.readyState>=1 || v.error!==null",arg=video.element_handle(),timeout=20000)
    info=video.evaluate("v=>({duration:v.duration,error:v.error?.message||null,width:v.videoWidth,height:v.videoHeight})")
    assert not info['error'] and info['width']>0 and info['height']>0,info
    assert abs(info['duration']-refs[row['z']]['duracao_s'])<.35,info
    # Actual playback and seek within representative expanded clips on each browser.
    if width==1440 and row['z'] in [1,6,9,11,26,104,118]:
     video.evaluate("async v=>{v.muted=true;await v.play()}")
     page.wait_for_function("v=>v.currentTime>.15",arg=video.element_handle(),timeout=15000)
     video.evaluate("v=>v.pause()")
     target=min(info['duration']-.7, 12 if row['z'] in [1,6,9,26] else info['duration']/2)
     video.evaluate("(v,t)=>{v.currentTime=t}",target)
     page.wait_for_function("([v,t])=>!v.seeking && v.readyState>=2 && Math.abs(v.currentTime-t)<.35",arg=[video.element_handle(),target],timeout=15000)
     video.evaluate("async v=>{await v.play()}")
     page.wait_for_function("([v,t])=>v.currentTime>t+.12",arg=[video.element_handle(),target],timeout=15000)
     video.evaluate("v=>v.pause()")
     playback.append(row['z'])
    assert section.locator('details:not([open])').count()==1
    assert len(section.inner_text().split())<=44
    if row['z']==6:
     section.locator('summary').click()
     assert section.locator('.ep-libras-contexts').is_visible()
     assert section.locator('.ep-libras-reference').count()==0
     assert section.get_by_text('As gravuras são ilustrações didáticas',exact=False).count()==0
     section.locator('summary').click()
    assert page.locator('#libras .ep-letter').count()==len(row['symbol'])
    hands=section.locator('.ep-letter img').evaluate_all("""imgs=>imgs.map(i=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d');g.drawImage(i,0,0);const a=g.getImageData(0,0,c.width,c.height).data;return {background:getComputedStyle(i).backgroundColor,transparent:[a[3], a[4*(c.width-1)+3], a[4*(c.width*(c.height-1))+3], a[a.length-1]].some(v=>v===0)}})""")
    assert all(v['background']=='rgba(0, 0, 0, 0)' and v['transparent'] for v in hands),hands
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), 'horizontal overflow'
    assert not errors, errors
    if row['z'] in [1,6,9,11,118] and width in [1440,390]:
      section.screenshot(path=str(out/f'{row["slug"]}-{width}.png'),animations='disabled')
    checks.append((width,row['z']))
   except Exception as err:failures.append((width,row['z'],str(err)))
  try:
   page.goto(base+'/',wait_until='domcontentloaded')
   page.locator('#home-menu summary').click()
   assert page.locator('#home-menu a[href="#libras"]').count()==0
   assert page.locator('#home-menu .home-menu-panel').get_by_role('button',name='Acessibilidade').is_visible()
   assert page.locator('#home-menu .home-menu-panel').get_by_role('button',name='Instalar aplicativo').is_visible()
   page.locator('#home-menu summary').click()
   page.locator('#libras .home-libras-picker summary').click()
   page.locator('#libras-search').fill('carbono')
   assert page.locator('.home-libras-list li:visible').count()==1
   page.locator('.home-libras-list li:visible a').click()
   page.wait_for_url('**/elementos/carbono/#libras')
   assert page.locator('#libras h2').inner_text()=='O elemento em Libras'
   page.locator('body').evaluate("(b)=>b.dataset.theme='dark'")
   assert page.locator('#libras .ep-letter img').evaluate('i=>getComputedStyle(i).backgroundColor')=='rgba(0, 0, 0, 0)'
   page.wait_for_function("v=>v.readyState>=1",arg=page.locator("video.ep-libras-player").element_handle(),timeout=20000)
   page.locator('#libras').screenshot(path=str(out/f'carbono-dark-{width}.png'),animations='disabled')
  except Exception as err: failures.append((width,'home',str(err)))
  ctx.close()
 # HTML chapters must still work without JS.
 ctx=browser.new_context(viewport={'width':390,'height':844},java_script_enabled=False,service_workers='block')
 page=ctx.new_page()
 page.goto(base+'/elementos/carbono/#libras')
 assert page.locator('#libras .ep-libras-art').count()==4
 ctx.close();browser.close()
result={'browser':A.browser,'pages_checked':len(checks),'failures':failures,'native_playback_verified':playback}
(out/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False))
assert not failures
