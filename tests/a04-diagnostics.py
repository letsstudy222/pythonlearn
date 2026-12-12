"""A04 diagnostics tests. Chromium DOM, controlled fixture bridge / mock Pyodide only.
No real runtime claims. Run: python tests/a04-diagnostics.py [previous full ZIP]."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,sys,zipfile
root=Path(__file__).resolve().parents[1]
qa=(root/'qa-runtime.html').read_text()
# Every response here is a test fixture, not actual Python output.
fixture=r'''
let fixtureMode='good',pendingStop=null,clockOffset=0;
const nativeNow=performance.now.bind(performance);
Object.defineProperty(performance,'now',{value:()=>nativeNow()+clockOffset});
openFrame=async()=>{bridge={version:VERSION,memoryOnly:true,
 cancel(){if(pendingStop){const reject=pendingStop;pendingStop=null;reject(Object.assign(Error('stopped'),{kind:'stopped'}));}},
 async editor(code,stdin){return code==='input()'?{text:'EOFError — Chương trình đã đọc hết dữ liệu',ready:true,errorHelp:true,inputOpen:true}:{text:stdin?'QA Lan 6':'QA ok',ready:true};},
 async request(op,payload,emit){const c=cases.find(x=>x.op===op&&op==='read')||cases.find(x=>x.code===payload.code);const code=payload.code;
  const out=text=>emit({type:'output',stream:'stdout',text}),err=text=>emit({type:'output',stream:'stderr',text});
  const fail=(kind,message)=>{throw Object.assign(Error(message),{kind});};
  emit({type:'phase',phase:'running'});
  if(fixtureMode==='core-fail')fail('runtime','fixture failed to load');
  if(fixtureMode==='abort')return new Promise((_,reject)=>{pendingStop=reject;});
  if(code===loopCode){if(fixtureMode!=='bad')out(marker+'x'.repeat(2200)+'\n');
    if(report.cases.length===15){if(fixtureMode==='bad')fail('stopped','premature stop');return new Promise((_,reject)=>{pendingStop=reject;});}
    clockOffset+=30001;fail('timeout','timeout');}
  if(op==='read'){emit({type:'file',name:'qa-state.txt',bytes:new TextEncoder().encode(fixtureMode==='bad'?'wrong':'Tiếng Việt')});return;}
  if(code==='print("Tiếng Việt", 2 + 3)')out('Tiếng Việt 5\n');
  else if(code.includes('file=sys.stderr')){out('Xin chào\n');err('lỗi mẫu\n');}
  else if(code.includes('repr(input())'))out("'Lân' '' 6\n");
  else if(code==='input()')fail('python','EOFError: fixture');
  else if(code.includes('qa_expected')){out('trước lỗi\n');fail('python','ValueError: qa_expected');}
  else if(code.includes('qa_local=42'))out('42\n');
  else if(code.includes('qa_local" not in globals'))out('Tiếng Việt\n');
  else if(code.includes('np.array'))out('6\n');
  else if(code.includes('pd.Series'))out('5\n');
  else if(code.includes('sqlite3.connect'))out('42\n');
  else if(code.includes('pk_data.tai_xuong')){out('[pk_data] File đã tạo: qa-state.txt. Bấm liên kết tải file trong kết quả.\n');emit({type:'file',name:'qa-state.txt',bytes:new TextEncoder().encode('Tiếng Việt')});}
  else if(code.includes('plt.show')){out('plot\n');emit({type:'figure',b64:fixtureMode==='bad'?'not png':'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X6XcAAAAASUVORK5CYII='});}
  else if(code.includes('load_workbook')){out('file\n');emit({type:'file',name:'qa.xlsx',bytes:new Uint8Array([80,75,3,4,1])});}
  else if(code.includes('80000')){out('A'.repeat(65536));err('[65.536]');}
  else if(code.includes('print(42)'))out('42\n');else if(code==='print(43)')out('43\n');else fail('runtime','unrecognized fixture');
 }};return bridge;};
'''
qa_mock=qa.replace("abort.addEventListener('click'",fixture+"\nabort.addEventListener('click'",1)
# Actual lesson UI in iframe, with production JS except query condition for about:srcdoc
# and worker URL replaced by a blob-backed mock (from the existing smoke test).
html=(root/'index.html').read_text()
html=re.sub(r'<link[^>]+(?:fonts.googleapis|fonts.gstatic)[^>]*>','',html)
html=re.sub(r'<link rel="stylesheet" href="([^" ]+)">',lambda m:'<style>'+ (root/m.group(1)).read_text()+'</style>',html)
smoke=(root/'tests/a04-smoke.py').read_text();mock=smoke.split("mock=r'''",1)[1].split("'''",1)[0]
worker=mock+'\n'+(root/'assets/python-worker.js').read_text()
def script(m):
 name=m.group(1);s=(root/name).read_text()
 if name=='assets/python-runtime.js':s=s.replace("new URL('python-worker.js',document.currentScript.src)","URL.createObjectURL(new Blob(["+json.dumps(worker)+"],{type:'application/javascript'}))")
 if name=='assets/lesson-engine.js':s=s.replace("new URLSearchParams(location.search).get('qa-a04')", "new URLSearchParams('qa-a04=1').get('qa-a04')")
 return '<script>'+s.replace('</script','<\\/script')+'</script>'
html=re.sub(r'<script src="((?:assets|content)/[^" ]+\.js)"></script>',script,html)
html=html.replace('<body','<body',1).replace('</head>','<script>window.qaStorageTouches=0;Object.defineProperty(window,"localStorage",{get(){qaStorageTouches++;throw Error("QA must not use persistent storage")}});history.replaceState=()=>{};</script></head>',1)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=browser.new_page(viewport={'width':320,'height':800},accept_downloads=True);page.set_default_timeout(8000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort())
 page.set_content(qa_mock,wait_until='domcontentloaded');assert page.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
 def run(mode):
  page.evaluate('(m)=>fixtureMode=m',mode);page.locator('#start').click();page.wait_for_function('!document.querySelector("#download").disabled');return page.evaluate('report')
 good=run('good');assert good['allPassed'] and good['passed']==22,good
 assert {'browser','viewport','secureContext','workerSupported','webAssemblySupported','fetchSupported','onlineHint'} <= set(good['environment']),good['environment']
 with page.expect_download() as d:page.locator('#download').click()
 assert json.loads(Path(d.value.path()).read_text())==good
 bad=run('bad');assert bad['passed']==18 and not bad['allPassed'],bad;assert {x['id'] for x in bad['cases'] if x['status']=='fail'}=={'read-file','plot','stop','timeout'}
 failure=run('core-fail');assert failure['passed']==0 and failure['cases'][0]['status']=='fail' and all(x['status']=='skip' for x in failure['cases'][1:])
 page.evaluate("fixtureMode='abort'");page.locator('#start').click();page.wait_for_function('pendingStop!==null');page.locator('#abort').click();page.wait_for_function('!document.querySelector("#download").disabled');assert page.evaluate('report.aborted && !report.allPassed && report.cases.slice(1).every(c=>c.status==="skip")')
 print('PASS diagnostic fixture: 22 success, 4 intentionally invalid results rejected, core failure skips, abort, report download, 320px')
 # Real production iframe bridge (with mock runtime), no persistent storage touches.
 page.set_content('<iframe title="test"></iframe>');page.locator('iframe').evaluate('(f,h)=>f.srcdoc=h',html);frame=page.frame_locator('iframe');frame.locator('.pk-study-head').wait_for(state='attached',timeout=20000)
 result=page.evaluate('''async()=>{const w=document.querySelector('iframe').contentWindow;const a=w.pkA04Test;const r=await a.editor('MOCK_INPUT','Lan\\n3');const e=await a.editor('MOCK_ERROR','');return {version:a.version,memory:a.memoryOnly,touches:w.qaStorageTouches,r,e};}''')
 assert result['version']=='2.0-alpha.27' and result['memory'] and result['touches']==0,result
 assert result['r']['ready'] and 'Lan|3' in result['r']['text'] and result['e']['ready'] and result['e']['errorHelp'],result
 assert frame.locator('.runner').count()==431
 assert not errors,errors;browser.close();print('PASS production QA-only bridge: editor success/error, 431 runners, no localStorage access, no pageerror (mock Python)')
if len(sys.argv)>1:
 with zipfile.ZipFile(sys.argv[1]) as z:
  for name in z.namelist():
   if name.startswith(('content/','projects/')):assert (root/name).read_bytes()==z.read(name),name
  # Real pk_data source not changed.
  pat=r'const PK_DATA_PY = `(.*?)`;'
  assert re.search(pat,(root/'assets/lesson-engine.js').read_text(),re.S).group(1)==re.search(pat,z.read('assets/lesson-engine.js').decode(),re.S).group(1)
 print('PASS exact previous content/project bytes and pk_data source')
