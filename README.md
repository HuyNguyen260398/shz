# Luyện HSK 1

Tài liệu tự học tiếng Trung HSK 1 cho người Việt: thẻ từ vựng có hình, hội thoại để luyện nói, phần luyện đọc pinyin và các bảng từ theo chủ đề.

**Mở trang luyện:** https://hsk.nghuy.link/

## Trang luyện có gì

- **Từ vựng:** 587 thẻ, chia thành 32 chủ đề. Mỗi thẻ có hình, pinyin, từ loại, nghĩa và câu ví dụ, và nút loa để nghe phát âm. Bạn có thể lọc theo chủ đề, tìm kiếm và chọn xem 1, 2 hoặc 3 thẻ một lần.
- **Hội thoại:** 29 đoạn trong bài học và 15 kịch bản tự tạo. Bạn chọn một vai, trang đọc vai còn lại, và đánh dấu những đoạn đã luyện. Nút "Tự đọc" bật hoặc tắt việc đọc tự động; khi tắt, bạn vẫn nghe từng câu bằng nút loa. Nút "Nghe cả đoạn" đọc liền mạch mọi vai, có tạm dừng, lặp lại và ẩn lời để luyện nghe.
- **Pinyin:** 21 thanh mẫu, 36 vận mẫu, 4 thanh điệu và thanh nhẹ, bảng ghép âm, quy tắc đọc và viết, và phần luyện nghe 10 câu mỗi lượt.
- **Bài nghe:** 39 bài nghe của giáo trình Tiếng Trung Ứng Dụng 1, chia theo 4 bài học, mỗi bài là một video có hình nền, phụ đề chữ Hán và pinyin bật tắt riêng, lặp câu và chỉnh tốc độ. Có ô ghi lại điều nghe được.

Trang chạy ngay trên trình duyệt của máy tính hoặc điện thoại, không cần đăng nhập. Tiến độ luyện chỉ được lưu trên máy của bạn.

### Cài như ứng dụng

- **iPhone, iPad:** mở trang bằng Safari, bấm Chia sẻ, chọn "Thêm vào MH chính".
- **Android:** mở bằng Chrome, bấm menu ba chấm, chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính".
- **Máy tính:** mở bằng Chrome hoặc Edge, bấm biểu tượng cài đặt ở cuối thanh địa chỉ. Trên Safari của máy Mac, chọn Tệp > Thêm vào Dock.

Sau lần mở đầu tiên, trang mở được khi không có mạng. Bản thu âm nghe được khi mất mạng nếu bạn đã phát nó ít nhất một lần lúc có mạng. Khi có bản mới, trang hiện nút "Tải lại". Ứng dụng trên iPhone lưu tiến độ riêng, không dùng chung với Safari.

Thẻ từ vựng và âm tiết trong phần Pinyin dùng giọng ghi âm người thật. Câu trong phần Hội thoại dùng giọng tiếng Trung có sẵn trên thiết bị. Nếu không nghe thấy tiếng, hãy cài thêm giọng tiếng Trung (zh-CN) trong phần cài đặt của máy.

## Các thư mục và file

| Đường dẫn | Nội dung |
| --- | --- |
| `hsk1/index.html` | Trang luyện từ vựng, hội thoại, pinyin và bài nghe, mở được cả khi không có mạng nếu giữ nguyên thư mục `hsk1/` |
| `hsk1/css/`, `hsk1/js/` | Giao diện, khởi tạo trang và mã cho từng phần học |
| `hsk1/images/` | SVG của từng thẻ, nhân vật hội thoại và cảnh bài nghe |
| `source/hsk1/` | Ví dụ, cách phát âm, tên vai, thứ tự kịch bản và bài tập cuối cảnh |
| `hsk1/data/` | Dữ liệu dùng khi mở trang web hoặc học ngoại tuyến |
| `hsk1/am/` | File âm thanh cho phần Pinyin |
| `hsk1/nghe/` | 39 file âm thanh cho phần Bài nghe, tên file là số bài học và thứ tự |
| `hsk1/tu/` | File âm thanh cho thẻ từ vựng, nguồn ghi trong `NGUON.md` |
| `hsk1/tu-vung.pdf` | Bộ thẻ từ vựng để in |
| `hsk1/tu-vung.txt` | Danh sách 587 mục: chữ Hán, pinyin, từ loại, nghĩa |
| `hsk1/hoi-thoai.txt` | 29 đoạn hội thoại trong bài học |
| `sw.js`, `manifest.webmanifest` | Phần giúp cài trang như ứng dụng và mở khi không có mạng. `sw.js` do lệnh build tạo từ `source/sw.js` |
| `logo/` | Logo và biểu tượng của trang |
| `hội thoại/` | Các kịch bản hội thoại tự tạo để luyện nói |
| `hanzii-dict/notes-by-topic/` | Từ vựng theo 12 chủ đề đầu, dạng CSV |
| `hanzii-dict/` | Từ vựng theo chủ đề, lưu từ từ điển Hanzii, dạng CSV |
| `hanzii-dict/hanzii-shz-note.csv` | Danh sách từ ghi chú chung |

Mỗi câu trong các file hội thoại có ba dòng: chữ Hán, pinyin và nghĩa tiếng Việt.

## Cập nhật bài học

1. Sửa `hsk1/tu-vung.txt` theo mẫu `chữ Hán - pinyin - từ loại - nghĩa`. Mỗi chủ đề có một dòng tiêu đề đánh số liên tiếp. Chữ Hán là khóa nối với hình, ví dụ và bản thu.
2. Sửa `hsk1/hoi-thoai.txt` theo các mục `Hội thoại 1`, `Hội thoại 2`… Mỗi lượt gồm ba dòng (vai và chữ Hán, pinyin, bản dịch), cách lượt kế tiếp một dòng trống. Dùng `／` giữa các cách nói và ` / ` giữa các bản phiên âm, bản dịch tương ứng.
3. Với kịch bản tự tạo, sửa lời thoại trong 15 tệp được liệt kê ở `source/hsk1/kich-ban.json`. Khi thêm cảnh hoặc vai, bổ sung cấu hình tương ứng trong tệp này. Giữ nguyên mã cảnh và thứ tự khi có thể để bảo toàn tiến độ học.
4. Đẩy thay đổi lên `main`. [GitHub Actions](https://github.com/HuyNguyen260398/shz/actions/workflows/pages.yml) tạo lại dữ liệu, chạy kiểm thử rồi xuất bản lên GitHub Pages. Pull request chỉ chạy kiểm tra. Nếu bản dựng lỗi, trang đang hoạt động vẫn giữ phiên bản trước.

### Hình, ví dụ và giọng đọc

Ví dụ với từ 跑步, bạn sửa hình ở `hsk1/images/tu-vung/跑步.svg` và câu mẫu trong `source/hsk1/vi-du.json` dưới khóa `跑步`. Các trường `z`, `py`, `v` lần lượt chứa câu tiếng Trung, pinyin và nghĩa. Từ mới chưa có tranh sẽ hiện chữ Hán thay hình. Câu ví dụ cần được bổ sung riêng. Trang chỉ hiện nút nghe trên thẻ khi có bản thu trong `hsk1/tu/`.

Tên bài và vai của hội thoại gốc nằm trong `source/hsk1/vai.json`. Các cách đọc đặc biệt của số điện thoại, số tiền và một số cách ghi pinyin nằm trong `source/hsk1/phat-am.json`. Dữ liệu gốc cho hai tab còn lại nằm ở `hsk1/data/pinyin.json` và `hsk1/data/bai-nghe.json`.

### Xem trước trên máy

Chạy từ thư mục gốc với Python 3.9 trở lên. Không cần cài thêm thư viện.

```sh
python3 scripts/build.py
python3 -B -m unittest discover -s scripts
```

Mở `hsk1/index.html` trực tiếp để học ngoại tuyến. Để thử như trên Pages, chạy `python3 -m http.server 8000 --bind 127.0.0.1` và mở [trang trên máy](http://127.0.0.1:8000/hsk1/).

Ở địa chỉ `127.0.0.1`, trang không lưu bản ngoại tuyến nên luôn hiện đúng file vừa sửa. Để thử phần ứng dụng, mở `http://localhost:8000/hsk1/`.

Các tệp `sw.js`, `hsk1/data/tu-vung.json`, `hoi-thoai.json`, `hinh.js` và `offline.js` do lệnh build tạo ra. Trang trên web tải JSON, còn khi mở từ ổ đĩa trang dùng `offline.js`. Cả hai dùng chung `hinh.js` để giữ đúng phông chữ trong tranh SVG. Khi chỉnh TXT hoặc SVG, chạy lại lệnh build để cập nhật bản trên máy. Có thể dùng `python3 scripts/build.py --check` để kiểm tra bản đã tạo còn khớp với nguồn hay không.

Repo công khai, nên đừng thêm tên thật, số điện thoại hay thông tin riêng vào file.

## Nguồn âm thanh

Giọng đọc trong `hsk1/am/` lấy từ [Audio-CMN](https://github.com/hugolpz/audio-cmn) của Chen Wang, Yue Tan và Hugo Pierre Lopez, giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.vi).

Giọng đọc của thẻ từ vựng trong `hsk1/tu/` lấy từ Audio-CMN, từ Lingua Libre trên Wikimedia Commons và từ bài nghe của SHZ. Danh sách từng thẻ và giấy phép nằm trong [hsk1/tu/NGUON.md](hsk1/tu/NGUON.md).

Các bài nghe trong `hsk1/nghe/` và lời thoại đi kèm thuộc giáo trình Tiếng Trung Ứng Dụng 1 của trung tâm SHZ, đăng ở đây khi trung tâm đã đồng ý. Các file này không theo giấy phép mở, nên hãy hỏi SHZ trước khi dùng lại ở nơi khác.
