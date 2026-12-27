# KẾ HOẠCH PHÁT TRIỂN DỰ ÁN CỘNG ĐỒNG “LÁ CHẮN SỐ”
**Đề tài:** Xây dựng nền tảng website phổ cập kỹ năng số và phòng chống lừa đảo trực tuyến cho người dân khu vực An Phú Đông, TP.HCM.

---

## 1. TỔNG QUAN & ĐỊNH HƯỚNG PHÁT TRIỂN

Dự án **“Lá Chắn Số”** hướng tới việc tạo ra một "Sổ tay an toàn số" miễn phí, dễ dùng cho các nhóm đối tượng đặc thù tại phường An Phú Đông (người lớn tuổi, tiểu thương chợ/tạp hóa, sinh viên và công nhân). 

Từ phiên bản thử nghiệm ban đầu (MVP), kế hoạch này định hướng nâng cấp dự án thành một nền tảng cộng đồng bền vững với 3 tiêu chí: **Tin cậy về chuyên môn – Tối giản về trải nghiệm – Dễ dàng cập nhật và nhân rộng.**

---

## 2. CÁC NHÓM CHUYÊN GIA CẦN THIẾT ĐỂ PHÁT TRIỂN DỰ ÁN

Để dự án đi từ một bài tập/đồ án sinh viên thành một sản phẩm phục vụ cộng đồng thực thụ, không bị lỗi thời và tạo được lòng tin với người dân, dự án cần sự tham gia (hoặc cố vấn) của **6 nhóm chuyên gia** sau:

| STT | Nhóm chuyên gia | Vai trò cốt lõi trong dự án | Giá trị mang lại |
| :---: | :--- | :--- | :--- |
| **1** | **Chuyên gia An ninh mạng & Phòng chống tội phạm công nghệ cao** | • Thẩm định tính chính xác của các kịch bản lừa đảo.<br>• Cập nhật kịp thời các thủ đoạn mới (deepfake, mã độc chiếm quyền, giả mạo cơ quan chức năng).<br>• Tư vấn quy trình xử lý khẩn cấp khi người dân lỡ sập bẫy. | Đảm bảo thông tin trên web **chuẩn xác 100%**, tránh đưa lời khuyên sai lệch gây thiệt hại thêm cho nạn nhân. |
| **2** | **Chuyên gia Thiết kế Trải nghiệm & Khả năng tiếp cận (UI/UX & Accessibility)** | • Thiết kế giao diện tối ưu cho **người lớn tuổi và người ít rành công nghệ** (chữ to, tương phản cao, nút bấm lớn, ít thao tác).<br>• Nghiên cứu tích hợp tính năng hỗ trợ như đọc văn bản thành giọng nói (Text-to-Speech). | Xóa bỏ rào cản công nghệ, giúp bà con mở web lên là hiểu và dùng được ngay trong 10 giây. |
| **3** | **Kỹ sư Phần mềm Full-stack & Chuyên gia PWA** | • Xây dựng kiến trúc web nhẹ, tải nhanh trên mạng 4G yếu.<br>• Phát triển tính năng **PWA** (cài ra màn hình chính như app, xem được khi mất mạng).<br>• Xây dựng hệ thống quản trị nội dung (CMS) đơn giản và bảo mật web chống bị kẻ gian tấn công ngược. | Giúp hệ thống vận hành ổn định, chi phí duy trì thấp và người không biết code vẫn cập nhật được bài viết mới. |
| **4** | **Chuyên gia Truyền thông cộng đồng & Giáo dục số** | • "Bình dân hóa" các thuật ngữ kỹ thuật khô khan thành ngôn ngữ đời thường, dễ nhớ.<br>• Sản xuất nội dung trực quan (Infographic, video ngắn 30 giây, tờ rơi QR).<br>• Lập chiến dịch triển khai thực địa (Offline-to-Online). | Giải quyết bài toán lớn nhất của dự án cộng đồng: **Làm sao để người dân biết đến và chịu sử dụng web.** |
| **5** | **Chuyên gia Pháp lý & Bảo vệ dữ liệu cá nhân** | • Tư vấn tuân thủ quy định về bảo vệ dữ liệu cá nhân (Nghị định 13/2023/NĐ-CP).<br>• Soạn thảo tuyên bố miễn trừ trách nhiệm, chính sách quyền riêng tư (cam kết không thu thập thông tin nhạy cảm).<br>• Hướng dẫn quy trình trình báo đúng pháp luật. | Bảo vệ đội ngũ vận hành dự án khỏi các rủi ro pháp lý, đặc biệt khi mở tính năng cho người dân gửi báo cáo lừa đảo. |
| **6** | **Cố vấn Địa phương (Công an phường, Đoàn Thanh niên, Tổ dân phố An Phú Đông)** | • Cung cấp thông tin thực tế về các vụ việc hay xảy ra tại địa bàn.<br>• Bảo chứng uy tín để tiểu thương, khu trọ yên tâm dán mã QR.<br>• Hỗ trợ tổ chức các buổi hướng dẫn trực tiếp cho bà con. | Tạo **niềm tin tuyệt đối** cho người dân địa phương (vì bà con rất ngại quét mã QR lạ nếu không có sự xác nhận của địa phương). |

---

## 3. ĐẶC TẢ KỸ THUẬT & TÍNH NĂNG NÂNG CẤP (DÀNH CHO ANTIGRAVITY DỰNG WEB)

Phần này được thiết kế rõ ràng về mặt kỹ thuật để bạn chuyển trực tiếp cho công cụ **Antigravity** triển khai sản phẩm hoàn chỉnh.

### 3.1. Kiến trúc & Công nghệ đề xuất
* **Mô hình:** Progressive Web App (PWA) – Mobile-First (ưu tiên hiển thị hoàn hảo trên điện thoại).
* **Frontend:** React / Next.js hoặc HTML5 + Tailwind CSS + Vanilla JS (nếu muốn cực nhẹ, dễ deploy).
* **Quản lý nội dung (CMS):** Lưu trữ dữ liệu cảnh báo qua file JSON tách biệt hoặc kết nối Google Sheets / Supabase (miễn phí) để dễ thêm bài mới mà không cần sửa code.
* **Hosting:** Vercel hoặc Netlify (miễn phí, tốc độ cao, có sẵn HTTPS bảo mật).

### 3.2. Danh sách tính năng cần xây dựng
1. **Hệ thống Cảnh báo nóng (Có bộ lọc & Tìm kiếm):**
   * Phân loại theo đối tượng: *Tất cả, Người lớn tuổi, Tiểu thương, Sinh viên & Công nhân*.
   * Mỗi thẻ cảnh báo gồm 3 phần chuẩn hóa: *Dấu hiệu nhận biết – Tình huống thực tế – 3 bước xử lý ngay*.
2. **Công cụ "Kiểm tra nhanh 30 giây" (Interactive Checklist):**
   * Người dùng tick chọn các dấu hiệu đang gặp phải.
   * Tự động tính toán mức độ rủi ro (An toàn / Cảnh giác / Nguy hiểm cao) và hiển thị hướng dẫn hành động tức thì.
3. **Tính năng Hỗ trợ người lớn tuổi (Accessibility):**
   * Nút bật/tắt **Cỡ chữ lớn (A+)** lưu trạng thái trên trình duyệt.
   * Nút **Nghe đọc nội dung (Text-to-Speech)** sử dụng Web Speech API (giọng tiếng Việt) để người mắt kém có thể bấm nghe thay vì đọc.
4. **Thư viện "Kỹ năng số bỏ túi":**
   * Dạng thẻ mở rộng (Accordion) hướng dẫn từng bước ngắn gọn (kiểm tra tiền vào tài khoản, bật bảo mật 2 lớp Zalo/Facebook, nhận diện link giả, báo cáo số rác qua 156/5656).
5. **Nút "Cấp cứu số" (Floating SOS Button):**
   * Luôn nổi ở góc dưới màn hình.
   * Bấm vào hiện ngay nút gọi nhanh (`tel:`) Công an Phường An Phú Đông, 113, tổng đài khóa thẻ 24/7 của các ngân hàng lớn, và 3 bước xử lý khẩn cấp.
6. **Cài đặt như ứng dụng (PWA):**
   * Có file `manifest.json` và Service Worker cơ bản để người dân có thể bấm **"Thêm vào màn hình chính"** và vẫn mở xem được số điện thoại khẩn cấp khi không có mạng.

### 3.3. Prompt mẫu để giao việc cho Antigravity
Bạn có thể sao chép đoạn lệnh dưới đây và dán trực tiếp vào Antigravity để bắt đầu dựng dự án:

> **Prompt cho Antigravity:**
> *"Hãy xây dựng một ứng dụng web PWA (Mobile-first) tên là 'Lá Chắn Số – An Phú Đông' nhằm phổ cập kỹ năng số và phòng chống lừa đảo trực tuyến cho người dân tại An Phú Đông, TP.HCM. Sử dụng giao diện tối giản, độ tương phản cao (tông màu Xanh Navy #1B365D, Trắng, Đỏ cảnh báo #DC2626), thân thiện với người lớn tuổi.*
> *Các tính năng bắt buộc:*
> *1. Header có nút chuyển đổi 'Cỡ chữ lớn (A+)' và thanh điều hướng 3 tab: Cảnh báo nóng, Kiểm tra 30 giây, Kỹ năng số.*
> *2. Tab Cảnh báo nóng: Có bộ lọc theo đối tượng (Tất cả, Người lớn tuổi, Tiểu thương, Sinh viên & Công nhân), hiển thị thẻ cảnh báo, bấm vào mở modal chi tiết và có nút 'Nghe đọc' (Web Speech API tiếng Việt).*
> *3. Tab Kiểm tra 30 giây: 7 dấu hiệu lừa đảo dạng checkbox lớn, tự động chấm điểm rủi ro theo thời gian thực và đưa ra cảnh báo màu sắc tương ứng.*
> *4. Tab Kỹ năng số: Dạng Accordion hướng dẫn từng bước dễ hiểu.*
> *5. Nút 'Cấp cứu số' nổi ở góc dưới phải màn hình, mở bảng gọi nhanh (thẻ `tel:`) Công an phường An Phú Đông, 113, tổng đài ngân hàng và 3 bước xử lý khẩn cấp.*
> *6. Tách riêng dữ liệu (cảnh báo, kỹ năng, hotline) vào file `data.json` để dễ dàng cập nhật sau này, và cấu hình sẵn `manifest.json` để hỗ trợ cài đặt ra màn hình chính điện thoại."*

---

## 4. LỘ TRÌNH TRIỂN KHAI THEO GIAI ĐOẠN (ROADMAP)

* **Giai đoạn 1: Hoàn thiện Sản phẩm MVP & Báo cáo cuối kỳ (Hiện tại)**
  * Sử dụng Antigravity dựng hoàn chỉnh website với đầy đủ 5 tính năng cốt lõi.
  * Đưa lên mạng (Vercel/Netlify) và tạo mã QR truy cập nhanh.
  * Mời 10–15 người dân/sinh viên/tiểu thương tại An Phú Đông dùng thử, chụp ảnh minh chứng và thu thập phản hồi ngắn để đưa vào báo cáo.
* **Giai đoạn 2: Nâng cấp Chuyên sâu & Kiểm duyệt (Sau khi kết thúc môn học)**
  * Kết nối cố vấn chuyên môn (An ninh mạng, Pháp lý) để rà soát toàn bộ nội dung.
  * Bổ sung tính năng nâng cao: Tra cứu số điện thoại/link lừa đảo, form gửi báo cáo ẩn danh có kiểm duyệt.
* **Giai đoạn 3: Triển khai thực địa diện rộng tại An Phú Đông**
  * Phối hợp với Đoàn Thanh niên / Công an phường triển khai dán decal mã QR tại chợ dân sinh, tiệm tạp hóa, quán cà phê, khu trọ sinh viên.
  * Bàn giao quy trình cập nhật nội dung định kỳ hàng tháng để dự án duy trì lâu dài.

---

## 5. CHỈ SỐ ĐÁNH GIÁ HIỆU QUẢ (KPIs)

* **Hiệu năng kỹ thuật:** Tốc độ tải trang dưới 2 giây trên mạng 4G; điểm Accessibility (khả năng tiếp cận) trên Google Lighthouse đạt $\ge 90/100$.
* **Trải nghiệm người dùng:** Trên 85% người dùng thử (đặc biệt là người lớn tuổi và tiểu thương) đánh giá giao diện dễ đọc, dễ bấm và hiểu được ít nhất 2 chiêu trò lừa đảo mới.
* **Mức độ lan tỏa (Giai đoạn mở rộng):** Đạt tối thiểu 500 lượt truy cập thực tế trong tháng đầu triển khai thực địa và 50 điểm đặt mã QR tại khu vực An Phú Đông.