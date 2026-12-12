"""Exact B07b examples and grading harness via CPython, DOM via Chromium/mock runtime.
Optional argument: alpha.9 full ZIP for baseline key/record comparison.
"""
from pathlib import Path
import json,re,sys,zipfile,subprocess,io,contextlib,copy
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def rows_from(s):return json.loads(s[s.index(',[')+1:s.rindex(');')])
rows={x['id']:x for f in (root/'content').glob('*.js') for x in rows_from(f.read_text())}
def collect(rows):
 pairs=[(r['data-code-key'],r.select_one('textarea.code').get_text()) for x in rows.values() for r in BeautifulSoup(x['html'],'html.parser').select('.runner')]
 assert len(pairs)==len(dict(pairs));return dict(pairs)
keys=collect(rows);assert len(keys)==384 and len(rows)==80
if len(sys.argv)>1:
 with zipfile.ZipFile(sys.argv[1]) as z:
  old={x['id']:x for f in z.namelist() if f.startswith('content/') and f.endswith('.js') for x in rows_from(z.read(f).decode())}
 oldkeys=collect(old);assert len(oldkeys)==356 and all(keys[k]==v for k,v in oldkeys.items());assert all(rows[id]==row for id,row in old.items() if id not in ('l9','p2','q2','m1','m2','l11','m3','l12','l14'))
 print('PASS 356 existing saved keys and code defaults; unrelated lesson records unchanged',flush=True)
examples=json.loads((root/'tests/b07b-cases.json').read_text());expected={'call':'40000 45000\n','scope':'20\n100\n','alias':'[10, 20, 30]\n','copy':'[10, 20]\n[10, 20, 30]\n','default':'[10]\n[20]\n'}
for k,code in examples.items():
 assert keys[f'code_l9_b07b_{k}.py']==code;compile(code,k,'exec')
 if k in expected:
  o=io.StringIO()
  with contextlib.redirect_stdout(o):exec(code,{})
  assert o.getvalue()==expected[k],k
b=BeautifulSoup(rows['l9']['html'],'html.parser');lesson=b.select_one('#b07b-l9');sol=next(d.pre.get_text() for d in lesson.select('details') if d.summary.get_text()=='Lời giải tham khảo');ns={}
with contextlib.redirect_stdout(io.StringIO()):exec(sol,ns)
for a,threshold,out in [([10,30,20],20,[30,20]),([],20,[]),([20,20],20,[20,20]),([1,2],20,[])]:
 before=a.copy();actual=ns['loc_gia'](a,threshold);assert actual==out and a==before and actual is not a
print('PASS 6 new editors compile; 5 examples and 4 filter cases (CPython)',flush=True)
s=(root/'assets/b07-bank.js').read_text();bank=json.loads(s[s.index('=')+1:].strip().rstrip(';'));project=bank['project'];cases=project['cases']
def run(code,c):
 # Execute exact submitted code plus same harness as browser. No untrusted learner code in this test.
 import builtins
 it=iter(c['lines']);out=io.StringIO();env={'input':lambda:next(it)}
 try:
  with contextlib.redirect_stdout(out):exec(code+project['runnerSuffix'],env)
 except Exception:return False
 return out.getvalue().strip()==c['expected']
assert all(run(project['solution'],c) for c in cases)
mutants=[project['solution'].replace('ket_qua[mon] += sl','ket_qua[mon] = sl'),project['solution'].replace('sl > 0','sl >= -1'),project['solution'].replace('sl * 30000','sl * 20000'),project['solution'].replace('return ket_qua','print(ket_qua)'),project['solution'].replace('return ket_qua','orders.clear()\n    return ket_qua'),project['solution'].replace('return ket_qua','return {"tra": 0, "cafe": 0, "total": 0}')]
assert all(not all(run(m,c) for c in cases) for m in mutants)
print('PASS 8 project cases and 6 flawed implementations detected (CPython, exact harness)',flush=True)
# Browser HTML inlining, no actual Pyodide network.
h=(root/'index.html').read_text();h=re.sub(r'<link[^>]+(?:fonts.googleapis|fonts.gstatic)[^>]*>','',h);h=re.sub(r'<link rel="stylesheet" href="([^" ]+)">',lambda m:'<style>'+ (root/m.group(1)).read_text()+'</style>',h)
def script(m):
 s=(root/m.group(1)).read_text()
 if m.group(1)=='assets/python-runtime.js':s=s.replace("new URL('python-worker.js',document.currentScript.src)","'about:blank'")
 return '<script>'+s.replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="((?:assets|content)/[^" ]+\.js)"></script>',script,h)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=browser.new_page(viewport={'width':1366,'height':900},accept_downloads=True);page.route('**/*',lambda r:r.abort());page.set_default_timeout(6000);page.evaluate('history.replaceState=()=>{}');errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(h,wait_until='domcontentloaded',timeout=30000)
 def click(sel):page.locator(sel).evaluate('e=>e.click()')
 page.evaluate('showLesson("l9")');n=0
 for field in page.locator('#b07b-l9 .b06-check').all():
  btn=field.locator('button');status=field.locator('.b06-feedback');btn.evaluate('e=>e.click()');assert 'Chọn một' in status.text_content(),(field.locator('legend').text_content(),status.text_content(),field.locator('input:checked').count(),errs);n+=1
  for radio in field.locator('input').all():
   radio.evaluate('e=>e.click()');btn.evaluate('e=>e.click()');assert status.text_content().startswith('Đúng.' if radio.get_attribute('value')==btn.get_attribute('data-correct') else 'Chưa đúng.');n+=1
 v=page.locator('[data-b07-visual=call]');nxt=v.locator('[data-step=next]');prev=v.locator('[data-step=prev]');assert prev.is_disabled()
 for i in range(1,9):nxt.evaluate('e=>e.click()');assert f'Bước {i}/8' in v.locator('.b07-line').inner_text()
 assert nxt.is_disabled() and 'a = 40000; b = 45000' in v.locator('.b07-map').inner_text();prev.evaluate('e=>e.click()');assert not nxt.is_disabled();v.locator('[data-step=reset]').evaluate('e=>e.click()');assert prev.is_disabled()
 click('#pk-read-l9');assert page.evaluate('JSON.parse(PKB07.snapshot().pk_b07_topic_l9).read')
 assert page.evaluate('LESSONS.indexOf("l10")<LESSONS.indexOf("p2") && LESSONS.indexOf("p2")<LESSONS.indexOf("q2")');page.evaluate('showLesson("q2")');assert page.locator('#pk-b07-assess').is_visible()
 for variant in (0,1):
  click('#pk-b07-start');assert page.locator('#pk-b07-quiz fieldset').count()==3
  page.locator('#pk-b07-quiz button').first.evaluate('e=>e.click()');assert 'tất cả' in page.locator('#pk-b07-quiz [role=status]').inner_text()
  for i,t in enumerate(bank['topics']):page.locator('#pk-b07-quiz fieldset').nth(i).locator('input').nth(t['q'][variant][2]).evaluate('e=>e.click()')
  page.locator('#pk-b07-quiz button').first.evaluate('e=>e.click()');assert '3/3' in page.locator('#pk-b07-quiz [role=status]').inner_text()
 assert page.evaluate('JSON.parse(PKB07.snapshot().pk_b07_topic_l9).streak')==1
 page.evaluate('''()=>{const k='pk_b07_topic_l9',x=JSON.parse(PKB07.snapshot()[k]);x.due-=1;store.set(k,JSON.stringify(x));showLesson('q2')}''');click('#pk-b07-review');assert page.locator('#pk-b07-quiz fieldset').count()==1
 page.locator('#pk-b07-quiz input').nth(bank['topics'][1]['q'][0][2]).evaluate('e=>e.click()');page.locator('#pk-b07-quiz button').first.evaluate('e=>e.click()');assert page.evaluate('JSON.parse(PKB07.snapshot().pk_b07_topic_l9).streak')==2
 assert page.evaluate('Object.keys(PKB06.snapshot()).length')==0
 print(f'PASS {n} formative question interactions, 8 call steps + prev/reset, chapter-2 quiz and spaced review independent from chapter 1',flush=True)
 page.evaluate('''({cases,suffix})=>{window.mode='pass';window.calls=0;window.mockReject=null;PKRuntime.request=async(op,payload,event)=>{window.calls++;if(!payload.code.endsWith(suffix))throw Error('missing harness');const c=cases.find(x=>JSON.stringify(x.lines)===JSON.stringify(payload.lines));if(!c)throw Error('unexpected input');if(mode==='network'){let e=Error('CDN unavailable');e.kind='runtime';throw e;}if(mode==='python'){let e=Error('ValueError');e.kind='python';throw e;}if(mode==='stop')return new Promise((res,rej)=>window.mockReject=rej);event({type:'output',stream:'stdout',text:mode==='wrong'?'1\\n1\\n1\\n':c.expected+'\\n'});};PKRuntime.cancel=()=>{let e=Error('stopped');e.kind='stopped';window.mockReject?.(e);};}''',{'cases':cases,'suffix':project['runnerSuffix']})
 editor=page.locator('#pk-b07-code');editor.fill(project['solution']);click('#pk-b07-grade');page.wait_for_function('!PKB07.busy()');assert '8/8' in page.locator('#pk-b07-grade-status').inner_text();assert page.evaluate('calls')==8
 editor.fill('def tong_hop(orders):\n    pass');assert page.evaluate('JSON.parse(PKB07.snapshot().pk_b07_project).result') is None
 for mode in ('wrong','python','network','stop'):
  page.evaluate('(v)=>mode=v',mode);click('#pk-b07-grade')
  if mode=='stop':
   page.wait_for_function('PKB07.busy() && mockReject!==null');click('#pk-b07-stop')
  page.wait_for_function('!PKB07.busy()');record=page.evaluate('JSON.parse(PKB07.snapshot().pk_b07_project)');assert (record['result'] is None if mode in ('network','stop') else record['result']['passed']==0)
 click('#pk-b07-solution');assert page.locator('#pk-b07-reference').is_visible();page.evaluate("mode='pass'");editor.fill(project['solution']);click('#pk-b07-grade');page.wait_for_function('!PKB07.busy()');assert 'Đã xem lời giải' in page.locator('#pk-b07-grade-status').inner_text()
 # Export mixed state, restore, reject invalid chapter 2 data.
 page.evaluate('showLesson("l0")');click('#pk-read-l0');click('#pk-backup-open');with_data=page.evaluate('({...PKB06.snapshot(),...PKB07.snapshot()})');assert len(with_data)==5
 with page.expect_download() as download:click('#pk-export')
 backup=json.loads(Path(download.value.path()).read_text());assert all(backup['data'][k]==v for k,v in with_data.items())
 page.on('dialog',lambda d:d.accept())
 def load(data):page.locator('#pk-import-file').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
 bad={'format':'pythonlearn-progress','schema':1,'data':{'pk_b07_topic_l9':'{"read":true}'}};load(bad);page.wait_for_function("document.querySelector('#pk-backup-status').textContent.includes('Không đọc được')");assert page.locator('#pk-import').is_disabled()
 page.evaluate('showLesson("q2")');editor.fill('changed');load(backup);page.wait_for_function("!document.querySelector('#pk-import').disabled");click('#pk-import');assert editor.input_value()==project['solution'];assert page.evaluate('JSON.parse(PKB07.snapshot().pk_b07_project).result.passed')==8
 for width in (320,390,768,1366):
  page.set_viewport_size({'width':width,'height':800})
  for id in ('l9','q2'):
   page.evaluate('(id)=>showLesson(id)',id);assert page.evaluate('document.documentElement.scrollWidth-innerWidth')<=1,(width,id)
 assert not errs,errs;print('PASS mock grading (success, wrong, Python error, network, stop), edit invalidation, solution flag, mixed backup/restore/rejection, 8 viewport checks, zero page errors',flush=True);browser.close()
