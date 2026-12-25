#!/usr/bin/env python3
"""Verify the static Cordel Libras sections; no third-party video is redistributed."""
from pathlib import Path
from html.parser import HTMLParser
import collections, json, re, hashlib
ROOT=Path(__file__).resolve().parent.parent
class Parse(HTMLParser):
 def __init__(self): super().__init__(); self.ids=[];self.sections=[];self.img=[];self.links=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  if tag=='section' and 'id' in a:self.sections.append(a['id'])
  if tag=='img':self.img.append(a)
  if tag=='a':self.links.append(a.get('href',''))
m=json.loads((ROOT/'assets/colecao/libras/manifesto.json').read_text())
f=json.loads((ROOT/'assets/elementos-fichas.json').read_text())
r=json.loads((ROOT/'assets/libras/referencias-ufsm.json').read_text())
refs={x['z']:x for x in r['elementos']}
assert len(f)==len(refs)==118 and m['count']==354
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
 assert not re.search(r'<(?:video|iframe)\b|\.mp4',sec),path
 assert '#libras' in p.links
home=Parse();home.feed((ROOT/'index.html').read_text())
assert '#libras' in home.links and len([x for x in home.links if x.startswith('elementos/') and x.endswith('/#libras')])==118
assert not list((ROOT/'assets/libras').rglob('*.mp4'))
print('118 fichas, 354 artes complementares íntegras, 24 matrizes de letras, menu 01–07, 118 referências UFSM; nenhum MP4 redistribuído.')
