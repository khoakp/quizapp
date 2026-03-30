# =====================================================
# backend/config.py — Feature Flags (Backend)
# =====================================================
# Thay đổi True/False để bật/tắt tính năng.
# Không cần chỉnh sửa main.py.
# =====================================================

class AppConfig:

    # True  = Yêu cầu Bearer token để truy cập endpoints
    # False = Cho phép ẩn danh (anonymous), không cần đăng nhập
    LOGIN_ENABLED: bool = False

    # True  = /submit trả về trường "explanation" cho từng câu hỏi
    # False = Không trả về explanation (tiết kiệm bandwidth)
    EXPLAINER_ENABLED: bool = True


# Singleton object — import `config` từ bất kỳ file nào khác
config = AppConfig()
