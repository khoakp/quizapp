# =====================================================
# backend/main.py — Unified Quiz Backend
# =====================================================
# Tích hợp: v01 quiz + v02 auth + v03 explainer
# Feature flags được điều khiển từ config.py
# Chạy: uvicorn main:app --reload
# =====================================================

import secrets
from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Import feature flags từ config.py
from config import config

app = FastAPI(title="Quiz App — Unified")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================================
# DATABASE (in-memory)
# =====================================================

users_db = [
    {"id": 1, "username": "admin",    "password": "admin123", "role": "admin",   "full_name": "Quản Trị Viên"},
    {"id": 2, "username": "student1", "password": "pass123",  "role": "student", "full_name": "Nguyễn Văn A"},
    {"id": 3, "username": "student2", "password": "pass123",  "role": "student", "full_name": "Trần Thị B"},
]

# Token store: { "token_string": { username, role, full_name } }
active_tokens: dict = {}

# Lưu lịch sử nộp bài (in-memory)
submissions_db: list = []

questions_db = [
    {
        "id": 1,
        "question": "React là thư viện của ngôn ngữ lập trình nào?",
        "options": ["Python", "JavaScript", "Java", "C#"],
        "correct_answer": "JavaScript",
        "explanation": "React được Facebook tạo ra, viết bằng JavaScript. Đây là thư viện UI phổ biến nhất hiện nay.",
    },
    {
        "id": 2,
        "question": "Hook nào dùng để lưu state trong React?",
        "options": ["useEffect", "useRef", "useState", "useContext"],
        "correct_answer": "useState",
        "explanation": "useState là hook cơ bản nhất. Cú pháp: const [value, setValue] = useState(initialValue).",
    },
    {
        "id": 3,
        "question": "Vite là công cụ dùng để làm gì?",
        "options": ["Quản lý database", "Unit testing", "Build tool & dev server frontend", "Deploy lên cloud"],
        "correct_answer": "Build tool & dev server frontend",
        "explanation": "Vite thay thế Create React App, nhanh hơn ~100x nhờ dùng ES Modules native và esbuild.",
    },
    {
        "id": 4,
        "question": "Trong JSX, để nhúng biến JavaScript vào giao diện, dùng cú pháp nào?",
        "options": ["{{ biến }}", "[ biến ]", "( biến )", "{ biến }"],
        "correct_answer": "{ biến }",
        "explanation": "Dùng ngoặc nhọn đơn { } để nhúng bất kỳ JavaScript expression nào vào JSX.",
    },
    {
        "id": 5,
        "question": "HTTP method nào dùng để TẠO MỚI dữ liệu trên server?",
        "options": ["GET", "DELETE", "PUT", "POST"],
        "correct_answer": "POST",
        "explanation": "REST convention: GET=đọc, POST=tạo mới, PUT=cập nhật toàn bộ, PATCH=cập nhật 1 phần, DELETE=xóa.",
    },
]


# =====================================================
# PYDANTIC MODELS
# =====================================================

class LoginBody(BaseModel):
    username: str
    password: str


class AnswerItem(BaseModel):
    question_id: int
    selected_answer: str


class SubmitBody(BaseModel):
    answers: List[AnswerItem]


# =====================================================
# AUTH DEPENDENCY — Điều chỉnh theo config.LOGIN_ENABLED
# =====================================================

def get_current_user(authorization: Optional[str] = Header(None)):
    """
    Dependency này được inject vào các endpoint cần xác thực.

    Khi LOGIN_ENABLED = False:
        → Trả về anonymous user ngay lập tức, bỏ qua token hoàn toàn.
        → Endpoint hoạt động bình thường không cần header Authorization.

    Khi LOGIN_ENABLED = True:
        → Kiểm tra Bearer token đầy đủ như v02_login.
        → Thiếu/sai token → HTTP 401.
    """
    if not config.LOGIN_ENABLED:
        # Anonymous mode — student mặc định
        return {"username": "anonymous", "role": "student", "full_name": "Khách"}

    # Full auth check (chỉ chạy khi LOGIN_ENABLED=True)
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Chưa đăng nhập. Vui lòng đăng nhập trước.")

    token = authorization.split(" ")[1]
    user = active_tokens.get(token)
    if not user:
        raise HTTPException(status_code=401, detail="Phiên đăng nhập không hợp lệ hoặc đã hết hạn.")

    return user


def require_admin(current_user: dict = Depends(get_current_user)):
    """
    Dependency bổ sung: xác thực token (qua get_current_user) rồi kiểm tra role.
    Dùng cho endpoint chỉ admin mới được truy cập.
    """
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Chỉ Admin mới có quyền này.")
    return current_user


# =====================================================
# ENDPOINTS
# =====================================================

@app.get("/config")
def get_app_config():
    """
    Expose feature flags ra frontend.
    Frontend có thể đọc endpoint này để đồng bộ hóa toggle với backend.
    Hiện tại frontend dùng appToggles.js độc lập — endpoint này để tham khảo.
    """
    return {
        "login_enabled": config.LOGIN_ENABLED,
        "explainer_enabled": config.EXPLAINER_ENABLED,
    }


@app.post("/login")
def login(body: LoginBody):
    """
    Đăng nhập — chỉ hoạt động khi LOGIN_ENABLED=True.
    Trả về token và thông tin user.
    """
    if not config.LOGIN_ENABLED:
        raise HTTPException(status_code=404, detail="Tính năng đăng nhập đang tắt (LOGIN_ENABLED=False trong config.py).")

    user = next(
        (u for u in users_db if u["username"] == body.username and u["password"] == body.password),
        None
    )
    if not user:
        raise HTTPException(status_code=401, detail="Sai tên đăng nhập hoặc mật khẩu.")

    # Tạo token ngẫu nhiên an toàn
    token = secrets.token_urlsafe(32)
    active_tokens[token] = {
        "username": user["username"],
        "role": user["role"],
        "full_name": user["full_name"],
    }
    return {
        "token": token,
        "username": user["username"],
        "role": user["role"],
        "full_name": user["full_name"],
    }


@app.post("/logout")
def logout(authorization: Optional[str] = Header(None)):
    """Xóa token khỏi active_tokens — vô hiệu hóa phiên."""
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        active_tokens.pop(token, None)  # pop với default None → không báo lỗi nếu key không tồn tại
    return {"message": "Đăng xuất thành công."}


@app.get("/questions")
def get_questions(current_user: dict = Depends(get_current_user)):
    """
    Trả về danh sách câu hỏi.
    KHÔNG bao gồm correct_answer và explanation (bảo mật).
    """
    return [
        {"id": q["id"], "question": q["question"], "options": q["options"]}
        for q in questions_db
    ]


@app.post("/submit")
def submit_answers(body: SubmitBody, current_user: dict = Depends(get_current_user)):
    """
    Chấm điểm và trả về kết quả.
    Nếu EXPLAINER_ENABLED=True → thêm trường "explanation" vào mỗi detail.
    """
    details = []
    correct_count = 0

    for answer in body.answers:
        q = next((q for q in questions_db if q["id"] == answer.question_id), None)
        if not q:
            continue

        is_correct = answer.selected_answer == q["correct_answer"]
        if is_correct:
            correct_count += 1

        detail = {
            "question_id": answer.question_id,
            "selected_answer": answer.selected_answer,
            "correct_answer": q["correct_answer"],
            "is_correct": is_correct,
        }

        # Thêm explanation chỉ khi EXPLAINER_ENABLED=True
        if config.EXPLAINER_ENABLED:
            detail["explanation"] = q.get("explanation", "")

        details.append(detail)

    score = round((correct_count / len(questions_db)) * 10)

    # Lưu lịch sử nộp bài vào submissions_db
    submissions_db.append({
        "username": current_user["username"],
        "full_name": current_user.get("full_name", "Khách"),
        "score": score,
        "correct_count": correct_count,
        "total_questions": len(questions_db),
        "submitted_at": datetime.now().isoformat(timespec="seconds"),
    })

    return {
        "correct_count": correct_count,
        "total_questions": len(questions_db),
        "score": score,
        "details": details,
        "submitted_by": current_user["username"],
    }


@app.get("/users")
def get_users(current_user: dict = Depends(require_admin)):
    """
    Lấy danh sách tất cả users — Chỉ admin mới được truy cập.
    Nếu LOGIN_ENABLED=False → get_current_user trả về anonymous (role=student)
    → require_admin sẽ reject với 403.
    """
    return [
        {"id": u["id"], "username": u["username"], "role": u["role"], "full_name": u["full_name"]}
        for u in users_db
    ]


@app.get("/health")
def health():
    return {
        "status": "ok",
        "login_enabled": config.LOGIN_ENABLED,
        "explainer_enabled": config.EXPLAINER_ENABLED,
    }


# =====================================================
# PYDANTIC MODELS — ADMIN
# =====================================================

class QuestionBody(BaseModel):
    question: str
    options: List[str]
    correct_answer: str
    explanation: str = ""


class UserCreateBody(BaseModel):
    username: str
    password: str
    full_name: str
    role: str = "student"  # "admin" hoặc "student"


class UserUpdateBody(BaseModel):
    full_name: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None


# =====================================================
# ADMIN: QUẢN LÝ CÂU HỎI (Quiz CRUD)
# Tất cả endpoint /admin/* đều yêu cầu role=admin
# =====================================================

@app.get("/admin/questions")
def admin_list_questions(current_user: dict = Depends(require_admin)):
    """Trả về toàn bộ câu hỏi (bao gồm correct_answer, explanation) chỉ cho admin."""
    return questions_db


@app.post("/admin/questions")
def admin_create_question(body: QuestionBody, current_user: dict = Depends(require_admin)):
    """Thêm câu hỏi mới. ID được tự động tăng."""
    if body.correct_answer not in body.options:
        raise HTTPException(status_code=400, detail="correct_answer phải nằm trong danh sách options.")
    new_id = max((q["id"] for q in questions_db), default=0) + 1
    new_q = {
        "id": new_id,
        "question": body.question,
        "options": body.options,
        "correct_answer": body.correct_answer,
        "explanation": body.explanation,
    }
    questions_db.append(new_q)
    return new_q


@app.put("/admin/questions/{qid}")
def admin_update_question(qid: int, body: QuestionBody, current_user: dict = Depends(require_admin)):
    """Cập nhật toàn bộ thông tin câu hỏi theo ID."""
    q = next((q for q in questions_db if q["id"] == qid), None)
    if not q:
        raise HTTPException(status_code=404, detail="Câu hỏi không tồn tại.")
    if body.correct_answer not in body.options:
        raise HTTPException(status_code=400, detail="correct_answer phải nằm trong danh sách options.")
    q.update({
        "question": body.question,
        "options": body.options,
        "correct_answer": body.correct_answer,
        "explanation": body.explanation,
    })
    return q


@app.delete("/admin/questions/{qid}")
def admin_delete_question(qid: int, current_user: dict = Depends(require_admin)):
    """Xóa câu hỏi theo ID."""
    q = next((q for q in questions_db if q["id"] == qid), None)
    if not q:
        raise HTTPException(status_code=404, detail="Câu hỏi không tồn tại.")
    questions_db.remove(q)
    return {"message": f"Đã xóa câu hỏi ID {qid}."}


# =====================================================
# ADMIN: QUẢN LÝ TÀI KHOẢN (User CRUD)
# =====================================================

@app.post("/admin/users")
def admin_create_user(body: UserCreateBody, current_user: dict = Depends(require_admin)):
    """Tạo tài khoản mới. Username phải là duy nhất."""
    if any(u["username"] == body.username for u in users_db):
        raise HTTPException(status_code=400, detail="Username đã tồn tại.")
    if body.role not in ("admin", "student"):
        raise HTTPException(status_code=400, detail="Role phải là 'admin' hoặc 'student'.")
    new_id = max((u["id"] for u in users_db), default=0) + 1
    new_user = {
        "id": new_id,
        "username": body.username,
        "password": body.password,
        "full_name": body.full_name,
        "role": body.role,
    }
    users_db.append(new_user)
    return {"id": new_user["id"], "username": new_user["username"], "role": new_user["role"], "full_name": new_user["full_name"]}


@app.put("/admin/users/{uid}")
def admin_update_user(uid: int, body: UserUpdateBody, current_user: dict = Depends(require_admin)):
    """Cập nhật full_name, password hoặc role của user (username không đổi)."""
    u = next((u for u in users_db if u["id"] == uid), None)
    if not u:
        raise HTTPException(status_code=404, detail="Người dùng không tồn tại.")
    if body.role is not None and body.role not in ("admin", "student"):
        raise HTTPException(status_code=400, detail="Role phải là 'admin' hoặc 'student'.")
    if body.full_name is not None:
        u["full_name"] = body.full_name
    if body.password is not None:
        u["password"] = body.password
    if body.role is not None:
        u["role"] = body.role
    return {"id": u["id"], "username": u["username"], "role": u["role"], "full_name": u["full_name"]}


@app.delete("/admin/users/{uid}")
def admin_delete_user(uid: int, current_user: dict = Depends(require_admin)):
    """Xóa tài khoản. Không thể tự xóa tài khoản đang đăng nhập."""
    u = next((u for u in users_db if u["id"] == uid), None)
    if not u:
        raise HTTPException(status_code=404, detail="Người dùng không tồn tại.")
    if u["username"] == current_user["username"]:
        raise HTTPException(status_code=400, detail="Không thể xóa tài khoản đang đăng nhập.")
    users_db.remove(u)
    return {"message": f"Đã xóa user '{u['username']}'."}


@app.get("/admin/submissions")
def admin_list_submissions(current_user: dict = Depends(require_admin)):
    """Lấy tất cả lượt nộp bài — chỉ admin. Mới nhất ở cuối."""
    return submissions_db
