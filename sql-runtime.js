/* A05c controller: separate SQL worker, one active job, explicit cancellation. */
(()=>{'use strict';
 const scriptURL=document.currentScript?.src;let worker=null,job=null,next=0;
 const dispose=()=>{if(worker){worker.terminate();worker=null;}};
 function end(error,results,discard=false){const j=job;if(!j)return;job=null;clearTimeout(j.timer);clearTimeout(j.total);if(discard)dispose();error?j.reject(error):j.resolve(results);}
 function fail(kind,message){end(Object.assign(Error(message),{kind}),null,true);}
 function arm(ms){clearTimeout(job.timer);job.timer=setTimeout(()=>fail('timeout','Đã dừng SQL do quá thời gian cho phép. Dữ liệu mẫu sẽ được tạo lại khi chạy tiếp.'),ms);}
 function spawn(){const w=new Worker(new URL('sql-worker.js',scriptURL||document.baseURI));
  w.onmessage=({data:m})=>{if(w!==worker||!job||m?.id!==job.id)return;
   try{if(m.type==='phase'){
     if(m.phase==='running'&&!job.running){job.running=true;arm(10000);job.onPhase('running');}
     else if(m.phase==='loading'&&!job.running)job.onPhase('loading');
    }else if(m.type==='done'&&Array.isArray(m.results)){end(null,m.results);}
    else if(m.type==='error'){const kind=m.kind||'runtime';// Discard the worker after any error: an interrupted statement iterator may retain WASM allocations.
     end(Object.assign(Error(m.message),{kind}),null,true);}
    else fail('runtime','Không đọc được phản hồi SQL.');
   }catch(e){fail('runtime','Không xử lý được phản hồi SQL.');}
  };
  w.onerror=e=>{if(w===worker){e.preventDefault();fail('runtime','Không khởi động được SQL Worker. Hãy mở bằng HTTPS/localhost và thử lại.');}};
  w.onmessageerror=()=>{if(w===worker)fail('runtime','Không đọc được dữ liệu SQL.');};return w;
 }
 function request(code,seed,onPhase=()=>{}){
  if(job)return Promise.reject(Object.assign(Error('Một truy vấn SQL đang chạy. Dừng truy vấn đó hoặc thử lại sau.'),{kind:'busy'}));
  return new Promise((resolve,reject)=>{job={id:++next,resolve,reject,onPhase,running:false,timer:null,total:null};
   try{if(!worker)worker=spawn();arm(60000);job.total=setTimeout(()=>fail('timeout','Đã dừng SQL do vượt tổng thời gian 75 giây.'),75000);worker.postMessage({id:job.id,op:'run',code,seed});}catch(e){fail('runtime','Không mở được SQL Worker. Dùng HTTPS/localhost, không mở file HTML trực tiếp.');}
  });
 }
 function cancel(){if(job)fail('stopped','Bạn đã dừng SQL. Dữ liệu mẫu sẽ được tạo lại ở lần chạy tiếp theo.');}
 window.PKSQL=Object.freeze({request,cancel,busy:()=>!!job});
})();
