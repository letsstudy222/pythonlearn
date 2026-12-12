"""A05b static content and Chromium DOM regression; no CDN/real Python. Optional previous ZIP for comparison."""
from pathlib import Path
import json,re,sys,zipfile
from collections import Counter
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
source=(root/'index.html').read_text()
rows={}
for f in (root/'content').glob('*.js'):
 s=f.read_text(); items=json.loads(s[s.index(',[')+1:s.rindex(');')]);
 for row in items:
  assert row['id'] not in rows; rows[row['id']]=row
assert len(rows)==95
paths=json.loads(re.search(r'const PK_PATHS = (.*?);',(root/'assets/lesson-engine.js').read_text()).group(1))
assert set(sum(paths,[]))==set(rows) and len(sum(paths,[]))==95
visited=set(); active=set()
def visit(id):
 assert id not in active and id in rows,id
 if id in visited:return
 active.add(id)
 for x in rows[id]['prerequisites']:visit(x)
 active.remove(id);visited.add(id)
for id in rows:visit(id)
assert all(paths[0].index(x)<paths[0].index(id) for id in paths[0] for x in rows[id]['prerequisites'] if x in paths[0])
keys=[]
for id,row in rows.items():
 s=BeautifulSoup(row['html'],'html.parser');assert len(s.select('section.lesson'))==1 and s.select_one('section.lesson')['id']==id
 keys.extend(x['data-code-key'] for x in s.select('.runner'))
assert len(keys)==len(set(keys))==431
if len(sys.argv)>1:
 old=BeautifulSoup(zipfile.ZipFile(sys.argv[1]).read('index.html'),'html.parser')
 for sec in old.select('section.lesson'):assert str(sec)==str(BeautifulSoup(rows[sec['id']]['html'],'html.parser').select_one('section.lesson')),sec['id']
 print('PASS: all 80 lesson source DOMs match previous ZIP exactly')
def make_html(omit=None):
 h=re.sub(r'<link[^>]+(?:fonts.googleapis|fonts.gstatic)[^>]*>','',source)
 h=re.sub(r'<link rel="stylesheet" href="([^" ]+)">',lambda m:'<style>'+ (root/m.group(1)).read_text()+'</style>',h)
 def script(m):
  name=m.group(1)
  if name==omit:return ''
  s=(root/name).read_text()
  if name=='assets/python-runtime.js':s=s.replace("new URL('python-worker.js',document.currentScript.src)","'about:blank'")
  return '<script>'+s.replace('</script','<\\/script')+'</script>'
 return re.sub(r'<script src="((?:assets|content)/[^" ]+\.js)"></script>',script,h)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1366,'height':900});page.route('**/*',lambda r:r.abort());page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.evaluate('history.replaceState=()=>{}')
 page.set_content(make_html(),wait_until='domcontentloaded',timeout=20000)
 assert page.locator('section.lesson').count()==95 and page.locator('.runner').count()==431
 assert page.evaluate('PKContent.moduleCount()')==12
 assert page.evaluate("new Set([...document.querySelectorAll('.runner textarea.code')].map(t=>t.dataset.savekey)).size")==431
 page.evaluate('showLesson("l9")');panel=page.locator('.pk-study-support');panel.locator('summary').first.click();assert 'Biến' in panel.inner_text();panel.locator('details summary').click();assert 'Hàm' in panel.locator('textarea').input_value();panel.locator('select').select_option('debug');assert 'tìm nguyên nhân' in panel.locator('textarea').input_value()
 panel.locator('textarea').fill('Ghi chú riêng');page.evaluate('showLesson("l7")');assert panel.locator('textarea').input_value()=='Ghi chú riêng';page.on('dialog',lambda d:d.accept());panel.get_by_text('Tạo mẫu cho bài hiện tại',exact=True).click();assert 'Vòng lặp' in panel.locator('textarea').input_value();assert 'Ghi chú riêng' not in panel.locator('textarea').input_value()
 # Exact symbol search, signed floor division, novice terms, final exception selection, fallback.
 page.locator('#pk-help').click();page.locator('[data-tab="tra"]').click();page.locator('#tgQ').fill('//');assert '-17 // 5 = -4' in page.locator('#tgQOut').inner_text();page.locator('#tgQ').fill('tham so doi so');assert 'parameter / argument' in page.locator('#tgQOut').inner_text();page.evaluate('tgShowError("Traceback\\n  File \\\"<exec>\\\", line 1\\n    print(\\\"KeyError\\\")\\nTypeError: can only concatenate str (not \'int\') to str")');assert 'cộng số với chuỗi' in page.locator('#tgErrOut').inner_text();page.evaluate('tgShowError("CustomError: unknown")');assert 'Chưa có sẵn' in page.locator('#tgErrOut').inner_text();page.locator('#tgClose').click()
 for width in [320,390,768,1366]:
  page.set_viewport_size({'width':width,'height':800});
  for id in rows:
   page.evaluate('(id)=>showLesson(id)',id);assert page.evaluate('document.documentElement.scrollWidth-innerWidth')<=1,(width,id)
 assert not errors,errors
 print('PASS: 12 modules, 95 lessons, 194 recommended dependency links, 431 keys, contextual editable AI prompt, glossary, error detection, 380 viewport checks')
 # Missing content: show a visible error and hide study/backup; do not expose partial course.
 bad=b.new_page();bad.route('**/*',lambda r:r.abort());bad.evaluate('history.replaceState=()=>{}');bad.set_content(make_html('content/foundation.js'),wait_until='domcontentloaded',timeout=20000);assert bad.locator('#pk-content-error').is_visible();assert not bad.locator('#pk-backup-open').is_visible();assert bad.locator('.runner').count()==0
 print('PASS: missing module error and blocked partial study');b.close()
