/* B07a fixed teaching trace; never evaluates arbitrary learner code. */
(()=>{'use strict';
const steps=[
 ['Bắt đầu',{}, {},'Chưa tạo danh sách nào.'],
 ['a = [20, 35]',{a:'A'},{A:[20,35]},'Tên a liên kết tới danh sách A.'],
 ['b = a',{a:'A',b:'A'},{A:[20,35]},'Hai tên cùng liên kết tới A; không có bản sao.'],
 ['b.append(50)',{a:'A',b:'A'},{A:[20,35,50]},'Thay đổi A tại chỗ. Cả a và b nhìn thấy giá trị mới.'],
 ['print(a, b)',{a:'A',b:'A'},{A:[20,35,50]},'In [20, 35, 50] hai lần.'],
 ['c = a.copy()',{a:'A',b:'A',c:'B'},{A:[20,35,50],B:[20,35,50]},'Tạo list B mới. Các phần tử số không thay đổi được.'],
 ['c[0] = 99',{a:'A',b:'A',c:'B'},{A:[20,35,50],B:[99,35,50]},'Thay phần tử đầu của B; A giữ nguyên.'],
 ['print(a, c)',{a:'A',b:'A',c:'B'},{A:[20,35,50],B:[99,35,50]},'In nội dung hai list khác nhau.'],
 ['b = [7]',{a:'A',b:'C',c:'B'},{A:[20,35,50],B:[99,35,50],C:[7]},'Chuyển liên kết của b tới C. a vẫn liên kết tới A.'],
 ['print(a, b)',{a:'A',b:'C',c:'B'},{A:[20,35,50],B:[99,35,50],C:[7]},'In [20, 35, 50] và [7]. Hoàn thành.']
];
for(const root of document.querySelectorAll('[data-b07-visual="alias"]')){
 let step=0;const line=root.querySelector('.b07-line'),map=root.querySelector('.b07-map'),info=root.querySelector('.b07-explanation');
 function render(){const [code,names,objects,description]=steps[step];line.textContent=`Bước ${step}/${steps.length-1} · ${code}`;map.replaceChildren();
 for(const [id,values] of Object.entries(objects)){
  const box=document.createElement('div');box.className='b07-object';const label=document.createElement('div');label.className='b07-names';label.textContent=Object.keys(names).filter(n=>names[n]===id).join(', ')+' → List '+id;
  const value=document.createElement('code');value.textContent='['+values.join(', ')+']';box.append(label,value);map.append(box);
 }
 if(!map.childElementCount){const p=document.createElement('p');p.textContent='Chưa có đối tượng.';map.append(p);}
 info.textContent=description;root.querySelector('[data-step="prev"]').disabled=step===0;root.querySelector('[data-step="next"]').disabled=step===steps.length-1;
 }
 root.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{const action=button.dataset.step;step=action==='reset'?0:Math.max(0,Math.min(steps.length-1,step+(action==='next'?1:-1)));render();}));render();
}
const calls=[
 ['Bắt đầu','Chưa có a, b.','Chưa gọi hàm.','Chưa thực thi.'],
 ['def thanh_tien(gia, sl):','Tên thanh_tien → hàm','Chưa gọi hàm.','Định nghĩa hàm; thân hàm chưa chạy.'],
 ['a = thanh_tien(20000, 2)','Đang chờ gán a','gia = 20000; sl = 2','Tạo phạm vi cục bộ cho lời gọi 1.'],
 ['tong = gia * sl','Đang chờ gán a','gia = 20000; sl = 2; tong = 40000','Tính tong cục bộ.'],
 ['return tong → a = 40000','a = 40000','Lời gọi 1 kết thúc','Giá trị được trả về; tên a được gán.'],
 ['b = thanh_tien(15000, 3)','a = 40000; đang chờ gán b','gia = 15000; sl = 3','Lời gọi 2 có tên cục bộ riêng.'],
 ['tong = gia * sl','a = 40000','gia = 15000; sl = 3; tong = 45000','Tính kết quả mới.'],
 ['return tong → b = 45000','a = 40000; b = 45000','Lời gọi 2 kết thúc','Giá trị a giữ nguyên.'],
 ['print(a, b)','a = 40000; b = 45000','Không có lời gọi thanh_tien đang chạy','In 40000 45000.']
];
for(const root of document.querySelectorAll('[data-b07-visual="call"]')){
 let step=0;const line=root.querySelector('.b07-line'),map=root.querySelector('.b07-map'),info=root.querySelector('.b07-explanation');
 function render(){const [code,outside,local,explain]=calls[step];line.textContent=`Bước ${step}/${calls.length-1} · ${code}`;map.replaceChildren();for(const [title,value] of [['Phạm vi ngoài',outside],['Phạm vi cục bộ',local]]){const box=document.createElement('div');box.className='b07-object';const label=document.createElement('div');label.className='b07-names';label.textContent=title;const body=document.createElement('code');body.textContent=value;box.append(label,body);map.append(box);}info.textContent=explain;root.querySelector('[data-step="prev"]').disabled=step===0;root.querySelector('[data-step="next"]').disabled=step===calls.length-1;}
 root.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{const action=button.dataset.step;step=action==='reset'?0:Math.max(0,Math.min(calls.length-1,step+(action==='next'?1:-1)));render();}));render();
}
})();
