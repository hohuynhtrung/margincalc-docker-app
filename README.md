# MarginCalc: Bảng tính giá vốn & kiểm soát biên lợi nhuận

Web app giúp người bán TikTok Shop / Shopee tính giá hòa vốn, giá niêm yết gợi ý và lãi ròng cho từng SKU theo nhiều kịch bản (giá gốc, flash sale, voucher shop).

## Chạy dự án

```bash
git clone https://github.com/hohuynhtrung/margincalc-docker-app.git
cd margincalc-docker-app && docker compose up --build
```

Sau khi các container chạy xong:

| Dịch vụ  | Địa chỉ               |
| -------- | --------------------- |
| Frontend | http://localhost:8080 |
| Backend  | http://localhost:3000 |

Dừng dự án: `docker compose down` (thêm `-v` nếu muốn xóa cả dữ liệu DB).

## Tính năng

1. **Cấu hình phí sàn:** hoa hồng, phí giao dịch, phí chương trình, phí cố định/đơn, chi phí đóng gói, chi phí affiliate/KOC, dự phòng hoàn/hủy. Có xem trước từng nhóm phí.
2. **Tính giá theo kịch bản:** giá hòa vốn, giá niêm yết gợi ý theo biên lợi nhuận mục tiêu, lãi ròng (VNĐ) cho giá gốc / flash sale / voucher. Hỗ trợ SKU dạng combo (số lượng nhân với giá vốn và giá gốc).
3. **Danh sách SKU:** bảng SKU kèm trạng thái biên lợi nhuận: **An toàn / Lãi mỏng / Lỗ**.
4. **Tài khoản:** đăng ký, đăng nhập (accessToken + refreshToken). Mỗi tài khoản có danh sách SKU và cấu hình sàn riêng.

Biên lợi nhuận được tính trên **doanh thu thực nhận** (giá bán trừ voucher shop), không phải trên giá vốn.
Trạng thái: **Lỗ** nếu lãi ròng < 0, **Lãi mỏng** nếu biên < 10%, còn lại là **An toàn**.

## Công nghệ

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS (build bằng Docker multi-stage, chạy bằng nginx)
- **Backend:** Node.js 18, Express, TypeScript, Prisma
- **Database:** PostgreSQL 16 (named volume `db_data`, không publish cổng ra ngoài)
- **Hạ tầng:** Docker, Docker Compose

## Cấu trúc thư mục

```
margincalc-docker-app/
├── margincalc-api/        # Backend (Express + Prisma)
├── margincalc-ui/         # Frontend (React + Vite + Tailwind)
├── docker-compose.yml
├── .env.example
└── README.md
```

## Biến môi trường

Dự án chạy được ngay không cần tạo file `.env` (đã có giá trị mặc định cho môi trường dev).
Muốn đổi cấu hình, sao chép `.env.example` thành `.env` rồi sửa:

```bash
cp .env.example .env
```

| Biến                 | Ý nghĩa                           |
| -------------------- | --------------------------------- |
| `DB_USER`            | Tên user PostgreSQL               |
| `DB_PASSWORD`        | Mật khẩu PostgreSQL               |
| `DB_NAME`            | Tên database                      |
| `JWT_ACCESS_SECRET`  | Secret ký accessToken (15 phút)   |
| `JWT_REFRESH_SECRET` | Secret ký refreshToken (7 ngày)   |

> File `.env` thật không được commit. Khi deploy, hãy dùng secret ngẫu nhiên dài.

## API

Backend lắng nghe ở `0.0.0.0:3000`, kết nối DB qua tên service `db`.

| Method | Endpoint                 | Mô tả                         | Auth |
| ------ | ------------------------ | ----------------------------- | ---- |
| GET    | `/`                      | `{ "message": "Backend is running" }` | Không |
| GET    | `/health`                | `{ "db": "connected" }`       | Không |
| POST   | `/auth/register`         | Đăng ký                       | Không |
| POST   | `/auth/login`            | Đăng nhập, trả access + refresh token | Không |
| POST   | `/auth/refresh`          | Đổi refreshToken lấy cặp token mới | Không |
| POST   | `/auth/logout`           | Đăng xuất (thu hồi refreshToken) | Không |
| GET    | `/auth/me`               | Thông tin tài khoản           | Bearer |
| GET    | `/items`                 | Danh sách SKU của tài khoản   | Bearer |
| POST   | `/items`                 | Thêm SKU                      | Bearer |
| PUT    | `/items/:id`             | Sửa SKU                       | Bearer |
| DELETE | `/items/:id`             | Xóa SKU                       | Bearer |
| GET    | `/platforms`             | Cấu hình phí các sàn          | Bearer |
| POST   | `/calculate`             | Tính giá theo cấu hình phí    | Bearer |

Mã trạng thái: `200` thành công, `201` tạo mới, `400` dữ liệu không hợp lệ, `401` chưa đăng nhập hoặc token hết hạn, `404` không tìm thấy, `500` lỗi server.

## Kiểm tra nhanh

```bash
curl http://localhost:3000/
curl http://localhost:3000/health
```

Xem dữ liệu trong database:

```bash
docker compose exec db psql -U <DB_USER> -d <DB_NAME> -c "SELECT id, email FROM users;"
```

## Chạy test (backend)

```bash
cd margincalc-api
npm install
npm test
```

## Deploy lên VPS (tuỳ chọn)

Bản deploy dùng `docker-compose.prod.yml` và `Caddyfile` (reverse proxy tự cấp HTTPS), tạo file `.env` với secret thật rồi chạy:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```
