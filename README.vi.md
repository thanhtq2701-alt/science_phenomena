# 🔬 Science Lab – Phòng thí nghiệm ảo Hóa · Lí · Sinh lớp 12

[English](README.md)

[![CI](https://github.com/thanhtq2701-alt/science_phenomena/actions/workflows/ci.yml/badge.svg)](https://github.com/thanhtq2701-alt/science_phenomena/actions/workflows/ci.yml)
![Mô phỏng](https://img.shields.io/badge/m%C3%B4%20ph%E1%BB%8Fng-81-4ade80)
![Node](https://img.shields.io/badge/node-%E2%89%A522-339933?logo=node.js&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Canvas-f7df1e?logo=javascript&logoColor=black)

**Bước vào phòng thí nghiệm không giới hạn.** Phản ứng hóa học bùng lên, từ trường hiện hình, DNA tự nhân đôi, ngay trên trình duyệt. Kéo thanh trượt, bấm nút và nhìn khoa học vận hành trước mắt bạn.

81 mô phỏng tương tác Hóa – Lí – Sinh: 79 bài theo chương trình lớp 12 và 2 bài vật lí mở rộng. JavaScript thuần + Canvas, không cần cài đặt.

Một công trình của Thanh's City: [Trường học](https://thanhcity.onrender.com/#truong-hoc).

## 🌐 Dùng thử

| Link | Ghi chú |
|---|---|
| **https://science-phenomenons.onrender.com** | Đầy đủ 81 mô phỏng. Render Static Site: mở nhanh, không bị ngủ. |

## 📸 Hình ảnh

**Dịch mã**: ribosome trượt trên mRNA, tRNA mang amino acid tới, chuỗi polypeptide dài dần.

![Mô phỏng dịch mã: ribosome, tRNA và chuỗi polypeptide](docs/images/bio-translation.png)

**Mô hình động học phân tử**: kéo nhiệt độ để thấy chất rắn chuyển sang lỏng rồi khí.

![Mô phỏng mô hình động học phân tử ở thể khí](docs/images/physics-kinetic-model.png)

**Lên men glucose**: ở 70 °C enzyme của nấm men bị biến tính, quá trình lên men dừng lại.

![Mô phỏng lên men glucose thành ethanol](docs/images/chem-fermentation.png)

## ✨ Có gì bên trong

| Môn | Số bài | Ví dụ |
|---|---|---|
| ⚗️ Hóa học 12 | 26 | ester hóa, tráng bạc, xà phòng hóa, pin Galvani, điện phân, ăn mòn, nước cứng, phức chất, **chuẩn độ KMnO4** |
| 🧲 Vật lí 12 | 24 | mô hình động học phân tử, định luật chất khí, định luật I, cảm ứng điện từ, máy biến áp, phóng xạ, **3 bài thực hành đo đại lượng** |
| 🧬 Sinh học 12 | 31 | nhân đôi DNA, phiên mã, dịch mã, operon Lac, Mendel, phả hệ, Hardy–Weinberg, chọn lọc tự nhiên, Miller–Urey, sinh thái |

Mỗi bài có: câu hỏi "Dự đoán trước", hình động, bảng điều khiển, số liệu tức thời, phương trình/công thức, giải thích, gợi ý "Hãy thử & quan sát" và "Liên hệ bài thi". Bảng đối chiếu từng chương SGK với từng bài: [docs/PROJECT.md](docs/PROJECT.md).

## 🏃 Chạy trên máy

Cần [Node.js](https://nodejs.org/) 22 trở lên.

```bash
npm install
npm start          # mở http://localhost:3000
npm test           # 121 kiểm tra tự động
npm run build      # (tùy chọn) đóng gói bản tĩnh vào dist/
```

## ✅ Kiểm tra chất lượng

`npm test` chạy tự động trên GitHub Actions khi push lên `main` và ở mỗi pull request:
- chạy mọi bài ở giá trị mặc định, min, max của từng thanh trượt và mọi lựa chọn, bắt lỗi chạy và tọa độ vẽ NaN;
- đối chiếu 80 nhóm đáp số với giá trị chuẩn (SGK, tính tay): hiệu suất ester hóa 2/3, E° Zn–Cu 1,10 V, Hardy–Weinberg, thí nghiệm Gause, bán rã, máy biến áp, thấu kính, chuẩn độ…

## 🧩 Cấu trúc

```text
science_phenomena/
├── web/            # Giao diện: index.html, css/, js/app.js (router), js/core/, js/sims/<môn>/
├── data/           # curriculum.json (môn → chương), catalog.json (sinh tự động)
├── server/         # Express: phục vụ web, /api/health, /api/feedback, /api/stats
├── tests/          # node --test
├── tools/          # build-catalog.js, build-static.js
├── docs/           # PROJECT.md (kiến trúc, danh sách bài), LEGACY_REVIEW.md
└── old/            # Bản Streamlit (Python) đầu tiên, giữ để tham chiếu
```

**Thêm một bài**: tạo `web/js/sims/<chem|physics|bio>/<ten-bai>.js` theo mẫu trong [docs/PROJECT.md](docs/PROJECT.md), thêm đường dẫn vào `web/js/core/registry.js`, chạy `npm test`.

## 🚀 Deploy trên Render

**Static Site** (đang dùng, cấu hình trong `render.yaml`): New → Blueprint → chọn repo. Build `npm run build`, Publish directory `dist`. Không ngủ, mở nhanh; form góp ý tự ẩn vì không có server.

**Web Service** (nếu muốn có form góp ý và thống kê lượt mở bài): Build `npm ci --omit=dev && npm run catalog`, Start `npm start`, Health Check `/healthz`. Dữ liệu lưu file tạm trong `var/`, mất khi Render khởi động lại.

Upstash Redis là tùy chọn: đặt `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN` cho Web Service nếu muốn góp ý không bị mất.

## 👤 Tác giả

Trần Quốc Thành · [GitHub](https://github.com/thanhtq2701-alt)
