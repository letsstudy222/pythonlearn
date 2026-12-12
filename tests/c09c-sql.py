"""Real SQLite/CPython/Pandas tests plus DOM-only browser test (no CDN)."""
from pathlib import Path
import json,re,sys,zipfile,sqlite3,subprocess,tempfile
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parents[1]
def parse(s):return json.loads(s[s.index(',[')+1:s.rindex(');')])
rows={r['id']:r for f in (root/'content').glob('*.js') for r in parse(f.read_text())}
def collect(rs):
    pairs=[(r['data-code-key'],r.select_one('textarea.code').get_text()) for x in rs.values() for r in BeautifulSoup(x['html'],'html.parser').select('.runner')]
    assert len(pairs)==len(dict(pairs));return dict(pairs)
keys=collect(rows);assert len(keys)==402 and len(rows)==80
if len(sys.argv)>1 and not sys.argv[1].startswith('--'):
    with zipfile.ZipFile(sys.argv[1]) as z:
        old={r['id']:r for f in z.namelist() if f.startswith('content/') and f.endswith('.js') for r in parse(z.read(f).decode())}
    oldkeys=collect(old);assert len(oldkeys)==393 and all(keys[k]==v for k,v in oldkeys.items());assert all(rows[k]==v for k,v in old.items() if k not in ('s1','s2','s3','s4','s5','s6'))
    print('PASS 393 previous keys/defaults and 74 unchanged lessons',flush=True)
seed=re.search(r'const SEED_SQL = `(.*?)`;', (root/'assets/lesson-engine.js').read_text(),re.S).group(1)
with sqlite3.connect(':memory:') as db:
    db.executescript(seed)
    for k,c in json.loads((root/'tests/c09c-cases.json').read_text()).items():
        assert keys[k]==c['code'],k
        if c['sql']:assert [list(x) for x in db.execute(c['code'])]==c['expected'],k
        else:
            p=subprocess.run([sys.executable,'-I','-c',c['code']],capture_output=True,text=True,timeout=10);assert p.returncode==0 and p.stdout==c['expected'],p.stderr
    expected=[[(1,'Lan'),(2,'Minh'),(3,'Chi')],[(1,'Cà phê sữa',35000),(2,'Trà đào',45000),(3,'Bạc xỉu',39000),(6,'Trà sữa',50000)],[(5,'Trang',22),(1,'Lan',24)], [('2026-07-01',2),('2026-07-02',2),('2026-07-03',2),('2026-07-05',2),('2026-07-06',2),('2026-07-08',2)],[(1,'Lan',4),(2,'Minh',3),(3,'Chi',2),(4,'Dũng',2),(5,'Trang',2),(6,'Quân',2),(7,'Vy',1),(8,'Hùng',0)]]
    for i,ex in enumerate(expected,1):
        soup=BeautifulSoup(rows[f's{i}']['html'],'html.parser');sol=next(d.pre.get_text() for d in soup.select(f'#c09c-s{i} details') if 'Lời giải' in d.summary.get_text());assert db.execute(sol).fetchall()==ex,(i,db.execute(sol).fetchall(),ex)
print('PASS 8 SQL examples, 1 Python sqlite3 example and 5 SQL solutions',flush=True)
with tempfile.TemporaryDirectory() as t:
    d=Path(t)/'project with spaces';d.mkdir()
    with zipfile.ZipFile(root/'projects/nha-nang-c09c.zip') as z,zipfile.ZipFile(root/'projects/nha-nang-c09b.zip') as prev:
        for name in ('cleaning.py','analysis.py','don_hang.csv','requirements.txt'):assert z.read(name)==prev.read(name)
        z.extractall(d)
    def run(*args,ok=True):
        r=subprocess.run([sys.executable,*args],cwd=d,text=True,capture_output=True,timeout=20);assert (r.returncode==0)==ok,(args,r.stdout,r.stderr);return r
    assert 'Ran 12 tests' in run('-m','unittest','-v').stderr
    src=d/'don_hang.csv';raw=src.read_bytes();v=json.loads(run('main.py').stdout);assert v['sqlite']['total_vnd']==70000 and v['sqlite']['quantity']==4
    assert src.read_bytes()==raw;run('main.py',ok=False)
    s=d/'copy.csv';s.write_bytes(raw+'013,Trà,3,20000\n013,Trà,3,20000\n'.encode());v=json.loads(run('main.py','--input','copy.csv','--output','out2').stdout);assert v['sqlite']['total_vnd']==130000 and v['quality']['duplicate_count']==2 and v['sqlite']['quantity']==7
    s.write_bytes(s.read_bytes()+'013,Trà,3,21000\n'.encode());v=json.loads(run('main.py','--input','copy.csv','--output','out3').stdout);assert v['sqlite']['total_vnd']==70000 and v['quality']['rejected_count']==11
    assert src.read_bytes()==raw
print('PASS 12 project tests, CLI, duplicate/conflict and source preservation',flush=True)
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
    assert page.locator('.runner').count()==402 and page.evaluate("new Set([...document.querySelectorAll('.runner textarea.code')].map(x=>x.dataset.savekey)).size")==402
    n=0
    for id in ('s1','s2','s3','s4','s5','s6'):
        page.evaluate('(id)=>showLesson(id)',id);part=page.locator('#c09c-'+id);assert part.is_visible();extra=page.locator('#extra-'+id);assert not extra.is_visible()
        toggle=page.locator('#'+id+' .pk-extra-toggle');toggle.evaluate('e=>e.click()');assert extra.is_visible();toggle.evaluate('e=>e.click()');assert not extra.is_visible()
        for field in part.locator('.c09c-check').all():
            btn=field.locator('button');status=field.locator('.b06-feedback');btn.evaluate('e=>e.click()');assert 'Chọn một' in status.text_content();n+=1
            for radio in field.locator('input').all():
                radio.evaluate('e=>e.click()');btn.evaluate('e=>e.click()');assert status.text_content().startswith('Đúng.' if radio.get_attribute('value')==btn.get_attribute('data-correct') else 'Chưa đúng.');n+=1
        for w in (320,390,768,1366):
            page.set_viewport_size({'width':w,'height':800});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(id,w)
    assert n==32 and not errs,(n,errs)
    print('PASS 32 quiz interactions, 6 legacy toggles, 24 viewport checks, no pageerror (inline DOM)',flush=True);b.close()
