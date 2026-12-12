"""Local CPython/venv smoke, baseline preservation, DOM feedback. No online installation or Windows/macOS emulation."""
from pathlib import Path
import json, re, sys, zipfile, subprocess, tempfile, venv
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def rows_from(s):return json.loads(s[s.index(',[')+1:s.rindex(');')])
rows={x['id']:x for f in (root/'content').glob('*.js') for x in rows_from(f.read_text())}
def collect(data):
 pairs=[(r['data-code-key'],r.select_one('textarea.code').get_text()) for x in data.values() for r in BeautifulSoup(x['html'],'html.parser').select('.runner')];assert len(pairs)==len(dict(pairs));return dict(pairs)
assert len(rows)==80 and len(collect(rows))==384
if len(sys.argv)>1:
 with zipfile.ZipFile(sys.argv[1]) as z:
  old={x['id']:x for f in z.namelist() if f.startswith('content/') and f.endswith('.js') for x in rows_from(z.read(f).decode())}
 assert all(collect(rows)[k]==v for k,v in collect(old).items())
 assert all(rows[k]==v for k,v in old.items() if k not in ('m1','m2','l11','m3','l12','l14'))
 for k in ('m1','m2'):
  def sims(x):return [str(y) for y in BeautifulSoup(x['html'],'html.parser').select('.termsim')]
  assert sims(old[k])==sims(rows[k])
 print('PASS baseline keys/default code, unrelated lessons, 3 simulator blocks unchanged',flush=True)
links=[]
for id in ('m1','m2'):
 b=BeautifulSoup(rows[id]['html'],'html.parser')
 for a in b.select('a[download]'):
  path=root/a['href'];assert path.is_file();links.append(path)
assert len(links)==2
hello=root/'projects/local-start/hello.py';check=root/'projects/local-start/check_env.py'
for name in ('Lan','Nguyễn An',''):
 r=subprocess.run([sys.executable,str(hello)],input=name+'\n',capture_output=True,text=True,check=True);assert r.stdout=='Ten cua ban: Xin chao '+name+'\n'
with tempfile.TemporaryDirectory() as tmp:
 d=Path(tmp)/'test project';d.mkdir();env=d/'.venv';venv.EnvBuilder(with_pip=True).create(env);exe=env/('Scripts/python.exe' if sys.platform=='win32' else 'bin/python')
 r=subprocess.check_output([str(exe),str(check)],text=True,cwd=d);assert 'Trong venv: True' in r and f'Thu muc Python: {env}' in r
 assert subprocess.check_output([str(exe),'-m','pip','--version'],text=True,cwd=d).find(str(env))>=0
 # From child directory: relative wrong vs correct path, and no file overwrite.
 (d/'hello.py').write_bytes(hello.read_bytes());(d/'du_lieu').mkdir();r=subprocess.run([str(exe),'hello.py'],cwd=d/'du_lieu',capture_output=True,text=True);assert r.returncode!=0
 r=subprocess.check_output([str(exe),'../hello.py'],cwd=d/'du_lieu',input='Lan\n',text=True);assert r.endswith('Xin chao Lan\n')
 assert (d/'hello.py').read_bytes()==hello.read_bytes()
print('PASS 3 hello inputs, actual venv creation, interpreter/pip path, 2 relative-path cases (local Linux CPython)',flush=True)
h=(root/'index.html').read_text();h=re.sub(r'<link[^>]+(?:fonts.googleapis|fonts.gstatic)[^>]*>','',h);h=re.sub(r'<link rel="stylesheet" href="([^" ]+)">',lambda m:'<style>'+ (root/m.group(1)).read_text()+'</style>',h)
def script(m):
 s=(root/m.group(1)).read_text()
 if m.group(1)=='assets/python-runtime.js':s=s.replace("new URL('python-worker.js',document.currentScript.src)","'about:blank'")
 return '<script>'+s.replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="((?:assets|content)/[^" ]+\.js)"></script>',script,h)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=browser.new_page(viewport={'width':1366,'height':900});page.route('**/*',lambda r:r.abort());page.evaluate('history.replaceState=()=>{}');errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(h,wait_until='domcontentloaded',timeout=30000)
 n=0
 for id in ('m1','m2'):
  page.evaluate('(id)=>showLesson(id)',id);part=page.locator('#b08a-'+id);assert part.is_visible();assert part.locator('a[download]').count()==1
  for field in part.locator('.b08-check').all():
   btn=field.locator('button');status=field.locator('.b06-feedback');btn.click();assert 'Chọn một' in status.text_content();n+=1
   for radio in field.locator('input').all():
    radio.click();btn.click();assert status.text_content().startswith('Đúng.' if radio.get_attribute('value')==btn.get_attribute('data-correct') else 'Chưa đúng.');n+=1
  sim=page.locator('#'+id+' .termsim').first;inp=sim.locator('.ts-in');inp.fill('pwd');inp.press('Enter');assert 'pwd' in sim.locator('.ts-screen').inner_text()
  for w in (320,390,768,1366):
   page.set_viewport_size({'width':w,'height':800});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(id,w)
 assert not errs,errs
 print(f'PASS {n} quiz interactions, two simulator commands, 8 viewport checks, no pageerror',flush=True);browser.close()
