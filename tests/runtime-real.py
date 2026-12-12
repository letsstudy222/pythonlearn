"""Real runtime gate (no mock). Run only when Chromium can reach the local server and CDN.
Usage: python tests/runtime-real.py. Failure is a failed/unverified gate, not a simulation.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  # Can use installed Chromium or Playwright's bundled Chromium.
  exe=Path('/usr/bin/chromium');b=p.chromium.launch(**({'executable_path':str(exe)} if exe.exists() else {}),headless=True)
  page=b.new_page(accept_downloads=True);page.set_default_timeout(200000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}/index.html#l1',wait_until='domcontentloaded',timeout=30000)
  assert page.locator('.runner').count()==431
  def run(code,expected):
   result=page.evaluate('''async ({code,lines})=>{let events=[];try{await PKRuntime.request('run',{code,lines,data:PK_DATA_PY},m=>{if(m.type!=='phase')events.push(m)});return {events};}catch(e){return {events,error:e.message};}}''',{'code':code,'lines':['Lan','3']})
   assert not result.get('error'),result.get('error');out=''.join(x['text'] for x in result['events'] if x['type']=='output');assert expected in out,(expected,out);return result['events']
  run('print("Tiếng Việt", 2 + 3)','Tiếng Việt 5')
  run('print(input(), int(input()) * 2)','Lan 6')
  run('import numpy as np\nprint(np.array([1,2,3]).sum())','6')
  run('import pandas as pd\nprint(pd.Series([2,3]).sum())','5')
  run('import sqlite3\nc=sqlite3.connect(":memory:")\nprint(c.execute("SELECT 42").fetchone()[0])','42')
  events=run('import matplotlib.pyplot as plt\nplt.plot([1,2],[3,4])\nplt.show()\nprint("plot")','plot');assert any(x['type']=='figure' for x in events)
  events=run('from openpyxl import Workbook\nfrom js import pkWorkerDownload\nw=Workbook()\nw.active["A1"]=42\nw.save("check.xlsx")\npkWorkerDownload("check.xlsx")\nprint("file")','file');assert any(x['type']=='file' and x['name']=='check.xlsx' for x in events)
  # Real worker cancellation followed by another successful run.
  page.evaluate('''()=>{window.testStop=PKRuntime.request('run',{code:'while True: pass',lines:[],data:PK_DATA_PY},()=>{}).then(()=>false,e=>e.kind==='stopped');}''');page.wait_for_function('PKRuntime.busy()');page.evaluate('PKRuntime.cancel()');assert page.evaluate('window.testStop');run('print(42)','42')
  page.evaluate('showLesson("l2")');ta=page.locator('#sample-l2 textarea.code').first;ta.fill('print("storage test")');page.wait_for_timeout(700);page.reload(wait_until='domcontentloaded');assert page.locator('#sample-l2 textarea.code').first.input_value()=='print("storage test")'
  page.evaluate('showLesson("l7")');page.locator('#pk-b06-code').fill(page.evaluate('PKB06Bank.project.solution'));page.locator('#pk-b06-grade').click();page.wait_for_function('!PKB06.busy()',timeout=300000);assert '8/8' in page.locator('#pk-b06-grade-status').inner_text()
  page.reload(wait_until='domcontentloaded');page.evaluate('showLesson("l7")');assert '8/8' in page.locator('#pk-b06-grade-status').inner_text()
  page.evaluate('showLesson("q2")');page.locator('#pk-b07-code').fill(page.evaluate('PKB07Bank.project.solution'));page.locator('#pk-b07-grade').click();page.wait_for_function('!PKB07.busy()',timeout=300000);assert '8/8' in page.locator('#pk-b07-grade-status').inner_text()
  page.reload(wait_until='domcontentloaded');page.evaluate('showLesson("q2")');assert '8/8' in page.locator('#pk-b07-grade-status').inner_text()
  assert not errors,errors;print('PASS real Python + numpy/pandas/sqlite3/matplotlib/openpyxl/file/stop + HTTP origin persistence');b.close()
finally:server.shutdown()
