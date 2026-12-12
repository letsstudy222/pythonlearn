# A01/P01 — Kiểm kê và baseline (2.0-alpha.1)
Ngày 11/12/2026. Nguồn: pythonlearn-main.zip, commit 837cda69263ea1b3caf238adbbbc5d750a8ad029.

## Kết quả kiểm tra có bằng chứng
- 80 section.lesson, 80 nút điều hướng, 80 ID duy nhất; mảng LESSONS khớp thứ tự. 328 runner (269 Python, 59 SQL), 329 textarea (1 ô nhập lỗi riêng), 9 quiz. Không có runner lệch ID cha.
- So sánh trước/sau: tất cả runner, quiz, thứ tự ID và toàn bộ script JS giống hệt. Khóa localStorage theo logic cũ không đổi. Đây là kiểm tra cấu trúc, không phải chạy migration trong browser.
- `node --check` script JS: đạt. Compile 269 ô Python bằng CPython 3.13.5, có cờ top-level await: 268 đạt cú pháp (gồm ô trống/chú thích và code bài tập), 1 SyntaxError cố ý ở l1/loi_dau_tien.py. Không thực thi hàng loạt code cũ. 4 ô await cấp ngoài cùng hợp lệ với cờ này nhưng không phải script Python local thông thường.
- 15 ô runner trống/chỉ khoảng trắng (gồm SQL nếu có). Đây là ô luyện tập, không tự động xem là lỗi. Ví dụ A/C/B mới đã chạy bằng CPython, kết quả đúng.
- Không kiểm thử SQL thực thi, Pyodide browser, mạng/CDN, mobile, API, đồ thị, quiz click, dữ liệu localStorage thật hay toàn bộ lời giải. Không tuyên bố QA tổng thể hoàn tất.

## Bản đồ nội dung cũ → dự kiến (không thay ID trong bản này)
| ID | Tên bài cũ | Python | SQL | Quiz | Hướng chuyển |
|---|---|---:|---:|---:|---|
| l0 | Học Python từ con số 0, ngay trên trình duyệt này. | 1 | 0 | 0 | 00 · Nhập môn |
| dx0 | ☕ Nhà Nắng Coffee — dự án bạn sẽ xây dần qua từng bài | 0 | 0 | 0 | Dự án xuyên suốt |
| l1 | print() — chương trình đầu tiên | 7 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l2 | Biến & kiểu dữ liệu | 8 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l3 | Tính toán với số | 6 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l4 | Chuỗi (string) | 9 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l5 | input() — nhận dữ liệu từ người dùng | 6 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| p1 | Luyện tập tổng hợp phần 1 | 7 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| q1 | Kiểm tra phần 1 | 0 | 0 | 1 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l6 | Câu điều kiện if / elif / else | 7 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l7 | Vòng lặp for & while | 8 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l8 | List — danh sách | 10 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l9 | Hàm (function) | 8 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| p2 | Luyện tập tổng hợp phần 2 | 7 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| q2 | Kiểm tra phần 2 | 0 | 0 | 1 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l10 | Dictionary, dự án nhỏ & lộ trình tiếp theo | 4 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l11 | Xử lý lỗi với try / except | 6 | 0 | 0 | 02 · Software Skills / dự án |
| l12 | Đọc & ghi file | 5 | 0 | 0 | 02 · Software Skills / dự án |
| l13 | List nâng cao | 6 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l14 | Module & thư viện chuẩn | 5 | 0 | 0 | 02 · Software Skills / dự án |
| l15 | Class — lập trình hướng đối tượng | 4 | 0 | 0 | 02 · Software Skills / dự án |
| p3 | Luyện tập tổng hợp phần 3 | 6 | 0 | 0 | 02 · Software Skills / dự án |
| q3 | Kiểm tra phần 3 | 0 | 0 | 1 | 02 · Software Skills / dự án |
| l16 | Dự án: Quiz trắc nghiệm 🏆 | 1 | 0 | 0 | 02 · Software Skills / dự án |
| l17 | Dictionary chuyên sâu | 6 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l18 | Tuple & Set | 5 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l19 | Xử lý dữ liệu dạng CSV | 5 | 0 | 0 | 02 · Software Skills / dự án |
| l20 | Hàm nâng cao | 5 | 0 | 0 | 01 · Python Foundation (chuyên sâu tách tùy chọn) |
| l21 | JSON — lưu dữ liệu có cấu trúc | 5 | 0 | 0 | 02 · Software Skills / dự án |
| p4 | Luyện tập tổng hợp phần 4 | 6 | 0 | 0 | 02 · Software Skills / dự án |
| q4 | Kiểm tra phần 4 | 0 | 0 | 1 | 02 · Software Skills / dự án |
| l22 | Dự án: Sổ quản lý chi tiêu có menu 💰 | 1 | 0 | 0 | 02 · Software Skills / dự án |
| e1 | Thống kê mô tả — nền của mọi phân tích | 5 | 0 | 0 | Nhánh Kinh tế (thống kê cơ bản dùng lại ở 03) |
| e2 | Toán tài chính: lãi kép, NPV, hòa vốn | 5 | 0 | 0 | Nhánh Kinh tế (thống kê cơ bản dùng lại ở 03) |
| e3 | Phân tích dữ liệu kinh doanh — bản mini của nghề BA | 5 | 0 | 0 | Nhánh Kinh tế (thống kê cơ bản dùng lại ở 03) |
| e4 | Kinh tế lượng nhập môn: hồi quy tuyến tính | 5 | 0 | 0 | Nhánh Kinh tế (thống kê cơ bản dùng lại ở 03) |
| e5 | Thống kê suy luận: tương quan, phân phối, kiểm định t, khoảng tin cậy | 5 | 0 | 0 | Nhánh Kinh tế (thống kê cơ bản dùng lại ở 03) |
| e6 | Hồi quy bội với statsmodels — đọc bảng kết quả như một nhà kinh tế | 5 | 0 | 0 | Nhánh Kinh tế (thống kê cơ bản dùng lại ở 03) |
| s1 | SQL là gì & câu lệnh SELECT | 0 | 4 | 0 | 03 · Data & Automation (chọn SQL thiết yếu) |
| s2 | WHERE — lọc dữ liệu | 0 | 5 | 0 | 03 · Data & Automation (chọn SQL thiết yếu) |
| s3 | ORDER BY, LIMIT & DISTINCT | 0 | 5 | 0 | 03 · Data & Automation (chọn SQL thiết yếu) |
| s4 | GROUP BY — tổng hợp dữ liệu | 0 | 5 | 0 | 03 · Data & Automation (chọn SQL thiết yếu) |
| s5 | JOIN — nối bảng | 0 | 6 | 0 | 03 · Data & Automation (chọn SQL thiết yếu) |
| s6 | Tổng kết: SQL ↔ Python & bài thực hành cuối | 0 | 2 | 0 | 03 · Data & Automation (chọn SQL thiết yếu) |
| s7 | CASE WHEN & xử lý NULL | 0 | 5 | 0 | 03 · Data & Automation (chọn SQL thiết yếu) |
| s8 | Subquery & CTE — truy vấn lồng truy vấn | 0 | 5 | 0 | Nhánh SQL nâng cao |
| s9 | Window functions — vũ khí mạnh nhất của DA | 0 | 5 | 0 | Nhánh SQL nâng cao |
| s10 | Ghi dữ liệu: INSERT, UPDATE, DELETE | 0 | 6 | 0 | 03 · Data & Automation (chọn SQL thiết yếu) |
| s11 | Ngày tháng, chuỗi, self-join — và 10 câu phỏng vấn SQL | 0 | 5 | 0 | Nhánh SQL nâng cao |
| ps | Luyện tập tổng hợp SQL | 0 | 6 | 0 | 03 · Data & Automation (chọn SQL thiết yếu) |
| qs | Kiểm tra SQL | 0 | 0 | 1 | 03 · Data & Automation (chọn SQL thiết yếu) |
| m1 | Terminal — ra lệnh cho máy tính bằng chữ | 0 | 0 | 0 | 02 · Software Skills / dự án |
| m2 | Thư viện & môi trường ảo | 0 | 0 | 0 | 02 · Software Skills / dự án |
| m3 | Tìm lỗi có phương pháp | 5 | 0 | 0 | 02 · Software Skills / dự án |
| m4 | Git & GitHub — nơi code được nhìn thấy | 0 | 0 | 0 | 02 · Software Skills / dự án |
| m5 | Từ file lẻ tới dự án hoàn chỉnh | 2 | 0 | 0 | 02 · Software Skills / dự án |
| qm | Kiểm tra track Máy ảo | 0 | 0 | 1 | 02 · Software Skills / dự án |
| d1 | DataFrame — Excel bên trong Python | 5 | 0 | 0 | 03 · Data & Automation / Data Analyst |
| d2 | Lọc, sắp xếp, tạo cột mới | 4 | 0 | 0 | 03 · Data & Automation / Data Analyst |
| d3 | groupby — báo cáo trong một dòng | 4 | 0 | 0 | 03 · Data & Automation / Data Analyst |
| qd | Kiểm tra track Pandas | 0 | 0 | 1 | 03 · Data & Automation / Data Analyst |
| d4 | Đọc dữ liệu thật — CSV, Excel và "cái nhìn đầu tiên" | 5 | 0 | 0 | 03 · Data & Automation / Data Analyst |
| d5 | Làm sạch dữ liệu — 80% thời gian của nghề phân tích | 6 | 0 | 0 | 03 · Data & Automation / Data Analyst |
| d6 | merge — nối bảng, phiên bản pandas của JOIN | 5 | 0 | 0 | 03 · Data & Automation / Data Analyst |
| d7 | Ngày tháng và chuỗi thời gian — "tháng này so với tháng trước" | 5 | 0 | 0 | 03 · Data & Automation / Data Analyst |
| d8 | Đổi hình dạng bảng — melt, pivot, apply và xuất báo cáo | 5 | 0 | 0 | 03 · Data & Automation / Data Analyst |
| d9 | Matplotlib — biểu đồ nói thay bảng số | 6 | 0 | 0 | 03 · Data & Automation / Data Analyst |
| d10 | Kiểm tra và luyện tập tổng hợp — từ file bẩn đến biểu đồ | 1 | 0 | 1 | 03 · Data & Automation / Data Analyst |
| g0 | Nạp dữ liệu thật — World Bank và SSB Na Uy bằng thư viện pk_data | 4 | 0 | 0 | Dự án dữ liệu tự chọn |
| g1 | Dự án 1 — Việt Nam và Bắc Âu qua số liệu World Bank | 5 | 0 | 0 | Dự án dữ liệu tự chọn |
| g2 | Dự án 2 — Lạm phát và chi phí sống ở Na Uy qua số liệu SSB | 5 | 0 | 0 | Dự án dữ liệu tự chọn |
| g3 | Dự án 3 — Nhà Nắng end-to-end: SQL → pandas → báo cáo → repo GitHub | 4 | 0 | 0 | Dự án dữ liệu tự chọn |
| x1 | Excel cho analyst — bộ dữ liệu, Table, PivotTable, XLOOKUP | 2 | 0 | 0 | Nhánh Excel / Power BI |
| x2 | Power Query — gộp file, làm sạch, Unpivot mà không cần công thức | 2 | 0 | 0 | Nhánh Excel / Power BI |
| x3 | Mô hình tài chính cơ bản và biểu đồ — "Có nên mở chi nhánh 3?" | 2 | 0 | 0 | Nhánh Excel / Power BI |
| b1 | Power BI — data model, relationships và star schema | 2 | 0 | 0 | Nhánh Excel / Power BI |
| b2 | DAX cơ bản — measures, filter context, CALCULATE và SUMX | 4 | 0 | 0 | Nhánh Excel / Power BI |
| b3 | Time intelligence, dashboard hoàn chỉnh và bản đồ ôn PL-300 | 1 | 0 | 0 | Nhánh Excel / Power BI |
| qx | Kiểm tra track Excel & Power BI | 0 | 0 | 1 | Nhánh Excel / Power BI |
| v1 | Từ vựng chuyên ngành và 20 câu phỏng vấn Data Analyst kiểu Bắc Âu | 1 | 0 | 0 | Nhánh tiếng Anh Data Analyst |

## Các vấn đề cần xử lý và độ ưu tiên
| Mức | Vấn đề | Đợt xử lý |
|---|---|---|
| Cao | Bài 0 giải thích sai thứ tự thực thi def/class/import; đã sửa, thêm ví dụ A/C/B | A01 |
| Cao | Khẳng định web đủ cho mọi bài, không gửi gì ra ngoài; trong mã có API World Bank và SSB; đã sửa mô tả | A01 |
| Cao | Dấu hoàn thành được đặt khi chạy không lỗi, không phải đánh giá năng lực; đã ghi rõ hạn chế ở bài 0 | A01 (cảnh báo), A05/B (thiết kế lại) |
| Cao | Cùng một Pyodide instance và main thread, không có cơ chế dừng vòng lặp vô hạn; state có thể tồn tại qua runner, rủi ro kết quả phụ thuộc lượt trước | A04 |
| Cao | Code có thể gọi mạng/JS; giới hạn an toàn, không hứa sandbox tuyệt đối | A04 |
| Cao | Storage: done_ID; code_ID_index_title (title chuẩn hóa khoảng trắng); fallback bộ nhớ; reset/clear dùng localStorage trực tiếp, có thể còn timer lưu đang chờ; cần export/import và test migration | A05 |
| Cao | Thiếu schema chuẩn, lỗi phổ biến, đánh giá độc lập, API/AI/RAG/Agent; xây dựng theo curriculum mới | A02–E |
| Vừa | Bài kinh tế, SQL nâng cao, Excel/BI xen vào chuỗi next; cần lộ trình chính + nhánh | A02–A05 |
| Vừa | Top-level await của pk_data cần giải thích khi chuyển local: dùng async main hoặc notebook, không sao chép mù quáng | B08/C10 |
| Vừa | Tải CDN và thư viện phụ thuộc mạng; Python/SQL/Matplotlib và dữ liệu ngoài cần regression | A04/E17 |
| Vừa | Các tuyên bố nghề nghiệp, công nghệ, nguồn và số liệu trong nội dung cũ cần rà từng bài | B–E |

## Kiến trúc baseline
- HTML/CSS/JS monolithic; Pyodide 0.26.4 từ jsDelivr, SQL.js 1.8.0 từ cdnjs, Google Fonts. Môi trường Pyodide nạp lazy, loadPackagesFromImports, ghi pk_data.py vào FS, custom input() qua window.prompt (Cancel trả chuỗi rỗng trong bản cũ), stdout/stderr và Matplotlib. Dữ liệu nguồn ngoài: World Bank và SSB; chưa kiểm tra endpoint sống.
- Lưu tiến độ `done_<lessonId>` và code `code_<lessonId>_<index>_<title>`; thứ tự index đếm theo lesson, title chuẩn hóa khoảng trắng thành `_`. Không đổi các trường này trước migration. Không nhúng dữ liệu học tập cá nhân vào ZIP.
- Phần Terminal/Git mô phỏng có sẵn; cần phân biệt với chạy lệnh thật. Excel/BI hướng dẫn ngoài môi trường Python web.

## Nghiên cứu lượt A01 (11/12/2026)
- Python Language Reference 3.12: https://docs.python.org/3.12/reference/compound_stmts.html và https://docs.python.org/3.12/reference/simple_stmts.html — định nghĩa hàm, lớp, import thực sự được thực thi; thân hàm chạy khi gọi, thân lớp chạy khi định nghĩa.
- https://pyodide.org/en/0.26.4/usage/wasm-constraints.html và https://pyodide.org/en/0.26.4/usage/file-system.html — giới hạn web và file; giữ runtime hiện tại cho baseline.
- https://www.raspberrypi.org/teach/pedagogy — PRIMM, đọc code, worked examples; áp dụng ngay hướng dẫn học bài 0.
- https://cs50.harvard.edu/python/syllabus/ — test/debug là kiến thức cần thiết trong curriculum, không chỉ cú pháp.
- Các nguồn trên được đối chiếu theo đúng phạm vi A01; chưa xem toàn bộ video và chưa đánh giá từng bài chuyên ngành. A02 cần nghiên cứu chi tiết những khái niệm của ba bài mẫu.


## A03 regression (12/12/2026 UTC+7)
- Tĩnh: đối chiếu snapshot 338 runner, 80 lesson, 80 nav, 9 quiz với alpha.2: nguyên vẹn. Không ID trùng, Node syntax check toàn bộ script đạt.
- DOM Chromium (about:blank, set_content, CSS/JS nội tuyến từ chính file phát hành, history stub, chặn mạng): tìm `vong lap`, chuyển l7, mở mục lục/mẫu, số dòng, Tab rời editor, Ctrl+], fallback store ghi đúng và reset xóa, tải .py khớp byte, chữ lớn, trợ giảng, menu mobile. 400 phép kiểm reflow 80 bài × 5 viewport: 0 tràn ngang trang; 0 pageerror trong kịch bản cuối.
- Điều hướng thử nghiệm HTTPS bị ERR_BLOCKED_BY_ADMINISTRATOR. Không kiểm chứng URL thật, localStorage bền qua reload, font/CDN/Pyodide/SQL/biểu đồ, clipboard hoặc .sql download. Không kiểm thử mọi thao tác hay mọi thiết bị.
- Chưa có editor syntax highlight, stop/timeout, dark mode, tự chấm, migration. Runtime giữ nguyên; A04 ưu tiên nghiên cứu worker.

## A04 — Worker candidate (12/12/2026 UTC+7)
### Nghiên cứu và quyết định
- https://pyodide.org/en/0.26.4/usage/webworker.html : worker classic, `importScripts`, `loadPyodide` và `runPythonAsync`.
- https://pyodide.org/en/0.26.4/usage/streams.html : stdin theo dòng, EOF, write handler cho stdout/stderr để bảo toàn xuống dòng và UTF-8.
- https://pyodide.org/en/0.26.4/usage/faq.html : globals riêng; không coi đây là cô lập module, file hoặc bảo mật.
- https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate : dừng tức thời, không cần SharedArrayBuffer hoặc header cross-origin isolation; phải tạo worker mới.
- https://pyodide.org/en/stable/project/changelog.html : có nhánh mới hơn. Chủ động giữ 0.26.4 để tách thay đổi kiến trúc khỏi thay đổi phiên bản, tránh thay cả Python và package cùng lúc. Chưa xác nhận phiên bản mới tương thích giáo trình.
- Candidate mặc định dùng Worker, không có fallback chạy main thread (tránh treo UI). Chưa nên đưa lên website học chính thức cho đến khi test Pyodide thật đạt.

### Triển khai và giới hạn
- `assets/python-worker.js`: lazy load từ CDN đã pin; mỗi run namespace riêng, file/import/module state còn trong phiên. `setStdin` nhận danh sách dòng; không dùng popup hoặc tự chạy lại code để replay input. Giữ nguyên mã Python bài học. `pk_data` bridge gửi file, Matplotlib AGG gửi PNG; bài tạo file hiển thị liên kết tải (không tự tải). `setStdout/Stderr` dùng write handler + TextDecoder; output tối đa 65.536 ký tự, tối đa 8 hình, 12 file/lượt, 10 MiB/file, 25 MiB file tổng. Giới hạn output không phải giới hạn bộ nhớ/CPU tuyệt đối.
- `assets/python-runtime.js`: một job tại một thời điểm, job ID, loại bỏ message cũ, stop/timeout terminate, retry sau lỗi tải. 30 giây ở phase chạy, 180 giây ở mỗi phase tải, tổng tối đa 5 phút. Có bar toàn cục khi chuyển bài; reset phải xác nhận. Không xóa code/tiến độ. File tạm bị mất khi terminate hoặc reload; nhắc tải file trước. Không lưu stdin vào localStorage.
- 279 Python runner + 5 terminal mô phỏng dùng Worker; 59 SQL giữ nguyên engine. Input panel có sẵn mọi ô Python, tự mở nếu thấy input() hoặc EOF; có tùy chọn một dòng trống. Python thật dùng đầu vào cung cấp trước, không hỗ trợ nhập trực tiếp giữa chương trình. Xử lý EOFError, traceback gốc và dòng `<exec>` nếu có; offline giải thích lỗi cũ được giữ. Không coi thông báo dòng là chính xác nếu lỗi nằm trong module khác. Sửa các hướng dẫn cũ về popup, vòng lặp treo, trạng thái biến/file; nhãn Terminal/Git mô phỏng rõ hơn. Không dùng mô phỏng Pyodide trong website.
- Worker không phải sandbox an toàn cho mã không tin cậy; Python có thể truy cập JS Worker, mạng, gây tiêu thụ tài nguyên. Không chạy mã lạ hoặc chứa bí mật. CDN/package/API vẫn cần Internet, CORS và giới hạn WASM. Chưa đánh giá toàn bộ state Python khi code tự sửa sys.stdout, builtin hoặc module.

### Kiểm thử đã thực hiện
- Tĩnh: 338 runner snapshot (lesson, thứ tự, title, loại, code) đúng bằng alpha.3; 80 nav, 9 quiz giữ nguyên, ID duy nhất; mọi đường dẫn assets tồn tại; `node --check` tất cả JS đạt. Không đổi khóa lưu code và done; chưa thử persistence localStorage ở origin thật.
- Chromium thật: nạp HTML/CSS/JS inline từ bản phát hành, history stub, Worker thật qua blob. `tests/a04-smoke.py` chỉ dùng mock API Pyodide để kiểm thử giao thức, không tải Python thật và không được website nạp. Ca thử: run/done, output Unicode bị chia byte, stderr, lỗi giữ output trước lỗi + nút giải thích + số dòng, input thiếu/dòng trống/nhiều dòng, no output, giới hạn output, vòng lặp JS vô hạn trong Worker (đã tới phase running), chuyển bài và chặn tác vụ thứ hai, dừng và chạy lại, timeout 30s được rút xuống 500ms CHỈ trong test, nhận bytes CSV và đối chiếu nội dung, đọc lại file, hình PNG mẫu, reset xóa file tạm, terminal đi qua controller. Kiểm tra 80 bài x 4 viewport 320/390/768/1366 = 320 phép kiểm không tràn ngang trang. 0 pageerror trong kịch bản cuối. Phát hiện converter details cũ nuốt input panel; đã loại `.pk-input` khỏi converter và xác nhận 279/279 panel còn hoạt động.
- Chưa chạy CPython/WebAssembly thực trong Worker: `curl` không resolve được CDN; truy cập CDN qua công cụ web cũng thất bại. Chưa xác minh đường dẫn worker trên Pages, `loadPackagesFromImports`, Python namespace/EOF thực, numpy/pandas/matplotlib/openpyxl, `pk_data` CORS/fallback, SQL runtime và xuất/nhập tiến độ. Không coi kết quả mock là kết quả Python, không tuyên bố nghiệm thu A04.

### Cổng nghiệm thu A04b — test thật trên HTTPS hoặc localhost
1. Chạy `print("Xin chào")`, `print(2+3)`, `print("a", end=""); print("b")`, Unicode; kết quả khớp Python. Chạy `print(1); print(1/0)`; còn output 1 và lỗi ZeroDivisionError. `x=10` ở một ô; `print(x)` ở ô khác phải NameError nếu không định nghĩa lại. Chạy lại sau lỗi.
2. `a=input("Tên: "); b=int(input("Số lượng: ")); print(a,b)` với Lan/3, thiếu dòng, số sai, dòng rỗng; kiểm tra EOFError và prompt. Thử vòng lặp vô hạn `while True: pass` trong môi trường QA có thể dừng; đo 30s timeout thật; chuyển bài khi chạy, dừng và chạy lại. Thử reload, mạng mất rồi có lại, package load failure.
3. `import numpy as np; print(np.arange(3))`; `import pandas as pd; print(pd.DataFrame({'a':[1,2]}).sum())`; Matplotlib plot + show và không gọi show; thử `openpyxl`, `pk_data.tai_xuong` và tải lại CSV/XLSX, đối chiếu bytes/dữ liệu. Kiểm tra file tạo ở ô trước còn đến khi reset/dừng. Test g0–g3, x1–x3, b1, d9; network fallback phải ghi nguồn rõ.
4. Kiểm tra terminal `python hello.py`, `python phan_tich.py`, SQL `SELECT ...`; nút lưu code, reload đúng origin, quiz và dữ liệu cũ; responsive/keyboard. Cập nhật kết quả thực, sửa lỗi trước release. Có thể tiếp tục phần migration độc lập nhưng không đánh dấu A04 đạt nếu thiếu cổng này.

## A05 candidate — alpha.5
- Giữ nguyên 80 lesson/nav, 338 runner (279 Python/59 SQL), 9 quiz; kiểm tra mapping cũ–mới theo khóa, title, code text, loại runner bằng BeautifulSoup. Không trùng ID. 47 mục chính + 33 tự chọn, 10 nhóm điều hướng.
- `tests/a04-smoke.py` cập nhật để nạp assets tách mới; chạy thành công toàn bộ test Worker giả lập API, 80 × 4 viewport = 320 kiểm tra không tràn trang, 0 pageerror.
- `tests/a05-progress.py` chạy thành công: key cố định, bài mẫu trước/thu gọn, ranh giới đường học, tải JSON Unicode (code đang soạn), reject JSON sai cú pháp/khóa ngoài/phần tử sai kiểu/dấu hoạt động sai/tùy chọn sai/__proto__/code quá lớn, merge giữ mục ngoài file, quota rollback, xóa code giới hạn khóa, backup panel 320px, 0 pageerror. Dùng Storage mock riêng test; không mô tả là persistence thật.
- Cổng còn mở: curl CDN không resolve DNS, Chromium điều hướng HTTPS thử nghiệm bị chặn. Chưa test Python/WASM/package/SQL thật, persistence qua reload/thiết bị thật, đa tab, quota trình duyệt thật. Không nghiệm thu A04/A05.
- Tách CSS/JS, chưa tách nội dung module; nội dung cũ trong 3 bài mẫu vẫn giữ dưới phần bổ sung để bảo toàn bài làm. Chưa kiểm duyệt từng bài hoặc đo hiệu quả người học.


## A05b / alpha.6 QA (12/12/2026 VN)
| Phép kiểm | Kết quả |
|---|---|
| Nội dung nguồn 80 section.lesson so với ZIP alpha.5 bằng BeautifulSoup | 80/80 khớp |
| Module/ID/graph điều kiện trước | 10 module, 80 ID, 151 liên kết, không vòng, điều kiện trước trong path chính đứng trước |
| Runner / khóa | 338 duy nhất, giữ nguyên |
| JS node --check | Đạt tất cả assets và content |
| a04-smoke.py | Đạt Worker thật + mock Pyodide; 320 lượt reflow |
| a05-progress.py | Đạt DOM + mock Storage, 7 input sai, merge/rollback |
| a05b-content.py | Đạt prompt editable, bảo toàn ghi chú khi đổi bài, glossary exact, phân loại dòng lỗi cuối, fallback, 320 lượt reflow, 0 pageerror trong kịch bản chính |
| Thiếu content/foundation.js | Cảnh báo hiển thị, không runner, ẩn nút backup |
| CDN jsdelivr | curl: Could not resolve host |
| HTTP localhost | Chromium ERR_BLOCKED_BY_ADMINISTRATOR |
| Python/SQL/thư viện thật và lưu reload | Chưa xác minh; runtime-real.py cung cấp gate thật, chưa chạy thành công |

Không thay runtime alpha.4 hoặc cơ chế lưu alpha.5 ngoài cập nhật version export. Không coi mock là Python thật. Không nghiệm thu A04/A05 cho production. Các điều kiện trước là map đề xuất, chưa kiểm duyệt từng bài; chưa lazy-load; các bài cũ trùng còn giữ để tránh mất dữ liệu.

## Alpha.7 B06a — 12/12/2026
Nguồn: alpha.6 ZIP. Sửa content/foundation.js, study-ui.css, lesson-activities.js, index phiên bản, bộ test và tài liệu. 80 mục, 348 runner (289 Python + 59 SQL), 338 key cũ không mất, 1 mẫu sửa hòa vốn. 12 câu hỏi formative, 10 runner mới; 5 bài chính mới, 3 bài bổ sung, p1 cảnh báo miền dữ liệu. Chưa tự chấm chương trình, không lưu điểm mới. Test: CPython 3.13.5 27 ca, 10 compile; browser DOM 47 tương tác, toggle/hints, zero pageerror; A04 mock và A05 mock, A05b graph/320 reflow/missing module đạt. CDN DNS thất bại; live Python, package, SQL và HTTP(S) persistence chưa xác minh. Không tuyên bố hoàn thành B06 hay thay production. Xem tests/b06-foundation.py và tests/b06-cases.json (fixtures không tải bởi web).

# B06b — alpha.8 (12/12/2026)
- Nguồn: ZIP alpha.7. Giữ nguyên từng byte của 10 module giáo trình, 80 mục, 151 liên kết kiến thức, 348 runner và khóa lưu, 9 quiz cũ. Thêm panel đánh giá bằng JS và một editor dự án riêng; không thay runtime/worker.
- Nghiên cứu: Dunlosky et al. 2013 (practice testing + distributed practice), check50 docs, CS50P notes 5, Pyodide 0.26.4 Web Worker/streams; xem PROJECT_STATUS. 16 câu, 8 bộ dữ liệu; lịch 1/3/7/14/30 là quyết định sản phẩm. Chưa đánh giá người học thực tế.
- `b06b-assessment.py`: 8 CPython reference cases đúng; 5 phiên bản sai (ngưỡng, lọc âm, ghi đè, số lượt, hardcode mẫu) bị ít nhất một ca phát hiện. Chromium DOM inline + runtime controller mock: đọc, nộp thiếu, 7/8 và 8/8, biến thể, không tăng lịch khi ôn sớm, ôn đến hạn, chấm đúng/sai/lỗi Python/lỗi hạ tầng/dừng, vô hiệu điểm khi sửa, cờ lời giải, xuất nhập 9 khóa, từ chối record thiếu, mobile 320px, không pageerror. Không phải test Pyodide thật hoặc HTTP origin. Bài biến thể bổ sung tự kiểm tay.
- Hồi quy: `b06-foundation.py` 27 CPython cases, 47 lượt phản hồi; `a05-progress.py` 348 keys, xuất JSON, 7 ca file lỗi, merge, rollback, reset scoped, mobile, 0 pageerror; `a04-smoke.py` Worker thật/mock Pyodide: dừng, timeout, input, stdout/stderr, file/figure, terminal, 320 reflow, 0 pageerror; `a05b-content.py` 10 module, 80 bài, 151 link, 348 key, prompt/glossary/traceback, 320 reflow, missing module đạt. Node --check toàn bộ JS.
- Runtime thật: DNS CDN jsdelivr không phân giải; `runtime-real.py` không qua được Page.goto localhost (ERR_BLOCKED_BY_ADMINISTRATOR). Đã mở rộng test gate để chạy dự án B06b bằng Python thật và reload. Chưa xác minh Python thật, thư viện, SQL, persistence HTTP(S), tự chấm thật. Không đánh dấu P04/P05/P06 đã nghiệm thu, không giả kết quả trong web.
- Giới hạn: 2 biến thể/chủ đề có thể nhớ đáp án, chỉ là bằng chứng luyện tập cục bộ. Không có giám sát AI, không xác nhận mastery, rubric 5 kỹ năng và ngân hàng câu hỏi rộng hơn chưa hoàn thiện. Backup alpha.8 có khóa mới không nhập được trên alpha.7; nhập backup cũ vào alpha.8 được. Tự chấm có phạm vi hữu hạn, không bảo đảm mọi input; bài biến thể chưa tự chấm. Giữ file mới nhất để tiếp B07a.

# B07a — alpha.9 (12/12/2026)
- Nguồn: ZIP alpha.8. Chỉ sửa nội dung l8/l10 trong foundation, CSS, index version/title/script, backup version; thêm b07-visual.js, test/fixture và cập nhật tài liệu. 78 bản ghi khác giữ nguyên; 348 khóa và code mặc định cũ khớp; 80 bài, 151 liên kết điều kiện trước, 10 module; tổng 356 runner = 297 Python + 59 SQL. 6 câu phản hồi mới, 8 runner mới, 2 bài tự làm có bảng test, 9 bước minh họa cố định alias. Không có AI API, không thay runtime hoặc điểm/ôn B06. Nghiên cứu: Python 3.12 data structures/copy, Helsinki MOOC phần 5, Raspberry Pi pedagogy (PROJECT_STATUS).
- `b07a-structures.py [ZIP alpha.8]`: 15 ca CPython so khớp output ví dụ và lời giải (6 ví dụ, 9 ca lời giải), 8 runner compile; 24 tương tác câu hỏi, trace 9 bước + lùi/reset, 2 toggle, 8 viewport l8/l10, không pageerror. Đối chiếu code/key và 78 bản ghi. Sau test sửa nhẹ văn bản giải thích hashable/if valid, không đổi code/chức năng. Không khẳng định đã thử người học thực tế.
- Hồi quy: `a05-progress.py` đạt 356 key, xuất JSON, 7 đầu vào sai, merge/rollback/reset/mobile; `a05b-content.py` đạt 80 bài, 151 liên kết, 320 viewport, prompt/glossary/traceback và missing module; `a04-smoke.py` lần đầu thất bại vì còn assert 289 ô Python, đổi thành 297 và chạy lại tới cuối, mock input/output/error/file/figure/dừng/timeout/terminal, 4 viewport x 80 bài không tràn, không pageerror; `b06-foundation.py` 27 CPython, 47 tương tác, 5 toggle/gợi ý; `b06b-assessment.py` 8 ca CPython, 5 phiên bản sai bị bắt, kiểm tra đọc/ôn/quiz/chấm mock/dừng/backup 9 key và mobile, exit 0. Các test browser dùng DOM inline và/hoặc mock, không phải môi trường HTTP thật. Lần chạy song song đầu hết timeout; đã chạy lại các test cần thiết. Node --check tất cả JS, 24 tham chiếu tài nguyên cục bộ tồn tại.
- Runtime thật: curl CDN không phân giải được hostname; `runtime-real.py` Page.goto localhost lỗi ERR_BLOCKED_BY_ADMINISTRATOR. A04/A05/B06 còn gate thực tế; không tuyên bố Python trên web, thư viện, SQL, lưu qua reload hoặc tự chấm thật đã đạt. B07a bài mới kiểm tay, phản hồi câu hỏi chưa phải chứng nhận thành thạo. B07b hoàn thiện hàm/dự án/đánh giá chương 2. Bảo toàn backup, file chứa code cá nhân không nên chia sẻ. Bản thử nghiệm, không khuyến nghị thay production.


# B07b — alpha.10 (12/12/2026)
- Bản gốc dùng: ZIP alpha.9. 80 lesson ID, 10 module, 152 liên kết trước (thêm l10 trước p2), 362 runner (303 Python, 59 SQL). 356 khóa và code mặc định cũ giữ nguyên, 77 bản ghi ngoài l9/p2/q2 nguyên vẹn. 6 runner mới, 4 câu phản hồi, 8 bước trace gọi hàm. Giữ 9 quiz cũ. Thứ tự l10 trước p2/q2, giữ ordinal metadata legacy. Không sửa runtime.
- Nghiên cứu: Python 3.12 control flow/FAQ/classes, Helsinki scope, CS50P notes 5. Tự biên soạn. Chương 2 thêm 6 câu (2 biến thể mỗi chủ đề), 8 ca dự án với harness nối code, test return/kiểu/khóa, đầu vào trước/sau. Dùng chung engine, giữ khóa chương 1; thêm 4 khóa chương 2 vào backup, cờ trợ giúp, lịch ôn riêng. Không chứng minh mọi input, không phát hiện biến đổi tạm thời, không giám sát AI, không sandbox đối kháng.
- `b07b-functions.py [ZIP alpha.9]`: 6 compile, 5 ví dụ + 4 ca loc_gia, 8 ca dự án, 6 mutant bị phát hiện (CPython, harness thật). Chromium DOM inline không mạng: 16 lượt phản hồi, 8 trace + lùi/reset, 3 câu/2 biến thể, ôn đúng hạn, chương 1 độc lập, mock grade đúng/sai/lỗi Python/lỗi mạng/dừng, invalidation, cờ lời giải, backup trộn 5 khóa + restore + từ chối malformed, 8 viewport, zero pageerror. Lần đầu đọc innerText trong details đóng gây assert fail; đổi test đọc textContent, chạy lại thành công.
- Hồi quy đã chạy: `b07a-structures.py` 15 CPython + 24 feedback + trace 9 + 8 viewport; `b06-foundation.py` 27 CPython + 47 feedback + 5 toggle; `b06b-assessment.py` 8 CPython + 5 mutant + quiz/ôn/grade mock/backup 9 key; `a05-progress.py` 362 key + 7 file lỗi + merge/rollback/reset; `a05b-content.py` 80 bài, 152 liên kết, 320 reflow, glossary/AI prompt và missing module; `a04-smoke.py` Worker/mock, 303 Python runner, input/output/stop/timeout/terminal, 320 reflow, không pageerror. Chạy DOM inline hoặc runtime mock, không phải HTTP hosting thật. Lần chạy song song đầu timeout; chạy lại các test đến cuối. Node syntax và local refs kiểm trước đóng gói.
- Curl CDN: Could not resolve host. `runtime-real.py` chặn Page.goto localhost ERR_BLOCKED_BY_ADMINISTRATOR. Cổng kiểm chứng Python thật, SQL, thư viện, persistence qua reload và chấm thật hai chương còn mở. Không khuyến nghị thay production. B08a tiếp theo.

## Alpha.11 — B08a local bridge QA
- Baseline: ZIP alpha.10 mở và giải nén. 80 lesson, 362 runner/keys/defaults, 78 bài không sửa và 3 khối termsim giữ nguyên (đối chiếu DOM). Chỉ thay nội dung M1/M2, nhãn sidebar, version/backup metadata, thêm 2 file học và 1 test; cập nhật bộ đếm test B06. Không đổi runtime, schema hay lịch ôn.
- `tests/b08a-local.py`: PASS 362 keys/default code, 78 unrelated lessons, 3 simulator blocks unchanged; PASS 3 hello inputs, actual venv creation, interpreter/pip path, 2 relative-path cases (local Linux CPython); PASS 22 quiz interactions, two simulator commands, 8 viewport checks, no pageerror. Hai link download có file thực tế. Không kiểm tra tải qua HTTP thật.
- `a05b-content.py`: PASS 10 modules, 80 lessons, 152 recommended dependency links, 362 keys, contextual editable AI prompt, glossary, error detection, 320 viewport checks; PASS missing module error. `b07b-functions.py`: 6 compile, 5 ví dụ + 4 ca lọc, 8 ca dự án + 6 bản sai, 16 tương tác, 8 bước Visual Lab, mock grading/backup và 8 viewport đạt, 0 pageerror. `b06-foundation.py`: 27 ca CPython đạt; lượt hồi quy UI dừng do timeout chung, không tuyên bố 47/47 trong lượt này. Node --check assets/*.js và content/*.js đạt.
- Gate chưa đạt: curl CDN jsdelivr không phân giải hostname; runtime-real.py lỗi Chromium Page.goto net::ERR_BLOCKED_BY_ADMINISTRATOR tại localhost. Chưa chạy Python web, package/SQL thật, tự chấm web, persistence HTTP. Không thử Windows/macOS hoặc cài requests trực tuyến. Không giả kết quả. B08a hướng dẫn local theo tài liệu chính thức và Linux test; chưa xác nhận quá trình cài trên thiết bị người dùng. 3/18 nghiệm thu; 8/18 triển khai. Không khuyến nghị thay production.


## B08b / alpha.12 — 2026-12-12
- Baseline chính xác: pythonlearn-v2.0-alpha.11-full.zip. 4 bài sửa, 76 bài còn lại byte-level record không đổi; 362 khóa code và code mặc định cũ khớp, 371 tổng (312 Python, 59 SQL); 80 bài, 10 module, 155 quan hệ điều kiện trước, 13 khóa đánh giá không sửa. Chỉ sửa các test count và phạm vi so sánh phiên bản cũ tương ứng nội dung mới. Không thay cơ chế thực thi/lưu trữ.
- tests/b08b-software.py ../pythonlearn-v2.0-alpha.11-full.zip: PASS 9 compile/output/error, 5 ca solution; 8 unittest dự án và kiểm chạy script từ cwd khác, không ghi đè, import không chạy, 5 lỗi (abc, -1, số thập phân, encoding, thiếu file), file rỗng. 32 lượt phản hồi câu hỏi, 4 nút phần bổ sung, 16 reflow, link ZIP tồn tại, không pageerror. Kiểm local Linux/CPython, Chromium inline DOM, không phải hosting thật. Dữ liệu dự án giả định, ZIP con chỉ chứa 5 file, không có kết quả sinh ra hoặc cache.
- Toàn bộ JS node --check đạt. a05b-content.py: PASS 320 viewport, 80 bài/10 module/155 prerequisite/371 key, AI prompt, trợ giảng và xử lý thiếu module. a05-progress.py PASS backup/merge/rollback với Storage mô phỏng. a04-smoke.py PASS Worker thật với Pyodide giả lập kiểm thử (312 input panels). b07b-functions.py: log PASS CPython, visual/quiz, mock grade/backup và 8 viewport. Lượt chạy song song b06-foundation.py/runtime-real.py/b07b-functions.py bị hết thời gian; không coi toàn bộ suite hoàn thành. runtime-real.py: Page.goto ERR_BLOCKED_BY_ADMINISTRATOR localhost; getent hosts cdn.jsdelivr.net không có kết quả. Không xác minh chạy Python/SQL thật trên web, link tải HTTPS, storage qua reload, Windows/macOS, debugger VS Code thật. Giữ gate mở. Chưa nghiệm thu B08 toàn bộ; B08c tiếp theo.

## B08c / alpha.13 — 2026-12-12
- Baseline: ZIP alpha.12, đối chiếu 371/371 code key + mặc định, 77/77 bài ngoài L15/M4/M5 không đổi; 376 runner, 317 Python, 59 SQL, 80 bài, 10 module, 157 liên kết không vòng. Giữ 13 khóa đánh giá, schema backup. 5 runner mới, 8 câu phản hồi, 6 bước trace cố định.
- `tests/b08c-software.py /mnt/data/pythonlearn-v2.0-alpha.12-full.zip`: PASS 5 ví dụ CPython (gồm khung TODO), 7 ca solution, 12 unittest project, chạy từ cwd khác, import không tạo file, báo cáo đúng (3 đơn, 6 phần, 115000), không ghi đè, 6 ca input lỗi/thiếu, file rỗng; Git 2.47.3 local thật: stage/commit/branch/diff, mutant làm test fail, unstage, restore, ignore, switch. Chromium DOM inline PASS 32 quiz, 3 toggle, visual 6 bước + lùi/reset, 12 viewport, no pageerror. Không có network/push, không phải hosting.
- `a05b-content.py` PASS 320 viewport (80 x 4), missing module và prompt/tra cứu. `a05-progress.py` PASS 7 input sai, merge/rollback/reset, mock Storage. `a04-smoke.py` pass đến phần Worker/timeout/terminal, width 320 không tràn; timeout 22s trước hết viewport, không kết luận toàn suite đạt. Node --check assets/content đạt. `runtime-real.py` Page.goto ERR_BLOCKED_BY_ADMINISTRATOR localhost; getent hosts cdn.jsdelivr.net không có kết quả. Cổng A04/A05/B06/B07 còn mở. Chưa thử Windows/macOS, GitHub remote, hosting thật, user test; local B08 đã kiểm Linux nhưng chưa nghiệm thu toàn phần. Không sửa runtime, assessment, API hoặc chi phí.

## C09a / alpha.14 — 2026-12-12
- PASS tests/c09a-data.py với ZIP alpha.13: 376 khóa/mẫu cũ, 77 bài không liên quan, 80 bài/384 runner; 8 ví dụ CPython exact output; lời giải CSV 55000, 7 JSON schema cases; 13 Unit Test dự án, CLI, duplicate/conflict variants, nguồn giữ nguyên, từ chối output tồn tại. Chromium DOM: 24 phản hồi (bỏ trống và từng lựa chọn), 3 toggle, 12 viewport, không pageerror. Không chạy Python web trong test DOM.
- PASS a05b-content.py: 10 module, 80 bài, 157 dependency, 384 key, prompt/glossary/lỗi/320 viewport, thiếu module. PASS a05-progress.py: 384 key, download, 7 invalid, merge/rollback/backup mobile, mock storage, không pageerror. Node --check toàn bộ JS đạt; các test cũ cập nhật số runner để không báo lỗi nhầm, chưa chạy lại tất cả. DNS getent timeout 5s; không thử lại HTTP(S) thật, runtime-real hoặc Worker smoke ở lượt này. Gate từ alpha.13 còn mở.
- Giới hạn dự án: file mẫu nhỏ, strict header, parser strict không phát hiện mọi lỗi dữ liệu; nhóm xung đột chỉ gồm bản ghi đã qua validation, chưa xác thực với nguồn, không xử lý production/file lớn, chưa atomic output; Windows/macOS chưa thử. Bài đánh giá chưa thêm lưu năng lực hoặc chấm local. Không xóa bài cũ; cảnh báo cũ về split/fillna được bổ sung ở bài chính và mục tra cứu. Tiếp C09b.


## C09b alpha.15 — Kiểm thử ngày 12/12/2026
- 80 bài, 393 runner (334 Python, 59 SQL), 158 prerequisite không vòng; 384 khóa và code cũ khớp, 76 bài không liên quan khớp. 4 bài nâng cấp, 8 câu hỏi mới. Điều hướng D1→D4→D2→D5→D3→qd. Node --check toàn bộ assets/content đạt.
- `tests/c09b-pandas.py` với alpha.14: 9 ví dụ và 4 lời giải thực thi đúng bằng CPython + pandas 2.2.3. 12 Unit Test dự án, CLI chạy mẫu, bản trùng/xung đột, giữ file nguồn, không ghi đè; kiểm thử trên Linux. Dữ liệu C09a và cleaning.py khớp byte. DOM Chromium nội tuyến: 32 lượt phản hồi, 4 toggle, 16 viewport, không pageerror.
- `tests/a05b-content.py`: 320 viewport toàn bộ 80 bài, graph, prompt/glossary, missing module đạt. `tests/a05-progress.py`: 393 khóa, xuất nhập, rollback, 7 input sai, mobile backup đạt với Storage mô phỏng. Không kiểm lại toàn bộ bộ test lịch sử; các bộ test theo phiên bản cũ có kỳ vọng số runner cũ, chỉ bộ hồi quy chung cập nhật số mới.
- Không chạy lại Worker smoke/runtime-real; chưa nghiệm thu Pyodide/CDN, SQL, origin persistence, Windows/macOS, pip qua Internet hoặc triển khai GitHub thật. 2.2.3 được pin cho bài local, không khẳng định tương đương phiên bản package của Pyodide. Không có kết quả runtime giả lập trong website. Dự án không phải phần mềm kế toán, giới hạn file nhỏ, chưa atomic.

## Alpha.16 C09c QA
- Nguồn alpha.15; 80 mục, 10 module, 158 prerequisite không đổi; 393 khóa/default cũ và 74 bài không liên quan khớp. 402 runner (335 Python/67 SQL). SQL seed cũ nguyên vẹn. Metadata backup cập nhật alpha.16, schema giữ nguyên.
- `python tests/c09c-sql.py ../pythonlearn-v2.0-alpha.15-full.zip`: PASS 8 SQL trên SQLite 3.46.1, 1 sqlite3 Python example, 5 SQL solutions, 12 Unit Test dự án, CLI, duplicate/conflict, không ghi đè; 32 quiz interactions, 6 toggle, 24 viewport, 0 pageerror (DOM inline). Expected test S4 thiếu 2 ngày đã được sửa theo seed thực tế, rerun pass. Pandas 2.2.3 thật.
- `python tests/a05b-content.py`: PASS 320 viewport, graph/module/glossary/AI prompt, thiếu module; `python tests/a05-progress.py`: PASS mock storage, 402 khóa, merge/rollback; Node --check toàn JS PASS. DNS CDN timeout; không chạy lại Worker/runtime-real, không xác minh SQL wasm, Pyodide, storage origin, hosting hoặc Windows/macOS. SQL Lab hiện vẫn main thread, có thể treo với truy vấn nặng, chưa dừng được. Không ghi nhận tự chấm local. Không phải bản production.

## Alpha.17 C10a QA
- Nguồn alpha.16; 82 bài/11 module/163 prerequisite, 49 chính + 33 tự chọn; 406 runner (339 Python/67 SQL). 80 record cũ, 402 khóa/default cũ, toàn bộ dự án cũ khớp. Node --check tất cả JS PASS. Không đổi runtime/schema.
- `tests/c10a-api.py` với alpha.16: PASS 4 ví dụ CPython, 6 ca lời giải, 15 Unit Test API local (socket thật, HTTP status, query/POST, 429, body sai/oversize/redirect, timeout thật; có mock riêng timeout/contract), CLI mẫu 40000 và lỗi khi server dừng. Chromium DOM inline PASS 20 lượt phản hồi, 8 viewport, điều hướng L22→api1→api2, 0 pageerror.
- a05b-content PASS 328 viewport, graph/module/prompt/glossary/missing module; a05-progress PASS 406 khóa, backup merge/rollback/7 input sai, Storage mô phỏng. CDN getent exit 2; chưa chạy runtime-real/Worker smoke hoặc toàn bộ test lịch sử, chưa nghiệm thu SQL wasm/Pyodide/HTTP storage/GitHub hoặc Windows/macOS. Dự án HTTP thật local Linux, không đồng nghĩa web đã chạy Python thật. Không có runtime giả trong sản phẩm.
- Server http.server chỉ loopback, không dùng production, không có TLS/auth/persistence/rate limiter thật; 429 được tạo cố ý, quote không ghi đơn. Timeout I/O không phải total deadline; chưa retry, chưa chống lặp thao tác ghi, chưa test JSON trùng khóa hoặc mọi payload độc hại; chỉ dữ liệu mẫu tin cậy. Không chấm code local. Tiếp C10b.

## C10b alpha.18 — Kiểm thử và giới hạn
- Baseline alpha.17 đối chiếu 82 record/406 key+default và mọi dự án byte-identical; thêm 2 mục/4 runner, tổng 84/410, 11 module, 168 dependency, lộ trình chính 51. JS syntax toàn bộ đạt. Đường dẫn A4 tới ZIP mới kiểm tra tồn tại.
- `tests/c10b-automation.py` PASS 4 ví dụ CPython, 6 ca lời giải, 13 test local, CLI HTTP thật (server 429 một lần, chờ thật, 3 mới/0 trùng rồi 0 mới/3 trùng, tổng 70000), CLI recover sau khi dừng server và xóa report. Unit test dùng HTTP loopback thật nhưng mock sleep/jitter và lỗi ghi/replace; không thử mất điện, gián đoạn bằng kill giữa transaction hoặc concurrency. 24 lượt quiz, 8 viewport, điều hướng và 0 pageerror bằng DOM inline. `a05b-content.py` PASS 336 viewport và thiếu module; `a05-progress.py` PASS mock storage sau cập nhật kỳ vọng số bài chính từ 49 lên 51. Không suy diễn storage origin thật từ mock.
- CDN DNS getent timeout (124). Không chạy lại Worker/runtime-real hoặc toàn bộ test lịch sử. Không nghiệm thu Pyodide, sql.js, browser storage thật, GitHub hoặc Windows/macOS. Dự án chỉ chạy local, không cần thư viện ngoài; không phải server production; report derived replace không bảo đảm mất điện. Không hỗ trợ update/delete đơn, nhiều tiến trình hoặc scheduler. Không có runtime giả trong website.

## D11 alpha.19 — QA (12/12/2026)
- `tests/d11-ai.py` với ZIP alpha.18: 84 bản ghi cũ/410 khóa và code default/tất cả project cũ khớp; 5 runner mới CPython đúng output; 18 Unit Test dự án offline và CLI mẫu đúng 6/6 exit 0, sai 1/6 exit 1, xuất 6 prompt. Test thư mục txt đủ/thiếu; schema, bool, null, JSON trùng khóa, NaN, nguồn sai, giá sai, giới hạn độ dài. Không gọi LLM.
- Chromium set_content inline, mạng chặn: 36 lượt phản hồi quiz, 12 viewport bài mới, điều hướng, 0 pageerror. `a05b-content.py` PASS 87 bài, 12 module, 175 prerequisite không vòng, 415 key, 348 viewport, trợ giảng, thiếu module. `a05-progress.py` PASS download JSON, 7 dữ liệu lỗi, merge, rollback, reset phạm vi và mobile với Storage mô phỏng. Không phải kiểm thử hosting.
- Chưa chạy LLM thật/Ollama/Colab, chưa đánh giá model hoặc khả năng người học; mẫu do tác giả tạo. CDN getent exit 2; chưa chạy runtime-real, Worker smoke hoặc toàn bộ lịch sử trong lượt này. Chưa nghiệm thu Pyodide, SQL wasm, GitHub Pages, storage thật/reload, Windows/macOS. Không thay đổi runtime.

## Alpha.20 — QA D12a
- `tests/d12a-adapters.py /mnt/data/pythonlearn-v2.0-alpha.19-full.zip`: PASS 87 previous records, 415 keys/defaults, all previous projects; 4 CPython examples; 17 unit tests, 6 offline cases; 24 quiz interactions, 8 viewport checks, main path navigation, no pageerror (inline DOM). Provider envelopes mocked; loopback HTTP real, not real LLM.
- `tests/a05b-content.py`: PASS 12 modules, 89 lessons, 179 recommended dependency links, 419 keys, contextual editable AI prompt, glossary, error detection, 356 viewport checks; missing module error and blocked partial study.
- `tests/a05-progress.py`: initial failure because ai3 no longer last main lesson; updated boundary to ai5 and rerun PASS 419 stable keys, sample-first layout, path boundary, download JSON, 7 invalid inputs, merge, rollback, scoped reset, mobile backup; page errors []. Storage mocked.
- `node --check` all assets/content JS PASS. CDN `getent hosts cdn.jsdelivr.net` timeout exit 124; Ollama executable absent; no API request to providers, no charge. No new real runtime/hosting/OS tests; historical tests not all rerun. No fake runtime in product.

## QA alpha.21 — D12b
- So sánh ZIP alpha.20: 89 record nội dung cũ, 419 key/default và mọi file projects/ byte-identical. 91 bài/12 module/184 cạnh prerequisite không vòng, đúng thứ tự chính, 423 key duy nhất. 4 ví dụ mới chạy CPython đúng stdout. Node --check toàn bộ assets/content JS đạt.
- tests/d12b-tools.py: 21 unit test, 9 CLI case (quote pass, unknown tool, bool invalid, call limit, duplicate ID, unsupported final, thiếu quyền, từ chối và chấp thuận nháp). Python thực thi thật, model fixture. 24 lượt quiz (chưa chọn + 3 lựa chọn mỗi câu), 8 viewport, AI5→AI6→AI7, 0 pageerror, Chromium DOM inline. Không dùng LLM thật, không chi phí API.
- a05b-content.py PASS 364 viewport, đồ thị, glossary, contextual prompt, thiếu module. a05-progress.py PASS 423 stable key, 7 input lỗi, merge/rollback/reset/mobile, mock storage; không kiểm reload origin. CDN DNS getent hosts timeout 4s (124). Không chạy lại runtime-real/Worker smoke hoặc toàn bộ test lịch sử lượt này. Chưa nghiệm thu GitHub Pages, runtime thật, OS khác hoặc provider thật. Tool demo không có khả năng thực thi code tùy ý, tác động thật, sandbox hay durable state; chỉ giới hạn số call không phải deadline cứng.


## D13a alpha.22 — Kết quả thực thi
- Đối chiếu alpha.21: 91 record/423 khóa và default cũ, mọi project cũ byte-identical. 93 mục/427 runner/189 prerequisite/12 module; điều kiện trước không vòng và thứ tự chính hợp lệ. Node check JS đạt.
- `tests/d13a-retrieval.py`: 4 CPython example exact stdout, 18 unit test, 8 CLI cases (k1/k3, trà, synonym miss, rewrite, unknown, chunk variant, invalid overlap). Macro Recall theo source 0.8125/0.875 trên 8 ca có nguồn; 1 ca no relevant loại khỏi macro. 24 quiz interactions, 8 viewport, navigation, no pageerror.
- `tests/a05b-content.py` PASS 372 viewport + prompt/glossary/error/missing module; `tests/a05-progress.py` PASS mock storage, merge/rollback/7 invalid inputs/scoped reset. Chromium inline DOM, không origin thật.
- `getent hosts cdn.jsdelivr.net` exit 2; chưa nghiệm thu Pyodide/sql.js thật, origin reload, GitHub Pages, embedding model/LLM thật, Windows/macOS. Không chạy lại Worker smoke/runtime-real/test lịch sử. Không có mock model trong lab lexical; không sinh câu trả lời. Không claim benchmark.

## D13b — alpha.23
- Baseline alpha.22: 93 records/427 runner keys/defaults/all previous project bytes unchanged; 95 sections, 431 unique keys, 194 prerequisite edges; 12 modules.
- `tests/d13b-rag.py ../pythonlearn-v2.0-alpha.22-full.zip`: PASS 4 CPython examples, 24 unit tests, 13 CLI cases, 24 quiz interactions, 8 viewport, navigation, zero pageerror. Local project uses actual lexical retrieval + rule-based extractive answer; external model not called. Independent cases.json compares status/source/quote. k=1 recall .7 answer 8/11; k=3 recall .9 answer 10/11. Negative tests include fake citation, wrong quote, untrusted source, duplicate JSON keys/topic, partial answer, changed source, context budget, small chunks, conflict hidden by top-1.
- `tests/a05b-content.py`: PASS 380 viewport, 95 lessons, 431 keys, graph/module, glossary/error prompt, missing module gate. `tests/a05-progress.py`: PASS mock Storage; updated expectations only. `node --check` all assets/content JS PASS. CDN DNS getent exit 2. No real runtime, SQL wasm, origin reload, GitHub deployment, external LLM or embedding, Windows/macOS; historical suites not rerun. No claim of full acceptance.
- Limits: reviewed FACTS and topic selected by case; not freeform QA or generalized semantic verification; exact quotes can reject correct paraphrase. Conflict check covers reviewed facts only. No prompt-injection guarantee, no auth, no automatic model calls. Context chars not token count.

## Alpha.24 — Rà soát quy trình và gate A04
- Baseline alpha.23. Runtime source giữ nguyên; không thêm bài. Cập nhật phiên bản UI và backup metadata, sửa test count stale. a04-smoke.py: PASS 431 runner/364 panels, mock stdout Unicode/lỗi/input/empty/spam, busy/cancel/restart, file/plot/reset, timeout tăng tốc, Terminal, 12 viewport check đại diện, zero pageerror. Không gọi Pyodide thật. Toàn bộ layout suite vẫn có trong a05b-content.py (không chạy lại lượt này).
- runtime-real.py: exit 1, Chromium Page.goto net::ERR_BLOCKED_BY_ADMINISTRATOR (localhost); chưa tới bước tải CDN. getent hosts cdn.jsdelivr.net không phân giải. A04 chưa đạt.
- qa-runtime.html: 12 ca dùng controller thật, kiểm chứng timeout khi đã vào running và ít nhất 29s, dừng qua timer test, kiểm output chính xác và event. Chromium UI test bằng controller mock lỗi: 0/12, 1 fail + 11 skip, download JSON và 320px, zero pageerror. Không coi đó là kiểm runtime thật. Chưa test success path với provider/runtime thật.
- Node check assets/content JS và script QA. Không triển khai production. Không mở D14. Cổng tiếp A04.


## Alpha.25 — A04 QA tích hợp
| Hạng mục | Bằng chứng | Kết quả |
|---|---|---|
| QA report logic | tests/a04-diagnostics.py ../pythonlearn-v2.0-alpha.24-full.zip | PASS 22 fixture hợp lệ; từ chối 4 kết quả sai (file, PNG, stop/timeout thiếu marker), core fail skip, abort, JSON download, viewport 320 |
| QA iframe + actual app bridge | Cùng test: srcdoc Chromium với query condition test-only, blob Worker mock | PASS editor success/error, 431 runner, 0 truy cập localStorage getter, 0 pageerror |
| Worker | tests/a04-smoke.py | PASS Chromium Worker transport + mock Pyodide, input/lỗi/output/file/figure/dừng, timeout rút ngắn, terminal, 12 viewport, 0 pageerror |
| Lưu trữ | tests/a05-progress.py | PASS mock Storage, 431 keys, backup/7 input lỗi/merge/rollback/reset/mobile |
| Nội dung | a04-diagnostics so với alpha.24 | PASS mọi content/projects byte-identical, PK_DATA_PY nguyên văn |
| Cú pháp | node --check assets/*.js và content/*.js; QA script chạy trong Chromium | PASS |
| Runtime thật | tests/runtime-real.py | FAIL tại Page.goto net::ERR_BLOCKED_BY_ADMINISTRATOR, chưa vào site |
| CDN | curl -I --max-time 8 https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js | FAIL DNS (curl 6); tìm local Pyodide và npm cache không thấy |

Không thực thi 22 ca bằng Pyodide thật, không nghiệm thu hosting, CDN, file/plot thật, storage origin, tự chấm, SQL wasm, API kinh tế hoặc mọi thiết bị; không chạy lại toàn bộ test lịch sử. Cổng vẫn BLOCKED. Báo cáo fixture/mô phỏng không được dùng thay JSON từ người dùng. Không có dữ liệu người học trong trang QA. Nguồn đối chiếu: https://pyodide.org/en/0.26.4/usage/streams.html , https://pyodide.org/en/0.26.4/usage/downloading-and-deploying.html , https://pyodide.org/en/0.26.4/usage/faq.html .


## Alpha.26 — A04 phân loại lỗi (12/12/2026)
- Nghiên cứu tài liệu chính thức Pyodide 0.26.4: `loadPackagesFromImports()` chỉ tự nạp package trong distribution và reject khi việc nạp package thất bại; `setStdin` callback nhận dòng string/bytes/EOF; worker chạy interpreter riêng, không chia sẻ globals với window. Nguồn: https://pyodide.org/en/0.26.4/usage/loading-packages.html ; https://pyodide.org/en/0.26.4/usage/streams.html ; https://pyodide.org/en/0.26.4/usage/webworker.html .
- Sửa worker để phân biệt `loading`, `packages`, `setup`, `execute`, `plot`, `file`. Lỗi package không bị nhầm là lỗi cú pháp của người học; SyntaxError/IndentationError từ import scanner vẫn chuyển tới Python execution để lấy traceback; lỗi file có kind riêng. UI có hướng dẫn cho package không tương thích, ModuleNotFoundError và file không còn trong phiên. Không thay version Pyodide/CDN.
- `tests/a04-smoke.py`: PASS package-load failure fail-closed (không chạy code sau lỗi nạp), SyntaxError kind=python, missing file kind=file, package hint UI; các ca Worker mock trước đó tiếp tục PASS (input, UTF-8, stdout/stderr, lỗi, empty output, output cap, file, figure, stop, timeout/restart, terminal, 320/390/768/1366px, 0 pageerror). Đây là Worker transport thật + mock Pyodide, không phải runtime Python thật.
- QA hồi quy: `tests/a04-diagnostics.py [ZIP alpha.25]` PASS 22 fixture + bridge iframe, 431 runner, 0 localStorage touch, 0 pageerror; `tests/a05-progress.py` PASS backup/merge/rollback/reset với Storage mô phỏng; `tests/a05b-content.py` PASS 12 module, 95 bài, 194 prerequisite, 431 key và 380 viewport; Node `--check` toàn bộ assets/content + inline QA PASS.
- `tests/runtime-real.py` chạy lại và FAIL tại `Page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR` trên localhost, chưa khởi tạo Pyodide. CDN chưa phân giải trong môi trường tạo. A04 vẫn BLOCKED, cần JSON từ trình duyệt HTTPS/localhost của người dùng.


# A04 — Báo cáo Chrome thật 21/22 và alpha.27 (12/12/2026)
- Người dùng chạy `qa-runtime.html` trên Chrome 156 / Windows, HTTPS secure context, Worker/WebAssembly/fetch hoạt động, navigator.onLine=true. Báo cáo `pythonlearn-a04-report.json`: 21/22 đạt. Python/Unicode, streams, input/EOF, lỗi, namespace, file UTF-8, NumPy, Pandas, SQLite, pk_data, Matplotlib PNG, output cap, stop, timeout/restart và ba ca editor đều đạt. Chỉ `xlsx` thất bại: `ModuleNotFoundError: No module named 'openpyxl'`, không tạo file; lỗi xảy ra ở Python import, không phải file bridge hay chữ ký XLSX. `navigator.onLine` không chứng minh PyPI truy cập được.
- Nghiên cứu tài liệu Pyodide 0.26.4: `loadPackagesFromImports()` chỉ tự tải package nằm trong distribution; `micropip.install()` hỗ trợ pure-Python wheels từ PyPI và dependency resolution. Danh sách package Pyodide 0.26.4 không có openpyxl. PyPI công bố `openpyxl==3.1.5` wheel `py2.py3-none-any`, phụ thuộc `et-xmlfile` có wheel `py3-none-any`; đây là package thuần Python phù hợp với micropip. Nguồn: https://pyodide.org/en/0.26.4/usage/loading-packages.html ; https://pyodide.org/en/0.26.4/usage/packages-in-pyodide.html ; https://pypi.org/project/openpyxl/3.1.5/ ; https://pypi.org/project/et-xmlfile/2.0.0/ .
- Alpha.27 chỉ thay A04: Worker allowlist `openpyxl==3.1.5`, nạp `micropip` theo nhu cầu, tải dependency từ PyPI, kiểm import `openpyxl` + `et_xmlfile`, cache trong vòng đời Worker; không auto-install arbitrary imports. Lỗi PyPI được phân loại `package`, không chạy code tiếp và hiển thị thông báo riêng. QA giữ 22 ca, đổi nhãn XLSX để nêu rõ tải PyPI, bump version report/bridge. Không thêm bài, không thay storage, curriculum, projects hoặc package khác.
- Kiểm thử alpha.27: `tests/a04-smoke.py` Chromium Worker + mock Pyodide kiểm lỗi tải package optional, retry thành công, xuất file XLSX fixture, cache package và các hồi quy trước; mock không thay test thật. `tests/a04-diagnostics.py` kiểm 22 fixture/bridge RAM. Runtime Pyodide thật sau patch chưa được chạy; A04 vẫn chờ báo cáo mới 22/22. Không thay production trước khi nghiệm thu.
