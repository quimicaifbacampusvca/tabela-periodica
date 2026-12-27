#!/usr/bin/env python3
"""Validate installation, full optional pack, offline navigation, playback and seek."""
import argparse,json,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',default='http://127.0.0.1:8765');p.add_argument('--output',default='libras-pwa-inspecao');a=p.parse_args()
base=a.base.rstrip('/');out=Path(a.output);out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parent.parent
refs={x['z']:x for x in json.loads((root/'assets/libras/referencias-ufsm.json').read_text())['elementos']}
fichas=json.loads((root/'assets/elementos-fichas.json').read_text());result={}
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 ctx=browser.new_context(viewport={'width':390,'height':844},service_workers='allow',reduced_motion='reduce')
 page=ctx.new_page()
 # Seed an outdated app shell to verify automatic cleanup on activation.
 page.goto(base+'/assets/libras/referencias-ufsm.json',wait_until='domcontentloaded')
 page.evaluate("async()=>{const old=await caches.open('cordel-varal-v96-datilologia-transparente');await old.put(new URL('/assets/libras/datilologia/H.webp',location.href),new Response('stale opaque image'));await caches.open('unrelated-pwa-test');const c=await caches.open('cordel-libras-media-v1');const url=new URL('/assets/libras/videos-ampliados/z001-h.mp4',location.href);const r=await fetch(url);if(r.status!==200)throw Error('seed media failed');await c.put(url,r)}")
 page.goto(base+'/',wait_until='domcontentloaded')
 page.wait_for_function("navigator.serviceWorker.controller?.scriptURL.includes('/sw.js')",timeout=180000)
 page.wait_for_function("document.getElementById('offline-status')?.textContent.includes('118 elementos')",timeout=60000)
 keys=page.evaluate("caches.keys()")
 assert 'cordel-varal-v97-origem-visual' in keys and 'cordel-varal-v96-datilologia-transparente' not in keys and 'unrelated-pwa-test' in keys,keys
 assert page.evaluate("async()=>{const c=await caches.open('cordel-libras-media-v1');return (await c.keys()).some(r=>r.url.endsWith('/z001-h.mp4'))}")
 expected_matrices={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (root/'assets/libras/datilologia').glob('*.webp')}
 cached_matrices=page.evaluate("""async()=>{const c=await caches.open('cordel-varal-v97-origem-visual');const keys=(await c.keys()).filter(r=>r.url.includes('/assets/libras/datilologia/'));const res={};for (const r of keys){const b=await (await c.match(r)).arrayBuffer();const h=new Uint8Array(await crypto.subtle.digest('SHA-256',b));res[r.url.split('/').at(-1)]=Array.from(h,x=>x.toString(16).padStart(2,'0')).join('')}return res}""")
 assert cached_matrices==expected_matrices and len(cached_matrices)==24
 result['transparent_matrices_cached']=len(cached_matrices)
 expected_origin={f:hashlib.sha256((root/f).read_bytes()).hexdigest() for f in ['assets/element-page.js','assets/element-page.css']}
 cached_origin=page.evaluate("""async files=>{const c=await caches.open('cordel-varal-v97-origem-visual');const res={};for(const f of files){const r=await c.match(new URL(f,location.href));if(!r)throw Error('Not cached: '+f);const h=new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()));res[f]=Array.from(h,x=>x.toString(16).padStart(2,'0')).join('')}return res}""",list(expected_origin))
 assert cached_origin==expected_origin
 result['origin_assets_cached']=True
 result['core_cache_updated']=True
 result['prior_media_retained']=True
 # One visit should automatically save the full media + 3 images for that element.
 page.goto(base+'/elementos/carbono/#libras',wait_until='domcontentloaded')
 page.locator('#libras img').evaluate_all("(imgs)=>imgs.forEach(i=>i.loading='eager')")
 page.wait_for_function("Array.from(document.querySelectorAll('#libras img')).every(i=>i.complete&&i.naturalWidth>0)",timeout=20000)
 video=page.locator('video.ep-libras-player')
 page.wait_for_function("v=>v.readyState>=1",arg=video.element_handle(),timeout=25000)
 page.wait_for_function("""async()=>{const c=await caches.open('cordel-libras-media-v1'); const keys=await c.keys();return keys.some(r=>r.url.endsWith('/z006-c.mp4'))&&keys.filter(r=>r.url.includes('z006-libras-')).length===3}""",timeout=25000)
 result['visited_media_saved']=True
 page.goto(base+'/#libras',wait_until='domcontentloaded')
 button=page.locator('#libras-offline-download');page.wait_for_function("!document.getElementById('libras-offline-download').disabled",timeout=60000)
 button.click()
 page.wait_for_function("document.getElementById('libras-offline-status')?.textContent.includes('pronto para uso offline')",timeout=180000)
 counts=page.evaluate("""async()=>{const c=await caches.open('cordel-libras-media-v1'),keys=await c.keys();return {videos:keys.filter(r=>r.url.endsWith('.mp4')).length,images:keys.filter(r=>r.url.endsWith('.webp')).length}}""")
 assert counts=={'videos':118,'images':354},counts
 page.locator('.home-libras-section').screenshot(path=str(out/'menu-libras-offline.png'),animations='disabled')
 result['offline_pack']=counts
 ctx.set_offline(True)
 verified=[]
 for z in [1,6,9,118]:
  e=fichas[z-1];ref=refs[z]['recorte']
  page.goto(base+'/elementos/'+e['slug']+'/#libras',wait_until='domcontentloaded',timeout=30000)
  assert page.locator('#libras .ep-libras-art').count()==4
  assert page.locator('#obtencao .origin-editorial').get_attribute('data-origin-z')==str(z)
  assert page.locator('#obtencao .origin-journey').count()>=1
  assert page.locator('#libras .ep-letter img').evaluate_all("imgs=>imgs.every(i=>getComputedStyle(i).backgroundColor==='rgba(0, 0, 0, 0)')")
  page.locator('#libras img').evaluate_all("(imgs)=>imgs.forEach(i=>i.loading='eager')")
  page.wait_for_function("Array.from(document.querySelectorAll('#libras img')).every(i=>i.complete&&i.naturalWidth>0)",timeout=10000)
  video=page.locator('video.ep-libras-player')
  page.wait_for_function("v=>v.readyState>=1",arg=video.element_handle(),timeout=15000)
  assert abs(video.evaluate('v=>v.duration')-ref['duracao_s'])<.35
  target=min(ref['duracao_s']-.7,12)
  video.evaluate("(v,t)=>{v.currentTime=t;v.muted=true}",target)
  page.wait_for_function("([v,t])=>!v.seeking&&v.readyState>=2&&Math.abs(v.currentTime-t)<.35",arg=[video.element_handle(),target],timeout=15000)
  video.evaluate("async v=>{await v.play()}")
  page.wait_for_function("([v,t])=>v.currentTime>t+.1",arg=[video.element_handle(),target],timeout=15000)
  video.evaluate('v=>v.pause()')
  probe=page.evaluate("""async()=>{const src=document.querySelector('video.ep-libras-player source').src;const r=await fetch(src,{headers:{Range:'bytes=0-31'}});let b=new Uint8Array(await r.arrayBuffer());return {status:r.status,range:r.headers.get('content-range'),size:b.length,ftyp:String.fromCharCode(...b.slice(4,8))}}""")
  assert probe['status']==206 and probe['size']==32 and probe['ftyp']=='ftyp' and probe['range']==f"bytes 0-31/{ref['bytes']}",probe
  if z==6:page.locator('#libras').screenshot(path=str(out/'carbono-offline-390.png'),animations='disabled')
  verified.append(z)
 result['offline_playback_and_seek']=verified
 result['origin_paths_offline']=verified
 page.goto(base+'/#libras',wait_until='domcontentloaded')
 page.wait_for_function("document.getElementById('libras-offline-status')?.textContent.includes('pronto para uso offline')",timeout=15000)
 result['offline_menu_persists']=True
 ctx.close();browser.close()
(out/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False))
