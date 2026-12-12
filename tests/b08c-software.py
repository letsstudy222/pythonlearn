"""B08c: actual CPython/Git, preservation, and optional Chromium DOM. No remote push or Pyodide."""
from pathlib import Path
import json, re, sys, zipfile, subprocess, tempfile, os
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parents[1]
def parse(s): return json.loads(s[s.index(',[')+1:s.rindex(');')])
rows={r['id']:r for f in (root/'content').glob('*.js') for r in parse(f.read_text())}
def collect(rs):
    pairs=[(r['data-code-key'],r.select_one('textarea.code').get_text()) for x in rs.values() for r in BeautifulSoup(x['html'],'html.parser').select('.runner')]
    assert len(pairs)==len(dict(pairs));return dict(pairs)
keys=collect(rows);assert len(keys)==384 and len(rows)==80
if len(sys.argv)>1 and not sys.argv[1].startswith('--'):
    with zipfile.ZipFile(sys.argv[1]) as z:
        old={r['id']:r for f in z.namelist() if f.startswith('content/') and f.endswith('.js') for r in parse(z.read(f).decode())}
    oldkeys=collect(old);assert len(oldkeys)==371 and all(keys[k]==v for k,v in oldkeys.items());assert all(rows[k]==v for k,v in old.items() if k not in ('l15','m4','m5'))
    print('PASS 371 saved keys/defaults and 77 unrelated lesson records',flush=True)
cases=json.loads((root/'tests/b08c-cases.json').read_text())
for k,c in cases.items():
    assert keys[k]==c['code'];compile(c['code'],k,'exec')
    r=subprocess.run([sys.executable,'-I','-c',c['code']],capture_output=True,text=True,timeout=8)
    assert r.returncode==0 and r.stdout==c['out'],(k,r.stdout,r.stderr)
print('PASS 5 exact CPython examples (including unfinished exercise)',flush=True)
soup=BeautifulSoup(rows['l15']['html'],'html.parser');sol=next(d.pre.get_text() for d in soup.select('#b08c-l15 details') if d.summary.get_text().startswith('Lời giải'));ns={};exec(sol,ns);S=ns['SanPham']
assert S('tra',20000).thanh_tien(2)==40000 and S('free',0).thanh_tien(1)==0
for g,q,e in [(-1,1,ValueError),(1,0,ValueError),(1,'2',TypeError),(1,True,TypeError),('1',2,TypeError)]:
    try:S('x',g).thanh_tien(q)
    except e:pass
    else:raise AssertionError((g,q,e))
print('PASS 7 exercise solution cases',flush=True)
with tempfile.TemporaryDirectory() as t:
    d=Path(t)/'project with spaces';d.mkdir()
    with zipfile.ZipFile(root/'projects/nha-nang-b08c.zip') as z:
        assert set(z.namelist())=={'.gitignore','README.md','orders.py','main.py','test_orders.py','don_hang.txt'};z.extractall(d)
    env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1','PYTHONIOENCODING':'utf-8','GIT_CONFIG_NOSYSTEM':'1','GIT_CONFIG_GLOBAL':os.devnull}
    def run(args,cwd=d,ok=True):
        r=subprocess.run(args,cwd=cwd,env=env,text=True,capture_output=True,timeout=10)
        if ok:assert r.returncode==0,(args,r.stdout,r.stderr)
        return r
    def py(*args,cwd=d,ok=True):return run([sys.executable,*args],cwd,ok)
    def git(*args):return run(['git',*args]).stdout
    assert 'Ran 12 tests' in py('-m','unittest','-v').stderr
    assert py('-c','import orders, main').stdout=='' and not (d/'bao_cao.txt').exists()
    expected='Số đơn: 3\nSố phần: 6\nTổng: 115000\n';r=py(str(d/'main.py'),cwd=Path(t));p=d/'bao_cao.txt';assert p.read_text()==expected==r.stdout
    original=p.read_bytes();r=py('main.py',ok=False);assert r.returncode==1 and p.read_bytes()==original
    p.unlink();source=d/'don_hang.txt';original=source.read_bytes()
    for data in [b'20 0',b'-1 2',b'abc 1',b'20 2 3',b'\xff']:
        source.write_bytes(data);r=py('main.py',ok=False);assert r.returncode==1 and not p.exists()
    source.unlink();assert py('main.py',ok=False).returncode==1 and not p.exists()
    source.write_bytes(b'');assert py('main.py').stdout=='Số đơn: 0\nSố phần: 0\nTổng: 0\n';p.unlink();source.write_bytes(original)
    print('PASS 12 unit tests; safe report, 6 invalid/missing input runs, empty input and import',flush=True)
    # actual Git, isolated local repository. No remote, no real personal data.
    git('init','-b','main');git('config','user.name','Hoc Python');git('config','user.email','learner@example.invalid');git('add','.gitignore','README.md','orders.py','main.py','test_orders.py','don_hang.txt');assert 'orders.py' in git('diff','--staged','--name-only');git('commit','-m','Khoi tao du an va kiem thu');assert not git('status','--porcelain')
    git('switch','-c','thu-ai');order=d/'orders.py';before=order.read_text();order.write_text(before.replace('self.gia * self.sl','self.gia + self.sl'));assert 'self.gia + self.sl' in git('diff');assert py('-m','unittest','-v',ok=False).returncode!=0
    git('add','orders.py');assert 'orders.py' in git('diff','--staged','--name-only');git('restore','--staged','--','orders.py');assert not git('diff','--staged','--name-only') and order.read_text()!=before
    git('restore','--','orders.py');assert order.read_text()==before and 'Ran 12 tests' in py('-m','unittest','-v').stderr
    (d/'.env').write_text('DEMO=not-a-secret\n');(d/'bao_cao.txt').write_text('sample\n');assert '.env' in git('check-ignore','.env') and 'bao_cao.txt' in git('check-ignore','bao_cao.txt');assert not git('status','--porcelain');git('switch','main');assert git('branch','--show-current').strip()=='main'
    print('PASS real Git: stage, commit, branch, diff, mutation test failure, unstage, restore, ignore, switch',flush=True)
if '--local-only' in sys.argv:sys.exit(0)
from playwright.sync_api import sync_playwright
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
    for id in ('l15','m4','m5'):
        page.evaluate('(id)=>showLesson(id)',id);part=page.locator('#b08c-'+id);assert part.is_visible();extra=page.locator('#extra-'+id);assert not extra.is_visible()
        toggle=page.locator('#'+id+' .pk-extra-toggle');toggle.evaluate('e=>e.click()');assert extra.is_visible();toggle.evaluate('e=>e.click()');assert not extra.is_visible()
        for field in part.locator('.b08c-check').all():
            btn=field.locator('button');status=field.locator('.b06-feedback');btn.evaluate('e=>e.click()');assert 'Chọn một' in status.text_content();n+=1
            for radio in field.locator('input').all():
                radio.evaluate('e=>e.click()');btn.evaluate('e=>e.click()');assert status.text_content().startswith('Đúng.' if radio.get_attribute('value')==btn.get_attribute('data-correct') else 'Chưa đúng.');n+=1
        for w in (320,390,768,1366):
            page.set_viewport_size({'width':w,'height':800});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(id,w)
    page.evaluate('showLesson("l15")');vis=page.locator('[data-b08c-visual]');nxt=vis.locator('[data-step="next"]');prev=vis.locator('[data-step="prev"]');assert prev.is_disabled()
    for i in range(1,7):nxt.evaluate('e=>e.click()');assert f'Bước {i}/6' in vis.locator('.b07-line').text_content()
    assert nxt.is_disabled() and '60000 30000' in vis.locator('.b07-explanation').text_content();prev.evaluate('e=>e.click()');assert '5/6' in vis.locator('.b07-line').text_content();vis.locator('[data-step="reset"]').evaluate('e=>e.click()');assert prev.is_disabled()
    assert n==32 and not errs,(n,errs)
    print('PASS 32 quiz interactions, 3 legacy toggles, 6-step visualization, 12 viewport checks, no pageerror (inline DOM)',flush=True);b.close()
