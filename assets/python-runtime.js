/* A04 controller. One request at a time, worker termination on stop/timeout. */
(()=>{'use strict';
 const workerURL=new URL('python-worker.js',document.currentScript.src);let worker=null,job=null,next=0;
 const bar=document.createElement('aside');bar.className='pk-runtime-bar';bar.hidden=true;
 const status=document.createElement('span');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const stop=document.createElement('button');stop.type='button';stop.textContent='Dừng Python';
 const reset=document.createElement('button');reset.type='button';reset.textContent='Làm mới Python';
 const dismiss=document.createElement('button');dismiss.type='button';dismiss.textContent='Ẩn';
 bar.append(status,stop,reset,dismiss);document.body.append(bar);
 const lost='File/biến tạm trong Python đã bị xóa; code và tiến độ học đã lưu không bị xóa.';
 function notify(text){bar.hidden=false;status.textContent=text;stop.hidden=!job;reset.hidden=!!job;dismiss.hidden=!!job;}
 function dispose(){if(worker){worker.terminate();worker=null;}}
 function end(err){const j=job;if(!j)return;job=null;clearTimeout(j.timer);clearTimeout(j.total);if(err){notify(err.kind==='python'?'Python báo lỗi. Xem chi tiết ở kết quả của bài đang chạy.':err.message.slice(0,260));j.reject(err);}else{notify('Python sẵn sàng · file tạm còn trong phiên hiện tại.');j.resolve();}}
 function fail(reason,kind='runtime'){dispose();const err=new Error(reason+' '+lost);err.kind=kind;end(err);}
 function timer(ms){clearTimeout(job.timer);job.timer=setTimeout(()=>fail('Đã dừng do quá thời gian cho phép.','timeout'),ms);}
 function spawn(){const w=new Worker(workerURL);w.onmessage=e=>{
  if(w!==worker||!job||e.data?.id!==job.id)return;const m=e.data;
  try{if(m.type==='phase'){notify(m.text);job.onEvent(m);timer(m.phase==='running'?30000:180000);}
  else if(m.type==='done')end();else if(m.type==='error'){if(m.stage==='loading'){fail('Không tải được Python. Kiểm tra kết nối mạng hoặc CDN rồi thử lại.');}else{const e=new Error(m.message);e.kind=({packages:'package',execute:'python',file:'file',setup:'runtime',plot:'runtime'})[m.stage]||'runtime';end(e);}}else job.onEvent(m);}
  catch(e){fail('Không xử lý được kết quả Python.');}
 };w.onerror=e=>{if(w===worker){e.preventDefault();fail('Không tải hoặc không khởi động được Python. Kiểm tra Internet, mở website bằng HTTPS/localhost và thử lại.');}};
 w.onmessageerror=()=>{if(w===worker)fail('Không đọc được dữ liệu từ Python.');};return w;}
 function request(op,payload,onEvent=()=>{}){if(job){const e=new Error('Một tác vụ Python đang chạy. Hãy đợi hoàn tất hoặc nhấn Dừng Python.');e.kind='busy';return Promise.reject(e);}
  return new Promise((resolve,reject)=>{job={id:++next,resolve,reject,onEvent,timer:null,total:null};notify('Đang chuẩn bị Python…');
  try{if(!worker)worker=spawn();timer(180000);job.total=setTimeout(()=>fail('Đã dừng vì vượt tổng thời gian 5 phút.','timeout'),300000);worker.postMessage({id:job.id,op,...payload});}
  catch(e){fail('Không mở được Web Worker. Hãy dùng GitHub Pages hoặc máy chủ localhost, không mở trực tiếp file HTML.');}});}
 function cancel(){if(job)fail('Bạn đã dừng Python.','stopped');}
 stop.addEventListener('click',cancel);reset.addEventListener('click',()=>{if(job)return;if(!confirm('Làm mới Python sẽ xóa file và biến tạm trong phiên. Code đã lưu không bị xóa. Tiếp tục?'))return;dispose();notify('Đã làm mới môi trường. Lần chạy tiếp theo sẽ tải Python.');});dismiss.addEventListener('click',()=>{bar.hidden=true;});
 window.PKRuntime={request,cancel,busy:()=>!!job};
})();
