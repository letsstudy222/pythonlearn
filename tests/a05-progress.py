"""A05 DOM + backup regression. Chromium set_content; injected in-memory Storage for failure tests.
Not an HTTP-origin/persistence test. Requires Playwright and /usr/bin/chromium.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link[^>]+(?:fonts.googleapis|fonts.gstatic)[^>]*>','',html)
for name in ['legacy','study-ui','python-runtime']:
 html=html.replace(f'<link rel="stylesheet" href="assets/{name}.css">','<style>'+ (root/f'assets/{name}.css').read_text()+'</style>')
for name in ['python-runtime','lesson-engine','lesson-activities','study-ui','progress']:
 js=(root/f'assets/{name}.js').read_text()
 if name=='python-runtime': js=js.replace("new URL('python-worker.js',document.currentScript.src)","'about:blank'")
 html=html.replace(f'<script src="assets/{name}.js"></script>','<script>'+js+'</script>')
# Fake Storage only for deterministic quota/merge tests; not loaded by the site.
setup="""() => {const m=new Map([['code_other_site','do not touch'],['__t','keep']]);window.failKey=null;Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem(k,v){if(k===window.failKey)throw new Error('QuotaExceededError');m.set(k,String(v))},removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],get length(){return m.size}}});history.replaceState=()=>{};}"""
# Inline new trusted content bundles in the same order as the production script tags.
html=re.sub(r'<script src="((?:assets|content)/[^" ]+\.js)"></script>',lambda m:'<script>'+ (root/m.group(1)).read_text().replace('</script','<\\/script')+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1366,'height':900},accept_downloads=True);page.set_default_timeout(6000);errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.route('**/*',lambda r:r.abort());page.evaluate(setup)
 page.set_content(html,wait_until='domcontentloaded',timeout=20000)
 assert page.evaluate('store.persistent') and page.evaluate("store.get('__t')")== 'keep'
 assert page.locator('.runner').count()==431 and page.locator('.lesson-link').count()==95
 assert page.evaluate("new Set([...document.querySelectorAll('.runner textarea.code')].map(t=>t.dataset.savekey)).size")==431
 assert page.evaluate('PK_PATHS[0].length')==62
 page.evaluate('showLesson("l2")');assert page.locator('#sample-l2').is_visible() and not page.locator('#extra-l2').is_visible()
 # Sample now precedes old examples; the old key still has its original number.
 assert page.locator('#extra-l2 textarea.code').first.get_attribute('data-savekey')=='code_l2_1_bien.py'
 page.locator('#l2 .pk-extra-toggle').click();assert page.locator('#extra-l2').is_visible();page.locator('#l2 .pk-extra-toggle').click();assert not page.locator('#extra-l2').is_visible()
 page.evaluate('showLesson("ai11")');assert page.locator('#pk-next').is_disabled();page.evaluate('showLesson("e1")');assert page.locator('#pk-prev').is_disabled();assert 'Nhánh tự chọn' in page.locator('#pk-lesson-position').inner_text();page.locator('#pk-next').click();assert page.evaluate('current')=='e2'
 page.evaluate('showLesson("l2")');page.locator('#pk-backup-open').click();ta=page.locator('#sample-l2 textarea.code').first;k=ta.get_attribute('data-savekey');old=page.locator('#extra-l2 textarea.code').first;k2=old.get_attribute('data-savekey');ta.fill('print("Tiếng Việt")');page.evaluate('markDone("l2")');page.locator('#pk-font').click()
 # Export captures current text, even before a debounced save.
 with page.expect_download() as dl: page.locator('#pk-export').click()
 doc=json.loads(Path(dl.value.path()).read_text());assert doc['data'][k]=='print("Tiếng Việt")';assert doc['data']['done_l2']=='1' and doc['data']['pk_ui_large_text']=='1';assert 'code_other_site' not in doc['data'];assert k2 not in doc['data']
 def load(data):
  page.locator('#pk-import-file').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':data if isinstance(data,bytes) else json.dumps(data).encode()})
 def valid(values):return {'format':'pythonlearn-progress','schema':1,'data':values}
 def wait_preview():page.wait_for_function("!document.querySelector('#pk-import').disabled")
 def restore():page.locator('#pk-import').click()
 page.on('dialog',lambda d:d.accept())
 for bad in [b'{bad',valid({'code_other_site':'bad'}),valid({'done_l2':'0'}),valid({'pk_ui_last_lesson':'missing'}),valid({k:3}),valid({'__proto__':'bad'}),valid({k:'x'*(256*1024+1)})]:
  load(bad);page.wait_for_function("document.querySelector('#pk-backup-status').textContent.includes('Không đọc được')");assert page.locator('#pk-import').is_disabled()
 assert page.evaluate("store.get('code_other_site')")=='do not touch'
 # Merge keeps omitted data, including edits in collapsed supplemental content.
 page.evaluate('(v)=>{const t=[...document.querySelectorAll("textarea.code")].find(t=>t.dataset.savekey===v);t.value="keep this edit";t.dispatchEvent(new Event("input"));}',k2)
 load(valid({k:'print(42)','done_l7':'1','pk_ui_large_text':'0','pk_ui_last_lesson':'l2'}));wait_preview();restore();assert ta.input_value()=='print(42)' and old.input_value()=='keep this edit';assert page.evaluate('store.get("done_l7")')=='1';assert not page.evaluate('document.body.classList.contains("pk-large-text")');assert 'Đã khôi phục' in page.locator('#pk-backup-status').inner_text()
 # Storage write failure rolls back preceding writes and does not mutate editors.
 page.evaluate('(k)=>window.failKey=k',k2);load(valid({k:'will be rolled back',k2:'will fail'}));wait_preview();restore();assert 'hoàn tác' in page.locator('#pk-backup-status').inner_text();assert ta.input_value()=='print(42)' and page.evaluate('(k)=>store.get(k)',k)=='print(42)';page.evaluate('window.failKey=null')
 # Scoped old clear command must not erase other apps' data.
 page.evaluate('pkClearAllSaved()');assert page.evaluate("store.get('code_other_site')")=='do not touch';assert ta.input_value()==ta.get_attribute('data-initial')
 # Responsive panel at 320px.
 page.set_viewport_size({'width':320,'height':800});assert page.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
 print('PASS: 431 stable keys, sample-first layout, path boundary, download JSON, 7 invalid inputs, merge, rollback, scoped reset, mobile backup; page errors:',errs);assert not errs
 b.close()
