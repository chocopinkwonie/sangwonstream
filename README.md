# stream for Sangwonn — v7 "Now Showing" (Vite + Netlify + Supabase)

Giao diện mới: **vé xem phim cổ điển** — nền đỏ rượu vang + giấy kem, chữ retro (Playfair Display, Lora, Special Elite; Noto Serif KR cho tiếng Hàn).
Ưu tiên **điện thoại** (thanh tab dưới đáy, nút ≥44px, không tràn ngang, tôn trọng tai thỏ / safe-area).

- **Ngôn ngữ trang web: chỉ English và 한국어** (nút `한 / EN` ở góc phải trên). Không còn tiếng Việt trong giao diện, trang admin, thông báo lỗi của Edge Function.
  Lần đầu vào: máy để tiếng Hàn → tiếng Hàn, còn lại → tiếng Anh. `?lang=ko` / `?lang=en` đặt sẵn.
- **2 concept** (nút ◐): `cinema` (đỏ rượu, mặc định) và `paper` (kem). `?theme=paper`. Concept Giáng sinh và ảnh `public/decor` đã bỏ.
- Nhạc hộp WebAudio tự tổng hợp (waltz cho cinema, nhạc vui cho paper). Trình duyệt chặn tự phát nên bấm nút ▶ lần đầu.
- Nhúng iframe: `?embed=1` như cũ (xem phần cuối). Thử pháo giấy: `?party=1`.

## Chạy / deploy
```
npm install
cp .env.example .env.local   # điền SUPABASE_URL + SUPABASE_ANON_KEY thật (file này không bao giờ được commit)
npm run dev
npm run check                # kiểm tra đủ bản dịch Hàn + không còn tiếng Việt + không lộ khoá trong mã nguồn
```
Netlify: Import from Git → thêm đúng 2 biến `SUPABASE_URL`, `SUPABASE_ANON_KEY` → Deploy.
`npm run build` tự chạy `scripts/check-secrets.mjs`: **build sẽ FAIL nếu bản publish chứa URL/khoá Supabase, JWT, `service_role`, hoặc đúng giá trị biến môi trường của bạn.**

## Thêm / sửa chữ
- Chữ công khai: `src/ui.js` (`DICT.en`, `DICT.ko`).
- Chữ trang admin: viết tiếng Anh trong `src/main.js` dưới dạng `A('English text')`, bản Hàn ở `src/admin-ko.js`. `npm run check` báo nếu thiếu.

Xem `SECURITY.md` cho phần bảo mật (đọc kỹ mục "Làm ngay").
