# Luyện HSK 1

Tài liệu tự học tiếng Trung HSK 1 cho người Việt: thẻ từ vựng có hình, hội thoại để luyện nói, phần luyện đọc pinyin và các bảng từ theo chủ đề.

**Mở trang luyện:** https://hsk.nghuy.link/

## Trang luyện có gì

- **Từ vựng:** 587 thẻ, chia thành 32 chủ đề. Mỗi thẻ có hình, pinyin, từ loại, nghĩa và câu ví dụ, và nút loa để nghe phát âm. Bạn có thể lọc theo chủ đề, tìm kiếm và chọn xem 1, 2 hoặc 3 thẻ một lần.
- **Hội thoại:** 29 đoạn trong bài học và 15 kịch bản tự tạo. Bạn chọn một vai, trang đọc vai còn lại, và đánh dấu những đoạn đã luyện. Nút "Tự đọc" bật hoặc tắt việc đọc tự động; khi tắt, bạn vẫn nghe từng câu bằng nút loa.
- **Pinyin:** 21 thanh mẫu, 36 vận mẫu, 4 thanh điệu và thanh nhẹ, bảng ghép âm, quy tắc đọc và viết, và phần luyện nghe 10 câu mỗi lượt.
- **Bài nghe:** 39 bài nghe của giáo trình Tiếng Trung Ứng Dụng 1, chia theo 4 bài học, mỗi bài là một video có hình nền, phụ đề chữ Hán và pinyin bật tắt riêng, lặp câu và chỉnh tốc độ. Có ô ghi lại điều nghe được.

Trang chạy ngay trên trình duyệt của máy tính hoặc điện thoại, không cần đăng nhập. Tiến độ luyện chỉ được lưu trên máy của bạn.

Thẻ từ vựng và âm tiết trong phần Pinyin dùng giọng ghi âm người thật. Câu trong phần Hội thoại dùng giọng tiếng Trung có sẵn trên thiết bị. Nếu không nghe thấy tiếng, hãy cài thêm giọng tiếng Trung (zh-CN) trong phần cài đặt của máy.

## Các thư mục và file

| Đường dẫn | Nội dung |
| --- | --- |
| `hsk1/index.html` | Trang luyện từ vựng, hội thoại, pinyin và bài nghe, mở được cả khi không có mạng (giữ cùng chỗ với thư mục `am/`, `nghe/` và `tu/`) |
| `hsk1/am/` | File âm thanh cho phần Pinyin |
| `hsk1/nghe/` | 39 file âm thanh cho phần Bài nghe, tên file là số bài học và thứ tự |
| `hsk1/tu/` | File âm thanh cho thẻ từ vựng, nguồn ghi trong `NGUON.md` |
| `hsk1/tu-vung.pdf` | Bộ thẻ từ vựng để in |
| `hsk1/tu-vung.txt` | Danh sách 587 mục: chữ Hán, pinyin, từ loại, nghĩa |
| `hsk1/hoi-thoai.txt` | 29 đoạn hội thoại trong bài học |
| `logo/` | Logo và biểu tượng của trang |
| `hội thoại/` | Các kịch bản hội thoại tự tạo để luyện nói |
| `hanzii-dict/notes-by-topic/` | Từ vựng theo 12 chủ đề đầu, dạng CSV |
| `hanzii-dict/` | Từ vựng theo chủ đề, lưu từ từ điển Hanzii, dạng CSV |
| `hanzii-dict/hanzii-shz-note.csv` | Danh sách từ ghi chú chung |

Mỗi câu trong các file hội thoại có ba dòng: chữ Hán, pinyin và nghĩa tiếng Việt.

## Cập nhật bản trên máy

Repo này là bản chính. Trong thư mục `shz` trên máy:

- Lấy bản mới nhất: `git pull`
- Đưa file bạn vừa sửa lên: `git add -A`, `git commit -m "Nội dung vừa sửa"`, rồi `git push`

Repo công khai, nên đừng thêm tên thật, số điện thoại hay thông tin riêng vào file.

## Nguồn âm thanh

Giọng đọc trong `hsk1/am/` lấy từ [Audio-CMN](https://github.com/hugolpz/audio-cmn) của Chen Wang, Yue Tan và Hugo Pierre Lopez, giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.vi).

Giọng đọc của thẻ từ vựng trong `hsk1/tu/` lấy từ Audio-CMN, từ Lingua Libre trên Wikimedia Commons và từ bài nghe của SHZ. Danh sách từng thẻ và giấy phép nằm trong [hsk1/tu/NGUON.md](hsk1/tu/NGUON.md).

Các bài nghe trong `hsk1/nghe/` và lời thoại đi kèm thuộc giáo trình Tiếng Trung Ứng Dụng 1 của trung tâm SHZ, đăng ở đây khi trung tâm đã đồng ý. Các file này không theo giấy phép mở, nên hãy hỏi SHZ trước khi dùng lại ở nơi khác.
