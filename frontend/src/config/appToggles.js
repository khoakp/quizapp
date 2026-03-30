// =====================================================
// frontend/src/config/appToggles.js — Feature Flags (Frontend)
// =====================================================
// ĐÂY LÀ FILE DUY NHẤT CẦN CHỈNH để bật/tắt tính năng.
// Thay true/false rồi lưu file → Vite hot-reload tự động.
// =====================================================

export const featuresConfig = {

  // true  = Hiển thị màn hình Login, gắn Bearer token vào mọi request
  // false = Bỏ qua đăng nhập, tải quiz trực tiếp (anonymous)
  enableLogin: false,

  // true  = Hiển thị hộp "💡 Giải thích" sau mỗi câu hỏi trên màn hình kết quả
  // false = Ẩn hộp giải thích (backend cũng phải có EXPLAINER_ENABLED=True)
  enableExplainer: false,

  // true  = Hiện nút "📥 Export JSON" trên màn hình kết quả
  // false = Ẩn nút export
  enableResultsExport: false,

  // true  = Hiện đồng hồ đếm ngược, tự động nộp bài khi hết giờ
  // false = Không có timer, làm bài không giới hạn thời gian
  enableTimer: false,

  // true  = Hiện tab "📋 Lịch sử" cho phép xem lại các lần làm bài (lưu localStorage)
  // false = Ẩn tab lịch sử
  enableHistory: false,

  // true  = Hiện nút ☀️/🌙 góc trên-phải, cho phép chuyển chế độ tối/sáng
  // false = Ẩn nút toggle, luôn dùng chế độ sáng
  enableDarkMode: true,

  // true  = Hiện nút VI/EN góc trên-phải, cho phép chuyển ngôn ngữ Tiếng Việt / English
  // false = Ẩn nút toggle, luôn dùng Tiếng Việt
  enableLanguage: true,

  // true  = Hiện bảng thống kê đúng/sai/chưa trả lời trên màn hình kết quả
  // false = Ẩn thống kê (chỉ hiện tổng điểm)
  enableStats: false,
}

// =====================================================
// Cấu hình chi tiết cho Timer (chỉ dùng khi enableTimer = true)
// =====================================================
export const timerConfig = {
  durationSeconds: 10 * 60,  // 600 giây = 10 phút
  warningSeconds: 30,         // Cảnh báo khi còn ≤ 30 giây
}
