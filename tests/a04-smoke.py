"""QA only: real Chromium Worker transport, mock Pyodide API; not loaded by website. Requires playwright and Chromium (/usr/bin/chromium)."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import re,json
root=Path(__file__).resolve().parents[1];html=(root/'index.html').read_text();html=re.sub(r'<link[^>]+(?:fonts.googleapis|fonts.gstatic)[^>]*>','',html)
for name in ['legacy','study-ui','python-runtime']:html=html.replace(f'<link rel="stylesheet" href="assets/{name}.css">','<style>'+ (root/f'assets/{name}.css').read_text()+'</style>')
# Blob-backed worker uses production worker protocol with a mock Pyodide implementation; no real Python.
mock=r'''
self.importScripts=()=>{};
let stdout,stderr,stdin,files=new Map(),openpyxlInstallAttempts=0,openpyxlInstalled=false;
const emit=(s,fn=stdout)=>fn.write(new TextEncoder().encode(s));
self.loadPyodide=async()=>({FS:{writeFile(p,d){files.set(p,typeof d==='string'?new TextEncoder().encode(d):d)},stat(p){if(!files.has(p))throw Error('FileNotFoundError');return {size:files.get(p).length}},readFile(p){return files.get(p)}},
setStdout(v){stdout=v},setStderr(v){stderr=v},setStdin(v){stdin=v},async loadPackagesFromImports(code){if(code.includes('qa_package_failure'))throw Error('Package qa_package_failure could not be loaded');if(code.includes('MOCK_SCAN_SYNTAX'))throw Error('SyntaxError: invalid syntax');},async loadPackage(name){if(name==='micropip')return;},pyimport(name){if(name!=='micropip')throw Error('unexpected pyimport '+name);return {install:async spec=>{openpyxlInstallAttempts++;if(spec!=='openpyxl==3.1.5')throw Error('unexpected package '+spec);if(openpyxlInstallAttempts===1)throw Error('mock PyPI unavailable');if(openpyxlInstallAttempts>2)throw Error('unexpected reinstall');openpyxlInstalled=true;},destroy(){}};},runPython(s){if(s.startsWith('dict('))return {destroy(){}};},async runPythonAsync(s){
 if(s==='import openpyxl\nimport et_xmlfile'){if(!openpyxlInstalled)throw Error('ModuleNotFoundError: openpyxl');return;}
 if(s.includes('from openpyxl import Workbook')){if(!openpyxlInstalled)throw Error('ModuleNotFoundError: openpyxl');files.set('qa.xlsx',new Uint8Array([80,75,3,4,1]));self.pkWorkerDownload('qa.xlsx');emit('xlsx-ok\\n');return;}
 if(s==='MOCK_LOOP'){while(true){} }
 if(s.includes('MOCK_SCAN_SYNTAX'))throw Error('SyntaxError: invalid syntax');
 if(s==='MOCK_ERROR'){emit('before error\n');throw Error('Traceback\n  File "<exec>", line 3, in <module>\nTypeError: example')}
 if(s==='MOCK_INPUT'){const a=stdin.stdin(),b=stdin.stdin();if(a===undefined||b===undefined)throw Error('EOFError: EOF when reading a line');emit(a+'|'+b+'\n');return;}
 if(s==='MOCK_FILE'){files.set('demo.csv',new TextEncoder().encode('a,b\n1,2'));self.pkWorkerDownload('demo.csv');return;}
 if(s==='MOCK_FIGURE'){self.pkWorkerFigure('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X6XcAAAAASUVORK5CYII=');return;}
 if(s==='MOCK_SPAM'){emit('A'.repeat(80000));return;}
 if(s==='MOCK_UTF'){let bytes=new TextEncoder().encode('Tiếng Việt!');stdout.write(bytes.slice(0,3));stdout.write(bytes.slice(3));emit('err\n',stderr);return;}
 if(s==='MOCK_EMPTY')return;
 if(s.startsWith('import matplotlib')||s==='_pk_flush_figs()')return;
 emit('mock-ok\n');
}});
'''
worker=mock+'\n'+(root/'assets/python-worker.js').read_text()
controller=(root/'assets/python-runtime.js').read_text().replace("new URL('python-worker.js',document.currentScript.src)","URL.createObjectURL(new Blob(["+json.dumps(worker)+"],{type:'application/javascript'}))")
html=html.replace('<script src="assets/python-runtime.js"></script>','<script>'+controller+'</script>').replace('<script src="assets/study-ui.js"></script>','<script>'+ (root/'assets/study-ui.js').read_text()+'</script>')
for name in ['lesson-engine','lesson-activities','progress']:
 html=html.replace(f'<script src="assets/{name}.js"></script>','<script>'+ (root/f'assets/{name}.js').read_text()+'</script>')
# Inline new trusted content bundles in the same order as the production script tags.
html=re.sub(r'<script src="((?:assets|content)/[^" ]+\.js)"></script>',lambda m:'<script>'+ (root/m.group(1)).read_text().replace('</script','<\\/script')+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1366,'height':900});page.set_default_timeout(5000);errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.route('**/*',lambda r:r.abort());page.evaluate('history.replaceState=()=>{}');page.set_content(html,wait_until='domcontentloaded',timeout=15000)
 print('initial',page.locator('.runner').count(),page.locator('.runner .pk-input').count(),errs,flush=True);assert page.locator('.runner .pk-input').count()==364
 page.evaluate('showLesson("l5")');r=page.locator('#l5 .runner').first;ta=r.locator('textarea.code');out=r.locator('.out');run=r.locator('.btn-run')
 def check(code,expected):
  ta.fill(code);run.click()
  page.wait_for_function('(v)=>!PKRuntime.busy() && document.querySelector("#l5 .runner .out").textContent.includes(v)',arg=expected)
  print(code,repr(out.inner_text()[:110]),flush=True)
 check('MOCK_OK','mock-ok');check('MOCK_UTF','Tiếng Việt!err');check('MOCK_ERROR','TypeError');assert 'before error' in out.inner_text() and 'Kiểm tra dòng 3' in out.inner_text();assert out.locator('.errhelp').count()==1
 # Package-load failures are not misreported as learner syntax/runtime errors.
 package_result=page.evaluate('''async()=>{let events=[];try{await PKRuntime.request('run',{code:'import qa_package_failure\\nprint(\"must-not-run\")',lines:[],data:''},m=>events.push(m));return {ok:true,events};}catch(e){return {ok:false,kind:e.kind,message:e.message,events};}}''')
 assert not package_result['ok'] and package_result['kind']=='package' and 'Không tải được thư viện Python' in package_result['message'],package_result
 assert not any('must-not-run' in e.get('text','') for e in package_result['events']),package_result
 syntax_result=page.evaluate('''async()=>{try{await PKRuntime.request('run',{code:'import sys\\nMOCK_SCAN_SYNTAX',lines:[],data:''},()=>{});return {ok:true};}catch(e){return {ok:false,kind:e.kind,message:e.message};}}''')
 assert not syntax_result['ok'] and syntax_result['kind']=='python' and 'SyntaxError' in syntax_result['message'],syntax_result
 missing_file=page.evaluate('''async()=>{try{await PKRuntime.request('read',{path:'missing-qa.txt',data:''},()=>{});return {ok:true};}catch(e){return {ok:false,kind:e.kind,message:e.message};}}''')
 assert not missing_file['ok'] and missing_file['kind']=='file',missing_file
 ta.fill('import qa_package_failure');run.click();page.wait_for_function('!PKRuntime.busy()');assert 'Lỗi tải thư viện' in out.inner_text() and out.locator('.errhelp').count()==0
 print('package failure classification',package_result['kind'],'syntax classification',syntax_result['kind'],'missing file classification',missing_file['kind'],flush=True)
 # openpyxl is not bundled in Pyodide 0.26.4. The worker must install only this
 # allowlisted pure-Python package via micropip, distinguish a network failure,
 # retry successfully, then reuse the installed package without another download.
 xlsx_code='from openpyxl import Workbook\nprint("MOCK_XLSX")'
 xlsx_fail=page.evaluate('''async(code)=>{let events=[];try{await PKRuntime.request('run',{code,lines:[],data:''},m=>events.push(m));return {ok:true,events};}catch(e){return {ok:false,kind:e.kind,message:e.message,events};}}''',xlsx_code)
 assert not xlsx_fail['ok'] and xlsx_fail['kind']=='package' and 'openpyxl==3.1.5' in xlsx_fail['message'] and not any(e.get('type')=='output' for e in xlsx_fail['events']),xlsx_fail
 xlsx_ok=page.evaluate('''async(code)=>{let events=[];try{await PKRuntime.request('run',{code,lines:[],data:''},m=>events.push(m));return {ok:true,events};}catch(e){return {ok:false,kind:e.kind,message:e.message,events};}}''',xlsx_code)
 assert xlsx_ok['ok'] and any(e.get('type')=='output' and 'xlsx-ok' in e.get('text','') for e in xlsx_ok['events']) and any(e.get('type')=='file' and e.get('name')=='qa.xlsx' and list(e.get('bytes',[]))[:4]==[80,75,3,4] for e in xlsx_ok['events']),xlsx_ok
 xlsx_cached=page.evaluate('''async(code)=>{try{await PKRuntime.request('run',{code,lines:[],data:''},()=>{});return {ok:true};}catch(e){return {ok:false,kind:e.kind,message:e.message};}}''',xlsx_code)
 assert xlsx_cached['ok'],xlsx_cached
 print('openpyxl optional install: failure classified, retry success, cached reuse PASS',flush=True)
 check('MOCK_OK','mock-ok')
 check('MOCK_INPUT','EOFError');assert r.locator('.pk-input').evaluate('(e)=>e.open');r.locator('.pk-input textarea').fill('Lan\n3');check('MOCK_INPUT','Lan|3');r.locator('.pk-input textarea').fill('Lan\n');check('MOCK_INPUT','Lan|');assert 'EOFError' not in out.inner_text()
 check('MOCK_EMPTY','không in gì');check('MOCK_SPAM','65.536');assert len(out.inner_text())<66000
 ta.fill('MOCK_LOOP');run.click();page.wait_for_function("PKRuntime.busy() && document.querySelector('.pk-runtime-bar span').textContent.includes('Đang thực thi')");assert page.locator('.pk-runtime-bar').is_visible();page.evaluate('showLesson("l7")');r2=page.locator('#l7 .runner').first;r2.locator('.btn-run').click();assert 'Một tác vụ Python' in r2.locator('.out').inner_text();page.locator('.pk-runtime-bar button').first.click();page.wait_for_function('!PKRuntime.busy()');page.evaluate('showLesson("l5")');assert 'Bạn đã dừng Python' in out.inner_text();assert ta.input_value()=='MOCK_LOOP';check('MOCK_OK','mock-ok')
 ta.fill('MOCK_FILE');run.click();page.wait_for_function('!PKRuntime.busy()');assert out.locator('a[download="demo.csv"]').count()==1;assert page.evaluate('async()=>await (await fetch(document.querySelector("#l5 .runner .out a").href)).text()')=='a,b\n1,2'
 page.evaluate('pkDownloadFromPy("demo.csv")');assert page.locator('#l5 .pk-download-tray a[download="demo.csv"]').count()==1
 ta.fill('MOCK_FIGURE');run.click();page.wait_for_function('!PKRuntime.busy()');assert out.locator('img.pkfig').count()==1
 page.on('dialog',lambda d:d.accept());page.locator('.pk-runtime-bar button').nth(1).click();check('MOCK_OK','mock-ok');page.evaluate('pkDownloadFromPy("demo.csv")');assert 'Không đọc được' in page.locator('#l5 .pk-download-tray').inner_text()
 # Test timeout with accelerated 30-second timer (test-only override).
 page.evaluate("window.__nativeTimeout=window.setTimeout; window.setTimeout=(fn,ms,...args)=>window.__nativeTimeout(fn,ms===30000?500:ms,...args)");ta.fill('MOCK_LOOP');run.click();page.wait_for_function("!PKRuntime.busy() && document.querySelector('#l5 .runner .out').textContent.includes('quá thời gian')");page.evaluate('window.setTimeout=window.__nativeTimeout');check('MOCK_OK','mock-ok');print('accelerated timeout pass',flush=True)
 # Terminal uses same controller; SQL retains independent path.
 page.evaluate("showLesson(document.querySelector('.termsim').closest('.lesson').id)")
 term=page.locator('.termsim:visible').first
 assert term.count();term.locator('.ts-in').fill('python hello.py');term.locator('.ts-in').press('Enter');page.wait_for_function("!PKRuntime.busy() && document.querySelector('.termsim .ts-screen').textContent.includes('mock-ok')");print('terminal mock pass',flush=True)
 for w in [320,390,768,1366]:
  page.set_viewport_size({'width':w,'height':800});bad=[]
  for lid in ["l5","l7","m1"]:
   page.evaluate('(id)=>showLesson(id)',lid);over=page.evaluate('document.documentElement.scrollWidth-innerWidth');
   if over>1:bad.append((lid,over))
  print('width',w,'bad',bad,flush=True);assert not bad
 print('page errors',errs,flush=True);assert not errs;b.close()
