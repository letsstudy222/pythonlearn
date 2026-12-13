/* PythonLearn A04: classic worker; pinned Pyodide, no SharedArrayBuffer requirement. */
'use strict';
const CDN='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
let py=null, active=null, openpyxlReady=false;
const send=(type,extra={},transfer=[])=>{if(active) self.postMessage({id:active.id,type,...extra},transfer);};
const MPL=String.raw`
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as _pk_plt
import io as _pk_io, base64 as _pk_b64
from js import pkWorkerFigure as _pk_emit
def _pk_flush_figs():
    for n in _pk_plt.get_fignums():
        buf = _pk_io.BytesIO()
        _pk_plt.figure(n).savefig(buf, format='png', dpi=110, bbox_inches='tight')
        _pk_emit(_pk_b64.b64encode(buf.getvalue()).decode('ascii'))
    _pk_plt.close('all')
def _pk_show(*args, **kwargs):
    _pk_flush_figs()
_pk_plt.show = _pk_show
`;
function flush(){if(!active)return;for(const item of active.pending){send('output',item);}active.pending=[];active.pendingSize=0;active.last=Date.now();}
function output(stream,text){if(!active||!text)return;const n=Math.max(0,65536-active.chars);const part=text.slice(0,n);active.chars+=part.length;
 if(part){const prev=active.pending.at(-1);if(prev&&prev.stream===stream)prev.text+=part;else active.pending.push({stream,text:part});active.pendingSize+=part.length;}
 if(text.length>n&&!active.truncated){active.truncated=true;active.pending.push({stream:'stderr',text:'\n[Đã giới hạn kết quả hiển thị ở 65.536 ký tự.]\n'});}
 if(active.pendingSize>=2048||Date.now()-active.last>100||active.truncated&&active.pending.length)flush();}
function fileEvent(path){if(!active)throw new Error('Không có tác vụ đang chạy.');const name=String(path).split('/').pop();const size=py.FS.stat(String(path)).size;
 if(size>10*1024*1024||active.fileBytes+size>25*1024*1024||active.files>=12)throw new Error('Vượt giới hạn xuất file (10 MiB/file, 25 MiB và 12 file/lượt).');
 const bytes=Uint8Array.from(py.FS.readFile(String(path)));active.fileBytes+=bytes.length;active.files++;flush();send('file',{name,bytes},[bytes.buffer]);}
self.pkWorkerDownload=fileEvent;
self.pkWorkerFigure=b64=>{b64=String(b64);if(!active)return;if(active.figures>=8||b64.length>4*1024*1024||active.figureBytes+b64.length>12*1024*1024){if(!active.figWarn){active.figWarn=true;output('stderr','\n[Đã giới hạn số lượng hoặc dung lượng biểu đồ.]\n');}return;}active.figures++;active.figureBytes+=b64.length;flush();send('figure',{b64});};
async function init(data){if(py)return;send('phase',{phase:'loading',text:'Đang tải Python lần đầu…'});importScripts(CDN+'pyodide.js');const instance=await loadPyodide({indexURL:CDN,stdout:t=>output('stdout',String(t)+'\n'),stderr:t=>output('stderr',String(t)+'\n')});instance.FS.writeFile('/home/pyodide/pk_data.py',data);py=instance;}
// Only this explicitly supported pure-Python package is fetched from PyPI.
// Do not auto-install arbitrary imports from learner code (typosquatting/supply-chain risk).
async function ensureOptionalPackages(code){
 const usesOpenpyxl=/^\s*(?:from\s+openpyxl(?:\.|\s+import\b)|import\s+(?:[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?\s*,\s*)*openpyxl(?:\b|\.))/m.test(code);
 if(!usesOpenpyxl||openpyxlReady)return;
 send('phase',{phase:'packages',text:'Đang tải openpyxl từ PyPI lần đầu…'});
 let micropip=null;
 try{
  await py.loadPackage('micropip');
  micropip=py.pyimport('micropip');
  await micropip.install('openpyxl==3.1.5');
  await py.runPythonAsync('import openpyxl\nimport et_xmlfile');
  openpyxlReady=true;
 }catch(err){
  throw new Error('Không tải hoặc cài được openpyxl==3.1.5 từ PyPI. Kiểm tra kết nối Internet, DNS/CORS hoặc thử lại. Chi tiết: '+String(err?.message||err).slice(0,1400));
 }finally{try{micropip?.destroy();}catch(_){}}
}
self.onmessage=async e=>{
 const m=e.data;if(!m||active||!['run','preload','read'].includes(m.op))return;
 active={id:m.id,pending:[],pendingSize:0,chars:0,last:Date.now(),files:0,fileBytes:0,figures:0,figureBytes:0};
 let ns=null, result=null, usesMpl=false, decoders=null, error=null, stage='loading';
 try{
  await init(m.data);stage='setup';
  // Exact byte-stream decoding preserves print(end=...), Unicode and trace output.
  decoders={stdout:new TextDecoder(),stderr:new TextDecoder()};
  for(const [stream,method] of [['stdout','setStdout'],['stderr','setStderr']])py[method]({write(bytes){output(stream,decoders[stream].decode(bytes,{stream:true}));return bytes.length;}});
  let i=0;const lines=Array.isArray(m.lines)?m.lines:[];py.setStdin({stdin:()=>i<lines.length?lines[i++]:undefined});
  if(m.op==='read'){stage='file';send('phase',{phase:'running',text:'Đang đọc file…'});fileEvent(m.path);}
  else if(m.op==='preload'){stage='packages';send('phase',{phase:'packages',text:'Đang tải pandas và matplotlib…'});await py.loadPackage(['pandas','matplotlib']);}
  else {
   const code=String(m.code);stage='packages';send('phase',{phase:'packages',text:'Đang kiểm tra thư viện…'});
   await ensureOptionalPackages(code);
   if(/\b(?:import|from)\b/.test(code)){
    // A syntax error belongs to Python execution; package/network errors must stay distinct.
    try{await py.loadPackagesFromImports(code);}catch(err){
     const detail=String(err?.message||err);
     if(!/(?:\bSyntaxError\b|\bIndentationError\b|invalid syntax|unexpected EOF while parsing|unterminated string)/i.test(detail))
      throw new Error('Không tải được thư viện Python. Kiểm tra tên thư viện, khả năng tương thích với Pyodide và kết nối mạng/CDN. Chi tiết: '+detail.slice(0,1800));
    }
   }
   if(/\bpk_data\b/.test(code))await py.loadPackage(['pandas']);
   usesMpl=/matplotlib|\bplt\b|\.plot\(/.test(code);
   if(usesMpl){await py.loadPackage(['matplotlib']);stage='setup';await py.runPythonAsync(MPL);}
   ns=py.runPython("dict(__name__='__main__', __file__='<exec>')");
   stage='execute';send('phase',{phase:'running',text:'Đang thực thi Python…'});
   result=await py.runPythonAsync(code,{globals:ns});
   if(usesMpl){stage='plot';await py.runPythonAsync('_pk_flush_figs()');}
  }
 }catch(err){error=String(err?.message||err).slice(0,40000);}
 finally{
  try{if(py&&decoders){py.runPython('import sys; sys.stdout.flush(); sys.stderr.flush()');for(const [stream,d] of Object.entries(decoders))output(stream,d.decode());}}catch(_){}
  try{if(usesMpl&&py)py.runPython('_pk_plt.close("all")');}catch(_){}
  try{if(result&&typeof result.destroy==='function')result.destroy();}catch(_){}
  try{ns?.destroy();}catch(_){}
  flush();send(error===null?'done':'error',error===null?{}:{message:error,stage});active=null;
 }
};
