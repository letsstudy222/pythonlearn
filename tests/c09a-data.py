"""C09a CPython, sample project, preservation and DOM checks. No live Pyodide."""
from pathlib import Path
import json, re, sys, zipfile, subprocess, tempfile
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parents[1]
def parse(s):return json.loads(s[s.index(',[')+1:s.rindex(');')])
rows={r['id']:r for f in (root/'content').glob('*.js') for r in parse(f.read_text())}
def collect(rs):
    pairs=[(r['data-code-key'],r.select_one('textarea.code').get_text()) for x in rs.values() for r in BeautifulSoup(x['html'],'html.parser').select('.runner')]
    assert len(pairs)==len(dict(pairs));return dict(pairs)
keys=collect(rows);assert len(keys)==384 and len(rows)==80
if len(sys.argv)>1 and not sys.argv[1].startswith('--'):
    with zipfile.ZipFile(sys.argv[1]) as z:
        old={r['id']:r for f in z.namelist() if f.startswith('content/') and f.endswith('.js') for r in parse(z.read(f).decode())}
    oldkeys=collect(old);assert len(oldkeys)==376 and all(keys[k]==v for k,v in oldkeys.items());assert all(rows[k]==v for k,v in old.items() if k not in ('l19','l21','d5'))
    print('PASS 376 previous keys/defaults and 77 unchanged lessons',flush=True)
for k,c in json.loads((root/'tests/c09a-cases.json').read_text()).items():
    assert keys[k]==c['code'];compile(c['code'],k,'exec')
    result=subprocess.run([sys.executable,'-I','-c',c['code']],capture_output=True,text=True,timeout=8)
    assert result.returncode==0 and result.stdout==c['out'],(k,result.stdout,result.stderr)
print('PASS 8 CPython examples',flush=True)
for id in ('l19','l21'):
    s=BeautifulSoup(rows[id]['html'],'html.parser'); code=next(x.pre.get_text() for x in s.select('#c09a-'+id+' details') if 'Lời giải' in x.summary.get_text());ns={}
    if id=='l19':
        r=subprocess.run([sys.executable,'-I','-c',code],capture_output=True,text=True,timeout=8);assert r.returncode==0 and r.stdout=='55000\n'
    else:
        exec(code,ns);valid=ns['valid_report'];assert all(valid(x)==expect for x,expect in [({'total':0,'count':0},True),({'total':5,'count':1},True),({'total':True,'count':1},False),({'total':'5','count':1},False),({'total':-1,'count':0},False),({'total':1},False),([],False)])
print('PASS CSV solution and 7 JSON validation cases',flush=True)
with tempfile.TemporaryDirectory() as t:
    d=Path(t)/'project with spaces';d.mkdir()
    with zipfile.ZipFile(root/'projects/nha-nang-c09a.zip') as z:z.extractall(d)
    def run(*args,ok=True):
        r=subprocess.run([sys.executable,*args],cwd=d,text=True,capture_output=True,timeout=10);assert (r.returncode==0)==ok,(args,r.stdout,r.stderr);return r
    assert 'Ran 13 tests' in run('-m','unittest','-v').stderr
    src=d/'don_hang.csv';raw=src.read_bytes();r=run('main.py');report=json.loads(r.stdout);assert report['kept_revenue_vnd']==70000
    assert src.read_bytes()==raw;run('main.py',ok=False)
    s=d/'copy.csv';s.write_bytes(raw+'013,Trà,3,20000\n013,Trà,3,20000\n'.encode());r=run('main.py','--input','copy.csv','--output','out2');v=json.loads(r.stdout);assert [v[k] for k in ('raw_count','kept_count','rejected_count','duplicate_count','kept_revenue_vnd')]==[14,4,8,2,130000]
    s.write_bytes(s.read_bytes()+'013,Trà,3,21000\n'.encode());v=json.loads(run('main.py','--input','copy.csv','--output','out3').stdout);assert [v[k] for k in ('raw_count','kept_count','rejected_count','duplicate_count','kept_revenue_vnd')]==[15,3,11,1,70000]
    assert src.read_bytes()==raw
print('PASS 13 project tests and CLI, duplicate/conflict variants and source preservation',flush=True)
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
    for id in ('l19','l21','d5'):
        page.evaluate('(id)=>showLesson(id)',id);part=page.locator('#c09a-'+id);assert part.is_visible();extra=page.locator('#extra-'+id);assert not extra.is_visible()
        toggle=page.locator('#'+id+' .pk-extra-toggle');toggle.evaluate('e=>e.click()');assert extra.is_visible();toggle.evaluate('e=>e.click()');assert not extra.is_visible()
        for field in part.locator('.c09a-check').all():
            btn=field.locator('button');status=field.locator('.b06-feedback');btn.evaluate('e=>e.click()');assert 'Chọn một' in status.text_content();n+=1
            for radio in field.locator('input').all():
                radio.evaluate('e=>e.click()');btn.evaluate('e=>e.click()');assert status.text_content().startswith('Đúng.' if radio.get_attribute('value')==btn.get_attribute('data-correct') else 'Chưa đúng.');n+=1
        for w in (320,390,768,1366):
            page.set_viewport_size({'width':w,'height':800});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(id,w)
    assert n==24 and not errs,(n,errs)
    print('PASS 24 quiz interactions, 3 legacy toggles, 12 viewport checks, no pageerror (inline DOM)',flush=True);b.close()
