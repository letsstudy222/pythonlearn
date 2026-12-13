/* Static trusted lesson registry. Never accepts uploaded content or learner input. */
const PKContent=(()=>{
 'use strict';
 const modules=new Set(), rows=new Map(), errors=[];let order=[];
 function register(name,items){
  if(modules.has(name)||!Array.isArray(items)){errors.push('Module trùng hoặc sai định dạng: '+name);return;}
  modules.add(name);
  for(const item of items){
   if(!item||!/^\w+$/.test(item.id)||rows.has(item.id)||typeof item.title!=='string'||!Array.isArray(item.prerequisites)||typeof item.html!=='string'){errors.push('Bài học trùng hoặc sai định dạng: '+item?.id);continue;}
   rows.set(item.id,Object.freeze({...item,module:name,prerequisites:Object.freeze([...item.prerequisites])}));
  }
 }
 function mount(){
  const anchors=[...document.querySelectorAll('template[data-pk-mount]')];
  order=[...document.querySelectorAll('.lesson-link')].map(x=>x.dataset.goto);
  const ids=anchors.map(x=>x.dataset.pkMount);
  if(new Set(ids).size!==ids.length||new Set(order).size!==order.length||rows.size!==ids.length||ids.length!==order.length||order.some(id=>!ids.includes(id)))errors.push('Danh sách bài và điều hướng không khớp.');
  const visiting=new Set(),visited=new Set();
  function visit(id){if(visiting.has(id)){errors.push('Điều kiện trước tạo vòng: '+id);return;}if(visited.has(id))return;const row=rows.get(id);if(!row){errors.push('Thiếu bài: '+id);return;}visiting.add(id);row.prerequisites.forEach(visit);visiting.delete(id);visited.add(id);}
  ids.forEach(visit);
  const fragments=[];
  for(const a of anchors){const row=rows.get(a.dataset.pkMount);if(!row)continue;const t=document.createElement('template');t.innerHTML=row.html;const section=t.content.firstElementChild;
   if(t.content.children.length!==1||!section?.matches('section.lesson')||section.id!==row.id||t.content.querySelector('script'))errors.push('Cấu trúc bài không hợp lệ: '+row.id);
   else fragments.push([a,t.content]);
  }
  if(errors.length){
   // Do not expose a partially initialized course or allow exporting incomplete backups.
   for(const a of anchors){const section=document.createElement('section');section.className='lesson';section.id=a.dataset.pkMount;a.replaceWith(section);}
   document.body.classList.add('pk-content-broken');document.getElementById('pk-content-error').hidden=false;
   document.getElementById('sidebar').inert=true;document.getElementById('study-heading').inert=true;
   window.pkBoot?.issues.push(...errors.slice(0,12));
   console.error('PythonLearn content:',errors.join('; '));return false;
  }
  fragments.forEach(([a,fragment])=>a.replaceWith(fragment));return true;
 }
 return Object.freeze({register,mount,ids:()=>[...order],get:id=>rows.get(id),moduleCount:()=>modules.size});
})();
