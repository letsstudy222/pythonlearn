# A02/P02 — Chuẩn giáo trình và bài mẫu
Khung thiết kế từ alpha.2, cập nhật đến alpha.9 · 12/12/2026. Đây là thiết kế chương trình, không phải danh sách bài đã triển khai. Bài mẫu l2, l7, l9 và B06a đã được chuyển thành nội dung chính; ví dụ cũ còn trong phần bổ sung để giữ bài làm. B06b thêm kiểm tra và ôn tập chương 1.

## Bản đồ học tập và điều kiện tiên quyết
Mỗi mã dưới đây là ID ổn định dự kiến cho nội dung mới, chưa thay ID cũ. Xem AUDIT.md để biết mapping chi tiết 80 mục cũ. Đọc trước nếu muốn, không khóa cứng. Mốc tuần chỉ tham khảo; điều kiện đạt là năng lực, không phải thời gian.

| Module | Kiến thức theo thứ tự | Điều kiện trước | Đầu ra |
|---|---|---|---|
| M00 | Máy tính, dữ liệu, chương trình, chạy code, AI gia sư, an toàn | Không | Chạy và giải thích print; biết cách xin gợi ý |
| M01a | print, tên/giá trị, int/float/str/bool, toán tử, chuỗi, input, chuyển kiểu | M00 | Tính tiền từ dữ liệu mẫu |
| M01b | So sánh, điều kiện, boolean, for/range, while, tích lũy | M01a | Tính tổng, kiểm tra giới hạn và vòng rỗng |
| M01c | list, index, duyệt, mutable/alias, dict, tuple/set cơ bản | M01b | Tổ chức nhiều đơn hàng |
| M01d | def/call, tham số/đối số, return/None, scope, phân rã | M01c | Hàm tính tiền có đầu vào biên |
| M02a | Traceback, lỗi logic, exception, kiểm thử đơn giản | M01d | Tìm lỗi, viết kiểm thử cơ bản |
| M02b | File/path, CSV/JSON, module/import, cài Python, VS Code, terminal, pip/venv | M02a | Chạy file .py thật, dữ liệu cục bộ |
| M02c | Git, logging, type hint, pytest, OOP cơ bản | M02b | Dự án nhiều file có kiểm thử |
| M03a | CSV/Excel, Pandas, kiểm tra dữ liệu, thống kê mô tả | M02b | Báo cáo dữ liệu |
| M03b | SQL, SQLite, truy vấn có tham số | M02b, M01c | Lưu và truy vấn dữ liệu |
| M03c | HTTP, JSON, API, status, timeout/retry, automation | M02c, M03a | Quy trình báo cáo tự động |
| M04a | LLM, token, ngữ cảnh, hallucination, prompt/context | M00, M03c | Kiểm chứng phản hồi AI |
| M04b | AI API, cấu trúc đầu ra, validation, tool calling, evals, chi phí | M04a | Trợ lý trích xuất có kiểm thử |
| M05a | Tìm kiếm từ khóa, embedding, RAG, nguồn, từ chối khi thiếu dữ liệu | M04b, M03b | Hỏi đáp tài liệu có nguồn |
| M05b | Workflow cố định, agent đơn, allowlist, giới hạn, MCP nhập môn | M04b, M05a | Quy trình có kiểm soát |
| M06 | FastAPI, giao diện, triển khai, bảo mật, capstone | M02c, M03c, M04b; M05 nếu dùng RAG/agent | Sản phẩm có README, test, giới hạn |

Mapping chính: l0/l1 → M00/M01a; l2–l5/p1/q1 → M01a; l6–l7 → M01b; l8/l10/l13/l17/l18 → M01c; l9/l20 → M01d; l11 → M02a; l12/l14/l19/l21/m1… → M02b; l15/p3/q3 → M02c; d* → M03a và nhánh dữ liệu; s* → M03b và nhánh SQL. Các mục e*, x*, b*, g*, v1, dự án/quiz chuyên ngành: giữ theo AUDIT.md, xác định điều kiện trước khi chuyển. Dự án Nhà Nắng Coffee dx0 và các mảnh ghép giữ nguyên, bổ sung dự án từ vựng/website/tool tự động hóa sau. Các module AI mới chưa có bản đầy đủ. Kiến thức input chuyển kiểu giải thích sớm ở M01a; ví dụ mutable, scope chỉ mở rộng khi đủ kiến thức.

## Hợp đồng nội dung bài học (schema thiết kế, chưa phải định dạng runtime chính thức)
- `id`, `legacyIds`, `moduleId`, `version`, `title`, `prerequisites[]`, `outcomes[]`, `estimatedMinutes`, `status` (draft/reviewed/tested).
- `context`, `plainExplanation`, `technicalExplanation`, `glossary[]` (ký hiệu/thuật ngữ/định nghĩa), `commonMistakes[]` (triệu chứng, nguyên nhân, cách kiểm chứng và sửa), `deepDive` (tùy chọn).
- `activities[]`: mỗi hoạt động có ID ổn định, dạng predict/run/trace/modify/debug/make/AI-review/review, chỉ dẫn, code mẫu hoặc starter, môi trường (web/local/Colab), dự đoán/đáp án, `testCases[]` (input, expected output/exception, purpose), 3 gợi ý tăng dần, lời giải, biến thể. Không dùng kết quả giả như thực thi thật; trace cố định ghi nhãn; code mẫu tự biên soạn.
- `assessment`: các tiêu chí và evidence; `sources[]`: URL, phần tham chiếu, ngày kiểm tra; `qa`: compile/run, kiểm thử thường/biên/sai, giới hạn môi trường; `migration`: khóa lưu cũ, mapping, nguy cơ mất bài.
- Khi tách JSON ở A05: kiểm tra ID trùng, prerequisites thiếu hoặc vòng, trường bắt buộc, URL, runner ID ổn định. Không đổi khóa code cũ cho đến khi có migration test. Nội dung HTML/JSON phải hiển thị an toàn, không đưa đầu vào người học vào innerHTML.

## Trình tự một bài mẫu
1. Bối cảnh, mục tiêu, điều kiện trước. Dùng ví dụ nhỏ có dữ liệu cụ thể.
2. Predict → Run → Investigate → Modify → Make (PRIMM); giải thích bằng tiếng Việt, thuật ngữ tiếng Anh đi kèm. Tách lý thuyết thành 4 tầng: đơn giản, kỹ thuật, lỗi khó, mở rộng. Bài ngắn 5–20 phút hoặc chia thành các phần như mẫu.
3. Tìm lỗi (kể cả chạy đúng cú pháp nhưng sai kết quả), gợi ý theo cấp, tự sửa, giải thích vì sao.
4. AI hỗ trợ qua prompt sao chép tự nguyện, không gửi bí mật, không tự động gọi API. Hỏi nguyên nhân và cách test trước lời giải.
5. Bài độc lập, kiểm tra đầu vào bình thường/biên/sai nếu phù hợp; bài biến thể sau khi xem đáp án. Không gọi bảng kiểm thủ công là tự chấm. Chỉ đánh giá nội dung trong mục tiêu; bài số không âm có thể giới hạn miền đầu vào, dạy validation sau.
6. Gắn dự án, tổng kết, ôn tập và nguồn. Sau A03–A05 tích hợp hệ thống gợi ý, ôn tập, glossary và tiến độ; chưa tuyên bố đã có.

## Rubric đề xuất cho bài/chương
| Năng lực | Trọng số | Bằng chứng |
|---|---:|---|
| Hiểu | 20 | Giải thích đúng khái niệm, ký hiệu |
| Đọc và dự đoán | 20 | Đúng đầu ra và giải thích bước chạy |
| Debug | 20 | Chẩn đoán, sửa, kiểm chứng nguyên nhân |
| Tự viết | 25 | Tự làm biến thể và đạt ca kiểm thử |
| Làm việc cùng AI | 15 | Phát hiện sai và kiểm chứng đề xuất |
Mốc đề xuất: 80/100 và không bỏ qua bài độc lập; không khóa cứng bài sau. Điểm rubric không tự động tính trong alpha.2, cần A03/A05/P06–P08. Tiến độ cũ là đã chạy, không đồng nghĩa thành thạo. Chu kỳ ôn đề xuất 0/1/3/7/14/30 ngày, điều chỉnh theo lỗi.

## Nghiên cứu và quyết định A02
- https://www.raspberrypi.org/teach/pedagogy — đọc code trước khi viết; PRIMM, worked examples, debug. Áp dụng các bài mẫu dự đoán, trace, sửa và biến thể. Nghiên cứu giảng dạy chủ yếu trong trường học; chưa đánh giá hiệu quả với người tự học Việt Nam.
- https://cs50.harvard.edu/python/notes/0/ và https://cs50.harvard.edu/python/notes/2/ — tham khảo lời gọi, giá trị trả về, biến, vòng lặp. Đưa return và test biên vào ví dụ đơn giản. Chưa xem toàn bộ video.
- https://cs50.harvard.edu/python/syllabus/ — đối chiếu các nhóm kỹ năng, không bê nguyên thứ tự.
- https://docs.python.org/3.12/tutorial/introduction.html và https://docs.python.org/3.12/tutorial/controlflow.html — chuẩn ngữ nghĩa số, chuỗi, range, for, while và def. Dùng cú pháp tương thích với Pyodide cũ; không coi CPython test là chứng nhận browser.
- Nội dung được đối chiếu với bản alpha.1; các bài cũ vẫn ở nguyên vị trí để bảo toàn dữ liệu. Bài mẫu viết mới, không sao chép bài tập nguồn. Chưa thực hiện tự động chấm code hay cải tạo runner; A04 cần làm an toàn timeout, stop và state.

## Điều chỉnh alpha.5
- 3 bài mẫu l2/l7/l9 là luồng chính; ví dụ cũ có thể mở trong phần bổ sung. Giữ toàn bộ runner và khóa, chưa xóa ví dụ. Bổ sung 4 kiểu dữ liệu, tên biến, break/continue vào luồng chính.
- Điều hướng tạm thời: 47 mục chính (nhóm 01–03); 33 mục tự chọn. Chưa phát hành nội dung API/AI mới. l13/l17 chuyển vào luồng chính để đáp ứng điều kiện trước quiz/dự án; G3 là dự án tự chọn sau kiến thức Pandas/biểu đồ nâng cao. Các bài tổng hợp cũ giữ nguyên, sẽ kiểm duyệt lại theo map M00–M06.
- Schema nội dung ở trên vẫn là đề xuất; chưa chuyển toàn bộ HTML sang JSON. A05b cần thử schema module nhỏ trước khi chuyển hàng loạt.


## Điều chỉnh alpha.6 (A05b)
- Định dạng runtime hiện tại là 10 bundle JS đăng ký bản ghi `{id, order, title, prerequisites, review, html}`. `html` là nguồn bài duy nhất, được chuyển nguyên từ alpha.5; chỉ dùng dữ liệu do dự án biên soạn. `review` sample-reviewed (3 bài mẫu) hoặc legacy-pending (77 bài cũ); metadata chưa là chứng nhận nội dung. `prerequisites` là danh sách ID khuyến nghị, không khóa cứng; kiểm tra đồ thị không vòng, đủ ID, thứ tự bài chính. Schema giàu hoạt động ở A02 vẫn là mục tiêu, sẽ bổ sung dần theo B06.
- Đầu bài có liên kết ôn và prompt AI tùy mục đích. Không tự thu code hoặc tự gọi API. Từ điển/giải lỗi offline đã sửa và mở rộng; những chẩn đoán là gợi ý cần xác minh. Không gọi trợ giảng quy tắc là AI thật.
- Nghiên cứu: Raspberry Pi Foundation pedagogy / quick-reads (formative check-ins, misconceptions); Python tutorial errors (traceback); MDN template (fragment). Tạo bài mới theo nhóm nhỏ, tự chạy ví dụ/ca lỗi/biên bằng CPython và ghi rõ giới hạn khi chưa kiểm chứng Pyodide.

## B06a alpha.7 — quy chuẩn triển khai bài cơ bản
- l0 mô hình input–process–output, thao tác chạy/sửa/chạy lại; l1 print/nháy/ghi chú; l2 tên và phép gán; l3 phép toán/floor division/round; l4 index/slice/f-string/chuỗi bất biến; l5 input nhiều dòng và chuyển kiểu; l6 so sánh/nhánh/thụt lề/ngưỡng; l7 range/while/cộng dồn. Lời giải và biến thể có miền dữ liệu rõ; lỗi ngoại lệ tự động học sau. Không bắt đầu bài bằng một cú pháp nâng cao chưa giải thích.
- Năm bài chính mới `b06-l1`, `b06-l3`, `b06-l4`, `b06-l5`, `b06-l6`: 3 chặng đọc và chạy, debug+AI, tự làm; 3 gợi ý rồi lời giải; bảng kiểm thủ công. 12 formative questions trong l0–l7 có feedback riêng theo lựa chọn (không phải đánh giá thành thạo). 5 nhóm ví dụ cũ mở rộng, giữ key. Nguồn: CS50P notes 0/1, docs Python 3.12, Raspberry Pi pedagogy; xem PROJECT_STATUS. Giữ B06b để đánh giá độc lập, ôn tập và tiến độ; không tự chấm code khi chưa kiểm chứng runtime thật.

## B06b alpha.8 — đánh giá và ôn tập
- Đánh giá bằng bằng chứng riêng, không cộng điểm cho mỗi lần chạy: tự đánh dấu đọc; hoạt động cũ; lần kiểm tra chủ đề gần nhất; kết quả bài code có input/output cụ thể. Chưa kết luận thành thạo từ các chỉ số này. Câu hỏi 2 biến thể/chủ đề, phản hồi sau khi nộp đủ. Phân biệt kiểm tra và luyện lại, không có giám sát dùng AI.
- Ôn tập ngắt quãng: 1/3/7/14/30 ngày sau lần đúng hạn, sai hẹn lại 1 ngày; đúng trước hạn không tăng cấp hoặc dời hạn. Đây là lịch thiết kế ban đầu, không phải công thức được chứng minh tối ưu. Thêm ngân hàng biến thể thực hành mới khi mở rộng B07/B08.
- Bài tổng hợp l0–l7: đọc n, giá, lọc âm, đếm từ ngưỡng, hai output. Ca thông thường/biên/miền hợp lệ; chưa yêu cầu try/except. 3 gợi ý, lời giải (gắn cờ), bài biến thể tự kiểm. Chấm với runtime thật qua Worker, không ghi nhận nếu hạ tầng lỗi hoặc bị dừng, sửa code vô hiệu hóa kết quả. Bộ test không đủ chứng minh tính đúng mọi đầu vào. Cổng runtime thật còn mở.
- Nguồn: Dunlosky et al. 2013 (practice testing/distributed practice); check50 và CS50P notes 5; Pyodide 0.26.4. Xem PROJECT_STATUS cho URL, phạm vi và giới hạn.


## B07a alpha.9 — cấu trúc dữ liệu
- L8: list → index/slice → thay đổi tại chỗ → alias/rebind → copy nông → list lồng → lọc danh sách không sửa dữ liệu gốc. Không gọi max trên list rỗng. Đặt bài tập tham chiếu sau khi đã đọc và chạy ví dụ. Visual Lab minh họa cố định, không đọc code tùy ý.
- L10: dict key/value/get/items → tuple và set → chọn kiểu → list chứa dict → cộng dồn theo tên. Giả định bản ghi đủ khóa và đúng kiểu; validation dữ liệu sai định dạng thuộc B08/C09. Dùng sorted để không phụ thuộc thứ tự set.
- Hai bài có câu dự đoán, phản hồi riêng, gợi ý 3 cấp, lời giải, trường hợp biên, AI practice và bài biến thể. Không thêm chứng nhận thành thạo; không thay hệ thống ôn tập B06. Nguồn Python 3.12, Helsinki MOOC part 5, Raspberry Pi pedagogy. B07b hoàn thiện hàm, dữ liệu mutable khi gọi hàm, dự án và đánh giá chương 2.


## B07b alpha.10 — Hàm và đánh giá chương 2
- L9: đọc mẫu cũ trước, sau đó 4 phần nhỏ. Dạy def/call/return, tham số theo tên, scope riêng cho từng lời gọi, NameError/UnboundLocalError, cùng tham chiếu khi truyền mutable, khác biệt mutation/rebinding, list copy nông và None thay mặc định mutable (mở rộng). Trace cố định 8 bước, không chạy code tùy ý. Bài loc_gia giữ thứ tự, giữ đầu vào, kiểm list rỗng/trùng/ngưỡng. Khuyến nghị kiểm AI bằng cả return lẫn đầu vào, không chỉ nhìn print.
- Lộ trình bài 8 → 9 → 10 → p2/q2, giữ bài tập/quiz cũ. Chương 2 có 3 chủ đề với hai biến thể, lịch ôn chung nguyên tắc B06 nhưng dữ liệu độc lập. Dự án tong_hop nhận list dict phẳng hợp lệ về kiểu, lọc món/SL, trả dict 3 khóa; test 8 trường hợp, kiểm kiểu trả về/khóa và đầu vào trước/sau. Không bắt buộc cú pháp nâng cao, không tuyên bố kiểm hết input hoặc chứng nhận độc lập. Lời giải và biến thể sau hỗ trợ, kiểm thử biến thể thủ công. B08 bắt đầu chuyển sang môi trường thật; còn gate runtime và lưu origin.

## B08a alpha.11 — Chuyển từ trình duyệt sang Python local
- M1: interpreter/editor/shell/extension → cài hoặc kiểm tra Python theo OS → mở workspace VS Code, chọn interpreter → hello.py → cwd/đường dẫn → lỗi thường gặp → tải bài từ web, chạy lại và so sánh. Không cài bắt buộc trước khi học xong Python cơ bản. Không chạy code AI chưa đọc. Có phương án tiếp tục web/Colab nếu không có máy/quyền.
- M2: môi trường riêng theo dự án → tạo venv đúng OS → chọn interpreter và xác minh bằng check_env.py → pip theo interpreter → tùy chọn cài requests (không API) → requirements và tái tạo môi trường → chẩn đoán lỗi. Không coi dấu nhắc (.venv) là bằng chứng đủ. Không yêu cầu tắt bảo mật, sudo pip hay phá Python hệ điều hành. Hai bài có 6 câu phản hồi, tự kiểm local không chấm tự động. Giữ trình mô phỏng để luyện lệnh, gắn nhãn rõ. Nguồn và QA trong PROJECT_STATUS/AUDIT. Tiếp B08b (file/exception/module/debug/test) và B08c (Git/OOP/type hints/dự án).


## B08b alpha.12 — Ngoại lệ, debug, file, module và test
- L11: ngoại lệ vs cú pháp/logic, try/except/else/finally, kiểm chuyển kiểu và miền giá trị riêng, phân biệt None/0, không nuốt lỗi. M3: traceback nhiều tầng, lỗi xuất hiện khác nguyên nhân, tái hiện/giả thuyết/sửa một chỗ/hồi quy, breakpoint local, logging INFO/WARNING/ERROR và bí mật. Assert không thay validation sản phẩm.
- L12: RAM/file, FS trình duyệt vs local, cwd/script path, UTF-8, with, r/x/w/a, lỗi file/encoding; thực hành thư mục tạm hoặc thư mục luyện riêng, chống ghi đè. L14: import/module/package, tránh trùng tên thư viện, __main__, unittest có sẵn, template class/self trước B08c, kiểm return và lỗi. Bài mật khẩu random cũ chỉ minh họa, không dùng thật.
- Dự án Nhà Nắng B08b: 5 file tải một lần; đọc từng dòng số nguyên không âm, lỗi rõ, không âm thầm bỏ dòng sai, tổng hợp và xuất báo cáo mới, 8 test cách ly. Bài biến thể large_count kiểm sát ngưỡng và hồi quy. Không đòi cài package, không dùng dữ liệu thật, không chấm máy người học từ web. 8 câu phản hồi và 9 runner; giữ phần cũ bổ sung. B08c: Git/type hints/OOP/dự án, bổ sung đánh giá kỹ năng.

## B08c alpha.13 — Git, type hint, OOP, dự án kỹ năng thực tế
- L15: class khi dữ liệu + hành vi đi cùng, instance method/self, khởi tạo, thuộc tính riêng/chung, lỗi list class dùng chung, type hint không ép kiểu, kiểm kiểu/miền giá trị, bài SanPham 3 cấp gợi ý và biến thể. Visual Lab cố định hai đơn hàng, không chạy code tùy ý. OOP vừa đủ, kế thừa/property/dataclass nâng cao sau. Liên hệ unittest.TestCase ở L14; không dạy assert thay validation.
- M4: repo local riêng, cấu hình identity local ví dụ, stage khác working tree, diff/status/test, branch trước thử code AI, restore có cảnh báo, không reset --hard/force push; GitHub tùy chọn, bảo mật, .gitignore không xóa lịch sử, README. Terminal cũ chỉ mô phỏng, không dùng làm bằng chứng push.
- M5: dự án B08c 6 file, class DonHang, đọc dòng giá/số lượng, báo lỗi, báo cáo không ghi đè, 12 test; bài mở rộng large_count sát ngưỡng, thêm test trước sửa, checklist năng lực. 8 câu phản hồi, 5 runner mới; không chấm local từ web hoặc mở thêm khóa đánh giá. Tiếp C09 CSV/JSON, pandas, SQLite và dự án.

## C09a alpha.14 — Data Lab trước pandas
- L19: bản ghi/cột/schema, CSV quote/delimiter, DictReader/Writer, chuỗi và chuyển kiểu, mã giữ số 0, thiếu/thừa cột, UTF-8-sig và newline, bài tính tổng có dấu phẩy trong ô và biến thể giá 0.
- L21: JSON vs Python/CSV, dict/list/null/true, load/dump, kiểm kiểu/miền/khóa, JSON lỗi cú pháp vs sai schema, tránh eval, giới hạn dữ liệu lạ, kiểu không round-trip hoàn toàn. Bài kiểm báo cáo total/count, biến thể currency.
- D5: quy tắc đơn vị quan sát, khóa và nguồn; thiếu khác 0, chuẩn hóa có danh mục, trùng vs xung đột, cách ly và audit. Dự án local C09a 5 file/13 test, 12 bản ghi giả định, đầu ra sạch/cách ly/báo cáo, đối soát 12=3+8+1 và tổng giữ 70000. Tự làm biến thể 013, thêm duplicate/conflict, đọc diff/test AI. Không tự điền/xóa dữ liệu chưa xác minh. C09b dùng pandas để tái hiện quy tắc rồi dạy lọc, nhóm, tổng hợp, thống kê; C09c SQLite.


## C09b alpha.15 — Pandas cơ bản
Thứ tự chính D1 (bảng/Series/index), D4 (đọc CSV, schema, kiểu/thiếu), D2 (mask, loc, copy, sort, cột tính), D5 (validation và audit C09a), D3 (groupby, thống kê mô tả, đối soát), qd (quiz cũ). Tám câu phản hồi và chín ví dụ mới, có dự đoán, 3 gợi ý, lời giải, biến thể. Dữ liệu thống nhất với C09a, giữ giá 0, mã 001 và không tự sửa giá thiếu. Thống kê mô tả không phải kết luận nguyên nhân, outlier cần xác minh. Dự án Pandas local kiểm thử 12 ca gồm rỗng, số lớn, xung đột, ghi đè; cùng bộ validation C09a, đối chiếu từng nhóm với Python chuẩn không chứng minh dữ liệu nguồn đúng. Chưa có tự chấm code/lịch ôn chương dữ liệu. Bước sau C09c SQL/SQLite, rồi C10.

## C09c alpha.16 — SQL và SQLite
S1–S6: database, bảng, bản ghi, khóa, SELECT; WHERE và NULL; ORDER BY, LIMIT, DISTINCT; COUNT(*) vs COUNT(cột), SUM rỗng, GROUP BY/HAVING; JOIN, LEFT JOIN, cardinality, độ hạt, giá lịch sử; Python sqlite3, bind tham số, transaction, FK. 8 câu phản hồi, 8 SQL và 1 Python runner, 5 lời giải SQL, bài biến thể local. Giữ bộ SQL Lab cũ; dự án C09c riêng dùng dữ liệu C09a và cùng validation, so sánh Python/Pandas/SQLite. Dạy đối soát không đồng nghĩa xác minh nguồn, không dùng DISTINCT để che nhân dòng. Dự án có 12 Unit Test, không chấm local từ web. C10 tiếp theo: HTTP/API, timeout/retry, validation, logging, automation có kiểm soát.

## C10a alpha.17 — HTTP và hợp đồng API
A1 (api1): API khác HTTP/REST, client/server, cấu trúc URL/endpoint/method, header/body, GET vs POST, status 2xx/4xx/5xx, 204 không body, 429 và Retry-After, transport timeout không xác định side effect. A2 (api2): schema JSON, bool vs int, urllib Request/response, Content-Type/size/UTF-8/status, validation, timeout I/O, key/token ngoài frontend; HTTPS/TLS không tắt kiểm chứng, local env không phải vault. 4 ví dụ web trên dữ liệu mẫu, 5 câu phản hồi, 3 gợi ý/bài và biến thể. Dự án local 4 file/15 test: GET menu/item, POST quote chỉ tính, cố ý trả 429, phân biệt server không chạy và dữ liệu sai. Không cần Internet/API trả phí. C10b sẽ thêm retry có giới hạn, idempotency, logging, đối soát và báo cáo tự động; chưa tự chấm local.

## C10b alpha.18 — Workflow tự động hóa có kiểm soát
A3 (api3): mô tả input/output và side effect, timeout I/O vs deadline, retry có giới hạn 3 lần tổng cộng, backoff/jitter, Retry-After giây hoặc HTTP-date, không retry lỗi schema/auth hoặc POST tạo đơn không có hợp đồng. A4 (api4): ID bất biến, dedupe vs conflict, SQLite transaction, commit/rollback, state bền vững, logging tối thiểu, ghi báo cáo dẫn xuất file tạm/os.replace, recover. 4 runner mới (mô phỏng retry/decision, Dictionary và SQLite RAM), 6 câu phản hồi, gợi ý 3 cấp, bài biến thể. Dự án local 5 file/13 test; GET dữ liệu giả định, 3 đơn/4 phần/70000, chạy lại 0 mới/3 trùng, --recover khi API dừng. Thêm ID 004 → 4 đơn/5 phần/90000; sửa ID cũ → rollback. Không chấm local, không tự lên lịch, không đưa token lên web. D11 tiếp: LLM/token/context, kiểm chứng AI, prompt và evals cơ bản.

## D11 alpha.19 — AI Literacy
AI1 (ai1): AI/ML/DL/GenAI/LLM, training/inference, token/attention/temperature, hallucination, lựa chọn code xác định vs LLM. AI2 (ai2): prompt, context engineering, ngân sách token giả định, ràng buộc, nguồn, unknown, prompt injection và bảo mật; thực hành A/B tùy chọn có kiểm soát. AI3 (ai3): eval, schema/correctness/grounding/abstention, model selection, chi phí giả định, grader offline 6 ca (bao gồm giá 0, thiếu nguồn, chỉ dẫn xung đột). Mẫu không phải LLM thật. Có hướng dẫn chatbot tùy chọn và Ollama local tham khảo chưa chạy. Bài tự làm thêm ca và unit test, không dùng mẫu làm chứng nhận năng lực. Tiếp D12a API adapter và structured output.

## D12a alpha.20 — API adapter, structured output
AI4 (ai4): client/model/provider/adapter, envelope, fixture vs local/cloud, usage, timeout và chi phí. AI5 (ai5): JSON/schema/validation nghiệp vụ, refusal/incomplete, project local một ca và mock provider, test độc lập. Dự án mặc định offline không gọi mạng; Ollama/OpenAI tùy chọn, chưa chạy thật. 4 runner, 6 câu hỏi. Tiếp D12b tool calling giới hạn quyền.

## D12b alpha.21 — Tool Calling và quyền thực thi
AI6 (ai6): model chỉ đề nghị, host kiểm và thực thi; tool schema, call_id, JSON arguments, allowlist, strict type/keys/range. AI7 (ai7): trace, giới hạn 3 call/4 lượt, quyền vs xác nhận từ người dùng, bản nháp RAM, kiểm chứng final bằng expected và tool output. 4 runner, 6 câu phản hồi, gợi ý 3 cấp/bài, biến thể. Dự án offline 5 file/21 Unit Test; 2 tool đọc, 1 lưu nháp RAM; fixture không phải LLM, không dùng để đo model. Tiếp D13a keyword retrieval, chunking và embedding/cosine; D13b RAG có nguồn, abstention và eval.


## D13a alpha.22 — Retrieval và embedding
AI8 (ai8): document/chunk/query/index/top-k, vị trí word_start/end, overlap, Unicode NFC/casefold, keyword, trường hợp mất điều kiện và bỏ sót cách diễn đạt. AI9 (ai9): vector đếm/TF-IDF vs embedding học máy, cosine/zero vector, cùng không gian, source-level Recall@k, precision và ca không có nguồn. 4 runner, 6 câu phản hồi, gợi ý 3 cấp, biến thể. Lab 6 file/18 test offline, 6 tài liệu và 9 ca (8 có nguồn); macro recall .8125/.875, không benchmark; embedding local tùy chọn chưa thử. D13b tiếp RAG có bằng chứng và eval, không tự phát sinh phí.

## D13b alpha.23 — RAG và đánh giá
AI10 (ai10): retrieve/assemble/generate/verify, ngân sách context, citation vs grounding, giữ điều kiện, unknown khi thiếu. AI11 (ai11): conflict theo nguồn đã rà soát, indirect injection, eval recall và đáp án tách biệt, ca thiếu nguồn và từ chối sai. Dự án extractive RAG offline chủ đề cố định, tùy chọn xuất prompt + chấm JSON từ chatbot; 4 runner, 6 formative checks, 2 bài độc lập có 3 gợi ý. Chuẩn đầu ra: giải thích vì sao nguồn hợp lệ chưa đủ, tìm ca retrieval sai, kiểm quote/ID thật, không bịa khi thiếu, không cấp quyền từ tài liệu. Chưa chấm năng lực dài hạn hoặc kiểm chứng LLM thật. Tiếp D14a.

## Alpha.24 — Cổng hoàn thiện theo thứ tự
Không mở thêm bài D14 trong đợt này. Giáo trình đã có giữ nguyên, ưu tiên nghiệm thu A04 rồi A05, B06, B07, B08, C09, C10, D11, D12, D13 trước khi mở D14. Đối với mỗi khối học, kiểm chứng đầu ra độc lập, hướng dẫn lỗi, thực hành thực sự chạy được, đánh giá và bài biến thể; phân biệt nội dung bắt buộc và tùy chọn. Các bài 95 mục hiện vẫn là candidate, không suy ra mức hoàn thiện từ số bài. Xem PROJECT_STATUS.md cho điều kiện chuyển khối.


## Alpha.25 — Cổng A04 chưa đóng
Giữ nguyên 95 bài và 431 ô thực hành. Không mở thêm chương. QA tích hợp 22 ca dùng trang học trong iframe RAM, kiểm runtime, editor và dữ liệu thật pk_data; fixture/mock không phải bằng chứng nghiệm thu. Cần báo cáo thật từ môi trường mục tiêu để tiếp tục.


## Alpha.26 — A04 tiếp tục hoàn thiện, không thêm nội dung
Giữ nguyên 95 mục học tập, 431 ô thực hành, 12 module và toàn bộ prerequisite. Chỉ sửa phân loại lỗi runtime: lỗi nạp thư viện, lỗi Python, lỗi file và lỗi runtime có hướng dẫn riêng. Không đánh dấu A04 đạt khi chưa có báo cáo chạy Pyodide thật.
