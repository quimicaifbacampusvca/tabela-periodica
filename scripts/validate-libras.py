#!/usr/bin/env python3
"""Verify Libras sections, expanded video integrity, source attribution and navigation."""
from pathlib import Path
from html.parser import HTMLParser
import collections, json, re, hashlib, math, html
from urllib.parse import urlparse
from PIL import Image
ROOT=Path(__file__).resolve().parent.parent
class Parse(HTMLParser):
 def __init__(self): super().__init__(); self.ids=[];self.sections=[];self.img=[];self.links=[];self.iframes=[];self.videos=[];self.sources=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  if tag=='section' and 'id' in a:self.sections.append(a['id'])
  if tag=='img':self.img.append(a)
  if tag=='a':self.links.append(a.get('href',''))
  if tag=='iframe':self.iframes.append(a)
  if tag=='video':self.videos.append(a)
  if tag=='source':self.sources.append(a)
m=json.loads((ROOT/'assets/colecao/libras/manifesto.json').read_text())
f=json.loads((ROOT/'assets/elementos-fichas.json').read_text())
r=json.loads((ROOT/'assets/libras/referencias-ufsm.json').read_text())
refs={x['z']:x for x in r['elementos']}
assert len(f)==len(refs)==118 and m['count']==354
# As letras devem ser realmente transparentes, não apenas WebP com fundo branco.
expected_letters=set(''.join(x['symbol'].upper() for x in f))
letter_files={p.stem:p for p in (ROOT/'assets/libras/datilologia').glob('*.webp')}
assert set(letter_files)==expected_letters and len(letter_files)==24
for ch,p in letter_files.items():
 with Image.open(p) as im:
  assert im.mode=='RGBA', (ch,im.mode)
  hist=im.getchannel('A').histogram()
  total=im.width*im.height
  assert hist[0]/total>.08 and sum(hist[245:])/total>.15, (ch,hist[0],total)
  assert max(im.size)==600, (ch,im.size)
css=(ROOT/'assets/libras.css').read_text()
letter_css=re.search(r'\.ep-letter img\s*\{([^}]+)\}',css)
assert letter_css and re.search(r'background:\s*transparent\s*;',letter_css.group(1))
assert 'cordel-varal-v96-datilologia-transparente' in (ROOT/'sw.js').read_text()
assert 'cordel-libras-media-v1' in (ROOT/'sw.js').read_text()
assert collections.Counter(x['z'] for x in m['assets'])=={z:3 for z in range(1,119)}
assert len({x['key'] for x in m['assets']})==354
for a in m['assets']:
 p=ROOT/'assets/colecao/libras'/a['key']
 assert hashlib.sha256(p.read_bytes()).hexdigest()==a['sha256'],p
for e in f:
 path=ROOT/'elementos'/e['slug']/'index.html';s=path.read_text();p=Parse();p.feed(s)
 assert len(p.ids)==len(set(p.ids)),path
 assert p.sections[:7]==['cotidiano','atomo','propriedades','libras','obtencao','posicao','referencias'],(path,p.sections)
 for n,id in enumerate(p.sections[:7],1):
  assert re.search(r'<a href="#'+id+r'"><span>'+f'{n:02d}'+r'</span>',s), (path,id)
  assert re.search(r'id="'+id+r'"[\s\S]*?<div class="ep-section-heading"\s*>\s*<span>'+f'{n:02d}'+r'</span\s*>',s),path
 sec=s[s.index('id="libras" aria-labelledby="heading-libras"'):s.index('id="obtencao"')]
 imgs=re.findall(r'../../assets/colecao/libras/(z\d{3}-libras-[abc]\.webp)',sec)
 assert imgs==[f'z{e["z"]:03d}-libras-{v}.webp' for v in 'abc'],path
 assert sec.count('class="ep-libras-art"')==4,path
 letters=re.findall(r'../../assets/libras/datilologia/([A-Z])\.webp',sec)
 assert letters==list(e['symbol'].upper()),(path,letters)
 for ch in letters:assert (ROOT/f'assets/libras/datilologia/{ch}.webp').is_file()
 assert refs[e['z']]['symbol']==e['symbol'] and refs[e['z']]['url'] in p.links
 assert not p.iframes and len(p.videos)==1,path
 video=p.videos[0];ref=refs[e['z']]['recorte']
 sources=[x for x in p.sources if x.get('type')=='video/mp4']
 assert len(sources)==1 and sources[0]['src']==ref['url'],path
 u=urlparse(ref['url'])
 assert not u.scheme and not u.netloc and u.path=='../../'+ref['arquivo'],path
 assert ref['arquivo']==f'assets/libras/videos-ampliados/z{e["z"]:03d}-{e["symbol"].lower()}.mp4',path
 clip=ROOT/ref['arquivo']
 assert clip.is_file() and clip.stat().st_size==ref['bytes'] and hashlib.sha256(clip.read_bytes()).hexdigest()==ref['sha256'],clip
 assert ref['legendas_originais'] is True and ref['correspondencia_legenda_iou']>=.937,clip
 assert abs(ref['duracao_s']-(refs[e['z']]['fim_exclusivo_s']-refs[e['z']]['inicio_s']))<.10,clip
 assert refs[e['z']]['url']==f'https://www.youtube.com/watch?v=5fJk5y7ufbA&t={math.floor(refs[e["z"]]["inicio_s"])}s',path
 assert video.get('aria-label') and 'controls' in video and 'playsinline' in video and 'autoplay' not in video,path
 assert re.fullmatch('[0-9a-f]{40}',ref['git_blob_sha']) and ref['duracao_s']>0,path
 assert sec.count('<details class="ep-libras-source ep-libras-details">')==1,path
 assert '<summary>Contextos das gravuras</summary>' in sec,path
 assert 'ep-libras-contexts' in sec and 'ep-libras-reference' not in sec,path
 assert 'As gravuras são ilustrações didáticas' not in sec and 'Intervalo do vídeo original:' not in sec,path
 assert '<h4>Datilologia</h4>' not in sec and '<h4>Vídeo de origem' not in sec,path
 visible=re.sub(r'<details.*?</details>','',sec,flags=re.S)
 assert len(re.findall(r'\S+',re.sub(r'<[^>]+>',' ',visible)))<=44,path
 credit=re.search(r'<a class="ep-libras-video-credit" href="([^"]+)"[^>]*>Fonte: Projeto Tabela Periódica em Libras \(UFSM\)',sec)
 assert credit and html.unescape(credit.group(1))==refs[e['z']]['url'],path
 assert sec.index('ep-libras-video-credit')>sec.index('</video>') and sec.index('ep-libras-video-credit')<sec.index('<details'),path
 assert '#libras' in p.links
home=Parse();home.feed((ROOT/'index.html').read_text())
home_html=(ROOT/'index.html').read_text()
menu=re.search(r'<details id="home-menu"[\s\S]*?</details',home_html)
assert menu and '#libras' not in menu.group() and 'O elemento em Libras' not in menu.group()
assert 'Acessibilidade' in menu.group() and 'Instalar aplicativo' in menu.group()
assert 'id="libras"' in home_html and 'id="libras-offline-download"' in home_html
assert len([x for x in home.links if x.startswith('elementos/') and x.endswith('/#libras')])==118
assert len({x['recorte']['url'] for x in refs.values()})==118
assert len(list((ROOT/'assets/libras/videos-ampliados').glob('*.mp4')))==118
assert len({x['recorte']['sha256'] for x in refs.values()})==118
assert sum(x['recorte']['quadros'] for x in refs.values())==32332
assert sum(x['recorte']['contextualizacao'] for x in refs.values())==15
assert abs(sum(x['recorte']['duracao_s'] for x in refs.values())-1078.811066)<.1
for z in range(1,118):
 assert abs(refs[z]['fim_exclusivo_s']-refs[z+1]['inicio_s'])<.001
print('118 fichas, 354 gravuras, 24 letras transparentes, 118 vídeos ampliados íntegros, 15 contextualizações, 32.332 quadros e referência original visível.')
