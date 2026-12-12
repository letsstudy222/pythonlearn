# PythonLearn 2.0-alpha.27 — A04 acceptance candidate
Bản tích lũy đầy đủ. A01–A03 đã hoàn thành theo phạm vi ghi trong PROJECT_STATUS.md. A04 vẫn chưa nghiệm thu: báo cáo Chrome thật đạt 21/22; lỗi duy nhất là thiếu openpyxl. Alpha.27 bổ sung tải openpyxl có allowlist từ PyPI; cần chạy lại báo cáo. A05/B06/B07 chưa nghiệm thu. Không khuyến nghị thay site học chính ở giai đoạn này.

## Triển khai thử
1. Giải nén. Tải `index.html`, `qa-runtime.html` và **toàn bộ thư mục `assets/`, `content/` và `projects/`** vào gốc repository GitHub Pages, giữ đúng đường dẫn. Các file Markdown và `tests/` chỉ phục vụ duy trì dự án. Không cần build. Không mở trực tiếp HTML qua file://; nếu đã có Python, chạy `python -m http.server 8000` trong thư mục giải nén và mở http://localhost:8000.
2. Cần Internet để tải Pyodide, SQL và thư viện từ CDN; openpyxl 3.1.5 được tải theo nhu cầu từ PyPI (kèm et-xmlfile), không tự cài mọi package người học import. Bấm Chạy; mỗi lượt Python có 30 giây thực thi, thời gian tải riêng. Dừng/làm mới xóa file và biến tạm, không xóa bài làm. Tải kết quả trước khi dừng. Chỉ chạy code đáng tin cậy. Terminal là mô phỏng, lệnh chạy .py dùng Worker.
3. `input()`: mở Dữ liệu cho input(), điền từng câu trả lời một dòng. Ô trống = không có dữ liệu; chọn tùy chọn nếu cần một dòng rỗng. Khi EOFError hãy bổ sung dữ liệu. Không nhập mật khẩu.
4. Điều hướng: nhóm 01–03 là lộ trình chính hiện có, các nhóm Tự chọn không bắt buộc. HTTP/API và tự động hóa đã có bài A1–A4; AI Lab có bài AI1–AI11 (không tự gọi LLM trên web). Bài 1–10 mở luồng học chính mới trước; bấm Mở nội dung bổ sung để truy cập ví dụ và bài làm cũ. Tab di chuyển focus, Ctrl/⌘+] thụt lề, Ctrl/⌘+Enter chạy.
5. Sao lưu: nhấn Sao lưu → Tải bản sao lưu (JSON). Xuất code khác mẫu, dấu hoạt động, bài gần nhất, cỡ chữ, trạng thái 11 chủ đề và code/kết quả hai dự án B06b/B07b; không xuất input, output hay file tạm. Khi nhập, chọn JSON, xem số mục, xác nhận Khôi phục. Merge ghi đè khóa có trong file, không xóa khóa thiếu. Nên xuất bản hiện tại trước khi nhập. Giới hạn 5 MiB/file, 256 KiB/code; file chứa code riêng tư không nên chia sẻ. Nếu storage bị chặn, chỉ lưu phiên; xuất file trước khi đóng trang. Không xóa localStorage khi cập nhật.

## File chính
- index.html: khung giao diện, điều hướng, điểm gắn bài; content/: 12 module chứa nội dung 95 bài, metadata và điều kiện trước.
- assets/legacy.css, lesson-engine.js, lesson-activities.js: CSS, JS lõi và hoạt động.
- assets/study-ui.css, study-ui.js: giao diện; progress.js: sao lưu và khôi phục; content-loader.js, content-mount.js: kiểm tra và gắn bài; learning-support.js: điều kiện trước và tạo prompt gia sư.
- assets/python-runtime.css, python-runtime.js, python-worker.js: Worker A04.
- tests/a04-smoke.py: Worker thật + mock Pyodide. tests/a05-progress.py: Chromium DOM + mock Storage. Cần Playwright và Chromium để chạy test; không được tải bởi website.
- PROJECT_STATUS.md, CURRICULUM.md, AUDIT.md: hướng phát triển, giáo trình, QA và blocker.

Giữ ZIP alpha.27 mới nhất. Tiếp A04; tạm dừng D14 và mọi khối mới cho tới khi gate trước đạt. Không phát sinh tài khoản/API trả phí.

6. Trên đầu mỗi bài, mở “Cần biết gì trước bài này? · Hỏi AI” để ôn điều kiện trước hoặc tạo yêu cầu gia sư. Đây là mẫu văn bản có thể chỉnh, không gọi AI. Trợ giảng giải lỗi theo quy tắc, không chẩn đoán chắc chắn.

Kiểm thử mới: `python tests/a05b-content.py` (Playwright, Chromium, BeautifulSoup); không truyền ZIP alpha.5 vì giáo trình đã được cập nhật. `python tests/runtime-real.py` chạy cổng QA thực tế nếu localhost và CDN truy cập được; chưa chạy thành công ở môi trường tạo bản này.

B06a: bài 0–7 được cập nhật, 12 câu hỏi phản hồi theo lựa chọn, 5 bài có ví dụ và bài độc lập mới; 3 gợi ý mỗi bài. Chấm câu hỏi kiến thức, chưa tự chấm chương trình Python hoặc lưu điểm thành thạo. Kiểm thử `python tests/b06-foundation.py [đường-dẫn-ZIP-alpha.6]` (CPython, BeautifulSoup, Playwright, Chromium).

## Tự kiểm tra chương 1 (B06b)
- Nhấn **Ôn tập & kiểm tra chương 1** trên đầu trang, hoặc mở bài 7 và cuộn tới phần tự kiểm tra. Mỗi bài 0–7 có nút Tự đánh dấu đã đọc. Dấu hoạt động cũ, đọc và kết quả câu hỏi hiển thị riêng.
- Làm 8 câu trước khi xem phản hồi. Có hai biến thể/chủ đề, ôn theo khoảng cách 1/3/7/14/30 ngày tính từ lượt đúng hạn; sai về 1 ngày; ôn sớm không làm tăng lịch. Không có thông báo nền hoặc khóa học sau. Đến hạn mới hiển thị trong bảng ôn.
- Dự án đơn hàng: nhập code trong ô riêng, nhấn Kiểm thử 8 bộ dữ liệu. Chương trình chỉ in hai dòng số; test sẽ cấp input. Khi lỗi Python, mở từng ca để so sánh. Nếu CDN lỗi hoặc dừng giữa chừng, không ghi nhận đạt. Sửa code làm mất kết quả cũ. Xem lời giải được ghi nhận, bài biến thể tự kiểm tay. Không sao chép code không tin cậy vào trình chạy.
- Xuất JSON để bảo toàn trạng thái, gồm tối đa 9 khóa mới. Backup schema 1 từ bản cũ vẫn nhập được. Backup mới chứa khóa đánh giá chỉ nên nhập vào alpha.8 trở lên. Không phải chứng nhận năng lực; điểm/đáp án lưu local và có thể sửa, không giám sát AI.
- Kiểm thử mới: `python tests/b06b-assessment.py [đường-dẫn-ZIP-alpha.7]` (Node, CPython, Playwright/Chromium). CPython kiểm chứng lời giải; test UI dùng phản hồi runtime giả lập. `tests/runtime-real.py` mở rộng cổng chấm thật và lưu qua reload; cần localhost/CDN, chưa đạt trong môi trường tạo.

## Python nền tảng II (B07a)
- Mở bài 8 List và bài 10 Dictionary, Tuple, Set. Mỗi bài gồm 4 phần; dự đoán, chạy, thay đổi, tự làm và kiểm chứng AI. Các ví dụ cũ nằm ở Mở nội dung bổ sung; bài làm cũ vẫn dùng cùng khóa.
- Visual Lab ở bài 8 có nút Bước tiếp/Bước trước/Làm lại; mô phỏng đoạn code mẫu cố định, không theo code người học sửa.
- Bài tập mới kiểm thủ công theo bảng dữ liệu, không phải tự chấm. Cơ chế ôn chương 1 giữ nguyên. Sao lưu alpha.9 vẫn schema 1, có thể chứa 8 khóa code mới; bản cũ không hiểu các khóa mới nếu đã sửa và xuất chúng.
- Kiểm thử: `python tests/b07a-structures.py [đường-dẫn-ZIP-alpha.8]` (CPython, BeautifulSoup, Playwright/Chromium). Cổng Pyodide thật, thư viện và lưu trữ qua reload chưa được xác minh.


## Hàm và tự kiểm tra chương 2 (B07b)
- Bài 9: đọc mẫu cũ, học thêm 4 phần (call/scope/mutation/copy). Visual Lab có 8 bước cố định. Tự làm loc_gia và kiểm thủ công; mặc định mutable nằm ở phần mở rộng. Học bài 10 trước p2/q2.
- Nút Ôn tập & kiểm tra chương 2 dẫn đến q2, bên dưới quiz cũ. Làm 3 câu; mỗi chủ đề có hai biến thể. Ôn đúng hạn theo lịch B06, dữ liệu riêng, không coi điểm là chứng nhận thành thạo.
- Dự án: chỉ viết hàm tong_hop(orders), không viết input/print. Bộ chấm tạo list dict theo 8 dữ liệu, gọi hàm, kiểm không đổi dữ liệu trước/sau, trả đúng dict/3 khóa/số nguyên, so sánh ba dòng số. Dữ liệu test hiển thị dạng dòng để đối chiếu, không phải đầu vào trực tiếp người học cần tự đọc. Bộ test công khai/hữu hạn, không sandbox mã tùy ý. Sửa code hủy kết quả, xem lời giải có cờ. Bài biến thể kiểm tay. Chưa kiểm chứng chấm thật qua CDN.
- Sao lưu schema 1: thêm tối đa 4 khóa B07 (3 chủ đề + dự án), tổng tối đa 13 khóa đánh giá hai chương. Nhập backup cũ vẫn được, backup có khóa mới cần alpha.10 trở lên. Dùng chung engine `assets/b06-assessment.js`, bank riêng `assets/b07-bank.js`. Không tải tests vào website khi chỉ triển khai học.
- QA: `python tests/b07b-functions.py [đường-dẫn-ZIP-alpha.9]` (CPython, bs4, Playwright/Chromium). `tests/runtime-real.py` thử Python thật, library, hai dự án và reload khi có mạng. Chưa đạt gate thật. B08a đã triển khai ở alpha.11.

## B08a — Python trên máy
- Mở M1 (Cài Python, VS Code và Terminal), M2 (pip, venv và chọn môi trường). Chọn đúng hệ điều hành, dùng nút tải hello.py và check_env.py, lưu trong thư mục luyện tập. Hai file có trong `projects/local-start/` và phải upload thư mục projects cùng website. Lệnh cài package tùy chọn; không cần API hay tài khoản trả phí. Kiểm chứng bằng interpreter và prefix thay vì chỉ nhìn dấu (.venv). Terminal bên dưới là mô phỏng, không thực hiện lệnh shell trên máy thật.
- QA: `python tests/b08a-local.py [đường-dẫn-ZIP-alpha.10]` cần CPython (venv/ensurepip), bs4, Playwright và Chromium. Chạy local Linux thật, DOM inline; chưa thử cài Windows/macOS hoặc requests từ mạng, chưa xác minh link tải trên hosting thật. A04/A05/B06/B07 vẫn còn gate. Tiếp B08b.


## B08b — Ngoại lệ, debug, file và module
- Mở L11, M3, L12, L14. Các ví dụ cũ nằm dưới Mở nội dung bổ sung; bài làm cũ giữ khóa. Bài traceback có lỗi cố ý, bài doc_so_luong có khung TODO; câu hỏi phản hồi không tính điểm năng lực. File trên web là tạm, không giống file trên máy.
- L14 có nút tải dự án `projects/nha-nang-b08b.zip`: giải nén vào thư mục luyện mới, mở README trong ZIP, chạy `python -m unittest -v`, rồi `python main.py`. Không cần cài package. Chạy lần nữa không ghi đè bao_cao.txt; đổi tên báo cáo cũ nếu muốn tạo mới. Không chạy code lạ, không sử dụng dữ liệu nhạy cảm. Website không tự kiểm tra máy local.
- QA: `python tests/b08b-software.py [đường-dẫn-ZIP-alpha.11]` (CPython, bs4, Playwright/Chromium). Các test Worker và Storage mô phỏng không thay thế runtime thật; xem AUDIT. B08c tiếp theo. Tải đầy đủ `projects/` khi triển khai thử.

## B08c — Git, OOP và dự án thực tế
- L15: class/object/self, thuộc tính chung và riêng, type hint không tự kiểm kiểu. Visual Lab cố định. Tự làm SanPham, đối chiếu ca kiểm. M4: Git local thật trên thư mục luyện tập mới, không cần tài khoản; phần mô phỏng chỉ để học. Đọc diff và test trước commit, không đưa secret hoặc dữ liệu cá nhân lên GitHub.
- M5: tải `projects/nha-nang-b08c.zip` (6 file, README riêng), giải nén vào thư mục mới. Chạy `python -m unittest -v` (12 test), rồi `python main.py`; mong đợi 3 đơn, 6 phần, 115000. Trên macOS/Linux dùng python3 nếu cần. Báo cáo mode x không ghi đè. Bài biến thể kiểm thủ công, không chấm tự động trên máy. Git 2.28+ nếu luyện M4. Không dùng thông tin thật.
- QA: `python tests/b08c-software.py [đường-dẫn-ZIP-alpha.12]` (CPython, Git, bs4, Playwright/Chromium); thêm `--local-only` bỏ bước UI. B08a/b/c đã triển khai nhưng chưa nghiệm thu Windows/macOS hoặc trải nghiệm thực tế. Cổng web thật vẫn mở, xem AUDIT. Tiếp C09a.

## C09a — CSV, JSON và chất lượng dữ liệu
- Bài L19, L21 và D5 có nội dung chính mới, 8 runner, 6 câu phản hồi, gợi ý và bài biến thể. Các ví dụ cũ giữ trong mục bổ sung. Không bắt buộc pandas ở phần mới.
- Dự án `projects/nha-nang-c09a.zip`: giải nén riêng, `python -m unittest -v`, `python main.py`; dữ liệu giả định, Python 3.10+, không cài thư viện. Đọc README bên trong. Báo cáo mẫu 12=3 giữ+8 cách ly+1 trùng, tổng giữ 70000 VND. Dùng `--output output2` để chạy lại; không ghi đè, không dùng dữ liệu cá nhân. Dự án nhỏ không bảo đảm ghi file nguyên tử.
- QA: `python tests/c09a-data.py [ZIP alpha.13]`; thêm `--local-only` để chỉ chạy CPython. DOM cần Playwright/Chromium, không thay kiểm thử runtime thật. Các test a05b-content và a05-progress đã đạt ở phạm vi mô phỏng. C09b tiếp theo, không khuyến nghị thay site chính.


## C09b — Pandas và thống kê mô tả
- Theo lộ trình D1, D4, D2, D5, D3 rồi kiểm tra Pandas. Đọc bài chính trước; bài cũ trong Mở nội dung bổ sung. 9 runner mới, 8 câu hỏi có giải thích, bài tập kiểm tay; chưa tự chấm chương dữ liệu. Web cần tải pandas qua CDN, không hứa thời gian tải. Nếu gặp lỗi mạng, dùng Python local.
- Tải `projects/nha-nang-c09b.zip` tại D3; giải nén riêng, xem README trong ZIP, tạo .venv theo M2, `python -m pip install -r requirements.txt`, `python -m unittest -v`, `python main.py`. Đã kiểm thử với Pandas 2.2.3 có sẵn trên Linux, chưa thử pip qua Internet. Dữ liệu giả định C09a không đổi, tổng dòng giữ 70000; output không ghi đè. Xem README dự án về giới hạn.
- QA: `python tests/c09b-pandas.py [đường-dẫn-ZIP-alpha.14]` (CPython, pandas 2.2.3, bs4, Playwright/Chromium); tùy chọn `--local-only` nếu không kiểm thử DOM. Gate Pyodide/SQL thật và lưu qua reload vẫn mở. Tiếp C09c.

## C09c — SQL và SQLite
- S1–S6 học chính mới; bộ mẫu SQL Lab cũ giữ nguyên để bảo toàn bài làm. SQL Lab cần CDN sql.js và chưa có dừng/timeout riêng: tránh truy vấn nặng, không chạy code không tin cậy. Giá menu hiện tại trong ví dụ cũ chỉ là giả định, không phải giá lịch sử.
- Dự án `projects/nha-nang-c09c.zip`: giải nén vào thư mục riêng, tạo venv, `python -m pip install -r requirements.txt`, `python -m unittest -v`, `python main.py`. SQLite RAM, Pandas 2.2.3, dùng chung validation C09a; 3 giữ/8 cách ly/1 trùng, 70000 VND và 4 phần. File nguồn/đích cũ không bị ghi đè; output chưa atomic. Không cần server.
- QA: `python tests/c09c-sql.py [ZIP alpha.15]` hoặc `--local-only`. SQLite/CPython/Pandas local đã kiểm thử, giao diện DOM inline không thay kiểm chứng sql.js/Pyodide trên hosting. Tiếp C10 HTTP/API và automation. Giữ ZIP mới nhất, chưa thay site chính.

## C10a — HTTP/API local
- Mở nhóm 03, mục HTTP và API sau L22. A1 học method/path/header/status; A2 học JSON, lỗi HTTP vs transport, key/token, validation. 4 runner web chỉ dùng dữ liệu mẫu, không tự gửi request; 5 câu phản hồi không lưu điểm.
- Tải `projects/nha-nang-c10a.zip` tại A2, giải nén riêng, Python 3.10+, không pip. Terminal 1: `python server.py`; terminal 2: `python client.py` (mong đợi 40000 VND). `python -m unittest -v` (15 test, tự khởi động server cổng ngẫu nhiên). Ctrl+C ở terminal server để dừng. macOS/Linux có thể dùng python3. Không mở cổng ra mạng, không gửi dữ liệu thật hoặc key. /practice/busy là lỗi 429 cố ý, không có rate limit thật; POST /quote chỉ tính, không tạo đơn.
- QA: `python tests/c10a-api.py [đường dẫn ZIP alpha.16]`, có `--local-only` nếu không có Chromium. Bộ test CLI dùng cổng luyện tập 8765; cần cổng trống. HTTP loopback chạy thật trên Linux; test timeout/contract có cả mô phỏng, ghi rõ trong AUDIT. Web chưa nghiệm thu Pyodide hoặc lưu qua reload. Các bộ test lịch sử có kỳ vọng phiên bản riêng; dùng bộ hồi quy chung cho tổng số hiện hành. Tiếp C10b; chưa thay site chính.

## C10b — Automation Lab
- A3–A4: retry, backoff, jitter, workflow, ID bất biến, transaction và phục hồi. 4 runner trên web chỉ minh họa, không gửi HTTP. 6 câu phản hồi, không lưu điểm.
- Tải `projects/nha-nang-c10b.zip` tại A4; giải nén riêng, `python server.py` ở terminal 1 (8766), `python main.py` ở terminal 2. Lần đầu 3 mới/0 trùng, lần sau 0 mới/3 trùng, tổng 70000. Ctrl+C dừng server, `python main.py --recover` dựng lại report từ DB. Không pip, không API key, không Internet. Chỉ dữ liệu mẫu, một tiến trình, không xóa DB, report dẫn xuất sẽ được thay thế có chủ đích. Đọc README bên trong dự án về giới hạn.
- QA: `python tests/c10b-automation.py [ZIP alpha.17]` (thêm `--local-only` nếu không có Chromium). 13 Unit Test, HTTP loopback CLI thật, retry, chạy lại và recover; test DOM inline không thay nghiệm thu CDN/runtime thật. `python tests/a05b-content.py` và `python tests/a05-progress.py` là hồi quy chung. Tiếp D11; chưa thay site chính.

## D11 — AI Literacy Lab
- Bài AI1 mô hình/token/training/inference; AI2 prompt/context/giới hạn và dữ liệu không tin cậy; AI3 eval/model selection/chi phí giả định. Không có model thật nhúng trong web.
- `projects/nha-nang-d11.zip`: Python 3.10+ không thư viện ngoài. Giải nén, `python -m unittest -v`, `python evaluate.py samples_good.json`, `python evaluate.py samples_bad.json` (exit 1 là mẫu sai chủ ý), `python evaluate.py --prompts`. Có thể lưu phản hồi thật vào thư mục my_answers theo README trong dự án. Không bắt buộc dùng API, chatbot, Ollama hay Colab; hướng dẫn local tùy chọn chưa chạy thử.
- QA: `python tests/d11-ai.py [ZIP alpha.18]` (thêm `--local-only` nếu không Chromium). Bộ chấm thật, đầu ra mẫu tự tạo; không benchmark model. Chưa nghiệm thu runtime web, lưu qua reload hoặc LLM thật.

## D12a — Adapter và Structured Output
Mở AI4 và AI5. Tải `projects/nha-nang-d12a.zip`, giải nén thư mục riêng, chạy `python -m unittest -v` và `python main.py --case tea`. Mặc định offline fixture không gọi LLM. README trong dự án hướng dẫn Ollama local tùy chọn và OpenAI opt-in có thể tính phí; tuyệt đối không đưa khóa vào website. Hai provider thật chưa nghiệm thu. Kiểm thử `python tests/d12a-adapters.py [ZIP-alpha.19]` (CPython, BeautifulSoup, Playwright/Chromium); `--local-only` bỏ UI. Chưa thay production.

## D12b — Tool Calling Lab
Mở AI6 và AI7. Tải `projects/nha-nang-d12b.zip`, giải nén riêng, `python -m unittest -v`, `python main.py`. Model là fixture, Python tool thực thi thật. Thử `--scenario unknown`, `bad-args`, `loop`, `duplicate`, `forged`, `draft`. Với `--scenario draft --allow-draft`, gõ DONG Y để lưu đúng một bản nháp RAM; Enter từ chối. Không tạo đơn thật, không gửi mạng, không API key. Đọc README bên trong để hiểu trace/exit code và giới hạn. QA `python tests/d12b-tools.py [ZIP-alpha.20]` (thêm `--local-only` bỏ UI). Bộ test lịch sử dùng số lượng bài theo phiên bản tương ứng; chạy trên ZIP tương ứng, không coi tất cả đã hồi quy. Tiếp D13a; chưa thay production.


## D13a — Retrieval Lab
Mở AI8 và AI9. Tải `projects/nha-nang-d13a.zip`, giải nén riêng, chạy `python -m unittest -v` rồi `python main.py --query "trà xanh" --k 3`. Thử `python main.py --evaluate --k 1` và `--k 3`, `--size 8 --overlap 2`. Lexical TF-IDF thật, không dùng LLM hoặc embedding model, không phí. 6 tài liệu giả định, 9 ca; recall theo nguồn trên 8 ca có nguồn là .8125 / .875. Hướng dẫn embedding local chỉ tham khảo chưa thử. QA `python tests/d13a-retrieval.py [ZIP-alpha.21]` (thêm `--local-only` bỏ UI). Chưa nghiệm thu runtime web, tiếp D13b.

## D13b — Extractive RAG Lab
AI10–AI11. Giải nén `projects/nha-nang-d13b.zip` riêng. `python -m unittest -v`, `python main.py --case tea`, `python main.py --case conflict --k 1`, `python main.py --case injection --k 1`, `python main.py --evaluate --k 3`. TF-IDF + trích nguyên văn có kiểm chứng theo chủ đề cố định, không phải LLM. Tùy chọn xuất prompt `python main.py --case tea --prompt`, tự dán JSON từ chatbot vào response.txt rồi `python main.py --case tea --check response.txt`. Không mạng mặc định; không gửi dữ liệu thật. Xem README trong ZIP dự án. Kiểm thử tích hợp `python tests/d13b-rag.py [ZIP alpha.22]`; các test lịch sử giữ kỳ vọng phiên bản của chúng.

## Alpha.24 — Nghiệm thu theo thứ tự (ưu tiên hơn ghi chú cũ)
- Bản này không thêm bài. Mở `qa-runtime.html` trên HTTPS hoặc localhost để chạy 12 phép kiểm tra Worker thật và tải JSON. Nếu thử GitHub Pages, dùng repo thử nghiệm riêng và cửa sổ riêng tư không mở production cùng phiên, vì localStorage dùng chung hostname. Không cần tài khoản API, không đưa dữ liệu thật vào. Không mở trực tiếp file HTML bằng file://.
- Trang QA kiểm tra Python/Unicode/input/exception, NumPy/Pandas/sqlite3/Matplotlib/openpyxl, dừng, timeout, chạy lại; không kiểm tra SQL wasm, progress, editor hay tự chấm. Không tự gửi báo cáo. Không khuyến nghị upload thay production.
- `python tests/a04-smoke.py` đạt Worker mock. `python tests/runtime-real.py` vẫn bị chặn localhost trong môi trường tạo; cần trình duyệt/CDN thật. Nếu QA pass, tiếp tục kiểm tích hợp trước khi nghiệm thu.
- Xem PROJECT_STATUS.md phần Bước tiếp theo hiện hành và Quy trình tuần tự mới. Không tự động tiếp D14.


## Alpha.26 — Cổng A04 hiện hành (ưu tiên hơn hướng dẫn alpha.25)
1. Giải nén ZIP đồng bộ. Tải `index.html`, `qa-runtime.html`, toàn bộ `assets/`, `content/`, `projects/` giữ đúng cấu trúc lên GitHub Pages thử nghiệm. Không cần tải `tests/` hoặc Markdown để chạy web. Dùng cửa sổ riêng tư, không mở site chính cùng phiên. Nếu đã có Python, có thể chạy `python -m http.server 8000` tại thư mục giải nén và mở `http://localhost:8000/qa-runtime.html` trong cửa sổ riêng tư.
2. Mở địa chỉ Pages của bản thử + `/qa-runtime.html`. Nhấn Bắt đầu kiểm tra, giữ tab hoạt động. 22 ca có thư viện lớn, openpyxl cài qua micropip/PyPI và một timeout 30 giây. Có thể bấm Dừng kiểm tra. Tải `pythonlearn-a04-report.json` dù đạt hay lỗi, gửi lại để chẩn đoán. Báo cáo có phiên bản, user-agent, viewport, secure context, hỗ trợ Worker/WebAssembly/fetch, gợi ý trạng thái mạng và dữ liệu kiểm tra mẫu khi lỗi; `navigator.onLine` chỉ là gợi ý, không chứng minh CDN truy cập được. Không có code người học. Kiểm tra nội dung trước khi gửi.
3. QA mở iframe dùng chính trang học, PK_DATA_PY, controller và Worker; store RAM riêng, không đọc/ghi tiến độ thật. Kiểm tra namespace, file persistence trong phiên, file mất sau stop, UTF-8, streams, EOF, NumPy/Pandas/SQLite Python, xuất PNG/XLSX và editor. Không kiểm SQL wasm, storage reload, tự chấm, API kinh tế, mọi OS hoặc LLM.
4. `python tests/a04-diagnostics.py [ZIP alpha.25]` chạy fixture kiểm tra trang QA và bridge DOM dùng mock Pyodide; `python tests/a04-smoke.py`, `python tests/a05-progress.py` hồi quy mock. A04 smoke bổ sung kiểm thử phân biệt lỗi tải package, lỗi cú pháp và lỗi đọc file bằng mock; không thay runtime thật. `tests/runtime-real.py` vẫn bị chặn tại localhost, CDN không phân giải được. A04 chưa nghiệm thu; không mở chương mới. Không thay production.


## Alpha.26 — Phân loại lỗi runtime (A04 vẫn BLOCKED)
- Không thêm bài học hoặc đổi Pyodide 0.26.4. Worker tách giai đoạn `loading`, `packages`, `setup`, `execute`, `plot`, `file`; lỗi nạp package không còn bị gắn nhãn lỗi Python của người học. Lỗi cú pháp từ bước quét import vẫn được chuyển sang Python thực thi để giữ traceback đúng.
- Khi thiếu module, giao diện giải thích Pyodide không hỗ trợ mọi package Python và gợi ý chạy Python local; lỗi file có hướng dẫn riêng.
- `python tests/a04-smoke.py` thêm mock failure tests cho package load, SyntaxError, file missing và UI hint. Đây chỉ là kiểm tra phân loại lỗi, không xác nhận Pyodide thật.
- Cổng thật vẫn cần người dùng chạy 22 ca trên GitHub Pages thử nghiệm hoặc localhost và gửi `pythonlearn-a04-report.json`. Không thay production, không mở A05/D14.
