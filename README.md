# 📝 Hướng Dẫn Sử Dụng Quiz App — Unified

## Mục lục
1. [Tổng quan](#tổng-quan)
2. [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
3. [Cài đặt & Chạy Backend](#cài-đặt--chạy-backend)
4. [Chạy Frontend](#chạy-frontend)
5. [Tính năng & Feature Flags](#tính-năng--feature-flags)
6. [Tài khoản demo](#tài-khoản-demo)
7. [Hướng dẫn sử dụng theo vai trò](#hướng-dẫn-sử-dụng-theo-vai-trò)
8. [API Endpoints](#api-endpoints)
9. [Cấu trúc thư mục](#cấu-trúc-thư-mục)

---

## Tổng quan

Quiz App là ứng dụng thi trắc nghiệm với 2 phiên bản frontend:

| Phiên bản | File | Yêu cầu |
|---|---|---|
| **Vite (đầy đủ)** | `src/` + `vite.config.js` | Node.js + `npm install` |
| **CDN (đơn giản)** | `index_cdn.html` | Chỉ cần trình duyệt + Python |

Cả hai đều kết nối cùng một **backend FastAPI** chạy tại `http://localhost:8000`.

---

## Yêu cầu hệ thống

- **Python 3.8+** — để chạy backend
- **Trình duyệt hiện đại** — Chrome, Edge, Firefox (để dùng phiên bản CDN)
- **Node.js 18+** _(tùy chọn)_ — chỉ cần cho phiên bản Vite

---

## Cài đặt & Chạy Backend

### Bước 1 — Cài dependencies

```bash
cd quizApp/version_unified/backend
pip install -r requirements.txt
```

`requirements.txt` bao gồm:
```
fastapi==0.104.1
uvicorn==0.24.0
```

### Bước 2 — Chạy server

```bash
uvicorn main:app --reload
```

Server khởi động tại: **http://localhost:8000**

> Để xem tài liệu API tự động (Swagger UI): mở **http://localhost:8000/docs**

### Cấu hình backend (`config.py`)

Chỉnh `backend/config.py` để bật/tắt tính năng — **không cần sửa `main.py`**:

```python
class AppConfig:
    LOGIN_ENABLED: bool = False   # True = yêu cầu đăng nhập
    EXPLAINER_ENABLED: bool = True  # True = trả về giải thích sau khi nộp bài
```

---

## Chạy Frontend

### Phiên bản CDN (đơn giản, không cần Node.js)

```bash
cd quizApp/version_unified/frontend
python -m http.server 5173
```

Mở trình duyệt: **http://localhost:5173/index_cdn.html**

> **Lưu ý:** Không mở file `index_cdn.html` trực tiếp bằng `file://` — trình duyệt sẽ chặn các API request do chính sách CORS.

### Phiên bản Vite (đầy đủ, hot-reload)

```bash
cd quizApp/version_unified/frontend
npm install
npm run dev
```

Mở trình duyệt: **http://localhost:5173**

---

## Tính năng & Feature Flags

Tất cả tính năng đều có thể bật/tắt mà **không cần sửa code logic**.

### Frontend — `src/config/appToggles.js` (Vite) hoặc biến `featuresConfig` trong `index_cdn.html` (CDN)

| Flag | Mặc định | Mô tả |
|---|---|---|
| `enableLogin` | `false` | Hiển thị màn hình đăng nhập, gắn Bearer token vào mọi request |
| `enableExplainer` | `false` | Hiển thị hộp 💡 giải thích sau mỗi câu trên màn hình kết quả |
| `enableResultsExport` | `false` | Hiển thị nút 📥 Export JSON trên màn hình kết quả |
| `enableTimer` | `false` | Bật đồng hồ đếm ngược, tự động nộp bài khi hết giờ |
| `enableHistory` | `false` | Hiển thị tab 📋 Lịch sử (lưu trong `localStorage`) |
| `enableDarkMode` | `true` | Hiển thị nút ☀️/🌙 chuyển chế độ tối/sáng |
| `enableLanguage` | `true` | Hiển thị nút VI/EN chuyển đổi ngôn ngữ |
| `enableStats` | `false` | Hiển thị bảng thống kê đúng/sai/chưa trả lời |

**Cấu hình Timer** (chỉ dùng khi `enableTimer = true`):

```js
const timerConfig = {
  durationSeconds: 10 * 60,  // 600 giây = 10 phút
  warningSeconds: 30,         // Cảnh báo khi còn ≤ 30 giây
}
```

### Backend — `backend/config.py`

| Flag | Mặc định | Mô tả |
|---|---|---|
| `LOGIN_ENABLED` | `False` | Bảo vệ endpoint bằng Bearer token |
| `EXPLAINER_ENABLED` | `True` | Trả về trường `explanation` trong response `/submit` |

> ⚠️ Khi bật `enableLogin` (frontend) thì bắt buộc bật `LOGIN_ENABLED` (backend) tương ứng và ngược lại.

---

## Tài khoản demo

| Username | Password | Vai trò |
|---|---|---|
| `admin` | `admin123` | Quản Trị Viên |
| `student1` | `pass123` | Sinh Viên |
| `student2` | `pass123` | Sinh Viên |

> Dữ liệu lưu **in-memory** — mọi thay đổi sẽ mất khi restart server.

---

## Hướng dẫn sử dụng theo vai trò

### 🎓 Sinh viên

1. Mở app → nếu `enableLogin = true` thì đăng nhập bằng tài khoản sinh viên
2. Đọc câu hỏi, chọn đáp án bằng cách click vào ô lựa chọn
3. Theo dõi đồng hồ đếm ngược (nếu `enableTimer = true`)
4. Nhấn **✅ Nộp Bài** khi đã trả lời xong
   - App sẽ cảnh báo nếu còn câu chưa trả lời
   - Nếu hết giờ, bài sẽ tự động nộp
5. Xem kết quả: điểm số, đáp án đúng/sai, giải thích (nếu bật)
6. Nhấn **🔄 Làm Lại** để làm bài mới
7. Xem lịch sử các lần làm bài ở tab **📋 Lịch sử** (nếu bật)

### 🛡️ Admin

Ngoài các chức năng của sinh viên, admin có thêm 3 tab:

#### 📚 Quản lý Quiz
- Xem danh sách tất cả câu hỏi
- **Thêm** câu hỏi mới: nhập nội dung, ít nhất 2 lựa chọn, chọn đáp án đúng và giải thích
- **Sửa** câu hỏi: click ✏️ Sửa → chỉnh sửa form → Cập Nhật
- **Xóa** câu hỏi: click 🗑️ Xóa → xác nhận

#### 👥 Quản lý Tài Khoản
- Xem danh sách tất cả tài khoản
- Thêm tài khoản mới với username, mật khẩu, họ tên, phân quyền
- Sửa thông tin: họ tên, role, đổi mật khẩu (để trống = giữ nguyên)
- Xóa tài khoản (không thể tự xóa tài khoản đang đăng nhập)

#### 📊 Kết quả nộp bài
- Xem toàn bộ lịch sử nộp bài của tất cả sinh viên
- Thống kê nhanh: tổng lượt nộp, số đạt (≥5 điểm), điểm trung bình

---

## API Endpoints

| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| `GET` | `/questions` | Tùy config | Lấy danh sách câu hỏi (ẩn đáp án đúng) |
| `POST` | `/submit` | Tùy config | Nộp bài, nhận kết quả + điểm |
| `POST` | `/login` | Không | Đăng nhập, nhận Bearer token |
| `POST` | `/logout` | Token | Hủy token hiện tại |
| `GET` | `/users` | Admin | Lấy danh sách tài khoản |
| `POST` | `/admin/users` | Admin | Tạo tài khoản mới |
| `PUT` | `/admin/users/{id}` | Admin | Cập nhật tài khoản |
| `DELETE` | `/admin/users/{id}` | Admin | Xóa tài khoản |
| `GET` | `/admin/questions` | Admin | Lấy câu hỏi đầy đủ (gồm đáp án) |
| `POST` | `/admin/questions` | Admin | Thêm câu hỏi mới |
| `PUT` | `/admin/questions/{id}` | Admin | Cập nhật câu hỏi |
| `DELETE` | `/admin/questions/{id}` | Admin | Xóa câu hỏi |
| `GET` | `/admin/submissions` | Admin | Xem toàn bộ lượt nộp bài |

### Ví dụ request `/submit`

```json
POST /submit
Content-Type: application/json
Authorization: Bearer <token>  (nếu LOGIN_ENABLED = True)

{
  "answers": [
    { "question_id": 1, "selected_answer": "JavaScript" },
    { "question_id": 2, "selected_answer": "useState" }
  ]
}
```

### Ví dụ response `/submit`

```json
{
  "correct_count": 2,
  "total_questions": 5,
  "score": 4.0,
  "submitted_by": "student1",
  "details": [
    {
      "question_id": 1,
      "selected_answer": "JavaScript",
      "correct_answer": "JavaScript",
      "is_correct": true,
      "explanation": "React được Facebook tạo ra, viết bằng JavaScript."
    }
  ]
}
```

---

## Cấu trúc thư mục

```
version_unified/
├── backend/
│   ├── main.py           # FastAPI app, toàn bộ routes & logic
│   ├── config.py         # Feature flags backend (LOGIN_ENABLED, EXPLAINER_ENABLED)
│   └── requirements.txt  # fastapi, uvicorn
│
└── frontend/
    ├── index_cdn.html    # ★ Single-file, không cần build, dùng React qua CDN
    ├── index.html        # Entry point cho Vite
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx                      # Root render
        ├── App.jsx                       # Orchestrator chính
        ├── config/
        │   ├── appToggles.js             # ★ Feature flags frontend
        │   └── translations.js           # Chuỗi dịch VI / EN
        ├── context/
        │   ├── DarkModeContext.jsx       # Dark mode state + toggle
        │   └── LanguageContext.jsx       # Language state + toggle
        └── components/
            ├── LoginScreen.jsx           # Màn hình đăng nhập
            ├── QuizView.jsx              # Màn hình làm bài
            ├── ResultScreen.jsx          # Màn hình kết quả
            ├── HistoryScreen.jsx         # Lịch sử làm bài
            ├── AdminQuestions.jsx        # Quản lý câu hỏi
            ├── AdminUsers.jsx            # Quản lý tài khoản
            └── AdminSubmissions.jsx      # Xem kết quả nộp bài
```

---

## Thêm ngôn ngữ mới

1. Mở `src/config/translations.js` (Vite) hoặc object `translations` trong `index_cdn.html`
2. Sao chép toàn bộ object `vi`, đặt key mới (ví dụ: `ja`)
3. Dịch tất cả values sang ngôn ngữ mới
4. Trong `LanguageContext`, cập nhật hàm `toggle` để xoay vòng qua ngôn ngữ mới

---

## Gỡ lỗi thường gặp

| Lỗi | Nguyên nhân | Giải pháp |
|---|---|---|
| `⚠️ Lỗi kết nối` | Backend chưa chạy | Chạy `uvicorn main:app --reload` |
| `401 Unauthorized` | Token hết hạn hoặc không có | Đăng xuất và đăng nhập lại |
| CORS error | Frontend chạy sai port | Đảm bảo frontend chạy ở `localhost:5173` |
| Mở `index_cdn.html` bằng `file://` bị lỗi | Chính sách CORS trình duyệt | Dùng `python -m http.server 5173` |
| Dữ liệu mất sau khi restart | Backend dùng in-memory | Đây là hành vi bình thường với phiên bản demo |
