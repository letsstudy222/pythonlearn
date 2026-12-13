
/* ================= Điều hướng bài học ================= */
const LESSONS = PKContent.ids();
const PK_PATHS = [["l0", "dx0", "l1", "l2", "l3", "l4", "l5", "p1", "q1", "l6", "l7", "l8", "l9", "l10", "p2", "q2", "l17", "l18", "l11", "m3", "m1", "l12", "l13", "l14", "m2", "l15", "m4", "p3", "q3", "l16", "m5", "qm", "l19", "l21", "d1", "d4", "d2", "d5", "d3", "qd", "s1", "s2", "s3", "s4", "s5", "s6", "l22", "api1", "api2", "api3", "api4", "ai1", "ai2", "ai3", "ai4", "ai5", "ai6", "ai7", "ai8", "ai9", "ai10", "ai11", "ai12", "ai13", "ai14", "ai15", "prod1", "prod2", "prod3", "prod4"], ["l20", "p4", "q4"], ["s7", "s8", "s9", "s10", "s11", "ps", "qs"], ["d6", "d7", "d8", "d9", "d10"], ["e1", "e2", "e3", "e4", "e5", "e6"], ["g0", "g1", "g2", "g3"], ["x1", "x2", "x3", "b1", "b2", "b3", "qx"], ["v1"]];
const pkPathFor=id=>PK_PATHS.find(p=>p.includes(id))||PK_PATHS[0];
let current = "l0";

// Explicit diagnostic iframe only: never read or write learner progress.
const PK_A04_QA = window.parent !== window && new URLSearchParams(location.search).get('qa-a04') === '1';
// Dedicated QA keys: never fall through to learner keys, even on malformed QA URLs.
const PK_A05_QA = new URLSearchParams(location.search).has('qa-storage');
const PK_A05_TOKEN = new URLSearchParams(location.search).get('qa-storage') || '';
const PK_A05_PREFIX = window.parent !== window && PK_A05_QA && /^[a-f0-9]{32}$/.test(PK_A05_TOKEN) ? 'pk_qa_storage_'+PK_A05_TOKEN+':' : null;

const store = (() => {           // localStorage an toàn (fallback bộ nhớ tạm)
  const mem = Object.create(null);
  const temporary=()=>({persistent:false,writeProbeOK:false,get:k=>mem[k]??null,set:(k,v)=>{mem[k]=v;},remove:k=>{delete mem[k];}});
  if(PK_A04_QA || (PK_A05_QA&&!PK_A05_PREFIX) || document.body.classList.contains('pk-content-broken') || window.pkBoot?.issues.length) return temporary();
  const prefix=PK_A05_PREFIX||"", probe=prefix+"pythonlearn_probe_"+Math.random().toString(36).slice(2);
  let storage;
  try{storage=localStorage;storage.getItem(probe);}catch(e){return temporary();}
  // Full/read-only storage can still contain useful work. Do not hide it by switching to empty RAM.
  let writeProbeOK=true;
  try{storage.setItem(probe,"1");storage.removeItem(probe);}catch(e){writeProbeOK=false;}
  return {persistent:true,writeProbeOK,get:k=>storage.getItem(prefix+k),set:(k,v)=>storage.setItem(prefix+k,v),remove:k=>storage.removeItem(prefix+k)};
})();

function showLesson(id, push=true){
  if(!LESSONS.includes(id)) id = "l0";
  current = id;
  document.querySelectorAll(".lesson").forEach(s => s.classList.toggle("show", s.id===id));
  document.querySelectorAll(".lesson-link").forEach(b => b.classList.toggle("active", b.dataset.goto===id));
  const path = pkPathFor(id), i = path.indexOf(id);
  const prev = document.getElementById("btnPrev"), next = document.getElementById("btnNext");
  prev.disabled = i===0;
  next.disabled = i===path.length-1;
  next.textContent = i===path.length-1 ? "Đã đến cuối nhóm hiện có" : "Bài tiếp theo →";
  openTrackFor(id);
  if(push) history.replaceState(null,"","#"+id);
  window.scrollTo({top:0, behavior:"auto"});
  const menuWasOpen=sidebar.classList.contains("open");
  closeMenu(false);
  window.pkStudyUI?.refresh();
  if(menuWasOpen)document.getElementById("study-heading").focus({preventScroll:true});
}
/* Thu gọn / mở rộng 3 khối lớn của sidebar */
const tracks = [...document.querySelectorAll(".navtrack")];
function trackElems(t){
  const els = []; let n = t.nextElementSibling;
  while(n && !n.classList.contains("navtrack")){ els.push(n); n = n.nextElementSibling; }
  return els;
}
function setTrack(t, open){
  t.classList.toggle("closed", !open);
  t.setAttribute("aria-expanded", String(open));
  trackElems(t).forEach(e => e.classList.toggle("nav-hide", !open));
}
tracks.forEach(t => t.addEventListener("click", () => setTrack(t, t.classList.contains("closed"))));
function openTrackFor(id){
  tracks.forEach(t => {
    if(trackElems(t).some(e => e.dataset && e.dataset.goto === id)) setTrack(t, true);
  });
}

document.querySelectorAll(".lesson-link").forEach(b => b.addEventListener("click", ()=>showLesson(b.dataset.goto)));
document.getElementById("btnPrev").addEventListener("click", ()=>showLesson(pkPathFor(current)[Math.max(0,pkPathFor(current).indexOf(current)-1)]));
document.getElementById("btnNext").addEventListener("click", ()=>showLesson(pkPathFor(current)[Math.min(pkPathFor(current).length-1,pkPathFor(current).indexOf(current)+1)]));

/* Đánh dấu hoàn thành */
function markDone(lessonId){
  if(!lessonId) return;
  try { store.set("done_"+lessonId, "1"); } catch(e) { pkStorageWarning("Không lưu được dấu hoạt động. Hãy sao lưu code trước khi đóng trang."); return; }
  refreshTicks();
}
function refreshTicks(){
  document.querySelectorAll(".lesson-link").forEach(b => {
    b.classList.toggle("done", store.get("done_"+b.dataset.goto)==="1");
  });
  window.pkStudyUI?.refreshActivity();
}
refreshTicks();

/* E17b: accessible overlays; keep one active overlay and preserve prior inert states. */
const sidebar = document.getElementById("sidebar"), scrim = document.getElementById("scrim");
const pkMobile=matchMedia('(max-width:900px)');
let pkModal=null;
const pkFocusable=panel=>[...panel.querySelectorAll('button,input,textarea,select,a[href],summary,[tabindex]')].filter(e=>e.tabIndex>=0&&!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('[inert]'));
function pkOpenOverlay(panel,opener,close,focus){
  if(pkModal)return false;
  const saved=new Map();
  const inertOutside=node=>{for(const child of node.children){if(child===panel||child===scrim||child.id==='tgScrim'||['SCRIPT','STYLE','LINK'].includes(child.tagName))continue;if(child.contains(panel))inertOutside(child);else{saved.set(child,child.inert);child.inert=true;}}};
  inertOutside(document.body);panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.removeAttribute('aria-hidden');panel.inert=false;
  pkModal={panel,opener,close,saved};document.body.classList.add('pk-modal-open');focus?.focus({preventScroll:true});return true;
}
function pkCloseOverlay(panel,restore=true){
  if(pkModal?.panel!==panel)return;
  const {saved,opener}=pkModal;pkModal=null;for(const [node,prior] of saved)node.inert=prior;
  panel.removeAttribute('aria-modal');document.body.classList.remove('pk-modal-open');
  if(restore){const target=opener?.isConnected&&opener.getClientRects().length&&!opener.inert?opener:document.getElementById('study-heading');target.focus({preventScroll:true});}
}
document.addEventListener('keydown',e=>{
  if(!pkModal)return;
  if(e.key==='Escape'){e.preventDefault();pkModal.close();return;}
  if(e.key!=='Tab')return;const items=pkFocusable(pkModal.panel),first=items[0],last=items.at(-1),active=document.activeElement;
  if(!first){e.preventDefault();return;}
  if(!pkModal.panel.contains(active)||(e.shiftKey&&active===first)||(!e.shiftKey&&active===last)){e.preventDefault();(e.shiftKey?last:first).focus();}
});
function syncMenu(){
  if(pkModal&&pkModal.panel!==sidebar)return;
  if(!pkMobile.matches&&sidebar.classList.contains('open')){closeMenu(false);document.getElementById('study-heading').focus({preventScroll:true});}
  if(!pkModal||pkModal.panel!==sidebar){sidebar.inert=pkMobile.matches;sidebar.removeAttribute('role');sidebar.toggleAttribute('aria-hidden',pkMobile.matches);if(pkMobile.matches)sidebar.setAttribute('aria-hidden','true');}
}
document.getElementById('menuBtn').addEventListener('click',()=>{
  if(!pkMobile.matches||pkModal)return;sidebar.classList.add('open');scrim.classList.add('show');document.getElementById('menuBtn').setAttribute('aria-expanded','true');pkOpenOverlay(sidebar,document.getElementById('menuBtn'),closeMenu,document.getElementById('pk-search'));
});
function closeMenu(restore=true){
  if(pkModal?.panel===sidebar)pkCloseOverlay(sidebar,restore!==false);
  sidebar.classList.remove('open');scrim.classList.remove('show');document.getElementById('menuBtn').setAttribute('aria-expanded','false');
  if(!pkModal||pkModal.panel!==document.getElementById('tgPanel'))syncMenu();
}
scrim.addEventListener('click',()=>closeMenu());document.getElementById('pk-menu-close').addEventListener('click',()=>closeMenu());pkMobile.addEventListener('change',syncMenu);syncMenu();

/* ================= Pyodide (Python trong trình duyệt) ================= */
const statusEl = document.getElementById("pystatus"), statusText = document.getElementById("pystatusText");
/* Python lives in a Worker; SQL keeps its independent status and engine. */

/* ===== pk_data: thư viện nạp dữ liệu thật (World Bank, SSB) cho các bài G0–G3 ===== */
const PK_DATA_PY = `"""
pk_data — thư viện nạp dữ liệu thật cho PyKhởiĐầu (World Bank, SSB Na Uy).
Chạy được cả trên trình duyệt (Pyodide) lẫn máy thật (cần pip install requests).
Mọi hàm trả về DataFrame dạng DÀI và có dữ liệu dự phòng khi API không truy cập được.
"""
import json, io

_FALLBACK_WB = {
    "NY.GDP.PCAP.CD": {   # GDP/người, USD hiện hành (xấp xỉ)
        "VNM": [1684,1953,2190,2370,2560,2582,2720,2958,3202,3398,3586,3694,4164,4347],
        "NOR": [87694,100600,101524,102913,97019,74356,70461,75497,82268,75720,67390,89154,106149,87962],
        "DNK": [58041,61754,58507,61191,62549,53255,54664,57610,61597,59593,61063,68008,67790,68454],
        "FIN": [46460,51082,47710,49878,50327,42802,43814,46412,50013,48712,49170,53655,50537,52926],
        "SWE": [52869,60755,58038,61127,60020,51545,51965,53792,54589,51939,52838,61029,56424,55521],
    },
    "NY.GDP.MKTP.KD.ZG": {   # tăng trưởng GDP thực, % (xấp xỉ)
        "VNM": [6.4,6.4,5.5,5.6,6.4,7.0,6.7,6.9,7.5,7.4,2.9,2.6,8.0,5.0],
        "NOR": [0.7,1.0,2.7,1.0,2.0,1.9,1.1,2.5,0.8,1.1,-1.3,3.9,3.0,0.5],
        "DNK": [1.9,1.3,0.2,0.9,1.6,2.3,3.2,2.8,2.0,1.5,-2.4,6.8,2.7,1.9],
        "FIN": [3.2,2.5,-1.4,-0.9,-0.4,0.5,2.8,3.2,1.1,1.2,-2.4,2.8,1.3,-1.0],
        "SWE": [6.0,3.2,-0.6,1.2,2.7,4.5,2.1,2.6,2.0,2.0,-2.2,6.1,2.7,-0.2],
    },
    "SL.UEM.TOTL.ZS": {   # thất nghiệp, % lực lượng lao động (ILO, xấp xỉ)
        "VNM": [1.1,1.0,1.0,1.3,1.3,1.9,1.9,1.9,1.2,2.0,2.4,2.2,1.5,1.6],
        "NOR": [3.6,3.3,3.2,3.5,3.5,4.4,4.7,4.2,3.8,3.7,4.6,4.4,3.2,3.6],
        "DNK": [7.5,7.6,7.5,7.0,6.6,6.2,6.2,5.8,5.1,5.0,5.6,5.1,4.5,5.1],
        "FIN": [8.4,7.8,7.7,8.2,8.7,9.4,8.8,8.6,7.4,6.7,7.8,7.7,6.8,7.2],
        "SWE": [8.6,7.8,8.0,8.0,7.9,7.4,7.0,6.7,6.4,6.8,8.3,8.8,7.5,7.7],
    },
}
_FALLBACK_YEARS = list(range(2010, 2024))
_TEN_NUOC = {"VNM": "Viet Nam", "NOR": "Norway", "DNK": "Denmark", "FIN": "Finland", "SWE": "Sweden",
             "ISL": "Iceland", "THA": "Thailand", "IDN": "Indonesia", "CHN": "China", "USA": "United States"}
INDICATORS = {
    "NY.GDP.PCAP.CD": "GDP per capita (current US$)",
    "NY.GDP.MKTP.KD.ZG": "GDP growth (annual %)",
    "SL.UEM.TOTL.ZS": "Unemployment, total (% of labor force)",
    "FP.CPI.TOTL.ZG": "Inflation, consumer prices (annual %)",
    "SP.POP.TOTL": "Population, total",
    "NE.EXP.GNFS.ZS": "Exports of goods and services (% of GDP)",
    "SE.XPD.TOTL.GD.ZS": "Government expenditure on education (% of GDP)",
}

_FALLBACK_SSB = {
    "03013": """year;cpi_2015_100
2010;92.1
2011;93.3
2012;93.9
2013;95.9
2014;97.9
2015;100.0
2016;103.6
2017;105.5
2018;108.4
2019;110.8
2020;112.2
2021;116.1
2022;122.8
2023;129.5
""",
    "07459": """fylke;population_2023
Oslo;709037
Viken;1310215
Innlandet;375036
Vestfold og Telemark;428092
Agder;316500
Rogaland;497103
Vestland;649540
Møre og Romsdal;270139
Trøndelag;482470
Nordland;243005
Troms og Finnmark;244000
""",
}

_last_source = None

def _in_browser():
    try:
        import pyodide  # noqa
        return True
    except Exception:
        return False

def _get_text(url):
    if _in_browser():
        from pyodide.http import open_url
        return open_url(url).read()
    import requests
    r = requests.get(url, timeout=30); r.raise_for_status()
    return r.text

def nguon():
    """Cho biết lần gọi gần nhất lấy dữ liệu từ đâu: 'API' hay 'dự phòng'."""
    return _last_source

def world_bank(indicator="NY.GDP.PCAP.CD", countries=("VNM", "NOR", "DNK", "FIN", "SWE"),
               start=2010, end=2023, fallback=True):
    """Tải chỉ số World Bank → DataFrame dài: country, iso3, year, value.
    indicator: mã chỉ số (xem pk_data.INDICATORS). countries: mã ISO3."""
    import pandas as pd
    global _last_source
    codes = ";".join(countries)
    url = (f"https://api.worldbank.org/v2/country/{codes}/indicator/{indicator}"
           f"?format=json&date={start}:{end}&per_page=2000")
    try:
        data = json.loads(_get_text(url))
        rows = data[1] or []
        df = pd.DataFrame({
            "country": [r["country"]["value"] for r in rows],
            "iso3":    [r["countryiso3code"] for r in rows],
            "year":    [int(r["date"]) for r in rows],
            "value":   [r["value"] for r in rows],
        })
        _last_source = "API"
    except Exception as e:
        if not fallback or indicator not in _FALLBACK_WB:
            raise RuntimeError(f"Không tải được World Bank API ({e}) và không có dữ liệu dự phòng cho {indicator}")
        rows = []
        for iso in countries:
            vals = _FALLBACK_WB[indicator].get(iso)
            if vals is None:
                continue
            for y, v in zip(_FALLBACK_YEARS, vals):
                if start <= y <= end:
                    rows.append({"country": _TEN_NUOC.get(iso, iso), "iso3": iso, "year": y, "value": v})
        df = pd.DataFrame(rows)
        _last_source = "dự phòng (xấp xỉ, 2010–2023)"
        print(f"[pk_data] Không truy cập được API World Bank → dùng dữ liệu dự phòng xấp xỉ. Lý do: {type(e).__name__}")
    df = df.dropna(subset=["value"]).sort_values(["iso3", "year"]).reset_index(drop=True)
    df["indicator"] = indicator
    return df

async def ssb(table_id, query=None, fallback=True):
    """Tải bảng từ SSB (Statistisk sentralbyrå, Na Uy) → DataFrame.
    Trên trình duyệt phải gọi bằng:  df = await pk_data.ssb("03013", query)
    query: dict theo chuẩn PxWeb API; None = lấy toàn bộ bảng (có thể rất lớn)."""
    import pandas as pd
    global _last_source
    url = f"https://data.ssb.no/api/v0/en/table/{table_id}"
    body = {"query": query or [], "response": {"format": "csv3"}}
    try:
        if _in_browser():
            from pyodide.http import pyfetch
            resp = await pyfetch(url, method="POST", body=json.dumps(body),
                                 headers={"Content-Type": "application/json"})
            if resp.status != 200:
                raise RuntimeError(f"HTTP {resp.status}")
            text = await resp.string()
        else:
            import requests
            r = requests.post(url, json=body, timeout=60); r.raise_for_status()
            text = r.text
        df = pd.read_csv(io.StringIO(text), sep=";")
        _last_source = "API"
        return df
    except Exception as e:
        if not fallback or table_id not in _FALLBACK_SSB:
            raise RuntimeError(f"Không tải được SSB API ({e}) và không có dữ liệu dự phòng cho bảng {table_id}")
        _last_source = "dự phòng (xấp xỉ)"
        print(f"[pk_data] Không truy cập được API SSB → dùng dữ liệu dự phòng xấp xỉ. Lý do: {type(e).__name__}")
        return pd.read_csv(io.StringIO(_FALLBACK_SSB[table_id]), sep=";")

def kiem_tra():
    """Kiểm tra nhanh có gọi được API World Bank không."""
    try:
        t = _get_text("https://api.worldbank.org/v2/country/VNM/indicator/SP.POP.TOTL?format=json&date=2023&per_page=1")
        print("World Bank API: OK —", json.loads(t)[1][0]["value"], "dân số Việt Nam 2023")
    except Exception as e:
        print("World Bank API: KHÔNG truy cập được —", type(e).__name__, "→ các hàm sẽ dùng dữ liệu dự phòng")


def tai_xuong(path):
    """Tải một file từ hệ thống file của trang về máy (chỉ hoạt động trên trình duyệt).
    Ví dụ: pk_data.tai_xuong("bao_cao.xlsx")"""
    if not _in_browser():
        print(f"Trên máy thật file đã nằm ở thư mục hiện tại: {path}")
        return
    from js import pkWorkerDownload
    pkWorkerDownload(str(path))
    print(f"[pk_data] File đã tạo: {path}. Bấm liên kết tải file trong kết quả.")
`;

/* ===== A04: common Python runtime, output, file links, stdin ===== */
const pkOutputURLs=new WeakMap();
function pkClearOutput(out){for(const url of pkOutputURLs.get(out)||[])URL.revokeObjectURL(url);pkOutputURLs.delete(out);out.replaceChildren();}
function pkFileLink(out,m){
  const a=document.createElement('a');a.className='pk-output-file';a.textContent='Tải '+m.name;a.download=m.name;
  const urls=pkOutputURLs.get(out)||[];if(urls.length>=12){out.append('\n[Đã đạt giới hạn file hiển thị. Tải các file hiện tại trước khi chạy lại.]\n');return;}
  a.href=URL.createObjectURL(new Blob([m.bytes],{type:'application/octet-stream'}));urls.push(a.href);pkOutputURLs.set(out,urls);out.append(a);
}
function pkOutputEvent(out,m){
  if(m.type==='output'){
    if(m.stream==='stderr'){const e=document.createElement('span');e.className='err';e.textContent=m.text;out.append(e);}else out.append(m.text);
  }else if(m.type==='figure'){const img=document.createElement('img');img.className='pkfig';img.alt='Biểu đồ từ Python';img.src='data:image/png;base64,'+m.b64;out.append(img);}
  else if(m.type==='file')pkFileLink(out,m);
}
function pkInputPanel(parent,before,label,code=''){
 const d=document.createElement('details');d.className='pk-input';d.open=/\binput\s*\(/.test(code);
 const summary=document.createElement('summary');summary.textContent='Dữ liệu cho input() (nếu cần)';
 const help=document.createElement('p');help.textContent='Nhập mỗi câu trả lời trên một dòng, theo đúng thứ tự chương trình hỏi. Ví dụ: Lan rồi xuống dòng 3. Ô trống = không cung cấp dữ liệu; nếu cần một dòng rỗng, dùng tùy chọn dưới. Không nhập mật khẩu hoặc thông tin nhạy cảm.';
 const ta=document.createElement('textarea');ta.rows=2;ta.spellcheck=false;ta.setAttribute('aria-label','Dữ liệu input cho '+label);ta.placeholder='Lan\n3';
 const l=document.createElement('label'),blank=document.createElement('input');blank.type='checkbox';l.append(blank,' Gửi một dòng rỗng khi ô trên trống');d.append(summary,help,ta,l);parent.insertBefore(d,before);
 return {panel:d,read:()=>ta.value!==''?ta.value.split(/\r?\n/):blank.checked?['']:[]};
}
const pkInputs=new WeakMap();
let pkActiveRunner=null;
function pkRuntimeNote(out,text,cls='sysmsg'){const e=document.createElement('div');e.className='pk-runtime-note '+cls;e.textContent=text;out.append(e);return e;}
function pkExplainRunError(out,err){
  const msg=String(err.message||err);pkRuntimeNote(out,'Lỗi / thông báo:\n'+msg,'err');
  if(err.kind==='package'){
    pkRuntimeNote(out,'Lỗi tải thư viện, chưa phải lỗi cú pháp Python. openpyxl được tải từ PyPI khi cần (lần đầu cần Internet); kiểm tra kết nối PyPI/CDN. Các gói khác cần có bản tương thích Pyodide.','sysmsg');
  }else if(err.kind==='file'){
    pkRuntimeNote(out,'Không đọc được file trong môi trường Python hiện tại. Kiểm tra tên, đường dẫn và xem file còn trong phiên chạy hay không.','sysmsg');
  }else if(err.kind==='python'){
    const lines=[...msg.matchAll(/File "<exec>", line (\d+)/g)];if(lines.length)pkRuntimeNote(out,'Kiểm tra dòng '+lines.at(-1)[1]+' trong code bạn vừa chạy.');
    if(/EOFError/.test(msg))pkRuntimeNote(out,'Chương trình đã đọc hết dữ liệu. Mở “Dữ liệu cho input()”, nhập đủ câu trả lời theo từng dòng rồi chạy lại.');
    if(/ModuleNotFoundError|No module named/.test(msg))pkRuntimeNote(out,'Không tìm thấy thư viện. Pyodide không hỗ trợ mọi gói Python; thử kiểm tra tên gói hoặc chạy trên Python cài đặt trong máy.','sysmsg');
    if(typeof window.tgShowError==='function'){const hb=document.createElement('button');hb.type='button';hb.className='errhelp';hb.textContent='Giải thích lỗi này';hb.addEventListener('click',()=>window.tgShowError(msg,hb));out.append(hb);}
  }
}
let pkDownloadQueue=Promise.resolve();
window.pkDownloadFromPy=function(path){
  const lesson=document.getElementById(current);let tray=lesson.querySelector('.pk-download-tray');
  if(!tray){tray=document.createElement('div');tray.className='pk-download-tray';tray.setAttribute('role','region');tray.setAttribute('aria-label','File từ Python');lesson.append(tray);}
  const target=tray;pkDownloadQueue=pkDownloadQueue.catch(()=>{}).then(async()=>{
    const note=pkRuntimeNote(target,'Đang tìm '+path+'…');
    try{await PKRuntime.request('read',{data:PK_DATA_PY,path},m=>pkOutputEvent(target,m));note.textContent='File sẵn sàng: '+path;}
    catch(err){note.textContent='Không đọc được '+path+': '+err.message+' Nếu file tạm đã mất, hãy chạy lại ô tạo file.';}
  });
  return pkDownloadQueue;
};
async function pkPreload(btn){
 const st=btn.parentElement.querySelector('.pl-status');btn.disabled=true;
 try{await PKRuntime.request('preload',{data:PK_DATA_PY},m=>{if(m.type==='phase')st.textContent=m.text;});st.textContent='Đã tải pandas + matplotlib trong phiên này. Nếu làm mới Python, cần tải lại.';}
 catch(e){st.textContent=e.message;}finally{btn.disabled=false;}
}
async function runCode(runner){
  if(PKRuntime.busy()){if(pkActiveRunner!==runner)pkRuntimeNote(runner.querySelector('.out'),'Một tác vụ Python đang chạy. Hãy đợi hoặc nhấn Dừng Python.');return;}
  const ta=runner.querySelector('textarea.code'),out=runner.querySelector('.out'),btn=runner.querySelector('.btn-run'),reset=runner.querySelector('.btn-reset'),stop=runner.querySelector('.pk-stop');
  const code=ta.value,lines=pkInputs.get(runner).read();pkClearOutput(out);btn.disabled=true;reset.disabled=true;stop.hidden=false;pkActiveRunner=runner;
  const note=pkRuntimeNote(out,'Đang chuẩn bị Python…');let produced=false;
  try{
    await PKRuntime.request('run',{data:PK_DATA_PY,code,lines},m=>{if(m.type==='phase')note.textContent=m.text;else{produced=true;pkOutputEvent(out,m);}});
    note.remove();if(!produced)pkRuntimeNote(out,'(Chạy xong — chương trình không in gì ra)');markDone(runner.dataset.lesson);
  }catch(err){note.remove();pkExplainRunError(out,err);if(/EOFError/.test(err.message))pkInputs.get(runner).panel.open=true;}
  finally{btn.disabled=false;reset.disabled=false;stop.hidden=true;pkActiveRunner=null;}
}

/* ================= SQLite trong trình duyệt (sql.js) ================= */
let pkSqlRunner=null;
const sqlStop=document.createElement("button");sqlStop.type="button";sqlStop.className="pk-stop";sqlStop.textContent="Dừng SQL";sqlStop.hidden=true;sqlStop.addEventListener("click",()=>PKSQL.cancel());statusEl.append(sqlStop);statusText.setAttribute("role","status");statusText.setAttribute("aria-live","polite");

const SEED_SQL = `
CREATE TABLE khach_hang (ma_kh INTEGER PRIMARY KEY, ten TEXT, thanh_pho TEXT, tuoi INTEGER);
INSERT INTO khach_hang VALUES
 (1,'Lan','Hà Nội',24),(2,'Minh','TP.HCM',31),(3,'Chi','Hà Nội',27),
 (4,'Dũng','Đà Nẵng',35),(5,'Trang','Hà Nội',22),(6,'Quân','TP.HCM',29),
 (7,'Vy','Cần Thơ',26),(8,'Hùng','Đà Nẵng',41);

CREATE TABLE san_pham (ma_sp INTEGER PRIMARY KEY, ten TEXT, danh_muc TEXT, gia INTEGER);
INSERT INTO san_pham VALUES
 (1,'Cà phê sữa','đồ uống',35000),(2,'Trà đào','đồ uống',45000),
 (3,'Bạc xỉu','đồ uống',39000),(4,'Bánh mì','đồ ăn',25000),
 (5,'Bánh ngọt','đồ ăn',30000),(6,'Trà sữa','đồ uống',50000),
 (7,'Xôi mặn','đồ ăn',28000),(8,'Nước suối','đồ uống',15000);

CREATE TABLE don_hang (ma_don INTEGER PRIMARY KEY, ma_kh INTEGER, ma_sp INTEGER, so_luong INTEGER, ngay TEXT);
INSERT INTO don_hang VALUES
 (1,1,1,2,'2026-07-01'),(2,2,6,1,'2026-07-01'),(3,1,4,1,'2026-07-02'),
 (4,3,2,3,'2026-07-02'),(5,4,1,1,'2026-07-03'),(6,5,6,2,'2026-07-03'),
 (7,2,5,2,'2026-07-04'),(8,6,3,1,'2026-07-05'),(9,1,2,1,'2026-07-05'),
 (10,3,1,2,'2026-07-06'),(11,7,6,1,'2026-07-06'),(12,5,4,3,'2026-07-07'),
 (13,2,1,2,'2026-07-08'),(14,4,7,2,'2026-07-08'),(15,6,2,1,'2026-07-09'),
 (16,1,6,1,'2026-07-10');
`;

function renderSqlTable(res){
  const wrap = document.createElement("div");
  const t = document.createElement("table");
  t.className = "sql-table";
  const thead = document.createElement("tr");
  res.columns.forEach(c => { const th = document.createElement("th"); th.textContent = c; thead.appendChild(th); });
  t.appendChild(thead);
  const MAX = 100;
  res.values.slice(0, MAX).forEach(row => {
    const tr = document.createElement("tr");
    row.forEach(v => { const td = document.createElement("td"); td.textContent = v === null ? "NULL" : v; tr.appendChild(td); });
    t.appendChild(tr);
  });
  wrap.appendChild(t);
  const info = document.createElement("div");
  info.className = "sql-rowcount";
  info.textContent = res.rowCount + " hàng" + (res.rowCount > MAX ? ` (hiển thị ${MAX} hàng đầu)` : "");
  wrap.appendChild(info);
  return wrap;
}

async function runSqlCode(runner, onPhase=()=>{}){
  const ta=runner.querySelector('textarea.code'),out=runner.querySelector('.out'),btn=runner.querySelector('.btn-run'),reset=runner.querySelector('.btn-reset'),stop=runner.querySelector('.pk-sql-stop');
  if(pkSqlRunner===runner)return;
  runner.dataset.sqlError='';
  if(PKSQL.busy()){out.textContent='Một truy vấn SQL đang chạy. Hãy dừng hoặc đợi truy vấn đó hoàn tất.';out.classList.add('pk-sql-busy');runner.dataset.sqlError='busy';return;}
  out.classList.remove('pk-sql-busy');pkSqlRunner=runner;btn.disabled=true;reset.disabled=true;stop.hidden=false;sqlStop.hidden=false;
  statusEl.classList.remove('ready');statusEl.classList.add('show');statusText.textContent='Đang chuẩn bị SQLite…';
  out.textContent='Đang chuẩn bị SQLite…';
  try{
    const results=await PKSQL.request(ta.value,SEED_SQL,phase=>{const text=phase==='loading'?'Đang tải SQLite…':'Đang chạy SQL…';statusText.textContent=text;out.textContent=text;onPhase(phase);});
    out.textContent='';
    if(!results.length)out.textContent='✅ Lệnh chạy thành công (không có bảng kết quả — thường gặp với INSERT/UPDATE/DELETE). Thêm một câu SELECT phía sau dấu ; để xem dữ liệu.';
    else results.forEach(r=>out.appendChild(renderSqlTable(r)));
    markDone(runner.dataset.lesson);
  }catch(err){
    out.textContent='';const el=document.createElement('span');el.className='err';runner.dataset.sqlError=err.kind||'runtime';
    el.textContent=(err.kind==='sql'?'❌ Lỗi SQL: ':err.kind==='load'?'Không tải được SQLite — kiểm tra mạng rồi thử lại. ':err.kind==='limit'?'Giới hạn SQL: ':'')+(err.message||err);out.append(el);
  }finally{btn.disabled=false;reset.disabled=false;stop.hidden=true;sqlStop.hidden=true;statusEl.classList.remove('show');pkSqlRunner=null;}
}

/* ===== Tự lưu code người học (localStorage) ===== */
const pkSaveTimers = new Map();
function pkRunnerKey(runner, idx){
  if(runner.dataset.codeKey) return runner.dataset.codeKey;
  const title = (runner.querySelector(".runner-title")?.textContent || "").trim().replace(/\s+/g,"_");
  return "code_" + (runner.dataset.lesson || "x") + "_" + idx + "_" + title;
}
function pkMarkSaved(runner, state){          // state: "saved" | "restored" | ""
  let tag = runner.querySelector(".savetag");
  if(!tag){ tag = document.createElement("span"); tag.className = "savetag"; runner.querySelector(".runner-actions").append(tag); }
  tag.textContent = state==="error" ? "Không lưu được — hãy tải code" : state==="saved" ? (store.persistent?"💾 đã lưu":"Chỉ lưu tạm trong phiên") : state==="restored" ? "💾 đã khôi phục bài bạn gõ" : "";
}
function pkStorageWarning(text){
  let note=document.getElementById('pk-storage-warning');
  if(!note){note=document.createElement('p');note.id='pk-storage-warning';note.setAttribute('role','status');document.querySelector('.pk-head-row')?.after(note);}
  note.textContent=text;
}
function pkResetRunner(r){
  const ta=r.querySelector('textarea.code'),key=ta.dataset.savekey;
  try{store.remove(key);}catch(e){pkMarkSaved(r,'error');pkStorageWarning('Không đặt lại được: bản lưu không xóa được. Code đang soạn được giữ nguyên.');return false;}
  clearTimeout(pkSaveTimers.get(key));pkSaveTimers.delete(key);
  ta.value=ta.dataset.initial;pkMarkSaved(r,'');pkClearOutput(r.querySelector('.out'));ta.dispatchEvent(new Event('pk-editor-update'));return true;
}
function pkClearAllSaved(){
  if(!confirm("Xoá code đã gõ trong các ô Code Lab và trả về mặc định? Dự án tự kiểm tra chương 1 được giữ riêng.")) return;
  let ok=0,failed=0;
  for(const r of document.querySelectorAll('.runner')){if(pkResetRunner(r))ok++;else failed++;}
  alert(`Đã đặt lại ${ok} ô; ${failed} ô không đặt lại được và vẫn giữ code đang soạn.`);
}

/* Gắn sự kiện cho mọi runner */
const pkIdxByLesson = {};
document.querySelectorAll(".runner").forEach(runner => {
  const ta = runner.querySelector("textarea.code");
  ta.dataset.initial = ta.value;                      // lưu code gốc để "Làm lại"
  const lid = runner.dataset.lesson || "x";
  pkIdxByLesson[lid] = (pkIdxByLesson[lid] || 0) + 1;
  const key = pkRunnerKey(runner, pkIdxByLesson[lid]);
  ta.dataset.savekey = key;
  const saved = store.get(key);                        // khôi phục code đã gõ lần trước
  if(saved !== null && saved !== ta.dataset.initial){ ta.value = saved; pkMarkSaved(runner, "restored"); }
  ta.rows = Math.max(ta.rows, ta.value.split("\n").length);
  function saveCode(){
    clearTimeout(pkSaveTimers.get(key)); pkSaveTimers.delete(key);
    try{
      if(ta.value === ta.dataset.initial){ store.remove(key); pkMarkSaved(runner,""); }
      else { store.set(key, ta.value); pkMarkSaved(runner, "saved"); }
    }catch(e){pkMarkSaved(runner,"error");}
  }
  ta.addEventListener("input", () => {
    clearTimeout(pkSaveTimers.get(key));
    pkSaveTimers.set(key, setTimeout(saveCode, 350));
  });
  ta.addEventListener("blur",()=>{if(pkSaveTimers.has(key))saveCode();});
  window.addEventListener("pagehide",()=>{if(pkSaveTimers.has(key))saveCode();});
  const isSQL=runner.classList.contains('sqlrun');
  if(!isSQL){
    const actions=runner.querySelector('.runner-actions');
    const inputPanel=pkInputPanel(runner,actions,runner.querySelector('.runner-title')?.textContent||'Python',ta.value);pkInputs.set(runner,inputPanel);
    ta.addEventListener('input',()=>{if(/\binput\s*\(/.test(ta.value))inputPanel.panel.open=true;});
    const stop=document.createElement('button');stop.className='pk-stop';stop.type='button';stop.textContent='Dừng';stop.hidden=true;stop.addEventListener('click',()=>{if(pkActiveRunner===runner)PKRuntime.cancel();});actions.append(stop);
  }
  if(isSQL){const stop=document.createElement('button');stop.className='pk-stop pk-sql-stop';stop.type='button';stop.textContent='Dừng SQL';stop.hidden=true;stop.addEventListener('click',()=>{if(pkSqlRunner===runner)PKSQL.cancel();});runner.querySelector('.runner-actions').append(stop);}
  const go = isSQL ? runSqlCode : runCode;
  runner.querySelector(".btn-run").addEventListener("click", ()=>go(runner));
  runner.querySelector(".btn-reset").addEventListener("click", ()=>{
    if(ta.value !== ta.dataset.initial && !confirm("Khôi phục code mẫu? Bài làm hiện tại của ô này sẽ bị thay thế.")) return;
    pkResetRunner(runner);
  });
  ta.addEventListener("keydown", e => {
    // Tab/Shift+Tab luôn di chuyển focus; Ctrl+] hoặc nút Thụt lề chèn 4 khoảng trắng.
    if((e.ctrlKey || e.metaKey) && e.key === "]"){
      e.preventDefault(); ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end");
      ta.dispatchEvent(new Event("input", {bubbles:true}));
    }
    if((e.ctrlKey || e.metaKey) && e.key === "Enter"){ e.preventDefault(); if(!runner.querySelector(".btn-run").disabled)go(runner); }
  });
});

/* ================= Trắc nghiệm tự chấm ================= */
document.querySelectorAll(".quiz").forEach((quiz, qi) => {
  const items = quiz.querySelectorAll(".qz-item");
  items.forEach((item, ii) => {
    item.querySelectorAll("input[type=radio]").forEach(r => r.name = `qz${qi}_${ii}`);
  });
  const scoreEl = quiz.querySelector(".qz-score");
  quiz.querySelector(".qz-grade").addEventListener("click", () => {
    let dung = 0;
    items.forEach(item => {
      item.classList.remove("right", "wrong");
      const labels = [...item.querySelectorAll("label")];
      labels.forEach(l => l.classList.remove("correct-ans"));
      const ans = parseInt(item.dataset.ans, 10);            // đáp án đúng (1-based)
      labels[ans - 1].classList.add("correct-ans");
      const chon = labels.findIndex(l => l.querySelector("input").checked) + 1;
      item.classList.add(chon === ans ? "right" : "wrong");
      if (chon === ans) dung++;
    });
    quiz.classList.add("graded");
    const pct = dung / items.length;
    scoreEl.textContent = `Kết quả: ${dung}/${items.length}` + (pct === 1 ? " 🏆" : pct >= 0.7 ? " 👍" : " — ôn lại rồi thử lần nữa nhé!");
    scoreEl.className = "qz-score " + (pct >= 0.7 ? "good" : "bad");
    markDone(quiz.dataset.lesson);
  });
  quiz.querySelector(".qz-retry").addEventListener("click", () => {
    quiz.classList.remove("graded");
    scoreEl.textContent = "";
    scoreEl.className = "qz-score";
    items.forEach(item => {
      item.classList.remove("right", "wrong");
      item.querySelectorAll("label").forEach(l => l.classList.remove("correct-ans"));
      item.querySelectorAll("input").forEach(r => r.checked = false);
    });
  });
});

/* ================= Terminal giả lập (máy ảo trong trình duyệt) ================= */
function seedFS(){
  return {
    "hello.py": {f:'ten = "bạn"\nprint("Chào " + ten + " — Python đang chạy thật!")\nprint("2 + 2 =", 2 + 2)'},
    "bao_cao.py": {f:'don_hang = [("Ca phe sua",2,35000),("Tra dao",1,45000),("Banh mi",3,25000)]\ntong = 0\nfor ten, sl, gia in don_hang:\n    tien = sl * gia\n    tong += tien\n    print(f"{ten:<12} {sl} x {gia:>6} = {tien:>7}")\nprint("-" * 36)\nprint(f"TONG DOANH THU: {tong} d")'},
    "phan_tich.py": {f:'import pandas as pd\n\ndf = pd.DataFrame({\n    "san_pham": ["Ca phe sua","Tra dao","Banh mi","Ca phe sua"],\n    "so_luong": [2,1,3,2],\n    "don_gia":  [35000,45000,25000,35000],\n})\ndf["thanh_tien"] = df["so_luong"] * df["don_gia"]\nprint(df.groupby("san_pham")["thanh_tien"].sum())'},
    "du_lieu": {d:{ "ghi_chu.txt": {f:"Thu muc nay de chua du lieu cua quan."} }}
  };
}

document.querySelectorAll(".termsim").forEach(term => {
  const screen = term.querySelector(".ts-screen");
  const input  = term.querySelector(".ts-in");
  const ps1El  = term.querySelector(".ts-ps1");
  const tasksWrap = term.querySelector(".ts-tasks");
  const doneEl = term.querySelector(".ts-done");
  const tasks  = JSON.parse(term.dataset.tasks || "[]");
  let fs, cwd, venv, installed, git, hist, hi, busy;
  const termInput=pkInputPanel(term,term.querySelector('.ts-line'),'Terminal');
  const termStop=document.createElement('button');termStop.type='button';termStop.className='pk-stop';termStop.textContent='Dừng Python';termStop.hidden=true;termStop.addEventListener('click',()=>{if(busy)PKRuntime.cancel();});term.querySelector('.ts-bar').append(termStop);

  /* ---------- vẽ danh sách nhiệm vụ ---------- */
  if(tasks.length){
    tasksWrap.innerHTML = "<b>🎯 Nhiệm vụ</b>" + tasks.map(t =>
      `<div class="ts-task" data-key="${t[0]}"><span class="bx">✓</span><span>${t[1]}</span></div>`
    ).join("") + '<div class="ts-done">🎉 Xong hết nhiệm vụ! Bạn đã hoàn thành bài thực hành terminal mô phỏng.</div>';
  }

  function markTask(key){
    if(!key) return;
    const el = term.querySelector(`.ts-task[data-key="${key}"]`);
    if(el && !el.classList.contains("ok")){
      el.classList.add("ok");
      const all = [...term.querySelectorAll(".ts-task")];
      if(all.length && all.every(t => t.classList.contains("ok"))){
        term.querySelector(".ts-done").classList.add("show");
        markDone(term.dataset.lesson);
      }
    }
  }

  /* ---------- màn hình ---------- */
  function say(txt, cls){
    const d = document.createElement("div");
    if(cls) d.className = cls;
    d.textContent = txt;
    screen.appendChild(d);
    screen.scrollTop = screen.scrollHeight;
  }
  function sayHTML(html){
    const d = document.createElement("div");
    d.innerHTML = html;
    screen.appendChild(d);
    screen.scrollTop = screen.scrollHeight;
  }
  function ps1(){
    return (venv ? "(.venv) " : "") + "~/" + cwd.join("/") + "$";
  }
  function refreshPs1(){ ps1El.textContent = ps1(); }

  /* ---------- hệ thống file ảo ---------- */
  function node(path){                       // path: mảng
    let cur = fs;
    for(const p of path){
      if(!cur[p] || !cur[p].d) return null;
      cur = cur[p].d;
    }
    return cur;
  }
  function here(){ return node(cwd); }

  /* ---------- các lệnh ---------- */
  const CMD = {
    help(){
      sayHTML(`<span class="o">Các lệnh dùng được trong máy ảo này:</span>
<span class="g">  pwd</span>                    <span class="o">đang đứng ở thư mục nào</span>
<span class="g">  ls</span> / <span class="g">dir</span>              <span class="o">liệt kê file trong thư mục</span>
<span class="g">  cd &lt;thư mục&gt;</span>           <span class="o">đi vào thư mục ( cd .. để lùi ra )</span>
<span class="g">  mkdir &lt;tên&gt;</span>            <span class="o">tạo thư mục mới</span>
<span class="g">  cat &lt;file&gt;</span>             <span class="o">xem nội dung file</span>
<span class="g">  python &lt;file.py&gt;</span>       <span class="o">CHẠY THẬT file Python đó</span>
<span class="g">  python --version</span>       <span class="o">xem phiên bản Python</span>
<span class="g">  python -m venv .venv</span>   <span class="o">tạo môi trường ảo</span>
<span class="g">  source .venv/bin/activate</span> <span class="o">bật môi trường ảo</span>
<span class="g">  deactivate</span>             <span class="o">tắt môi trường ảo</span>
<span class="g">  pip install &lt;tên&gt;</span>      <span class="o">cài thư viện</span>
<span class="g">  pip list</span>               <span class="o">xem thư viện đã cài</span>
<span class="g">  pip freeze</span>             <span class="o">xuất danh sách thư viện</span>
<span class="g">  git init / add . / commit -m "..." / status / log</span>
<span class="g">  clear</span>                  <span class="o">xoá màn hình</span>`);
    },
    pwd(){ say("/home/ban/" + cwd.join("/"), "o"); return "pwd"; },
    ls(){
      const h = here();
      const keys = Object.keys(h);
      if(!keys.length){ say("(thư mục rỗng)", "o"); return "ls"; }
      sayHTML(keys.map(k => h[k].d
        ? `<span class="g">${k}/</span>`
        : `<span class="o">${k}</span>`).join("   "));
      return "ls";
    },
    cd(args){
      const t = args[0];
      if(!t || t === "~"){ cwd = []; refreshPs1(); return "cd"; }
      if(t === ".."){
        if(cwd.length) cwd.pop();
        refreshPs1(); return "cd";
      }
      const h = here();
      if(h[t] && h[t].d){ cwd.push(t); refreshPs1(); return "cd"; }
      say(`cd: ${t}: Không tìm thấy thư mục này`, "e");
      say("Gõ ls để xem thư mục hiện có gì.", "o");
    },
    mkdir(args){
      const t = args[0];
      if(!t){ say("mkdir: thiếu tên thư mục. Ví dụ: mkdir quan-cafe", "e"); return; }
      if(/[\s]/.test(t)){ say("mkdir: tên thư mục không nên có khoảng trắng — dùng dấu gạch ngang.", "e"); return; }
      const h = here();
      if(h[t]){ say(`mkdir: '${t}' đã tồn tại`, "e"); return; }
      h[t] = {d:{}};
      say(`Đã tạo thư mục '${t}'`, "g");
      return "mkdir";
    },
    cat(args){
      const t = args[0], h = here();
      if(!t || !h[t] || h[t].d){ say(`cat: ${t||""}: Không tìm thấy file`, "e"); return; }
      say(h[t].f, "o");
      return "cat";
    },
    clear(){ screen.innerHTML = ""; },
    echo(args){ say(args.join(" ").replace(/^["']|["']$/g,""), "o"); },
    deactivate(){
      if(!venv){ say("Chưa bật môi trường ảo nào.", "e"); return; }
      venv = false; refreshPs1();
      say("Đã tắt môi trường ảo (chú ý đầu dòng không còn chữ .venv).", "g");
      return "deactivate";
    },
  };
  CMD.dir = CMD.ls;
  CMD.type = CMD.cat;

  /* ---------- pip ---------- */
  function doPip(args){
    const sub = args[0];
    if(sub === "install"){
      const pkg = args[1];
      if(!pkg){ say("pip: thiếu tên thư viện. Ví dụ: pip install pandas", "e"); return; }
      if(!venv){
        say(`⚠️  Bạn đang cài '${pkg}' ra ngoài môi trường ảo (cài chung cho cả máy).`, "e");
        say("Chạy được, nhưng về lâu dài các dự án sẽ giẫm chân nhau. Nên tạo .venv trước.", "o");
      }
      say(`Collecting ${pkg}`, "o");
      say(`Successfully installed ${pkg}-2.2.3`, "g");
      installed.add(pkg);
      return "pipinstall";
    }
    if(sub === "list" || sub === "freeze"){
      if(!installed.size){ say("(chưa cài thư viện nào)", "o"); return "piplist"; }
      [...installed].forEach(p => say(sub === "freeze" ? `${p}==2.2.3` : `${p}    2.2.3`, "o"));
      return "piplist";
    }
    if(sub === "uninstall"){
      installed.delete(args[1]);
      say(`Successfully uninstalled ${args[1]}`, "g");
      return;
    }
    say("pip: lệnh chưa hỗ trợ trong máy ảo này. Thử: pip install / pip list / pip freeze", "e");
  }

  /* ---------- git ---------- */
  function doGit(args){
    const sub = args[0];
    if(sub === "init"){
      if(git.init){ say("Thư mục này đã là kho Git rồi.", "o"); return; }
      git.init = true;
      say("Initialized empty Git repository in /home/ban/" + (cwd.length ? cwd.join("/") + "/" : "") + ".git/", "g");
      return "gitinit";
    }
    if(!git.init && sub !== "config" && sub !== "--version"){
      say("fatal: not a git repository", "e");
      say("Chạy 'git init' trước để biến thư mục này thành kho Git.", "o");
      return;
    }
    if(sub === "status"){
      if(git.staged) say("Changes to be committed:  (đã sẵn sàng commit)", "g");
      else if(git.commits.length) say("nothing to commit, working tree clean", "o");
      else { say("Untracked files:", "o"); say("  hello.py  bao_cao.py", "e"); say('Dùng "git add ." để đưa vào danh sách chuẩn bị lưu.', "o"); }
      return "gitstatus";
    }
    if(sub === "add"){
      git.staged = true;
      say("Đã thêm mọi thay đổi vào danh sách chuẩn bị lưu.", "g");
      return "gitadd";
    }
    if(sub === "commit"){
      const m = term.dataset._raw && term.dataset._raw.match(/-m\s+["'](.+?)["']/);
      if(!git.staged){ say("nothing added to commit — chạy 'git add .' trước.", "e"); return; }
      if(!m){ say('git commit cần lời mô tả: git commit -m "Mo ta viec ban da lam"', "e"); return; }
      git.commits.push(m[1]); git.staged = false;
      say(`[main ${(Math.random().toString(16).slice(2,9))}] ${m[1]}`, "g");
      say(" 2 files changed, 18 insertions(+)", "o");
      return "gitcommit";
    }
    if(sub === "log"){
      if(!git.commits.length){ say("chưa có commit nào", "o"); return; }
      git.commits.slice().reverse().forEach(c => say(Math.random().toString(16).slice(2,9) + " " + c, "o"));
      return "gitlog";
    }
    if(sub === "remote"){ git.remote = true; say("Đã kết nối tới kho trên GitHub.", "g"); return "gitremote"; }
    if(sub === "push"){
      if(!git.commits.length){ say("Chưa có gì để đẩy lên — hãy commit trước.", "e"); return; }
      say("Enumerating objects: 6, done.", "o");
      say("To https://github.com/ban/quan-cafe.git", "o");
      say(" * [new branch]      main -> main", "g");
      say("✅ Code của bạn đã nằm trên GitHub — có thể gửi link cho người khác xem.", "g");
      return "gitpush";
    }
    if(sub === "config" || sub === "--version"){ say("git version 2.47.0", "o"); return; }
    say("git: lệnh chưa hỗ trợ trong máy ảo này.", "e");
  }

  /* ---------- chạy Python thật bằng Pyodide ---------- */
  async function doPython(args){
    if(args[0] === "--version" || args[0] === "-V"){
      say("Phiên bản mô phỏng: Python 3.12 (Pyodide 0.26.4). Để kiểm tra bản thật, chạy import sys; print(sys.version) trong Code Lab.", "o"); return "pyver";
    }
    if(args[0] === "-m" && args[1] === "venv"){
      const name = args[2] || ".venv";
      here()[name] = {d:{}};
      say(`Đã tạo môi trường ảo '${name}'.`, "g");
      say("Bật nó lên bằng:  source .venv/bin/activate", "o");
      return "venv";
    }
    const file = args[0];
    if(!file){ say("Thiếu tên file. Ví dụ: python hello.py", "e"); return; }
    const h = here();
    if(!h[file] || h[file].d){
      say(`python: can't open file '${file}': No such file or directory`, "e");
      say("Gõ ls để xem thư mục này có file nào.", "o");
      return;
    }
    if(!file.endsWith(".py")){ say("File Python phải có đuôi .py", "e"); return; }

    const code = h[file].f;
    if(PKRuntime.busy()){say('Một tác vụ Python đang chạy. Hãy đợi hoặc dừng trước.', 'e');return;}
    busy=true;termStop.hidden=false;term.querySelector('.ts-reset').disabled=true;
    say('(đang chạy Python thật qua Worker…)', 'o');let produced=false;
    try{
      await PKRuntime.request('run',{data:PK_DATA_PY,code,lines:termInput.read()},m=>{
        if(m.type!=='phase'){produced=true;pkOutputEvent(screen,m);screen.scrollTop=screen.scrollHeight;}
      });
      if(!produced)say('(chạy xong, chương trình không in gì)', 'o');markTask('runpy');if(file==='phan_tich.py')markTask('runpandas');
    }catch(err){say('Lỗi: '+err.message,'e');if(/EOFError/.test(err.message)){termInput.panel.open=true;say('Bổ sung dữ liệu input() rồi chạy lại.','o');}}
    finally{busy=false;termStop.hidden=true;term.querySelector('.ts-reset').disabled=false;}
  }

  /* ---------- bộ điều phối ---------- */
  async function exec(raw){
    term.dataset._raw = raw;
    const parts = raw.trim().split(/\s+/);
    const cmd = parts[0], args = parts.slice(1);
    if(!cmd) return;

    if(/^(source\s+)?\.?\/?\.venv[\/\\](bin[\/\\]activate|Scripts[\/\\]activate)$/.test(raw.trim())
       || raw.trim() === "source .venv/bin/activate" || raw.trim() === ".venv\\Scripts\\activate"){
      if(!here()[".venv"]){ say("Chưa có môi trường ảo. Tạo trước bằng: python -m venv .venv", "e"); return; }
      venv = true; refreshPs1();
      say("Đã bật môi trường ảo — chú ý đầu dòng giờ có chữ (.venv).", "g");
      return markTask("activate");
    }
    if(cmd === "python" || cmd === "python3"){ return markTask(await doPython(args)); }
    if(cmd === "pip" || cmd === "pip3"){ return markTask(doPip(args)); }
    if(cmd === "git"){ return markTask(doGit(args)); }
    if(CMD[cmd]){ return markTask(CMD[cmd](args)); }

    say(`${cmd}: không tìm thấy lệnh này`, "e");
    say("Gõ  help  để xem danh sách lệnh dùng được.", "o");
  }

  /* ---------- vòng lặp nhập ---------- */
  input.addEventListener("keydown", async e => {
    if(e.key === "Enter"){
      if(busy) return;
      const raw = input.value;
      sayHTML(`<span class="u">${ps1()} ${raw.replace(/</g,"&lt;")}</span>`);
      input.value = "";
      if(raw.trim()){ hist.push(raw); hi = hist.length; }
      await exec(raw);
    }
    if(e.key === "ArrowUp"){ e.preventDefault(); if(hi > 0){ hi--; input.value = hist[hi]; } }
    if(e.key === "ArrowDown"){ e.preventDefault(); if(hi < hist.length-1){ hi++; input.value = hist[hi]; } else { hi = hist.length; input.value = ""; } }
  });
  term.querySelector(".ts-screen").addEventListener("click", () => input.focus());

  function reset(){
    fs = seedFS(); cwd = []; venv = false; installed = new Set();
    git = {init:false, staged:false, commits:[], remote:false};
    hist = []; hi = 0; busy = false;
    pkClearOutput(screen);
    term.querySelectorAll(".ts-task").forEach(t => t.classList.remove("ok"));
    const d = term.querySelector(".ts-done"); if(d) d.classList.remove("show");
    refreshPs1();
    sayHTML('<span class="o">Máy ảo đã sẵn sàng. Gõ </span><span class="g">help</span><span class="o"> để xem các lệnh dùng được.</span>');
  }
  term.querySelector(".ts-reset").addEventListener("click", reset);
  reset();
});

/* Mở đúng bài theo #hash trên URL */
/* Ban đầu: thu gọn mọi track, showLesson sẽ mở track chứa bài hiện tại */
tracks.forEach(t => setTrack(t, false));
showLesson(location.hash ? location.hash.slice(1) : "l0", false);

/* ================= TRỢ GIẢNG OFFLINE ================= */
const TG_BAI = {
  l0:"Nhập môn", m3:"Tìm lỗi có phương pháp",
  l1:"Bài 1 — print()", l2:"Bài 2 — Biến & kiểu dữ liệu", l3:"Bài 3 — Tính toán với số",
  l4:"Bài 4 — Chuỗi (string)", l5:"Bài 5 — input()", l6:"Bài 6 — if / elif / else",
  l7:"Bài 7 — Vòng lặp for & while", l8:"Bài 8 — List", l9:"Bài 9 — Hàm",
  l10:"Bài 10 — Dictionary & dự án nhỏ", l11:"Bài 11 — try / except", l12:"Bài 12 — Đọc & ghi file",
  l13:"Bài 13 — List nâng cao", l14:"Bài 14 — Module & thư viện", l15:"Bài 15 — Class",
  l17:"Bài 17 — Dictionary chuyên sâu", l18:"Bài 18 — Tuple & Set", l19:"Bài 19 — CSV",
  l20:"Bài 20 — Hàm nâng cao", l21:"Bài 21 — JSON"
};

/* k: cú pháp | a: từ khoá tìm | l: bài dạy | d: giải thích | e: ví dụ */
const TG_CUPHAP = [
{k:'parameter / argument', a:'tham so doi so', l:'l9', d:'Tham số là tên khai báo trong def; đối số là giá trị hoặc biểu thức truyền lúc gọi.', e:'def gap_doi(x):\n    return x * 2\ngap_doi(5)'},
{k:'type() / repr()', a:'kieu du lieu debug xem gia tri', l:'l2', d:'type() cho biết kiểu đối tượng; repr() biểu diễn giá trị để kiểm tra dấu nháy, khoảng trắng hoặc ký tự xuống dòng.', e:'print(type("10"), repr(" 10 "))'},
{k:'traceback', a:'loi dau vet ngan xep debug', l:'l11', d:'Dấu vết các lời gọi dẫn đến ngoại lệ. Tìm tên lỗi cuối và dòng liên quan đến code của bạn.', e:''},
{k:'alias / mutable', a:'tham chieu cung doi tuong thay doi list', l:'l13', d:'Hai tên có thể trỏ tới cùng danh sách. Thay đổi danh sách qua một tên cũng nhìn thấy qua tên kia. copy() tạo bản sao nông.', e:'a = [1]\nb = a\nb.append(2)\nprint(a)'},
{k:'API', a:'giao dien lap trinh ung dung http request response', l:'l14', d:'Giao diện để chương trình dùng chức năng hoặc trao đổi dữ liệu. HTTP API là một dạng. Bài API chuyên biệt chưa phát hành.', e:''},
{k:'test / assertion', a:'kiem thu assert du lieu bien', l:'m3', d:'Kiểm thử so sánh kết quả thực tế với kết quả mong đợi. assert giúp kiểm tra điều kiện trong quá trình phát triển, không thay thế validation đầu vào.', e:'assert 2 + 2 == 4'},
{k:'LLM / hallucination', a:'ai mo hinh ngon ngu bia sai', l:'l0', d:'LLM là mô hình ngôn ngữ lớn. Kết quả nghe hợp lý vẫn có thể sai; cần đối chiếu nguồn và chạy kiểm thử. Giáo trình AI chuyên sâu chưa phát hành.', e:''},

{k:'print()', a:'in ra man hinh xuat hien thi', l:'l1', d:'In giá trị ra màn hình. Nhiều thứ cách nhau bởi dấu phẩy thì Python tự chèn một khoảng trắng.', e:'print("Xin chào", 2026)'},
{k:'#', a:'comment ghi chu chu thich', l:'l1', d:'Mọi thứ sau dấu # trên cùng dòng bị Python bỏ qua — dùng để ghi chú cho người đọc.', e:'gia = 35000   # giá một ly'},
{k:'=', a:'gan bien tao bien assign', l:'l2', d:'Gán: tính vế PHẢI trước, rồi cất kết quả vào tên ở vế TRÁI. Khác hoàn toàn dấu == (so sánh).', e:'tong = 5 + 3   # tong nhận giá trị 8'},
{k:'int / float / str / bool', a:'kieu du lieu type so nguyen thuc chuoi logic', l:'l2', d:'Bốn kiểu cơ bản: int số nguyên, float số lẻ, str chuỗi (trong nháy), bool True/False. Sai kiểu là nguồn gốc của rất nhiều lỗi.', e:'type(3.14)   # <class \'float\'>'},
{k:'int(x) / float(x) / str(x)', a:'chuyen doi kieu ep kieu convert', l:'l3', d:'Đổi kiểu. Rất hay dùng với input() vì input() luôn trả về chuỗi.', e:'tuoi = int("20") + 1   # 21'},
{k:'+ - * /', a:'phep toan cong tru nhan chia', l:'l3', d:'Bốn phép cơ bản. Lưu ý: với int/float, dấu / cho ra float, kể cả 10 / 2 ra 5.0.', e:'print(10 / 4)   # 2.5'},
{k:'//', a:'chia lay nguyen phan nguyen', l:'l3', d:'Chia làm tròn xuống (floor): 17 // 5 = 3, nhưng -17 // 5 = -4. Không phải luôn cắt phần lẻ về 0.', e:'print(17 // 5)   # 3'},
{k:'%', a:'chia lay du modulo chan le', l:'l3', d:'Chia lấy phần dư. Mẹo kinh điển: n % 2 == 0 nghĩa là n chẵn.', e:'print(17 % 5)   # 2'},
{k:'**', a:'luy thua mu', l:'l3', d:'Luỹ thừa.', e:'print(2 ** 10)   # 1024'},
{k:'round()', a:'lam tron', l:'l3', d:'Làm tròn số. Tham số thứ hai là số chữ số thập phân giữ lại.', e:'round(3.14159, 2)   # 3.14'},
{k:'+= -= *=', a:'cong don gan gon tang bien', l:'l3', d:'Viết tắt của "lấy giá trị cũ, tính rồi cất lại". Biến phải tồn tại TRƯỚC đó.', e:'tong = 0\ntong += 5   # tong = tong + 5'},
{k:'f"..."', a:'f-string chen bien dinh dang chuoi', l:'l4', d:'Chuỗi có chữ f phía trước: mọi thứ trong { } được tính ra giá trị rồi ghép vào chuỗi.', e:'ten = "Lan"\nprint(f"Chào {ten}!")'},
{k:'{ } trong f-string', a:'ngoac nhon f-string bieu thuc goi ham', l:'l9', d:'Trong { } đặt được BẤT KỲ biểu thức nào ra giá trị: biến, phép tính, lời gọi hàm có sẵn hay hàm bạn tự viết.', e:'print(f"Tổng: {a + b}")\nprint(f"Dài: {len(ten)}")\nprint(f"Thuế: {tinh_thue(5000000)}")'},
{k:':,.0f  :.2f  :>10', a:'dinh dang so dau phay lam tron can le format spec', l:'l4', d:'Phần SAU dấu hai chấm, nằm TRONG ngoặc nhọn, chỉ điều khiển cách hiển thị: dấu phẩy ngăn nghìn, .Nf số chữ số lẻ, > canh phải. Đặt ra ngoài ngoặc là in ra nguyên cụm ký tự.', e:'print(f"{1234567:,.0f}")   # 1,234,567\nprint(f"{3.14159:.2f}")    # 3.14'},
{k:'"a" + "b"', a:'noi chuoi cong chuoi', l:'l4', d:'Dấu + nối hai chuỗi. Không cộng được chuỗi với số — phải str() số đó, hoặc dùng f-string.', e:'print("Tổng: " + str(100))'},
{k:'"=" * 20', a:'lap chuoi nhan chuoi ke duong ke', l:'l4', d:'Chuỗi nhân số nguyên = lặp lại chuỗi đó. Dùng kẻ đường phân cách hoặc vẽ biểu đồ cột.', e:'print("-" * 30)'},
{k:'.upper() .lower() .strip()', a:'chu hoa chu thuong cat khoang trang chuan hoa', l:'l4', d:'Công cụ của chuỗi: viết hoa, viết thường, cắt khoảng trắng thừa hai đầu. Chúng TRẢ VỀ chuỗi mới chứ không sửa chuỗi cũ.', e:'ten = "  lan  ".strip().title()   # "Lan"'},
{k:'len()', a:'do dai so phan tu dem', l:'l4', d:'Độ dài: số ký tự của chuỗi, số phần tử của list, số key của dict.', e:'len("Python")   # 6'},
{k:'chuoi[0]  chuoi[-1]', a:'index vi tri ky tu lay phan tu', l:'l4', d:'Lấy phần tử theo vị trí. Python đếm từ 0. Số âm đếm ngược từ cuối: -1 là phần tử cuối cùng.', e:'"Python"[0]    # "P"\n"Python"[-1]   # "n"'},
{k:'[a:b]', a:'slicing cat lat cat chuoi lay doan', l:'l13', d:'Cắt lát: lấy từ vị trí a đến TRƯỚC vị trí b. Bỏ trống một đầu = lấy tới hết đầu đó.', e:'"Python"[0:3]   # "Pyt"\nds[:3]          # 3 phần tử đầu'},
{k:'input()', a:'nhap du lieu nguoi dung hoi', l:'l5', d:'Đọc một dòng dữ liệu. Trên web nhập trước trong ô input(); trên máy thường chờ người dùng gõ. Khi đọc thành công, trả về chuỗi — muốn tính toán phải bọc int() hoặc float().', e:'tuoi = int(input("Tuổi: "))'},
{k:'== != > >= < <=', a:'so sanh dieu kien bang khac', l:'l6', d:'So sánh, cho ra True hoặc False. Hai dấu bằng == là SO SÁNH, một dấu bằng = là GÁN.', e:'if diem >= 8:'},
{k:'if / elif / else', a:'dieu kien re nhanh neu', l:'l6', d:'Rẽ nhánh. Python xét từ trên xuống, nhánh nào đúng TRƯỚC thì chạy nhánh đó rồi bỏ qua phần còn lại. Nhớ dấu hai chấm và thụt lề 4 dấu cách.', e:'if diem >= 8:\n    print("Giỏi")\nelif diem >= 6.5:\n    print("Khá")\nelse:\n    print("Trung bình")'},
{k:'thụt lề (indent)', a:'indent thut le khoang trang khoi lenh', l:'l6', d:'Python dùng thụt lề để biết dòng nào thuộc về khối nào. Cùng một khối phải thụt bằng nhau — chuẩn là 4 dấu cách. Thụt sai có thể gây lỗi cú pháp hoặc làm chương trình chạy sai logic.', e:'if x > 0:\n    print("dương")   # thuộc if\nprint("xong")        # ngoài if'},
{k:'and / or / not', a:'va hoac phu dinh ghep dieu kien', l:'l6', d:'and: cả hai cùng đúng. or: ít nhất một đúng. not: đảo ngược.', e:'if tuoi >= 18 and co_bang:'},
{k:'A if đk else B', a:'if mot dong ternary toan tu ba ngoi rut gon', l:'l6', d:'if/else viết gọn một dòng, chỉ dùng khi mỗi nhánh cho ra ĐÚNG MỘT giá trị. Đọc theo thứ tự: xét điều kiện ở giữa trước.', e:'trang_thai = "Đạt" if diem >= 5 else "Trượt"'},
{k:'None / is None', a:'none rong chua co gia tri null', l:'l6', d:'None nghĩa là "chưa có giá trị nào" — khác 0 và khác chuỗi rỗng. Kiểm tra bằng "is None", không dùng "== None".', e:'truoc = None\nif truoc is None:\n    print("mốc đầu tiên")'},
{k:'for i in range(n)', a:'vong lap for lap n lan dem', l:'l7', d:'Lặp n lần, i nhận 0, 1, ... n-1. range(a, b) chạy từ a đến TRƯỚC b. range(a, b, c) thêm bước nhảy c.', e:'for i in range(1, 11):\n    print(i)'},
{k:'for x in danh_sach', a:'duyet list lap qua danh sach', l:'l8', d:'Lấy lần lượt từng phần tử ra gán vào x rồi chạy thân vòng lặp. Tên x do bạn đặt.', e:'for gia in don_hang:\n    print(gia)'},
{k:'for x in [1, 2, 3]', a:'duyet list viet thang literal trong for', l:'l8', d:'Y hệt kiểu trên, chỉ khác là list được viết thẳng vào dòng for thay vì đặt tên trước. Dùng khi vài giá trị cố định chỉ chạy một lần.', e:'for tn in [4_000_000, 8_000_000]:\n    print(tn)'},
{k:'for i, x in enumerate(ds)', a:'enumerate so thu tu vi tri danh so', l:'l8', d:'Phát ra HAI giá trị mỗi vòng: vị trí trước, phần tử sau — nên vế trái cần hai biến. Vị trí đếm từ 0, muốn hiện "thứ 1" thì viết i + 1.', e:'for i, mon in enumerate(thuc_don):\n    print(f"{i + 1}. {mon}")'},
{k:'while điều_kiện:', a:'while lap khi con dung vong lap vo tan', l:'l7', d:'Lặp chừng nào điều kiện còn đúng. Cần có cách kết thúc khi thích hợp: điều kiện trở thành sai hoặc break. Vòng lặp vô hạn có chủ ý cũng tồn tại.', e:'dem = 5\nwhile dem > 0:\n    dem -= 1'},
{k:'break / continue', a:'thoat vong lap bo qua', l:'l7', d:'break: thoát hẳn vòng lặp. continue: bỏ qua phần còn lại của vòng này, nhảy sang vòng kế.', e:'for i in range(10):\n    if i == 5:\n        break'},
{k:'[ ]  (list)', a:'list danh sach mang tao list', l:'l8', d:'Danh sách nhiều giá trị trong một biến, có thứ tự, sửa được. Truy cập bằng vị trí, đếm từ 0.', e:'gia = [150000, 320000, 89000]\nprint(gia[0])'},
{k:'.append()', a:'them phan tu vao list', l:'l8', d:'Thêm một phần tử vào CUỐI list. Sửa trực tiếp list gốc, không trả về list mới.', e:'ds = []\nds.append("Cà phê")'},
{k:'.remove() / .pop()', a:'xoa phan tu list', l:'l8', d:'remove(giá_trị) xoá theo giá trị; pop(vị_trí) xoá theo vị trí và trả về phần tử vừa xoá.', e:'ds.remove("Trà")\ncuoi = ds.pop()'},
{k:'sum() / max() / min()', a:'tong lon nhat nho nhat', l:'l8', d:'Tổng, lớn nhất, nhỏ nhất của một list số.', e:'print(sum(don_hang) / len(don_hang))'},
{k:'in', a:'kiem tra co ton tai thuoc', l:'l8', d:'Kiểm tra một giá trị có nằm trong list / chuỗi / dict hay không, cho ra True hoặc False.', e:'if "Cà phê" in thuc_don:'},
{k:'sort() / sorted()', a:'sap xep thu tu tang giam', l:'l13', d:'sort() sắp xếp TẠI CHỖ list gốc (không trả về gì). sorted() để nguyên gốc và trả về list mới. Thêm reverse=True để giảm dần.', e:'moi = sorted(diem, reverse=True)'},
{k:'.split() / .join()', a:'tach chuoi noi list thanh chuoi', l:'l13', d:'split() cắt chuỗi thành list theo ký tự phân cách. join() ghép list thành chuỗi.', e:'"a,b,c".split(",")      # ["a","b","c"]\n", ".join(["a","b"])   # "a, b"'},
{k:'[x for x in ds if ...]', a:'list comprehension tao list mot dong loc', l:'l13', d:'Tạo list mới trong một dòng: "lấy x, với mỗi x trong ds, nếu thoả điều kiện". Tương đương một vòng for + append.', e:'gioi = [d for d in diem if d >= 8]'},
{k:'def', a:'dinh nghia ham tao ham function', l:'l9', d:'Định nghĩa hàm. Khi gặp def, Python tạo hàm và gắn tên; thân hàm chưa chạy. Giá trị tham số mặc định được tính lúc định nghĩa. Thân hàm chạy khi được gọi.', e:'def chao(ten):\n    print("Chào", ten)\n\nchao("Lan")'},
{k:'return', a:'tra ve ket qua ham', l:'l9', d:'Trả giá trị về cho chỗ gọi rồi kết thúc hàm ngay. return KHÔNG in gì ra màn hình — muốn thấy kết quả vẫn phải print. Bạn có thể dùng tham số, biến khác hoặc gọi hàm. Không nhầm tên hàm với kết quả gọi hàm.', e:'def gap_doi(x):\n    return x * 2\n\nprint(gap_doi(21))   # 42'},
{k:'tham số mặc định', a:'gia tri mac dinh tham so default', l:'l9', d:'Cho tham số một giá trị sẵn — gọi hàm mà không truyền thì dùng giá trị đó.', e:'def tinh(gia, vat=0.08):\n    return gia * (1 + vat)'},
{k:'biến trong hàm (scope)', a:'scope pham vi bien noi bo', l:'l20', d:'Biến tạo bên trong hàm chỉ sống trong hàm đó, ra ngoài là không thấy. Muốn đưa ra ngoài phải return.', e:'def f():\n    x = 1   # chỉ sống trong f'},
{k:'{ } (dictionary)', a:'dict tu dien key value nhan', l:'l10', d:'Dữ liệu có nhãn: mỗi giá trị gắn với một key. Truy cập bằng key thay vì bằng vị trí.', e:'sp = {"ten": "Tai nghe", "gia": 590000}\nprint(sp["ten"])'},
{k:'.get()', a:'lay gia tri an toan dict khong loi', l:'l17', d:'Lấy giá trị theo key; nếu key không tồn tại thì trả về giá trị mặc định thay vì báo lỗi KeyError.', e:'dem = d.get("ao", 0) + 1'},
{k:'.items() / .keys() / .values()', a:'duyet dictionary lap qua dict', l:'l17', d:'Duyệt dict: items() cho cả cặp key-value (cần hai biến), keys() chỉ key, values() chỉ giá trị.', e:'for ten, tien in doanh_thu.items():\n    print(ten, tien)'},
{k:'( ) (tuple)', a:'tuple khoa cung khong sua duoc', l:'l18', d:'Giống list nhưng KHÔNG sửa được sau khi tạo. Dùng cho dữ liệu cố định.', e:'toa_do = (21.03, 105.85)'},
{k:'a, b = ...', a:'unpacking mo goi gan nhieu bien cung luc', l:'l18', d:'"Mở gói": tách nhiều giá trị vào nhiều biến cùng lúc. Số biến bên trái phải khớp số giá trị bên phải.', e:'ten, gia = "Ao", 150000\nvi_do, kinh_do = toa_do'},
{k:'set()', a:'tap hop khong trung lap loai bo trung', l:'l18', d:'Tập hợp không có phần tử trùng và không có thứ tự. Mẹo lọc trùng: bọc list vào set().', e:'len(set(ds))   # số giá trị khác nhau'},
{k:'try / except', a:'bat loi xu ly loi khong sap', l:'l11', d:'"Thử làm, nếu lỗi thì làm việc khác" — giúp chương trình không sập khi gặp dữ liệu xấu. Nên ghi rõ loại lỗi cần bắt.', e:'try:\n    n = int(input("Số: "))\nexcept ValueError:\n    print("Không phải số!")'},
{k:'with open(...)', a:'mo file doc ghi', l:'l12', d:'Mở file và tự đóng khi xong. Chế độ: "r" đọc, "w" ghi đè, "a" ghi thêm vào cuối. Luôn thêm encoding="utf-8" cho tiếng Việt.', e:'with open("data.txt", "a", encoding="utf-8") as f:\n    f.write("dòng mới\\n")'},
{k:'.splitlines()', a:'tach nhieu dong chuoi thanh list dong', l:'l19', d:'Cắt văn bản thành list các dòng. Không dùng để phân tích CSV tổng quát vì bản ghi có thể chứa dấu phẩy hoặc xuống dòng trong ô; dùng csv.DictReader.', e:'for dong in du_lieu.splitlines():\n    print(dong)'},
{k:'import', a:'thu vien module nhap khau', l:'l14', d:'Mượn công cụ có sẵn. Đặt ở đầu file. Với import module, thường gọi module.ten; với from module import ten thì gọi ten trực tiếp.', e:'import random\nprint(random.randint(1, 50))'},
{k:'class / self / __init__', a:'lop doi tuong oop khoi tao', l:'l15', d:'Gom dữ liệu và hành vi vào một khuôn. __init__ chạy lúc tạo đối tượng; self là chính đối tượng đang được thao tác.', e:'class TaiKhoan:\n    def __init__(self, so_du):\n        self.so_du = so_du'},
{k:'lambda', a:'ham mini khong ten vo danh', l:'l20', d:'Hàm một dòng không cần đặt tên, hay dùng làm key cho sorted().', e:'sorted(ds, key=lambda x: x[1], reverse=True)'},
{k:'json.dump / json.load', a:'json luu du lieu co cau truc', l:'l21', d:'Ghi và đọc dữ liệu JSON từ file-like. Không bảo toàn mọi kiểu Python: tuple thành list, khóa số thành chuỗi; cần kiểm tra dữ liệu sau khi đọc.', e:'json.dump(data, f, ensure_ascii=False)'}
];

/* p: regex khớp thông báo lỗi | t: tên lỗi | d: nghĩa | c: nguyên nhân + cách sửa | l: bài liên quan */
const TG_LOI = [
{p:/IndentationError.*unexpected indent/i, t:'IndentationError: unexpected indent', d:'Dòng này bị thụt vào nhưng không có lý do gì để thụt.', c:'Dòng phía trên không phải là <code>if</code>, <code>for</code>, <code>while</code>, <code>def</code>… nên dòng này phải nằm sát lề trái. Xoá các dấu cách đầu dòng.<br><b>Hay gặp:</b> viết xong hàm rồi vô tình để <code>print()</code> thụt vào như thể vẫn trong hàm.', l:'l6'},
{p:/IndentationError.*expected an indented block/i, t:'IndentationError: expected an indented block', d:'Sau dòng có dấu hai chấm, Python chờ một khối thụt vào nhưng không thấy.', c:'Sau tiêu đề khối như if/for/def, nếu viết thân khối ở dòng kế thì phải thụt lề nhất quán; 4 dấu cách là quy ước. Dấu : trong dict hoặc slice không mở khối.', l:'l6'},
{p:/IndentationError|TabError/i, t:'IndentationError', d:'Thụt lề không nhất quán.', c:'Các dòng cùng một khối phải thụt bằng nhau. Đừng trộn Tab với dấu cách — chọn 4 dấu cách cho tất cả.', l:'l6'},
{p:/unterminated string literal|EOL while scanning string/i, t:'SyntaxError: chuỗi chưa đóng', d:'Có dấu nháy mở nhưng thiếu dấu nháy đóng.', c:'Kiểm tra dòng được chỉ ra: mỗi chuỗi cần đủ hai dấu nháy cùng loại. Mở bằng <code>"</code> thì phải đóng bằng <code>"</code>.', l:'l1'},
{p:/was never closed|unexpected EOF/i, t:'SyntaxError: ngoặc chưa đóng', d:'Có dấu ngoặc mở mà thiếu ngoặc đóng.', c:'Python báo ở dòng phát hiện ra, nhưng lỗi thật thường ở dòng TRƯỚC đó. Đếm lại số ngoặc mở và đóng ở dòng phía trên.', l:'l1'},
{p:/SyntaxError.*invalid syntax/i, t:'SyntaxError: invalid syntax', d:'Python không hiểu cấu trúc của dòng này.', c:'Ba nguyên nhân phổ biến nhất:<br>1. Thiếu dấu <code>:</code> ở cuối dòng <code>if</code> / <code>for</code> / <code>while</code> / <code>def</code>.<br>2. Dùng một dấu <code>=</code> để so sánh — so sánh phải là <code>==</code>.<br>3. Thiếu ngoặc đóng ở dòng ngay phía trên.', l:'l6'},
{p:/NameError.*name '([^']+)'/i, t:'NameError: tên chưa được định nghĩa', d:'Python gặp một cái tên mà nó chưa từng thấy được tạo ra.', c:'1. Gõ sai tên biến (<code>doanh_thu</code> vs <code>doanhthu</code>) — Python phân biệt hoa thường.<br>2. Dùng biến trước khi gán giá trị cho nó.<br>3. Quên dấu nháy nên chuỗi bị hiểu thành tên biến.<br>4. Biến được tạo bên TRONG hàm nhưng lại dùng ở ngoài.', l:'l2'},
{p:/unsupported operand type\(s\) for [*+\-\/]+: '(?:function|builtin_function_or_method)'/i, t:"TypeError: đang tính toán với chính TÊN HÀM", d:'Bạn nhân/cộng với tên hàm chứ không phải với giá trị.', c:'Trong thân hàm phải dùng <b>tên tham số</b>, không dùng lại tên hàm.<br><code>def tinh_thue(thu_nhap):<br>&nbsp;&nbsp;&nbsp;&nbsp;return <s>tinh_thue</s> * 0.05</code> → phải là <code>return thu_nhap * 0.05</code>.<br>Nếu muốn gọi hàm thì phải có ngoặc: <code>tinh_thue(5000000)</code>.', l:'l9'},
{p:/unsupported operand type\(s\) for \+: 'int' and 'str'|can only concatenate str/i, t:'TypeError: cộng số với chuỗi', d:'Không cộng trực tiếp được số và chuỗi.', c:'Nguyên nhân số một: <code>input()</code> trả về CHUỖI. Bọc lại: <code>int(input(...))</code>.<br>Muốn ghép để in thì dùng f-string: <code>print(f"Tổng {tong}")</code>.', l:'l5'},
{p:/TypeError.*'(?:int|float)' object is not (?:subscriptable|iterable)/i, t:'TypeError: số không phải danh sách', d:'Bạn đang lấy phần tử hoặc duyệt vòng lặp trên một con số.', c:'List, chuỗi, tuple hỗ trợ chỉ số; dict truy cập bằng khóa; set có thể duyệt nhưng không có chỉ số. Số int/float không hỗ trợ các thao tác này. Kiểm tra lại biến đó thực sự đang chứa gì — in ra bằng <code>print(type(x))</code>.', l:'l8'},
{p:/TypeError.*'function' object is not subscriptable/i, t:'TypeError: đang lấy phần tử của một hàm', d:'Bạn viết <code>ten_ham[...]</code> — nhưng hàm phải gọi bằng ngoặc TRÒN.', c:'Sửa <code>tinh_thue[5000]</code> thành <code>tinh_thue(5000)</code>.', l:'l9'},
{p:/TypeError.*takes \d+ positional argument.*but \d+/i, t:'TypeError: số tham số không khớp', d:'Số giá trị bạn truyền vào khác số tham số hàm khai báo.', c:'Đếm lại: <code>def f(a, b)</code> thì phải gọi <code>f(1, 2)</code>. Với hàm trong class, đừng quên <code>self</code> là tham số đầu tiên.', l:'l9'},
{p:/TypeError.*missing \d+ required positional/i, t:'TypeError: thiếu tham số', d:'Gọi hàm mà quên truyền giá trị cho một tham số bắt buộc.', c:'Xem lại dòng <code>def</code> để biết hàm cần bao nhiêu giá trị, hoặc cho tham số đó một giá trị mặc định.', l:'l9'},
{p:/ValueError.*invalid literal for int/i, t:'ValueError: không đổi được sang số', d:'Chuỗi bạn đưa vào <code>int()</code> không phải là một số nguyên hợp lệ.', c:'1. Người dùng gõ chữ, gõ rỗng, hoặc gõ số lẻ như "3.5" — số lẻ phải dùng <code>float()</code>.<br>2. Kiểm tra ký tự lạ hoặc chuỗi rỗng bằng <code>print(repr(x))</code>. int() đã chấp nhận khoảng trắng hai đầu; strip() không biến chữ thành số.<br>3. Muốn chương trình không sập thì bọc <code>try / except ValueError</code>.', l:'l11'},
{p:/ValueError.*not enough values to unpack|too many values to unpack/i, t:'ValueError: số biến không khớp khi mở gói', d:'Vế trái có N biến nhưng vế phải cho ra số giá trị khác N.', c:'Thường gặp khi <code>split()</code> ra ít cột hơn dự kiến — ví dụ dòng dữ liệu bị rỗng hoặc thiếu dấu phân cách. In thử <code>print(dong)</code> để xem dòng nào hỏng.', l:'l18'},
{p:/IndexError.*out of range/i, t:'IndexError: vượt quá danh sách', d:'Bạn lấy phần tử ở vị trí không tồn tại.', c:'List có 5 phần tử thì vị trí hợp lệ là 0 đến 4 — <code>ds[5]</code> là lỗi. Kiểm tra bằng <code>len(ds)</code>. Nếu danh sách không rỗng, phần tử cuối là <code>ds[-1]</code>.', l:'l8'},
{p:/KeyError/i, t:'KeyError: không có key này', d:'Bạn lấy một key không tồn tại trong dictionary.', c:'Gõ sai tên key, hoặc key chưa được tạo. Muốn an toàn thì dùng <code>d.get("key", 0)</code> — không có thì trả về giá trị mặc định thay vì báo lỗi.', l:'l17'},
{p:/AttributeError.*'([^']+)' object has no attribute/i, t:'AttributeError: kiểu này không có công cụ đó', d:'Bạn gọi một phương thức không tồn tại trên kiểu dữ liệu đang dùng.', c:'Ví dụ <code>.append()</code> là của list, chuỗi không có. <code>.upper()</code> là của chuỗi, số không có. Gõ sai tên cũng ra lỗi này. Kiểm tra bằng <code>print(type(x))</code>.', l:'l8'},
{p:/ZeroDivisionError/i, t:'ZeroDivisionError: chia cho 0', d:'Mẫu số bằng 0.', c:'Hay gặp khi tính trung bình của một list rỗng: <code>sum(ds) / len(ds)</code> với <code>ds = []</code>. Kiểm tra trước: <code>if len(ds) > 0:</code>.', l:'l3'},
{p:/ModuleNotFoundError|No module named/i, t:'ModuleNotFoundError: không tìm thấy thư viện', d:'Thư viện chưa có hoặc tên bị gõ sai.', c:'Kiểm tra chính tả. Trên web kiểm tra thư viện có trong bản Pyodide hay không và kết nối tải gói. Trên máy thật kiểm tra môi trường ảo và pip. Không cài gói tùy tiện.', l:'l14'},
{p:/EOFError/i, t:'EOFError: không còn dữ liệu nhập', d:'Chương trình muốn đọc thêm nhưng đã hết dữ liệu đầu vào.', c:'Trong Code Lab mở mục Dữ liệu cho input(), nhập đủ số dòng theo thứ tự câu hỏi rồi chạy lại. Không nhập mật khẩu.', l:'l5'},
{p:/FileNotFoundError/i, t:'FileNotFoundError: không thấy file', d:'File cần đọc chưa tồn tại.', c:'Kiểm tra tên, thư mục và file có tồn tại hay không. Nếu bài yêu cầu tạo file thì chạy bước tạo trước; không ghi đè file chỉ để sửa lỗi đọc. Lưu ý: file trên trang này chỉ tồn tại trong phiên Python, dừng/làm mới hoặc tải lại trang là mất.', l:'l12'},
{p:/UnboundLocalError/i, t:'UnboundLocalError: biến trong hàm chưa có giá trị', d:'Trong hàm, bạn đọc một biến trước khi gán cho nó.', c:'Nếu định cộng dồn thì phải khởi tạo trước: <code>tong = 0</code> đặt ở đầu hàm.', l:'l20'},
{p:/RecursionError/i, t:'RecursionError: hàm gọi chính nó vô tận', d:'Độ sâu lời gọi vượt giới hạn; có thể do thiếu điều kiện dừng hoặc dữ liệu quá sâu.', c:'Kiểm tra xem trong thân hàm có vô tình gọi lại chính tên hàm đó không.', l:'l9'},
{p:/TypeError.*'str' object cannot be interpreted as an integer/i, t:'TypeError: cần số nguyên nhưng nhận chuỗi', d:'Hàm như <code>range()</code> chỉ nhận số nguyên.', c:'Bọc <code>int()</code>: <code>range(int(n))</code>. Nguồn gốc thường vẫn là <code>input()</code> trả về chuỗi.', l:'l5'}
];

/* ---------- Dựng giao diện ---------- */
(function(){
  const panel = document.getElementById('tgPanel');
  const btn   = document.getElementById('tgBtn');
  const scrim = document.getElementById('tgScrim');
  if(!panel) return;

  function open(tab,opener=document.activeElement){
    if(pkModal)return;
    panel.classList.add('open');scrim.classList.add('show');
    if(tab)switchTab(tab);
    for(const id of ['tgBtn','pk-help'])document.getElementById(id).setAttribute('aria-expanded','true');
    pkOpenOverlay(panel,opener,close,document.getElementById('tgClose'));
  }
  function close(restore=true){
    pkCloseOverlay(panel,restore!==false);panel.classList.remove('open');scrim.classList.remove('show');panel.inert=true;panel.setAttribute('aria-hidden','true');
    for(const id of ['tgBtn','pk-help'])document.getElementById(id).setAttribute('aria-expanded','false');syncMenu();
  }
  window.pkOpenTutor=opener=>open(null,opener);
  btn.addEventListener('click',()=>open(null,btn));scrim.addEventListener('click',()=>close());document.getElementById('tgClose').addEventListener('click',()=>close());

  function switchTab(name){
    panel.querySelectorAll('.tg-tab').forEach(t => {const active=t.dataset.tab===name;t.classList.toggle('on',active);t.setAttribute('aria-pressed',String(active));});
    panel.querySelectorAll('.tg-pane').forEach(p => p.classList.toggle('on', p.dataset.pane===name));
  }
  panel.querySelectorAll('.tg-tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));

  function goBai(id){ close(false); if(typeof showLesson==='function') showLesson(id);document.getElementById('study-heading').focus({preventScroll:true}); }
  switchTab('loi');
  panel.addEventListener('click', e => {
    const a = e.target.closest('[data-bai]');
    if(a){ e.preventDefault(); goBai(a.dataset.bai); }
  });

  /* ----- Tab 1: giải mã lỗi ----- */
  const errIn = document.getElementById('tgErrIn');
  const errOut = document.getElementById('tgErrOut');
  function decode(msg){
    if(!msg || !msg.trim()){
      errOut.innerHTML = '<p class="tg-empty">Dán thông báo lỗi vào ô trên, hoặc bấm nút <b>Giải thích lỗi này</b> hiện ra ngay dưới code khi chạy bị lỗi.</p>';
      return;
    }
    // Prefer the final actual exception line; do not match incidental names in source lines.
    const exceptionLines=msg.split(/\r?\n/).map(x=>x.trim()).filter(x=>/^(?:[\w.]*?(?:Error|Exception)|KeyboardInterrupt|SystemExit):/.test(x));
    const last=exceptionLines.at(-1)||msg.trim();
    const hits = TG_LOI.filter(e => e.p.test(last)).slice(0,1);
    if(!hits.length){
      errOut.innerHTML = '<div class="tg-card"><h4>Chưa có sẵn lời giải thích cho lỗi này</h4>'
        + '<p>Ba bước đọc lỗi luôn dùng được:</p><ol>'
        + '<li>Tìm dòng tên ngoại lệ cuối cùng; đọc phần mô tả và ngữ cảnh traceback.</li>'
        + '<li>Tìm số dòng trong phần <code>line N</code> — lỗi ở đó hoặc ngay phía trên.</li>'
        + '<li>Kiểm tra tên, kiểu hoặc giá trị đã biết; chỉ in biến đã được định nghĩa và không in dữ liệu nhạy cảm.</li></ol></div>';
      return;
    }
    errOut.innerHTML = hits.map(e => `<div class="tg-card">
      <h4>${e.t}</h4>
      <p class="tg-mean">${e.d}</p><p class="tg-empty">Gợi ý theo quy tắc, không phải chẩn đoán chắc chắn. Đối chiếu code và thông báo gốc.</p>
      <div class="tg-fix">${e.c}</div>
      ${TG_BAI[e.l] ? `<a href="#" class="tg-golink" data-bai="${e.l}">📖 Ôn lại: ${TG_BAI[e.l]}</a>` : ''}
    </div>`).join('');
  }
  errIn.addEventListener('input', () => decode(errIn.value));
  document.getElementById('tgErrClear').addEventListener('click', () => { errIn.value=''; decode(''); });
  window.tgShowError = function(msg,opener){ errIn.value = msg; decode(msg); if(pkModal?.panel===panel)switchTab('loi');else open('loi',opener); };
  decode('');

  /* ----- Tab 2: tra cứu cú pháp ----- */
  const q = document.getElementById('tgQ');
  const qOut = document.getElementById('tgQOut');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  function card(it){
    return `<div class="tg-card">
      <h4><code>${it.k.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</code></h4>
      <p class="tg-mean">${it.d}</p>
      ${it.e ? `<pre class="tg-ex">${it.e.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre>` : ''}
      ${TG_BAI[it.l] ? `<a href="#" class="tg-golink" data-bai="${it.l}">📖 Học ở: ${TG_BAI[it.l]}</a>` : ''}
    </div>`;
  }
  function search(v){
    const s = norm(v.trim());
    if(!s){ qOut.innerHTML = '<p class="tg-empty">Gõ một ký hiệu hoặc từ khoá: <b>for</b>, <b>return</b>, <b>:,.0f</b>, <b>thụt lề</b>, <b>enumerate</b>, <b>chia lấy dư</b>…</p>'; return; }
    const hits = TG_CUPHAP.filter(it => norm(it.k).includes(s) || norm(it.a).includes(s) || norm(it.d).includes(s)).sort((a,b)=>Number(norm(b.k)===s)-Number(norm(a.k)===s));
    qOut.innerHTML = hits.length ? hits.slice(0,12).map(card).join('')
      : '<p class="tg-empty">Không tìm thấy. Thử từ khoá ngắn hơn, ví dụ <b>list</b> thay vì <b>danh sách nhiều phần tử</b>.</p>';
  }
  q.addEventListener('input', () => search(q.value));
  search('');

  /* ----- Tab 3: bảng tra ngược ----- */
  const mapOut = document.getElementById('tgMapOut');
  const order = Object.keys(TG_BAI);
  const grouped = {};
  TG_CUPHAP.forEach(it => { (grouped[it.l] = grouped[it.l] || []).push(it); });
  mapOut.innerHTML = order.filter(l => grouped[l]).map(l => `
    <div class="tg-grp">
      <div class="tg-grp-h"><span>${TG_BAI[l]}</span><a href="#" class="tg-open" data-bai="${l}">Mở bài →</a></div>
      <div class="tg-chips">${grouped[l].map(it => `<code>${it.k.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</code>`).join('')}</div>
    </div>`).join('');
})();

/* ================= Gom giải thích thành thanh tab ================= */
(function(){
  const LABEL = { decode:'🔍 Ký hiệu', think:'🧭 Thứ tự chạy', pitfall:'⚠️ Lỗi hay gặp' };
  const KIND  = ['decode','think','pitfall'];
  const nhan = d => {
    const c = KIND.find(k => d.classList.contains(k));
    if(c) return [LABEL[c], c];
    const s = (d.querySelector('summary')?.textContent || 'Giải thích').trim();
    let icon = '📄';
    if(/gợi ý/i.test(s)) icon = '💡';
    else if(/lời giải|đáp án/i.test(s)) icon = '✅';
    return [icon + ' ' + s.replace(/\s*\(bấm để xem\)\s*/i,''), 'plain'];
  };
  const cha = new Set();
  document.querySelectorAll('details').forEach(d => {
    if(d.closest('#tgPanel,.pk-study-head,.pk-input,.a02-sample')) return;
    if(d.parentElement && !d.parentElement.closest('details')) cha.add(d.parentElement);
  });
  cha.forEach(box0 => {
    const kids = [...box0.children];
    let i = 0;
    while(i < kids.length){
      if(kids[i].tagName !== 'DETAILS' || kids[i].classList.contains('pk-input')){ i++; continue; }
      let j = i;
      const group = [];
      while(j < kids.length && kids[j].tagName === 'DETAILS' && !kids[j].classList.contains('pk-input')){ group.push(kids[j]); j++; }
      const box = document.createElement('div');
      box.className = 'xtabs';
      const prev = kids[i].previousElementSibling;
      if(prev && prev.classList.contains('runner')) box.classList.add('attached');
      const bar  = document.createElement('div'); bar.className  = 'xtabs-bar';
      const body = document.createElement('div'); body.className = 'xtabs-body';
      group.forEach(d => {
        const [txt, kind] = nhan(d);
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'xtab xtab-' + kind; b.textContent = txt;
        b.setAttribute('aria-expanded','false');
        const pane = document.createElement('div'); pane.className = 'xpane';
        const inner = d.querySelector('.dbody');
        if(inner) pane.appendChild(inner);
        else { d.querySelector('summary')?.remove(); while(d.firstChild) pane.appendChild(d.firstChild); }
        body.appendChild(pane);
        b.addEventListener('click', () => {
          const wasOn = b.classList.contains('on');
          bar.querySelectorAll('.xtab').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-expanded','false'); });
          body.querySelectorAll('.xpane').forEach(p => p.classList.remove('on'));
          if(wasOn){ box.classList.remove('open'); return; }
          b.classList.add('on'); b.setAttribute('aria-expanded','true');
          pane.classList.add('on'); box.classList.add('open');
        });
        bar.appendChild(b);
      });
      box.appendChild(bar); box.appendChild(body);
      box0.insertBefore(box, kids[i]);
      group.forEach(d => d.remove());
      i = j;
    }
  });
})();

/* A04 diagnostic bridge: enabled only in explicit QA iframe. Uses actual app code. */
if(PK_A04_QA){
 const qaBanner=document.createElement('p');qaBanner.textContent='CHẾ ĐỘ KIỂM TRA — không đọc hoặc lưu tiến độ thật.';qaBanner.setAttribute('role','status');document.querySelector('.pk-head-row')?.after(qaBanner);
 window.pkA04Test=Object.freeze({
  version:'2.0-alpha.50',memoryOnly:!store.persistent,
  request:(op,payload,onEvent)=>PKRuntime.request(op,{...payload,data:PK_DATA_PY},onEvent),
  cancel:()=>PKRuntime.cancel(),
  async sql(code,options={}){
   showLesson('s1',false);
   const runner=document.querySelector('#s1 .runner.sqlrun');if(!runner)throw Error('Không tìm thấy SQL Lab.');
   const ta=runner.querySelector('textarea.code');ta.value=code;ta.dispatchEvent(new Event('input',{bubbles:true}));
   let timer=null,running=false,stopIssued=false;
   try{await runSqlCode(runner,phase=>{if(phase==='running'){running=true;if(options.stop)timer=setTimeout(()=>{stopIssued=true;runner.querySelector('.pk-sql-stop').click();},150);}});}finally{clearTimeout(timer);}
   const out=runner.querySelector('.out');
   return {tables:[...out.querySelectorAll('table.sql-table')].map(t=>[...t.rows].map(r=>[...r.cells].map(c=>c.textContent))),counts:[...out.querySelectorAll('.sql-rowcount')].map(x=>x.textContent),error:out.querySelector('.err')?.textContent||null,kind:runner.dataset.sqlError||null,running,stopIssued,text:out.textContent,ready:!runner.querySelector('.btn-run').disabled&&!runner.querySelector('.btn-reset').disabled&&runner.querySelector('.pk-sql-stop').hidden&&!PKSQL.busy()};
  },
  async editor(code,stdin){
   showLesson('l5',false);
   const runner=document.querySelector('#l5 .runner');if(!runner)throw Error('Không tìm thấy ô thực hành l5.');
   const ta=runner.querySelector('textarea.code');ta.value=code;ta.dispatchEvent(new Event('input',{bubbles:true}));
   runner.querySelector('.pk-input textarea').value=stdin;
   await runCode(runner);
   const out=runner.querySelector('.out');
   return {text:out.textContent,ready:!runner.querySelector('.btn-run').disabled&&!runner.querySelector('.btn-reset').disabled&&runner.querySelector('.pk-stop').hidden&&!PKRuntime.busy(),errorHelp:!!out.querySelector('.errhelp'),inputOpen:runner.querySelector('.pk-input').open};
  }
 });
}
