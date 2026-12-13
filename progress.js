/* A05: scoped portable backup, no network. Import merges only validated known keys. */
(()=>{'use strict';
const $=id=>document.getElementById(id), panel=$('pk-backup'), status=$('pk-backup-status'), preview=$('pk-backup-preview');
const editors=new Map([...document.querySelectorAll('.runner textarea.code')].map(t=>[t.dataset.savekey,t]));
const activity=new Set(LESSONS.map(id=>'done_'+id));
const preferences=new Set(['pk_ui_last_lesson','pk_ui_large_text']);
const MAX=5*1024*1024, MAX_CODE=256*1024;
let pending=null, selection=0;
const message=t=>{status.textContent=t;};
$('pk-backup-mode').textContent=store.persistent?(store.writeProbeOK?'Tiến độ đang lưu trong trình duyệt. Nên tải bản sao lưu định kỳ.':'Đọc được dữ liệu đã lưu nhưng phép thử ghi thất bại. Hãy tải bản sao lưu trước khi chỉnh sửa; trình duyệt có thể đã hết dung lượng hoặc chặn ghi.'):'Trình duyệt không cho lưu lâu dài. Hãy xuất file trước khi đóng trang; khôi phục chỉ có hiệu lực trong phiên này.';
if(store.persistent&&!store.writeProbeOK)pkStorageWarning('Không xác nhận được khả năng ghi tiến độ. Hãy sao lưu bài đang có trước khi chỉnh sửa.');
$('pk-backup-open').addEventListener('click',()=>{panel.hidden=!panel.hidden;$('pk-backup-open').setAttribute('aria-expanded',String(!panel.hidden));});
function snapshot(){
 const data={};
 for(const [k,t] of editors){if(t.value!==t.dataset.initial)data[k]=t.value;}
 for(const k of activity){if(store.get(k)==='1')data[k]='1';}
 Object.assign(data,window.PKB06?.snapshot()||{},window.PKB07?.snapshot()||{});
 data.pk_ui_last_lesson=current;data.pk_ui_large_text=document.body.classList.contains('pk-large-text')?'1':'0';
 return {format:'pythonlearn-progress',schema:1,websiteVersion:'2.0-alpha.50',exportedAt:new Date().toISOString(),data};
}
function parse(raw){
 if(typeof raw!=='string'||new Blob([raw]).size>MAX)throw Error('Bản sao lưu vượt 5 MiB.');
 let obj;try{obj=JSON.parse(raw);}catch(e){throw Error('File không phải JSON hợp lệ.');}
 if(!obj||obj.format!=='pythonlearn-progress'||obj.schema!==1||!obj.data||typeof obj.data!=='object'||Array.isArray(obj.data))throw Error('Không đúng định dạng sao lưu PythonLearn phiên bản 1.');
 const values=new Map();let codes=0,done=0,prefs=0,assessment=0;
 for(const [k,v] of Object.entries(obj.data)){
  if(typeof v!=='string')throw Error('Có giá trị không hợp lệ.');
  if(editors.has(k)){if(new Blob([v]).size>MAX_CODE)throw Error('Một ô code vượt giới hạn 256 KiB.');codes++;}
  else if(activity.has(k)){if(v!=='1')throw Error('Dấu hoạt động không hợp lệ.');done++;}
  else if(preferences.has(k)){if(k==='pk_ui_last_lesson'?!LESSONS.includes(v):!['0','1'].includes(v))throw Error('Tùy chọn không hợp lệ.');prefs++;}
  else if(window.PKB06?.keys.includes(k)){if(!window.PKB06.validate(k,v))throw Error('Dữ liệu đánh giá chương 1 không hợp lệ.');assessment++;}
  else if(window.PKB07?.keys.includes(k)){if(!window.PKB07.validate(k,v))throw Error('Dữ liệu đánh giá chương 2 không hợp lệ.');assessment++;}
  else throw Error('File chứa khóa không thuộc phiên bản này. Không nhập dữ liệu để tránh ghi đè nhầm.');
  values.set(k,v);
 }
 return {values,codes,done,prefs,assessment};
}
function exportBackup(){
 try{const raw=JSON.stringify(snapshot(),null,2);parse(raw);const url=URL.createObjectURL(new Blob([raw],{type:'application/json;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='pythonlearn-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);message('Đã yêu cầu tải file sao lưu. Hãy giữ file ở nơi an toàn.');}
 catch(e){message('Không xuất được: '+e.message+' Hãy tải riêng các ô code lớn nếu cần.');}
}
$('pk-export').addEventListener('click',exportBackup);
$('pk-import-file').addEventListener('change',async()=>{
 const token=++selection;pending=null;preview.textContent='';message('');$('pk-import').disabled=true;
 const file=$('pk-import-file').files[0];if(!file)return;
 try{if(file.size>MAX)throw Error('Bản sao lưu vượt 5 MiB.');const raw=await file.text();if(token!==selection)return;pending=parse(raw);preview.textContent=`Bản sao lưu hợp lệ: ${pending.codes} ô code, ${pending.done} dấu hoạt động, ${pending.prefs} tùy chọn, ${pending.assessment} mục đánh giá chương 1–2. Chỉ ghi đè các ô có trong file; dữ liệu khác vẫn giữ.`;$('pk-import').disabled=false;}
 catch(e){if(token===selection)message('Không đọc được: '+e.message);}
});
function apply(parsed){
 const previous=new Map(), written=[];
 // Read all old values before writing, and attempt rollback on storage quota failures.
 try{for(const [k,v] of parsed.values)previous.set(k,store.get(k));
  for(const [k,v] of parsed.values){store.set(k,v);written.push(k);}
 }catch(e){let rollback=true;for(const k of written.reverse()){try{const v=previous.get(k);if(v===null)store.remove(k);else store.set(k,v);}catch(_){rollback=false;}}
  throw Error(rollback?'Không đủ quyền hoặc dung lượng lưu trữ. Đã hoàn tác các thay đổi đã ghi.':'Lỗi lưu trữ và không thể hoàn tác đầy đủ. Hãy giữ bản sao lưu và tải code đang soạn trước khi thử lại.');}
 for(const [k,v] of parsed.values){const t=editors.get(k);if(!t)continue;clearTimeout(pkSaveTimers.get(k));pkSaveTimers.delete(k);t.value=v;pkMarkSaved(t.closest('.runner'),store.persistent?'restored':'saved');t.dispatchEvent(new Event('pk-editor-update'));pkClearOutput(t.closest('.runner').querySelector('.out'));}
 window.PKB06?.restore(parsed.values);
 window.PKB07?.restore(parsed.values);
 refreshTicks();
 const large=parsed.values.get('pk_ui_large_text');if(large!==undefined&&document.body.classList.contains('pk-large-text')!==(large==='1'))$('pk-font').click();
 const last=parsed.values.get('pk_ui_last_lesson');if(last)showLesson(last);
}
$('pk-import').addEventListener('click',()=>{
 if(!pending)return;if(window.PKSQL?.busy()||window.PKRuntime?.busy()||window.PKB06?.busy()||window.PKB07?.busy()){message('Hãy dừng Python/SQL hoặc đợi tác vụ hoàn thành trước khi khôi phục.');return;}
 if(!confirm('Khôi phục sẽ ghi đè code và tùy chọn có trong file, giữ các mục khác. Bạn nên tải bản sao lưu hiện tại trước. Tiếp tục?'))return;
 try{apply(pending);message(store.persistent?'Đã khôi phục dữ liệu.':'Đã khôi phục trong phiên hiện tại; chưa lưu được lâu dài.');pending=null;$('pk-import').disabled=true;$('pk-import-file').value='';preview.textContent='';}
 catch(e){message(e.message);}
});
// Expose diagnostics only in a valid, explicitly isolated QA iframe.
if(PK_A05_PREFIX && !PK_A04_QA){
 const note=document.createElement('p');note.textContent='KIỂM TRA LƯU TRỮ — chỉ dùng khóa thử nghiệm riêng.';note.setAttribute('role','status');document.querySelector('.pk-head-row')?.after(note);
 window.pkA05Test=Object.freeze({version:'2.0-alpha.50',prefix:PK_A05_PREFIX,persistent:store.persistent,
  keyOf:(selector)=>document.querySelector(selector)?.dataset.savekey,
  snapshot,read:key=>store.get(key),current:()=>current,done:()=>markDone('l2')});
}
for(const b of document.querySelectorAll('.pk-extra-toggle'))b.addEventListener('click',()=>{const target=$(b.getAttribute('aria-controls'));target.hidden=!target.hidden;b.setAttribute('aria-expanded',String(!target.hidden));b.textContent=target.hidden?'Mở nội dung bổ sung':'Thu gọn nội dung bổ sung';window.pkStudyUI?.refresh();});
})();
