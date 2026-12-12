/* Original PythonLearn question bank. Two equivalent questions per topic. */
window.PKB06Bank={topics:[
 {id:'l0',title:'Dữ liệu → xử lý → kết quả',q:[['Bạn muốn tính tiền 3 ly, mỗi ly 20.000 đồng. Dữ liệu đầu vào là gì?',['Số ly và giá mỗi ly','60.000 đồng','Phép nhân'],0,'Số ly và giá là dữ liệu vào; phép nhân là xử lý; 60.000 là kết quả.'],['Một AI đề xuất công thức tính tiền. Việc nào nên làm trước khi dùng?',['Tin ngay vì AI viết tự tin','Thử với dữ liệu có kết quả đã biết','Chỉ đổi màu giao diện'],1,'Đối chiếu với kết quả biết trước giúp phát hiện sai sót; AI không đảm bảo đúng.']]},
 {id:'l1',title:'print và dấu nháy',q:[['Dự đoán kết quả:\nprint("2 + 3")',['5','2 + 3','Lỗi'],1,'Dấu nháy tạo chuỗi; Python hiển thị nội dung văn bản, không tính phép cộng.'],['Dự đoán kết quả:\nprint(2 + 3)',['2 + 3','Lỗi','5'],2,'Không có dấu nháy bao quanh biểu thức, Python tính phép cộng trước khi in.']]},
 {id:'l2',title:'Biến và kiểu dữ liệu',q:[['Dự đoán kết quả:\nx = 4\ny = x\nx = 7\nprint(y)',['4','7','Lỗi'],0,'Gán lại x không gán lại y. y vẫn tham chiếu số 4.'],['Dự đoán kết quả:\nx = "5"\nprint(x + "2")',['7','52','Lỗi'],1,'Hai chuỗi được nối lại; nếu muốn cộng số, cần chuyển kiểu.']]},
 {id:'l3',title:'Tính toán',q:[['Dự đoán kết quả:\nprint(-7 // 2)',['-3','-3.5','-4'],2,'// làm tròn xuống về phía âm vô cùng. -3.5 làm tròn xuống là -4.'],['Dự đoán kết quả:\nprint(2 + 3 * 4)',['20','14','24'],1,'Phép nhân ưu tiên trước phép cộng. Dùng ngoặc nếu cần thứ tự khác.']]},
 {id:'l4',title:'Chuỗi và chỉ số',q:[['Dự đoán kết quả:\nprint("Python"[0])',['P','y','Lỗi'],0,'Chỉ số của ký tự đầu tiên là 0.'],['Dự đoán kết quả:\nprint("Coffee"[1:3])',['Cof','off','of'],2,'Lấy từ chỉ số 1 đến trước chỉ số 3: o và f.']]},
 {id:'l5',title:'input và chuyển kiểu',q:[['Người dùng nhập 8. Kết quả của print(input() * 2) là gì?',['16','88','Lỗi'],1,'input trả về chuỗi. Nhân chuỗi với 2 tạo hai bản nối tiếp.'],['Người dùng nhập abc. Điều gì xảy ra với int(input())?',['Trả về 0','Trả về abc','ValueError'],2,'abc không biểu diễn được số nguyên. Cần kiểm tra dữ liệu trước khi chuyển kiểu hoặc xử lý ngoại lệ ở bài sau.']]},
 {id:'l6',title:'Điều kiện',q:[['Dự đoán kết quả:\nx = 5\nif x >= 5:\n    print("A")\nelif x == 5:\n    print("B")',['A và B','A','B'],1,'Trong một chuỗi if/elif, chỉ nhánh đúng đầu tiên được thực hiện.'],['Dự đoán kết quả:\nx = 0\nif x > 0:\n    print("A")\nelse:\n    print("B")',['A','Không in gì','B'],2,'0 không lớn hơn 0, nên thực hiện else. Giá trị sát ngưỡng cần được kiểm thử.']]},
 {id:'l7',title:'Vòng lặp',q:[['Dự đoán kết quả:\ntotal = 0\nfor i in range(3):\n    total += i\nprint(total)',['3','6','0'],0,'range(3) cho 0, 1, 2; tổng là 3.'],['Dự đoán kết quả:\ni = 3\nwhile i < 3:\n    i += 1\nprint(i)',['4','3','Vòng lặp vô hạn'],1,'Điều kiện sai ngay lần kiểm tra đầu nên thân vòng lặp không chạy.']]}
],project:{starter:'# Đọc số đơn hàng, sau đó đọc giá từng đơn.\n# Tính tổng tiền hợp lệ và số đơn từ 30000 đồng.\n',solution:'n = int(input())\ntotal = 0\nlarge = 0\nfor i in range(n):\n    price = int(input())\n    if price >= 0:\n        total += price\n        if price >= 30000:\n            large += 1\nprint(total)\nprint(large)\n',cases:[
 {name:'Không có đơn hàng',lines:['0'],expected:'0\n0'},
 {name:'Một đơn dưới ngưỡng',lines:['1','29999'],expected:'29999\n0'},
 {name:'Một đơn đúng ngưỡng',lines:['1','30000'],expected:'30000\n1'},
 {name:'Một đơn âm',lines:['1','-20000'],expected:'0\n0'},
 {name:'Đơn miễn phí',lines:['1','0'],expected:'0\n0'},
 {name:'Nhiều đơn khác nhau',lines:['4','20000','35000','-5','30000'],expected:'85000\n2'},
 {name:'Tất cả đều lớn',lines:['3','30000','50000','60000'],expected:'140000\n3'},
 {name:'Tối đa 5 đơn, có giá âm và 0',lines:['5','0','-1','1','29999','30001'],expected:'60001\n1'}
]}};
