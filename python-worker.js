/* PythonLearn A04: classic worker; pinned Pyodide, no SharedArrayBuffer requirement. */
'use strict';
const CDN='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
let py=null, active=null, openpyxlReady=false;
const pendingInputs=new Map();let inputSequence=0;
self.pkRequestInput=promptText=>new Promise(resolve=>{
 if(!active){resolve(null);return;}
 const inputId=++inputSequence;pendingInputs.set(inputId,resolve);
 send('input',{inputId,prompt:String(promptText??'')});
});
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
const INTERACTIVE_INPUT_HELPER = String.raw`
import ast as _pk_ast
from js import pkRequestInput as _pk_request_input

class _PKInputCancelled(Exception):
    pass

async def _pk_input_bridge_79(*args, **kwargs):
    if kwargs or len(args) > 1:
        raise TypeError("input() chỉ nhận tối đa một đối số prompt")
    prompt_text = args[0] if args else ""
    answer = await _pk_request_input(str(prompt_text))
    if answer is None:
        raise _PKInputCancelled("Người học đã hủy nhập dữ liệu")
    return str(answer)

class _PKFunctionCollector(_pk_ast.NodeVisitor):
    def __init__(self):
        self.functions = []
    def visit_FunctionDef(self, node):
        self.functions.append(node)
        self.generic_visit(node)
    def visit_AsyncFunctionDef(self, node):
        self.functions.append(node)
        self.generic_visit(node)

class _PKBodyScan(_pk_ast.NodeVisitor):
    def __init__(self):
        self.has_input = False
        self.calls = set()
        self.has_yield = False
    def visit_FunctionDef(self, node):
        return
    def visit_AsyncFunctionDef(self, node):
        return
    def visit_ClassDef(self, node):
        return
    def visit_Lambda(self, node):
        return
    def visit_Call(self, node):
        if isinstance(node.func, _pk_ast.Name) and node.func.id == "input":
            self.has_input = True
        if isinstance(node.func, _pk_ast.Name):
            self.calls.add(node.func.id)
        elif isinstance(node.func, _pk_ast.Attribute):
            self.calls.add(node.func.attr)
        self.generic_visit(node)
    def visit_Yield(self, node):
        self.has_yield = True
        self.generic_visit(node)
    def visit_YieldFrom(self, node):
        self.has_yield = True
        self.generic_visit(node)

def _pk_contains_input(node):
    return any(isinstance(x, _pk_ast.Call) and isinstance(x.func, _pk_ast.Name) and x.func.id == "input" for x in _pk_ast.walk(node))

class _PKInputContextCheck(_pk_ast.NodeVisitor):
    def visit_GeneratorExp(self, node):
        if _pk_contains_input(node):
            raise SyntaxError("Không dùng input() trong generator expression. Hãy dùng list comprehension hoặc vòng lặp for.")
        self.generic_visit(node)
    def visit_Lambda(self, node):
        if _pk_contains_input(node.body):
            raise SyntaxError("Không dùng input() bên trong lambda. Hãy viết một hàm def thông thường.")
        self.generic_visit(node)
    def visit_FunctionDef(self, node):
        expressions = list(node.decorator_list) + list(node.args.defaults) + [x for x in node.args.kw_defaults if x is not None]
        expressions += [a.annotation for a in list(node.args.posonlyargs) + list(node.args.args) + list(node.args.kwonlyargs) if a.annotation is not None]
        if node.args.vararg and node.args.vararg.annotation is not None:
            expressions.append(node.args.vararg.annotation)
        if node.args.kwarg and node.args.kwarg.annotation is not None:
            expressions.append(node.args.kwarg.annotation)
        if node.returns is not None:
            expressions.append(node.returns)
        if any(_pk_contains_input(x) for x in expressions):
            raise SyntaxError("Đặt input() bên trong thân hàm, không đặt trong tham số mặc định, decorator hoặc kiểu chú thích.")
        for stmt in node.body:
            self.visit(stmt)
    def visit_AsyncFunctionDef(self, node):
        self.visit_FunctionDef(node)
    def visit_ClassDef(self, node):
        expressions = list(node.decorator_list) + list(node.bases) + [kw.value for kw in node.keywords]
        if any(_pk_contains_input(x) for x in expressions):
            raise SyntaxError("Không dùng input() trong phần khai báo class hoặc decorator.")
        for stmt in node.body:
            if isinstance(stmt, (_pk_ast.FunctionDef, _pk_ast.AsyncFunctionDef, _pk_ast.ClassDef)):
                self.visit(stmt)
            elif _pk_contains_input(stmt):
                raise SyntaxError("Không dùng input() trực tiếp trong thân class. Hãy chuyển vào một phương thức.")

class _PKAsyncReferenceCheck(_pk_ast.NodeVisitor):
    def __init__(self, async_names):
        self.async_names = async_names
    def visit_Call(self, node):
        target = node.func.id if isinstance(node.func, _pk_ast.Name) else node.func.attr if isinstance(node.func, _pk_ast.Attribute) else None
        if target in self.async_names:
            for arg in node.args:
                self.visit(arg)
            for kw in node.keywords:
                self.visit(kw.value)
            return
        self.generic_visit(node)
    def visit_Name(self, node):
        if node.id in self.async_names:
            raise SyntaxError("Hàm có input() cần được gọi trực tiếp; không gán hàm vào biến hoặc truyền làm callback.")
    def visit_Attribute(self, node):
        if node.attr in self.async_names:
            raise SyntaxError("Phương thức có input() cần được gọi trực tiếp; không lấy phương thức làm callback/alias.")
        self.generic_visit(node)

class _PKInteractiveTransform(_pk_ast.NodeTransformer):
    def __init__(self, async_names):
        self.async_names = async_names
        self.inside_await = 0
    def visit_Await(self, node):
        if isinstance(node.value, _pk_ast.Call) and isinstance(node.value.func, _pk_ast.Name) and node.value.func.id == "input":
            raise SyntaxError("Không viết await input(); chỉ cần viết input() như Python thông thường.")
        self.inside_await += 1
        node.value = self.visit(node.value)
        self.inside_await -= 1
        return node
    def visit_Call(self, node):
        node = self.generic_visit(node)
        if isinstance(node.func, _pk_ast.Name) and node.func.id == "input":
            call = _pk_ast.Call(func=_pk_ast.Name(id="_pk_input_bridge_79", ctx=_pk_ast.Load()), args=node.args, keywords=node.keywords)
            return _pk_ast.copy_location(_pk_ast.Await(value=call), node)
        target = node.func.id if isinstance(node.func, _pk_ast.Name) else node.func.attr if isinstance(node.func, _pk_ast.Attribute) else None
        if target in self.async_names and not self.inside_await:
            return _pk_ast.copy_location(_pk_ast.Await(value=node), node)
        return node
    def visit_FunctionDef(self, node):
        node = self.generic_visit(node)
        if node.name in self.async_names:
            converted = _pk_ast.AsyncFunctionDef(name=node.name, args=node.args, body=node.body, decorator_list=node.decorator_list, returns=node.returns, type_comment=getattr(node, "type_comment", None), type_params=getattr(node, "type_params", []))
            return _pk_ast.copy_location(converted, node)
        return node
    def visit_AsyncFunctionDef(self, node):
        return self.generic_visit(node)

async def _pk_execute_interactive(source, namespace):
    tree = _pk_ast.parse(str(source), filename="<exec>", mode="exec")
    _PKInputContextCheck().visit(tree)
    collector = _PKFunctionCollector()
    collector.visit(tree)
    functions = collector.functions
    async_names = set()
    for fn in functions:
        scan = _PKBodyScan()
        scan.visit(_pk_ast.Module(body=fn.body, type_ignores=[]))
        if scan.has_input:
            async_names.add(fn.name)
    changed = True
    while changed:
        changed = False
        for fn in functions:
            if fn.name in async_names:
                continue
            scan = _PKBodyScan()
            scan.visit(_pk_ast.Module(body=fn.body, type_ignores=[]))
            if scan.calls & async_names:
                async_names.add(fn.name)
                changed = True
    for fn in functions:
        if fn.name in async_names:
            if fn.name.startswith("__") and fn.name.endswith("__"):
                raise SyntaxError("Không dùng input() trong phương thức đặc biệt như __init__ hoặc __str__. Hãy tạo một phương thức thông thường để hỏi dữ liệu.")
            scan = _PKBodyScan()
            scan.visit(_pk_ast.Module(body=fn.body, type_ignores=[]))
            if scan.has_yield:
                raise SyntaxError("Hàm generator có input() chưa được hỗ trợ. Hãy dùng vòng lặp thông thường.")
    _PKAsyncReferenceCheck(async_names).visit(tree)
    transformed = _PKInteractiveTransform(async_names).visit(tree)
    _pk_ast.fix_missing_locations(transformed)
    namespace["_pk_input_bridge_79"] = _pk_input_bridge_79
    code_object = compile(transformed, "<exec>", "exec", flags=_pk_ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    result = eval(code_object, namespace)
    if result is not None:
        await result
`;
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
  // In preset-stdin mode, input() consumes supplied lines without echoing its prompt.
  py.runPython(`import builtins as _pk_builtins\nif not hasattr(_pk_builtins, '_pk_original_input'):\n    _pk_builtins._pk_original_input = _pk_builtins.input\ndef _pk_silent_input(*args, **kwargs):\n    return _pk_builtins._pk_original_input()\n_pk_builtins.input = _pk_silent_input`);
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
   if(m.interactive){
    await py.runPythonAsync(INTERACTIVE_INPUT_HELPER);
    py.globals.set('_pk_exec_source',code);py.globals.set('_pk_exec_ns',ns);
    try{await py.runPythonAsync('await _pk_execute_interactive(_pk_exec_source, _pk_exec_ns)');}
    finally{py.globals.set('_pk_exec_source',null);py.globals.set('_pk_exec_ns',null);}
   }else result=await py.runPythonAsync(code,{globals:ns});
   if(usesMpl){stage='plot';await py.runPythonAsync('_pk_flush_figs()');}
  }
 }catch(err){
  const detail=String(err?.message||err);
  if(detail.includes('_PKInputCancelled')){stage='input-cancelled';error=null;}
  else error=detail.slice(0,40000);
 }
 finally{
  try{if(py&&decoders){py.runPython('import sys; sys.stdout.flush(); sys.stderr.flush()');for(const [stream,d] of Object.entries(decoders))output(stream,d.decode());}}catch(_){}
  try{if(usesMpl&&py)py.runPython('_pk_plt.close("all")');}catch(_){}
  try{if(result&&typeof result.destroy==='function')result.destroy();}catch(_){}
  try{ns?.destroy();}catch(_){}
  flush();
  for(const resolve of pendingInputs.values()){try{resolve(null);}catch(_){}}
  pendingInputs.clear();
  if(stage==='input-cancelled')send('cancelled',{message:'Bạn đã hủy nhập dữ liệu.'});
  else send(error===null?'done':'error',error===null?{}:{message:error,stage});
  active=null;
 }
};
// Input responses arrive while runPythonAsync is awaiting a JavaScript Promise.
const pkOriginalOnMessage=self.onmessage;
self.onmessage=async e=>{
 const m=e.data;
 if(m?.op==='inputResponse'){
  if(active&&m.id===active.id){const resolve=pendingInputs.get(m.inputId);if(resolve){pendingInputs.delete(m.inputId);resolve(m.value===null?null:String(m.value));}}
  return;
 }
 return pkOriginalOnMessage(e);
};
