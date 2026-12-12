/* A03 interface enhancement; no changes to Python/SQL execution or code key generation. */
(()=>{
'use strict';
const $=id=>document.getElementById(id), links=[...document.querySelectorAll('.lesson-link')];
const groupOf=new Map(); let track=null,group='';
[...$('sidebar').children].forEach(el=>{if(el.classList.contains('navtrack')){track=el;group='';}else if(el.classList.contains('navgroup'))group=el.textContent.trim();else if(el.classList.contains('lesson-link'))groupOf.set(el,{track,group});});
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
let savedTracks=null;
function filter(){
 const q=normalize($('pk-search').value.trim());
 if(q && !savedTracks)savedTracks=tracks.map(t=>!t.classList.contains('closed'));
 if(q){let count=0;for(const l of links){const meta=groupOf.get(l);const yes=normalize(l.textContent+' '+(meta?.group||'')+' '+(meta?.track?.textContent||'')).includes(q);l.classList.toggle('pk-search-hide',!yes);if(yes)count++;}
 for(const t of tracks){setTrack(t,true);t.classList.toggle('pk-search-hide',!links.some(l=>groupOf.get(l)?.track===t&&!l.classList.contains('pk-search-hide')));}
 document.querySelectorAll('.navgroup').forEach(g=>g.classList.add('pk-search-hide'));$('pk-search-result').hidden=false;$('pk-search-result').textContent=`${count} mục phù hợp`;
 }else{document.querySelectorAll('.pk-search-hide').forEach(x=>x.classList.remove('pk-search-hide'));if(savedTracks){tracks.forEach((t,i)=>setTrack(t,savedTracks[i]));savedTracks=null;openTrackFor(current);}$('pk-search-result').hidden=true;}
}
$('pk-search').addEventListener('input',filter);$('pk-clear-search').addEventListener('click',()=>{$('pk-search').value='';filter();$('pk-search').focus();});
function refreshActivity(){const n=links.filter(l=>l.classList.contains('done')).length;const done=store.get('done_'+current)==='1';$('pk-activity').textContent=`${done?'Đã ghi nhận hoạt động ở mục này':'Chưa ghi nhận hoạt động ở mục này'} · ${n}/${links.length} mục có dấu ✓ (không phải điểm thành thạo)`;links.forEach(l=>{l.setAttribute('aria-label',l.textContent.replace('✓','').trim()+(l.classList.contains('done')?' — đã có hoạt động':''));});}
function refresh(){
 if($('pk-search').value){$('pk-search').value='';filter();}
 const l=links.find(x=>x.dataset.goto===current);const m=groupOf.get(l);const path=pkPathFor(current), i=path.indexOf(current);const section=$(current);
 $('pk-track-name').textContent=(m?.track?.textContent.trim()||'Bài học')+(m?.group?' / '+m.group:'');$('pk-current-title').textContent=l?.textContent.replace('✓','').trim()||'Bài học';$('pk-lesson-position').textContent=`Mục ${i+1} / ${path.length} · ${path===PK_PATHS[0]?"Lộ trình chính":"Nhánh tự chọn"}`;
 $('pk-prev').disabled=i===0;$('pk-next').disabled=i===path.length-1;
 links.forEach(x=>{if(x===l)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current');});
 const items=$('pk-outline-items');items.replaceChildren();$('pk-outline').open=false;
 const hs=[...section.querySelectorAll('h3,.a02-part h4')].filter(h=>!h.closest('details,.xpane,[hidden]'));
 for(const h of hs){let b=document.createElement('button');b.type='button';b.textContent=h.textContent.trim();b.addEventListener('click',()=>{h.tabIndex=-1;h.scrollIntoView({block:'start'});h.focus({preventScroll:true});});items.append(b);}
 $('pk-outline').hidden=!hs.length;refreshActivity();try{store.set('pk_ui_last_lesson',current);}catch(e){}
}
window.pkStudyUI={refresh,refreshActivity};
$('pk-prev').addEventListener('click',()=>{$('btnPrev').click();$('study-heading').focus();});$('pk-next').addEventListener('click',()=>{$('btnNext').click();$('study-heading').focus();});
links.forEach(l=>l.addEventListener('click',()=>$('study-heading').focus({preventScroll:true})));
const font=$('pk-font');function setFont(large){document.body.classList.toggle('pk-large-text',large);font.setAttribute('aria-pressed',String(large));font.textContent=large?'Chữ thường':'Chữ lớn';try{store.set('pk_ui_large_text',large?'1':'0');}catch(e){}}font.addEventListener('click',()=>setFont(font.getAttribute('aria-pressed')!=='true'));setFont(store.get('pk_ui_large_text')==='1');
$('pk-help').addEventListener('click',()=>{$('tgBtn').click();$('tgClose').focus();});
$('tgClose').addEventListener('click',()=>$('pk-help').focus());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('sidebar').classList.contains('open')){closeMenu();$('menuBtn').focus();}});
$('scrim').addEventListener('click',()=>$('menuBtn').focus());
// Native textarea remains the sole editable source. Numbers track logical lines, not wrapped display lines.
for(const r of document.querySelectorAll('.runner')){
 const ta=r.querySelector('textarea.code'), title=r.querySelector('.runner-title')?.textContent.trim()||'code', actions=r.querySelector('.runner-actions'), out=r.querySelector('.out');if(!ta||!actions||!out)continue;
 const sql=r.classList.contains('sqlrun');ta.setAttribute('wrap','off');ta.setAttribute('aria-label',`Mã ${sql?'SQL':'Python'}: ${title}`);ta.setAttribute('autocapitalize','off');ta.setAttribute('autocomplete','off');
 const editor=document.createElement('div');editor.className='pk-editor';const gut=document.createElement('div');gut.className='pk-gutter';gut.setAttribute('aria-hidden','true');const nums=document.createElement('span');gut.append(nums);ta.before(editor);editor.append(gut,ta);
 function sync(){const count=ta.value.split('\n').length;nums.textContent=Array.from({length:count},(_,i)=>i+1).join('\n');nums.style.transform=`translateY(${-ta.scrollTop}px)`;}
 ta.addEventListener('input',sync);ta.addEventListener('pk-editor-update',sync);ta.addEventListener('scroll',()=>{nums.style.transform=`translateY(${-ta.scrollTop}px)`;});sync();
 const lang=document.createElement('span');lang.className='pk-language';lang.textContent=sql?'SQL':'PYTHON';r.querySelector('.runner-bar')?.append(lang);
 const hint=actions.querySelector('.kbd-hint');if(hint)hint.textContent='Ctrl/⌘ + Enter: chạy';
 const feedback=document.createElement('div');feedback.className='pk-editor-feedback';feedback.setAttribute('role','status');
 function add(label,fn){const b=document.createElement('button');b.type='button';b.className='pk-editor-action';b.textContent=label;b.addEventListener('click',fn);actions.append(b);return b;}
 add('Thụt lề',()=>{ta.setRangeText('    ',ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input',{bubbles:true}));ta.focus();});
 add('Sao chép',async()=>{try{await navigator.clipboard.writeText(ta.value);feedback.textContent='Đã sao chép code.';}catch(e){ta.focus();ta.select();feedback.textContent='Không thể sao chép tự động. Code đã được chọn; dùng Ctrl+C hoặc menu Sao chép.';}});
 add(sql?'Tải .sql':'Tải .py',()=>{const ext=sql?'.sql':'.py';const name=title.replace(/[^\p{L}\p{N}._-]/gu,'_');const url=URL.createObjectURL(new Blob([ta.value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name.toLowerCase().endsWith(ext)?name:name+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);feedback.textContent='Đã yêu cầu tải file.';});
 actions.append(feedback);const label=document.createElement('div');label.className='pk-output-label';label.textContent='KẾT QUẢ THỰC THI';out.before(label);out.setAttribute('aria-label','Kết quả thực thi '+title);out.setAttribute('aria-live','polite');
}
for(const t of document.querySelectorAll('.lesson table')){if(t.closest('.a02-table,.pk-table-scroll'))continue;const d=document.createElement('div');d.className='pk-table-scroll';d.tabIndex=0;d.setAttribute('role','region');d.setAttribute('aria-label','Bảng dữ liệu, có thể cuộn ngang');t.before(d);d.append(t);}
// Existing lesson navigation retains all 80 entries. Restore only on bare URL, not explicit hashes.
const last=store.get('pk_ui_last_lesson');if(!location.hash&&LESSONS.includes(last))showLesson(last,false);else refresh();
})();
