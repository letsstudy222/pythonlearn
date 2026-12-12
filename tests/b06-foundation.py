"""B06: run exact website examples/solutions in CPython and test formative UI.
Requires BeautifulSoup; browser checks also require Playwright + Chromium.
Optional positional argument: previous alpha.6 ZIP for saved-key/source comparison.
This does not test live Pyodide or HTTP persistence.
"""
from pathlib import Path
import json,re,subprocess,sys,zipfile
from collections import Counter
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def parse(s):return json.loads(s[s.index(',[')+1:s.rindex(');')])
def lessons():return {row['id']:row for f in (root/'content').glob('*.js') for row in parse(f.read_text())}
rows=lessons();cases=json.loads((root/'tests/b06-cases.json').read_text());count=0
for c in cases:
    soup=BeautifulSoup(rows[c['id']]['html'],'html.parser');main=soup.select_one('.pk-b06');example=main.select_one('.runner textarea.code').get_text();solution=next(d.pre.get_text() for d in main.select('details') if d.summary.get_text().startswith('Lời giải tham khảo'))
    def run(code,stdin,expected,error=None):
        global count
        result=subprocess.run([sys.executable,'-I','-c',code],input=stdin,text=True,capture_output=True,timeout=5)
        if error:assert result.returncode!=0 and result.stderr.strip().splitlines()[-1].startswith(error+':'),result.stderr
        else:assert result.returncode==0 and result.stdout==expected and not result.stderr,(c['id'],result.stdout,result.stderr,expected)
        count+=1
    run(example,c['example_input'],c['example_out'],c['example_error'])
    for t in c['cases']:
        code=solution
        for a,b in t['replace'].items():assert a in code;code=code.replace(a,b)
        run(code,t['stdin'],t['out'],t['error'])
# Corrected legacy break-even rule: exact boundary no extra cup.
soup=BeautifulSoup(rows['l3']['html'],'html.parser');code=soup.select_one('[data-code-key="code_l3_6_nha_nang_l3.py"] textarea').get_text()
for cost,expected in [(0,0),(21000,1),(21001,2),(850000,41)]:
    r=subprocess.run([sys.executable,'-I','-c',code.replace('chi_phi_co_dinh_ngay = 850000',f'chi_phi_co_dinh_ngay = {cost}')],text=True,capture_output=True,timeout=5)
    assert r.returncode==0 and r.stdout.splitlines()[-1]==f'Số ly hòa vốn mỗi ngày: {expected} ly',r.stdout;count+=1
print(f'PASS: {count} CPython example/solution/edge/error cases ({sys.version.split()[0]})')
def collect(rs):
    pairs=[(r['data-code-key'],r.select_one('textarea.code').get_text()) for row in rs for r in BeautifulSoup(row['html'],'html.parser').select('.runner')]
    assert len(pairs)==len(dict(pairs));return dict(pairs)
new=collect(rows.values());assert len(new)==384
for k,code in new.items():
    if '_b06_' in k:compile(code,k,'exec')
if len(sys.argv)>1:
    z=zipfile.ZipFile(sys.argv[1]);old=collect(row for f in z.namelist() if f.startswith('content/') and f.endswith('.js') for row in parse(z.read(f).decode()))
    assert len(old)==338 and set(old)<=set(new)
    changed=[k for k,v in old.items() if new[k]!=v];assert changed==['code_l3_6_nha_nang_l3.py'],changed
    print('PASS: all 338 original keys retained, 337 default texts unchanged; 1 intentional correction')
# Browser DOM test: real Chromium, inline static assets, no network or Python mock needed for quizzes.
h=(root/'index.html').read_text();h=re.sub(r'<link[^>]+(?:fonts.googleapis|fonts.gstatic)[^>]*>','',h)
h=re.sub(r'<link rel="stylesheet" href="([^" ]+)">',lambda m:'<style>'+ (root/m.group(1)).read_text()+'</style>',h)
def script(m):
    s=(root/m.group(1)).read_text()
    if m.group(1)=='assets/python-runtime.js':s=s.replace("new URL('python-worker.js',document.currentScript.src)","'about:blank'")
    return '<script>'+s.replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="((?:assets|content)/[^" ]+\.js)"></script>',script,h)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1366,'height':900});page.set_default_timeout(3000);page.route('**/*',lambda r:r.abort());page.evaluate('history.replaceState=()=>{}');err=[];page.on('pageerror',lambda e:err.append(str(e)));page.set_content(h,wait_until='domcontentloaded',timeout=20000)
    assert page.locator('.b06-check:not(.b07-check):not(.b08-check):not(.b08b-check)').count()==12
    interactions=0
    for id in ['l0','l1','l2','l3','l4','l5','l6','l7']:
        page.evaluate('(id)=>showLesson(id)',id)
        fields=page.locator(f'#{id} .b06-check')
        print("testing",id,fields.count(),flush=True)
        assert fields.count()>0
        for field in fields.all():
            btn=field.locator('button');status=field.locator('.b06-feedback');btn.evaluate("el=>el.click()");assert 'Chọn một' in status.inner_text();interactions+=1
            correct=btn.get_attribute('data-correct')
            for radio in field.locator('input').all():
                radio.evaluate("el=>el.click()");btn.evaluate("el=>el.click()");expected=radio.get_attribute('value')==correct
                assert status.inner_text().startswith('Đúng.' if expected else 'Chưa đúng.');assert radio.get_attribute('data-feedback').removeprefix('Đúng: ') in status.inner_text();interactions+=1
            assert field.locator('input:checked').count()==1
        if id in ['l1','l3','l4','l5','l6']:
            extra=page.locator(f'#extra-{id}');assert not extra.is_visible();page.locator(f'#{id} .pk-extra-toggle').evaluate('el=>el.click()');assert extra.is_visible();page.locator(f'#{id} .pk-extra-toggle').evaluate('el=>el.click()');assert not extra.is_visible();assert page.locator(f'#b06-{id} .runner').count()==2
            hints=page.locator(f'#b06-{id} details').filter(has_text='Gợi ý');assert hints.count()==3
    assert not err,err
    print(f'PASS: {interactions} formative feedback interactions; 5 legacy toggles; all 5 new lessons have 3 hints; zero page errors')
    b.close()
