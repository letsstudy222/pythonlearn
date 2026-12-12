"""B08b exact examples, local project, preserved keys, Chromium DOM (no Pyodide)."""
from pathlib import Path
import json, re, sys, zipfile, subprocess, tempfile, os
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def parse(s): return json.loads(s[s.index(',[')+1:s.rindex(');')])
rows={r['id']:r for f in (root/'content').glob('*.js') for r in parse(f.read_text())}
def collect(rs):
    pairs=[(r['data-code-key'],r.select_one('textarea.code').get_text()) for x in rs.values() for r in BeautifulSoup(x['html'],'html.parser').select('.runner')]
    assert len(pairs)==len(dict(pairs)); return dict(pairs)
keys=collect(rows); assert len(keys)==384 and len(rows)==80
if len(sys.argv)>1:
    with zipfile.ZipFile(sys.argv[1]) as z:
        old={r['id']:r for f in z.namelist() if f.startswith('content/') and f.endswith('.js') for r in parse(z.read(f).decode())}
    oldkeys=collect(old); assert len(oldkeys)==362 and all(keys[k]==v for k,v in oldkeys.items()); assert all(rows[k]==v for k,v in old.items() if k not in ('l11','m3','l12','l14'))
    print('PASS 362 old keys/defaults and 76 unrelated lesson records',flush=True)
cases=json.loads((root/'tests/b08b-cases.json').read_text())
for k,c in cases.items():
    assert keys[k]==c['code']; compile(c['code'],k,'exec')
    r=subprocess.run([sys.executable,'-I','-c',c['code']],capture_output=True,text=True,timeout=8)
    assert r.stdout==c['out'],(k,r.stdout,r.stderr)
    if c['err']: assert r.returncode!=0 and c['err'] in r.stderr
    else: assert r.returncode==0,(k,r.stderr)
    if 'logging' in k: assert 'INFO: Tong tam: 20000' in r.stderr and 'INFO: Tong tam: 55000' in r.stderr
    if 'unittest' in k: assert 'Ran 3 tests' in r.stderr and 'OK' in r.stderr
print('PASS 9 new examples compile and expected CPython output/error (including 3 unittest cases)',flush=True)
# Exact lesson solution and five cases.
soup=BeautifulSoup(rows['l11']['html'],'html.parser');sol=next(d.pre.get_text() for d in soup.select('#b08b-l11 details') if d.summary.get_text().startswith('Lời giải'));ns={};exec(sol,ns)
for text,expected in [('3',3),('0',0),('-1',None),('abc',None),('2.5',None)]: assert ns['doc_so_luong'](text)==expected
print('PASS 5 exercise solution cases',flush=True)
# Extract exactly the student download; no test modifies delivered files.
with tempfile.TemporaryDirectory() as t:
    d=Path(t)/'project with spaces';d.mkdir()
    with zipfile.ZipFile(root/'projects/nha-nang-b08b.zip') as z:
        assert set(z.namelist())=={'main.py','orders.py','test_orders.py','don_hang.txt','README.md'};z.extractall(d)
    env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1','PYTHONIOENCODING':'utf-8'}
    def cmd(args,cwd=d):return subprocess.run([sys.executable,*args],cwd=cwd,env=env,text=True,capture_output=True,timeout=10)
    r=cmd(['-m','unittest','-v']);assert r.returncode==0 and 'Ran 8 tests' in r.stderr,r.stderr
    assert cmd(['-c','import orders, main']).stdout=='' and not (d/'bao_cao.txt').exists()
    r=cmd([str(d/'main.py')],Path(t));report=d/'bao_cao.txt';assert r.returncode==0 and report.read_text()=='Số đơn: 3\nTổng: 85000\n',r.stderr
    original=report.read_bytes();r=cmd(['main.py']);assert r.returncode==1 and report.read_bytes()==original and 'đã tồn tại' in r.stderr
    report.unlink();source=d/'don_hang.txt'
    for value in ('10\nabc','-1','2.5'):
        source.write_text(value);r=cmd(['main.py']);assert r.returncode==1 and not report.exists() and 'Dòng' in r.stderr
    source.write_bytes(b'\xff');r=cmd(['main.py']);assert r.returncode==1 and not report.exists()
    source.unlink();r=cmd(['main.py']);assert r.returncode==1 and not report.exists()
    source.write_text('');r=cmd(['main.py']);assert r.returncode==0 and report.read_text()=='Số đơn: 0\nTổng: 0\n'
print('PASS 8 local unit tests; import, normal run from other cwd, no overwrite, 5 invalid/missing input cases and empty file',flush=True)
h=(root/'index.html').read_text();h=re.sub(r'<link[^>]+(?:fonts.googleapis|fonts.gstatic)[^>]*>','',h);h=re.sub(r'<link rel="stylesheet" href="([^" ]+)">',lambda m:'<style>'+ (root/m.group(1)).read_text()+'</style>',h)
def script(m):
    s=(root/m.group(1)).read_text()
    if m.group(1)=='assets/python-runtime.js':s=s.replace("new URL('python-worker.js',document.currentScript.src)","'about:blank'")
    return '<script>'+s.replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="((?:assets|content)/[^" ]+\.js)"></script>',script,h)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1366,'height':900});page.route('**/*',lambda r:r.abort());page.evaluate('history.replaceState=()=>{}');errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(h,wait_until='domcontentloaded',timeout=30000)
    assert page.locator('.runner').count()==384 and page.evaluate("new Set([...document.querySelectorAll('.runner textarea.code')].map(x=>x.dataset.savekey)).size")==384
    n=0
    for id in ('l11','m3','l12','l14'):
        page.evaluate('(id)=>showLesson(id)',id);part=page.locator('#b08b-'+id);assert part.is_visible();extra=page.locator('#extra-'+id);assert not extra.is_visible()
        toggle=page.locator('#'+id+' .pk-extra-toggle');toggle.evaluate('e=>e.click()');assert extra.is_visible();toggle.evaluate('e=>e.click()');assert not extra.is_visible()
        for field in part.locator('.b08b-check').all():
            btn=field.locator('button');status=field.locator('.b06-feedback');btn.evaluate('e=>e.click()');assert 'Chọn một' in status.text_content();n+=1
            for radio in field.locator('input').all():
                radio.evaluate('e=>e.click()');btn.evaluate('e=>e.click()');assert status.text_content().startswith('Đúng.' if radio.get_attribute('value')==btn.get_attribute('data-correct') else 'Chưa đúng.');n+=1
        for w in (320,390,768,1366):
            page.set_viewport_size({'width':w,'height':800});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(id,w)
    a=page.locator('#b08b-l14 a[download]');assert (root/a.get_attribute('href')).exists()
    assert n==32 and not errs,(n,errs)
    print('PASS 32 quiz interactions, 4 legacy toggles, 16 viewport checks, project link present, no pageerror (inline DOM)',flush=True);b.close()
