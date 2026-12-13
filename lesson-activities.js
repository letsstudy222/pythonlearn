
// A02 native controls, no network or new storage keys.
document.querySelectorAll('.a02-open').forEach(b=>b.addEventListener('click',()=>{const el=document.getElementById(b.dataset.sample);if(el){el.scrollIntoView({block:'start'});el.setAttribute('tabindex','-1');el.focus({preventScroll:true});}}));
document.querySelectorAll('.a02-predict').forEach(f=>f.querySelector('.a02-check').addEventListener('click',()=>{const r=f.querySelector('input:checked'), out=f.querySelector('.a02-feedback');if(!r){out.textContent='Hãy chọn một dự đoán trước.';return;}const ok=r.value===f.dataset.answer;out.textContent=ok?'Đúng! Hãy chạy code để kiểm chứng.':'Chưa đúng. Hãy chạy code, rồi đọc giải thích và thử lại.';f.querySelector('.a02-explain').open=true;}));

// B06: formative feedback on each distractor. No claim of independent mastery or storage.
for(const field of document.querySelectorAll('.b06-check')){
 const button=field.querySelector('.b06-check-btn'),feedback=field.querySelector('.b06-feedback');
 button.addEventListener('click',()=>{
  const selected=field.querySelector('input:checked');
  feedback.classList.remove('b06-ok','b06-retry');
  if(!selected){feedback.textContent='Chọn một câu trả lời trước khi kiểm tra.';return;}
  const correct=selected.value===button.dataset.correct;
  feedback.classList.add(correct?'b06-ok':'b06-retry');
  feedback.textContent=(correct?'Đúng. ':'Chưa đúng. ')+selected.dataset.feedback.replace(/^Đúng:\s*/, '');
 });
 field.addEventListener('change',()=>{feedback.textContent='';feedback.classList.remove('b06-ok','b06-retry');});
}
