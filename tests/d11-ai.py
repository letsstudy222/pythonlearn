"""D11 real CPython offline grader; Chromium DOM-only, not real Pyodide."""
from pathlib import Path
import json,re,sys,zipfile,subprocess,tempfile
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parents[1]
def parse(s):return json.loads(s[s.index(',[')+1:s.rindex(');')])
def readrows(root):return {x['id']:x for f in (root/'content').glob('*.js') for x in parse(f.read_text())}
def collect(rows):
    pairs=[(n['data-code-key'],n.select_one('textarea.code').get_text()) for x in rows.values() for n in BeautifulSoup(x['html'],'html.parser').select('.runner')]
    assert len(pairs)==len(dict(pairs));return dict(pairs)
rows=readrows(root);keys=collect(rows);assert len(rows)==87 and len(keys)==415
if len(sys.argv)>1 and not sys.argv[1].startswith('--'):
    with zipfile.ZipFile(sys.argv[1]) as z:
        old={x['id']:x for f in z.namelist() if f.startswith('content/') and f.endswith('.js') for x in parse(z.read(f).decode())}
        for f in z.namelist():
            if f.startswith('projects/') and not f.endswith('/'):assert z.read(f)==(root/f).read_bytes(),f
    assert len(old)==84 and all(rows[k]==v for k,v in old.items())
    assert len(collect(old))==410 and all(keys[k]==v for k,v in collect(old).items())
    print('PASS 84 previous records, 410 keys/defaults, all previous projects',flush=True)
cases=json.loads((root/'tests/d11-cases.json').read_text())
for k,c in cases.items():
    assert keys[k]==c['code'],k
    p=subprocess.run([sys.executable,'-I','-c',c['code']],capture_output=True,text=True,timeout=8)
    assert p.returncode==0 and p.stdout==c['expected'],(k,p.stdout,p.stderr)
print('PASS 5 CPython examples',flush=True)
with tempfile.TemporaryDirectory() as tmp:
    d=Path(tmp)/'project with spaces';d.mkdir()
    with zipfile.ZipFile(root/'projects/nha-nang-d11.zip') as z:z.extractall(d)
    p=subprocess.run([sys.executable,'-m','unittest','-v'],cwd=d,text=True,capture_output=True,timeout=10)
    assert p.returncode==0 and 'Ran 18 tests' in p.stderr,p.stderr
    for name,score,rc in [('samples_good.json',6,0),('samples_bad.json',1,1)]:
        p=subprocess.run([sys.executable,'evaluate.py',name],cwd=d,text=True,capture_output=True,timeout=5)
        assert p.returncode==rc and json.loads(p.stdout)['passed']==score,(p.stdout,p.stderr)
    p=subprocess.run([sys.executable,'evaluate.py','--prompts'],cwd=d,text=True,capture_output=True,timeout=5)
    assert p.returncode==0 and p.stdout.count('CÂU HỎI (dữ liệu)')==6
print('PASS 18 unit tests, CLI sample grading and prompt export; no LLM called',flush=True)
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
    assert page.locator('.runner').count()==415 and page.evaluate("new Set([...document.querySelectorAll('.runner textarea.code')].map(x=>x.dataset.savekey)).size")==415
    page.evaluate('showLesson("api4")');page.locator('#pk-next').click();assert page.evaluate('current')=='ai1';page.locator('#pk-next').click();assert page.evaluate('current')=='ai2';page.locator('#pk-next').click();assert page.evaluate('current')=='ai3';assert page.locator('#pk-next').is_disabled()
    n=0
    for id in ('ai1','ai2','ai3'):
        page.evaluate('(id)=>showLesson(id)',id);part=page.locator('#d11-'+id);assert part.is_visible()
        for field in part.locator('.d11-check').all():
            btn=field.locator('button');status=field.locator('.b06-feedback');btn.evaluate('e=>e.click()');assert 'Chọn một' in status.text_content();n+=1
            for radio in field.locator('input').all():
                radio.evaluate('e=>e.click()');btn.evaluate('e=>e.click()');assert status.text_content().startswith('Đúng.' if radio.get_attribute('value')==btn.get_attribute('data-correct') else 'Chưa đúng.');n+=1
        for w in (320,390,768,1366):
            page.set_viewport_size({'width':w,'height':800});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(id,w)
    assert n==36 and not errs,(n,errs)
    print('PASS 36 quiz interactions, 12 viewport checks, main path navigation, no pageerror (inline DOM)',flush=True);b.close()
