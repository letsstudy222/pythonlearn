"""B07a: exact delivered code, saved keys, formative questions and fixed trace UI.
No real Pyodide or HTTP-origin persistence. Requires bs4, Playwright/Chromium.
Usage: python tests/b07a-structures.py [alpha.8-full.zip]
"""
from pathlib import Path
import json,re,sys,subprocess,zipfile
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def parse(s):return json.loads(s[s.index(',[')+1:s.rindex(');')])
rows={row['id']:row for f in (root/'content').glob('*.js') for row in parse(f.read_text())}
def collect(rows):
 pairs=[(r['data-code-key'],r.select_one('textarea.code').get_text()) for row in rows for r in BeautifulSoup(row['html'],'html.parser').select('.runner')]
 assert len(pairs)==len(dict(pairs));return dict(pairs)
keys=collect(rows.values());assert len(keys)==384
if len(sys.argv)>1:
 with zipfile.ZipFile(sys.argv[1]) as z:
  old={row['id']:row for f in z.namelist() if f.startswith('content/') and f.endswith('.js') for row in parse(z.read(f).decode())}
  oldkeys=collect(old.values());assert len(oldkeys)==348 and all(keys[k]==v for k,v in oldkeys.items());assert all(rows[id]==row for id,row in old.items() if id not in ('l8','l9','l10','p2','q2','m1','m2','l11','m3','l12','l14'))
 print('PASS: 348 saved keys/default code texts and untouched lesson records preserved')
solutions={id:next(d.pre.get_text() for d in BeautifulSoup(rows[id]['html'],'html.parser').select('.pk-b07 details') if d.summary.get_text()=='Lời giải tham khảo') for id in ('l8','l10')}
cases=json.loads((root/'tests/b07-cases.json').read_text());seen=set()
for c in cases:
 if c['key'].startswith('solution-'):
  id=c['key'].split('-')[1];sol=solutions[id];assert c['code'].split('\n',1)[1]==sol.split('\n',1)[1]
  if c['code']==sol:seen.add(id)
  code=c['code']
 else:
  code=keys[c['key']];assert code==c['code']
 result=subprocess.run([sys.executable,'-I','-c',code],capture_output=True,text=True,timeout=5)
 assert result.returncode==0 and not result.stderr and result.stdout==c['out'],(c['key'],result.stdout,result.stderr)
assert seen=={'l8','l10'}
for k,v in keys.items():
 if '_b07_' in k:compile(v,k,'exec')
print(f'PASS: {len(cases)} CPython output cases; 8 new runner texts compile')
h=(root/'index.html').read_text();h=re.sub(r'<link[^>]+(?:fonts.googleapis|fonts.gstatic)[^>]*>','',h)
h=re.sub(r'<link rel="stylesheet" href="([^" ]+)">',lambda m:'<style>'+ (root/m.group(1)).read_text()+'</style>',h)
def script(m):
 s=(root/m.group(1)).read_text()
 if m.group(1)=='assets/python-runtime.js':s=s.replace("new URL('python-worker.js',document.currentScript.src)","'about:blank'")
 return '<script>'+s.replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="((?:assets|content)/[^" ]+\.js)"></script>',script,h)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1366,'height':900});page.route('**/*',lambda r:r.abort());page.set_default_timeout(5000);page.evaluate('history.replaceState=()=>{}');err=[];page.on('pageerror',lambda e:err.append(str(e)));page.set_content(h,wait_until='domcontentloaded',timeout=25000)
 assert page.locator('.runner').count()==384
 count=0
 for id in ('l8','l10'):
  page.evaluate('(id)=>showLesson(id)',id)
  main=page.locator('#b07-'+id);assert main.is_visible();assert main.locator('.runner').count()==4
  for field in main.locator('.b07-check').all():
   btn=field.locator('button');status=field.locator('.b06-feedback');btn.evaluate('el=>el.click()');assert 'Chọn một' in status.inner_text();count+=1
   for radio in field.locator('input').all():
    radio.evaluate('el=>el.click()');btn.evaluate('el=>el.click()');assert status.inner_text().startswith('Đúng.' if radio.get_attribute('value')==btn.get_attribute('data-correct') else 'Chưa đúng.');count+=1
  extra=page.locator('#extra-'+id);toggle=page.locator(f'#{id} .pk-extra-toggle');assert not extra.is_visible();toggle.evaluate('e=>e.click()');assert extra.is_visible();toggle.evaluate('e=>e.click()');assert not extra.is_visible()
  assert main.locator('details').filter(has_text='Gợi ý').count()==3
 page.evaluate('showLesson("l8")');v=page.locator('[data-b07-visual=alias]');n=v.locator('[data-step=next]');prev=v.locator('[data-step=prev]');assert prev.is_disabled()
 expected=[('a → List A','[20, 35]'),('a, b → List A','[20, 35]'),('a, b → List A','[20, 35, 50]'),('a, b → List A','[20, 35, 50]'),('c → List B','[20, 35, 50]'),('c → List B','[99, 35, 50]'),('c → List B','[99, 35, 50]'),('b → List C','[7]'),('b → List C','[7]')]
 for i,(name,val) in enumerate(expected,1):
  n.click();assert f'Bước {i}/9' in v.locator('.b07-line').inner_text();obj=v.locator('.b07-object').filter(has_text=name);assert obj.locator('code').inner_text()==val
 assert n.is_disabled();prev.click();assert not n.is_disabled();v.locator('[data-step=reset]').click();assert prev.is_disabled() and not v.locator('.b07-object').count()
 for w in [320,390,768,1366]:
  page.set_viewport_size({'width':w,'height':800})
  for id in ('l8','l10'):
   page.evaluate('(id)=>showLesson(id)',id);assert page.evaluate('document.documentElement.scrollWidth-innerWidth')<=1,(w,id)
 assert not err,err
 print(f'PASS: {count} question interactions, 9 visual trace steps + previous/reset, 2 legacy toggles, 8 viewport checks, no pageerror');b.close()
