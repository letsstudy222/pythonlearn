/* B08c fixed trace; does not execute learner code. */
(()=>{'use strict';
const steps=[
 ['Bắt đầu','Chưa tạo','Chưa tạo','Chưa có lời gọi.'],
 ['class DonHang:','Chưa tạo','Chưa tạo','Định nghĩa class và phương thức; chưa có đơn hàng.'],
 ['a = DonHang(20000, 2)','gia=20000; sl=2','Chưa tạo','__init__ nhận self là đối tượng mới a.'],
 ['b = DonHang(30000, 1)','gia=20000; sl=2','gia=30000; sl=1','__init__ nhận self là b; thuộc tính riêng.'],
 ['print(a.thanh_tien(), b.thanh_tien())','gia=20000; sl=2','gia=30000; sl=1','Hai lời gọi dùng self khác nhau. In 40000 30000.'],
 ['a.sl = 3','gia=20000; sl=3','gia=30000; sl=1','Thay đổi thuộc tính của a; b không đổi.'],
 ['print(a.thanh_tien(), b.thanh_tien())','gia=20000; sl=3','gia=30000; sl=1','In 60000 30000. Hoàn thành.']
];
for(const root of document.querySelectorAll('[data-b08c-visual="objects"]')){
 let step=0;const line=root.querySelector('.b07-line'),map=root.querySelector('.b07-map'),info=root.querySelector('.b07-explanation');
 function render(){const [code,a,b,desc]=steps[step];line.textContent=`Bước ${step}/${steps.length-1} · ${code}`;map.replaceChildren();for(const [title,value] of [['Object a',a],['Object b',b]]){const box=document.createElement('div');box.className='b07-object';const label=document.createElement('div');label.className='b07-names';label.textContent=title;const body=document.createElement('code');body.textContent=value;box.append(label,body);map.append(box);}info.textContent=desc;root.querySelector('[data-step="prev"]').disabled=step===0;root.querySelector('[data-step="next"]').disabled=step===steps.length-1;}
 root.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{const action=button.dataset.step;step=action==='reset'?0:Math.max(0,Math.min(steps.length-1,step+(action==='next'?1:-1)));render();}));render();
}
})();
