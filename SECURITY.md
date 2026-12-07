# Bảo mật tài khoản admin (Supabase) — v7

## Việc BẠN phải làm trên dịch vụ (code không làm thay được)
1. **Supabase → Authentication → Providers → Email: tắt "Allow new users to sign up"**. (Proxy cũng chặn signup, nhưng hãy tắt cả ở gốc.)
2. **Chạy `supabase/migrations/006_hardening.sql`** trong SQL Editor (rút quyền ghi của khách ở tầng bảng, khoá `admin_users` / `audit_logs`).
3. **Xoay (rotate) khoá**: bản cũ từng có key nằm trong `index.html` công khai → tạo publishable key mới, cập nhật `SUPABASE_ANON_KEY` trên Netlify, deploy lại, rồi vô hiệu key cũ.
4. **Đổi mật khẩu admin** (≥ 16 ký tự, trình quản lý mật khẩu, không dùng lại). Bật **2FA** cho Gmail, GitHub, Netlify, Supabase.
5. Repo GitHub để **Private**. Không dán key/mật khẩu vào chat, ảnh chụp màn hình, README.
6. Netlify chỉ có 2 biến `SUPABASE_URL`, `SUPABASE_ANON_KEY`. **Tuyệt đối không** đặt `service_role` ở đó, và không đặt tên biến bắt đầu bằng `VITE_`.
7. Sửa `you@example.com` trong `005_add_admin.sql` thành email thật **chỉ trong SQL Editor**, đừng commit email thật.
8. Supabase → Authentication: đặt thời hạn phiên 8–24h, bật refresh-token rotation, độ dài mật khẩu tối thiểu ≥ 12, bật leaked-password protection (nếu gói có), bật CAPTCHA ở *Attack Protection* (nếu muốn chặn dò mật khẩu mạnh hơn).
9. (Khuyên dùng) Bật MFA TOTP cho tài khoản admin, rồi mở đoạn tuỳ chọn cuối `006_hardening.sql` để mọi thao tác admin đều đòi bước 2. **Đừng mở trước khi đã đăng ký MFA, nếu không bạn tự khoá mình.**

## Nếu nghi ngờ bị lộ
Đổi mật khẩu → Supabase: đăng xuất mọi phiên của user → rotate anon key + `CRON_SECRET` → deploy lại → xem `audit_logs`, `sync_logs`.

## Code đã làm gì (v7)
**Proxy `netlify/functions/sb.mjs`** (đã test 26 tình huống):
- Allow-list chặt: chỉ đăng nhập bằng mật khẩu / refresh / đọc user / đăng xuất; chặn signup, recover, otp, magiclink, admin API, đổi mật khẩu qua API, MFA API.
- REST chỉ cho đúng các bảng site dùng; **chặn `/rest/v1/` (lộ schema OpenAPI), `/rpc/*`, `audit_logs`**.
- **Ghi dữ liệu (POST/PATCH/PUT/DELETE) bắt buộc có JWT người dùng**; anon key một mình không ghi được qua proxy. Edge Function cũng bắt buộc JWT.
- Chỉ nhận cùng origin (bắt buộc có `Origin` với mọi request ghi; từ chối `Sec-Fetch-Site: cross-site`).
- Giới hạn thử mật khẩu theo IP (6 lần/10 phút — best effort, bộ nhớ mỗi instance), body ≤ 2 MB, đăng nhập sai luôn trả một thông báo chung, `no-store` cho mọi phản hồi API, bỏ `set-cookie`.

**Trình duyệt:**
- Phiên admin nằm trong **sessionStorage** (đóng tab/trình duyệt là hết; không còn lưu lâu dài trong localStorage), `detectSessionInUrl=false`.
- Khoá tạm khi sai ≥5 lần (tăng dần), tự đăng xuất sau **20 phút** không thao tác, ô mật khẩu bị xoá sau mỗi lần thử.
- Mọi dữ liệu đưa vào HTML đều được escape; chỉ chấp nhận link/ảnh `http(s)`; CSV xuất ra chống "CSV injection" (ô bắt đầu bằng `= + - @`).
- Chỉ nhận `postMessage` từ cửa sổ cha khi nhúng iframe.

**Header (`netlify.toml`):** CSP (chỉ chạy script của chính site, `upgrade-insecure-requests`), HSTS preload, COOP/CORP, Permissions-Policy, `X-Frame-Options: DENY`, no-store cho `/api/*`.

**Build:** `scripts/check-secrets.mjs` làm hỏng build nếu bản publish chứa dấu vết khoá/URL Supabase.

**Giới hạn trung thực:** người dùng vẫn thấy request đi qua `/api/sb` trong tab Network (không thể giấu hoàn toàn). Thứ bảo vệ dữ liệu thật là **RLS + đăng nhập admin + tắt đăng ký + (tuỳ chọn) MFA** ở Supabase. Khoá sai mật khẩu ở trình duyệt chỉ cản người thường.

## Nhúng iframe vào web lớn
Mặc định bị chặn (`DENY`). Muốn nhúng: trong `netlify.toml` đổi `frame-ancestors 'none'` thành `frame-ancestors 'self' https://<web-lớn>` và xoá dòng `X-Frame-Options`.
`<iframe src="https://<site>/?embed=1&theme=cinema&lang=ko">`; host điều khiển: `iframe.contentWindow.postMessage({type:'sangwon:set',theme:'paper',lang:'en',music:true},'*')`; chiều cao: nghe `message` có `type:'sangwon:height'`.
