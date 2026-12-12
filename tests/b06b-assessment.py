"""B06b: CPython reference and mutation tests + Chromium UI, mock runtime responses.
No claim of Pyodide execution, HTTP persistence or learner mastery. Requires Playwright/Chromium.
"""
from pathlib import Path
import json, re, subprocess, sys, zipfile
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
raw=subprocess.check_output(['node','-e',f'global.window={{}};require({json.dumps(str(root/"assets/b06-bank.js"))});console.log(JSON.stringify(window.PKB06Bank))'],text=True)
bank=json.loads(raw);project=bank['project'];cases=project['cases'];assert len(bank['topics'])==8 and all(len(t['q'])==2 for t in bank['topics'])
for c in cases:
 r=subprocess.run([sys.executable,'-I','-c',project['solution']],input='\n'.join(c['lines'])+'\n',text=True,capture_output=True,timeout=3)
 assert r.returncode==0 and not r.stderr and r.stdout.strip()==c['expected'],(c,r.stdout,r.stderr)
mutants=[project['solution'].replace('price >= 30000','price > 30000'),project['solution'].replace('if price >= 0:', 'if True:'),project['solution'].replace('total += price','total = price'),project['solution'].replace('range(n)','range(n+1)'), 'print(85000)\nprint(2)']
for mutant in mutants:
 matches=0
 for c in cases:
  r=subprocess.run([sys.executable,'-I','-c',mutant],input='\n'.join(c['lines'])+'\n',text=True,capture_output=True,timeout=3)
  matches+=r.returncode==0 and not r.stderr and r.stdout.strip()==c['expected']
 assert matches<len(cases)
print('PASS: 8 CPython reference cases; 5 flawed implementations each detected by at least one case',flush=True)
if len(sys.argv)>1:
 with zipfile.ZipFile(sys.argv[1]) as z:
  for f in (root/'content').glob('*.js'):assert f.read_bytes()==z.read('content/'+f.name)
 print('PASS: all 10 content modules byte-identical to alpha.7',flush=True)
h=(root/'index.html').read_text();h=re.sub(r'<link[^>]+(?:fonts.googleapis|fonts.gstatic)[^>]*>','',h)
h=re.sub(r'<link rel="stylesheet" href="([^" ]+)">',lambda m:'<style>'+ (root/m.group(1)).read_text()+'</style>',h)
def script(m):
 s=(root/m.group(1)).read_text()
 if m.group(1)=='assets/python-runtime.js':s=s.replace("new URL('python-worker.js',document.currentScript.src)","'about:blank'")
 return '<script>'+s.replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="((?:assets|content)/[^" ]+\.js)"></script>',script,h)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1366,'height':900},accept_downloads=True);page.set_default_timeout(6000);page.route('**/*',lambda r:r.abort());page.evaluate('history.replaceState=()=>{}');err=[];page.on('pageerror',lambda e:err.append(str(e)));page.set_content(h,wait_until='domcontentloaded',timeout=25000)
 page.evaluate('showLesson("l0")');page.locator('#pk-read-l0').evaluate('e=>e.click()');assert page.evaluate('JSON.parse(PKB06.snapshot().pk_b06_topic_l0).read')
 page.evaluate('showLesson("l7")');assert page.locator('#pk-b06-assess').is_visible();assert page.locator('#pk-b06-review').is_disabled()
 def click(sel):page.locator(sel).evaluate('e=>e.click()')
 def submit(variant,wrong=False):
  click('#pk-b06-start');assert page.locator('#pk-b06-quiz fieldset').count()==8
  page.locator('#pk-b06-quiz button').first.evaluate('e=>e.click()');assert 'tất cả' in page.locator('#pk-b06-quiz [role=status]').inner_text()
  for i,t in enumerate(bank['topics']):
   choice=t['q'][variant][2];choice=(choice+1)%3 if wrong and i==0 else choice
   page.locator('#pk-b06-quiz fieldset').nth(i).locator('input').nth(choice).evaluate('e=>e.click()')
  page.locator('#pk-b06-quiz button').first.evaluate('e=>e.click()')
  assert ('7/8' if wrong else '8/8') in page.locator('#pk-b06-quiz [role=status]').inner_text()
 submit(0,True);r=page.evaluate('JSON.parse(PKB06.snapshot().pk_b06_topic_l0)');assert r['correct'] is False and r['streak']==0
 before=page.evaluate('JSON.parse(PKB06.snapshot().pk_b06_topic_l1)');assert before['streak']==1
 submit(1);after=page.evaluate('JSON.parse(PKB06.snapshot().pk_b06_topic_l1)');assert after['due']==before['due'] and after['streak']==1 and after['attempts']==2
 # Simulate due day by adjusting the persisted due date, not the real clock.
 page.evaluate("""()=>{let k='pk_b06_topic_l1',x=JSON.parse(PKB06.snapshot()[k]);x.due-=1;store.set(k,JSON.stringify(x));showLesson('l7');}""");assert not page.locator('#pk-b06-review').is_disabled();click('#pk-b06-review');assert page.locator('#pk-b06-quiz fieldset').count()==1
 page.locator('#pk-b06-quiz input').nth(bank['topics'][1]['q'][0][2]).evaluate('e=>e.click()');page.locator('#pk-b06-quiz button').first.evaluate('e=>e.click()');x=page.evaluate('JSON.parse(PKB06.snapshot().pk_b06_topic_l1)');assert x['streak']==2 and x['due']==before['due']+2
 print('PASS: reading, incomplete quiz, 7/8 and 8/8 feedback, variant rotation, same-day interval guard, due review',flush=True)
 # This test double verifies UI response handling, not Python. CPython ran reference above.
 page.evaluate('''(cases)=>{window.mode='pass';window.calls=0;window.mockReject=null;PKRuntime.request=async(op,payload,event)=>{window.calls++;const c=cases.find(x=>JSON.stringify(x.lines)===JSON.stringify(payload.lines));if(!c)throw Error('unexpected input');if(mode==='network'){let e=Error('CDN unavailable');e.kind='runtime';throw e;}if(mode==='python'){let e=Error('ValueError');e.kind='python';throw e;}if(mode==='stop'){return new Promise((res,rej)=>window.mockReject=rej);}event({type:'output',stream:'stdout',text:mode==='wrong'?'1\\n1\\n':c.expected+'\\n'});};PKRuntime.cancel=()=>{let e=Error('stopped');e.kind='stopped';window.mockReject?.(e);};}''',cases)
 editor=page.locator('#pk-b06-code');editor.fill(project['solution']);click('#pk-b06-grade');page.wait_for_function('!PKB06.busy()');assert '8/8' in page.locator('#pk-b06-grade-status').inner_text();assert page.locator('#pk-b06-results details').count()==8;assert page.evaluate('calls')==8
 editor.fill('print(1)');assert page.evaluate('JSON.parse(PKB06.snapshot().pk_b06_project).result') is None
 for mode,expected in [('wrong',0),('python',0)]:
  page.evaluate('(m)=>mode=m',mode);click('#pk-b06-grade');page.wait_for_function('!PKB06.busy()');assert page.evaluate('JSON.parse(PKB06.snapshot().pk_b06_project).result.passed')==expected
 page.evaluate("mode='network'");click('#pk-b06-grade');page.wait_for_function('!PKB06.busy()');assert page.evaluate('JSON.parse(PKB06.snapshot().pk_b06_project).result') is None;assert 'Chưa có kết quả' in page.locator('#pk-b06-grade-status').inner_text()
 page.evaluate("mode='stop'");click('#pk-b06-grade');page.wait_for_function('PKB06.busy()&&mockReject!==null');click('#pk-b06-stop');page.wait_for_function('!PKB06.busy()');assert page.evaluate('JSON.parse(PKB06.snapshot().pk_b06_project).result') is None
 click('#pk-b06-solution');assert page.locator('#pk-b06-reference').is_visible() and page.evaluate('JSON.parse(PKB06.snapshot().pk_b06_project).assisted')
 page.evaluate("mode='pass'");click('#pk-b06-grade');page.wait_for_function('!PKB06.busy()');assert 'Đã xem lời giải' in page.locator('#pk-b06-grade-status').inner_text()
 print('PASS: mock transport grade pass/mismatch/Python error/network failure/stop, edit invalidation, solution tracking',flush=True)
 # Exercise real backup UI with mock storage (inline page has no HTTP origin).
 click('#pk-backup-open');with_data=page.evaluate('PKB06.snapshot()');assert len(with_data)==9
 with page.expect_download() as d:click('#pk-export')
 backup=json.loads(Path(d.value.path()).read_text());assert all(backup['data'][k]==v for k,v in with_data.items())
 page.on('dialog',lambda d:d.accept())
 def load(data):page.locator('#pk-import-file').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
 bad={'format':'pythonlearn-progress','schema':1,'data':{'pk_b06_topic_l0':'{"read":true}'}};load(bad);page.wait_for_function("document.querySelector('#pk-backup-status').textContent.includes('Không đọc được')");assert page.locator('#pk-import').is_disabled()
 editor.fill('changed');load(backup);page.wait_for_function("!document.querySelector('#pk-import').disabled");click('#pk-import');assert editor.input_value()=='print(1)' and '8/8' in page.locator('#pk-b06-grade-status').inner_text()
 page.evaluate('showLesson("l7")');page.set_viewport_size({'width':320,'height':800});assert page.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
 assert not err,err;print('PASS: export/import 9 assessment keys, invalid record rejected, mobile 320px, zero page errors',flush=True);b.close()
