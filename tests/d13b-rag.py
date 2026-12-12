"""D13b extractive RAG grader; Chromium DOM-only, not real Pyodide."""
from pathlib import Path
import json,re,sys,zipfile,subprocess,tempfile
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parents[1]
def parse(s):return json.loads(s[s.index(',[')+1:s.rindex(');')])
def readrows(root):return {x['id']:x for f in (root/'content').glob('*.js') for x in parse(f.read_text())}
def collect(rows):
    pairs=[(n['data-code-key'],n.select_one('textarea.code').get_text()) for x in rows.values() for n in BeautifulSoup(x['html'],'html.parser').select('.runner')]
    assert len(pairs)==len(dict(pairs));return dict(pairs)
rows=readrows(root);keys=collect(rows);assert len(rows)==95 and len(keys)==431
if len(sys.argv)>1 and not sys.argv[1].startswith('--'):
    with zipfile.ZipFile(sys.argv[1]) as z:
        old={x['id']:x for f in z.namelist() if f.startswith('content/') and f.endswith('.js') for x in parse(z.read(f).decode())}
        for f in z.namelist():
            if f.startswith('projects/') and not f.endswith('/'):assert z.read(f)==(root/f).read_bytes(),f
    assert len(old)==93 and all(rows[k]==v for k,v in old.items())
    assert len(collect(old))==427 and all(keys[k]==v for k,v in collect(old).items())
    print('PASS 93 previous records, 427 keys/defaults, all previous projects',flush=True)
cases=json.loads((root/'tests/d13b-cases.json').read_text())
for k,c in cases.items():
    assert keys[k]==c['code'],k
    p=subprocess.run([sys.executable,'-I','-c',c['code']],capture_output=True,text=True,timeout=8)
    assert p.returncode==0 and p.stdout==c['expected'],(k,p.stdout,p.stderr)
print('PASS 4 CPython examples',flush=True)
with tempfile.TemporaryDirectory() as tmp:
    d=Path(tmp)/'project with spaces';d.mkdir()
    with zipfile.ZipFile(root/'projects/nha-nang-d13b.zip') as z:z.extractall(d)
    p=subprocess.run([sys.executable,'-m','unittest','-v'],cwd=d,text=True,capture_output=True,timeout=10)
    assert p.returncode==0 and 'Ran 24 tests' in p.stderr,p.stderr
    def run(*args):
        p=subprocess.run([sys.executable,str(d/'main.py'),*args],cwd=tmp,text=True,capture_output=True,timeout=5)
        assert p.returncode==0,p.stderr
        return json.loads(p.stdout)
    for k,rec,correct in [(1,.7,8),(3,.9,10)]:
        report=run('--evaluate','--k',str(k));assert report['mean_recall']==rec and report['answer_correct']==correct and len(report['cases'])==11
    for case,expect in [('tea','answered'),('multi','answered'),('synonym','unknown'),('conflict','unknown'),('unknown','unknown'),('injection','answered')]:
        assert run('--case',case)['answer']['status']==expect
    assert run('--case','injection','--k','1')['answer']['status']=='unknown'
    assert run('--case','tea','--budget','0')['answer']['status']=='unknown'
    response=d/'response.txt';response.write_text(json.dumps(run('--case','tea')['answer']),encoding='utf-8');assert run('--case','tea','--check',str(response))['accepted']
    response.write_text('{"status":"answered","claims":[]}',encoding='utf-8');assert not run('--case','tea','--check',str(response))['accepted']
    p=subprocess.run([sys.executable,str(d/'main.py'),'--case','tea','--prompt'],cwd=tmp,text=True,capture_output=True,timeout=5);assert p.returncode==0 and '20000' in p.stdout and 'expected' not in p.stdout
print('PASS 24 unit tests, 13 CLI cases; extractive RAG only',flush=True)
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
    assert page.locator('.runner').count()==431 and page.evaluate("new Set([...document.querySelectorAll('.runner textarea.code')].map(x=>x.dataset.savekey)).size")==431
    page.evaluate('showLesson("ai9")');page.locator('#pk-next').click();assert page.evaluate('current')=='ai10';page.locator('#pk-next').click();assert page.evaluate('current')=='ai11';assert page.locator('#pk-next').is_disabled()
    n=0
    for id in ('ai10','ai11'):
        page.evaluate('(id)=>showLesson(id)',id);part=page.locator('#d13b-'+id);assert part.is_visible()
        for field in part.locator('.d13b-check').all():
            btn=field.locator('button');status=field.locator('.b06-feedback');btn.evaluate('e=>e.click()');assert 'Chọn một' in status.text_content();n+=1
            for radio in field.locator('input').all():
                radio.evaluate('e=>e.click()');btn.evaluate('e=>e.click()');assert status.text_content().startswith('Đúng.' if radio.get_attribute('value')==btn.get_attribute('data-correct') else 'Chưa đúng.');n+=1
        for w in (320,390,768,1366):
            page.set_viewport_size({'width':w,'height':800});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(id,w)
    assert n==24 and not errs,(n,errs)
    print('PASS 24 quiz interactions, 8 viewport checks, main path navigation, no pageerror (inline DOM)',flush=True);b.close()
