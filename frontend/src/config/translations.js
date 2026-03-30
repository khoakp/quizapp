// =====================================================
// frontend/src/config/translations.js — Ngôn ngữ UI
// =====================================================
// Thêm ngôn ngữ mới: sao chép object 'vi', dịch các giá trị,
// thêm key mới vào translations và cập nhật LanguageToggle.
// =====================================================

export const translations = {
  vi: {
    // ── App ────────────────────────────────────────────
    loading:        '⏳ Đang tải câu hỏi...',
    errorTitle:     '⚠️ Lỗi kết nối',
    errorConnect:   'Không kết nối được backend! Hãy chạy: uvicorn main:app --reload',
    quizTitle:      '📝 Quiz Ôn Thi Giữa Kỳ',
    tabQuiz:        '📝 Làm bài',
    tabHistory:     '📋 Lịch sử',
    tabQuestions:   '📚 Quản lý Quiz',
    tabUsers:       '👥 Tài khoản',
    tabSubmissions: '📊 Kết quả',
    logout:         '🚪 Đăng xuất',
    unansweredAlert: n => `Còn ${n} câu chưa trả lời!`,

    // ── LoginScreen ────────────────────────────────────
    loginTitle:    '🎓 Quiz App',
    loginSubtitle: 'Đăng nhập để làm bài',
    loginUsername: 'Tên đăng nhập',
    loginPassword: 'Mật khẩu',
    loginBtn:      '🔐 Đăng nhập',
    loginLoading:  '⏳ Đang đăng nhập...',
    loginHintTitle: 'Tài khoản demo:',
    loginHintAdmin:   'Quản Trị Viên',
    loginHintStudent: 'Sinh Viên',

    // ── QuizView ──────────────────────────────────────
    timerLabel:      'Thời gian còn lại:',
    timerWarning:    '⚠️ Sắp hết giờ! Nhanh nộp bài!',
    instrSelect:     n => `Chọn đáp án đúng cho tất cả ${n} câu.`,
    instrAutoSubmit: ' Bài thi sẽ tự nộp khi hết giờ.',
    questionLabel:   id => `Câu ${id}:`,
    answeredCount:   (a, t) => `Đã trả lời: ${a} / ${t} câu`,
    submitBtn:       '✅ Nộp Bài',
    submittingBtn:   '⏳ Đang chấm...',
    timeUpBtn:       '✅ Đã hết giờ',

    // ── ResultScreen ──────────────────────────────────
    resultTitle:    '📋 Kết Quả Bài Thi',
    correctCount:   (c, t) => `Số câu đúng: ${c} / ${t}`,
    scoreLabel:     s => `Điểm: ${s} / 10`,
    submittedBy:    name => `Người làm: ${name}`,
    statsTitle:     '📊 Thống kê bài làm',
    statsCorrect:   'Đúng',
    statsWrong:     'Sai',
    statsBlank:     'Chưa trả lời',
    statsUnit:      'câu',
    detailTitle:    'Chi tiết từng câu:',
    correctAnswer:  '(Đáp án đúng)',
    explainLabel:   '💡 Giải thích:',
    retryBtn:       '🔄 Làm Lại',
    exportBtn:      '📥 Export JSON',

    // ── HistoryScreen ─────────────────────────────────
    historyTitle:       '📋 Lịch sử làm bài',
    historyClear:       '🗑️ Xóa lịch sử',
    historyClearConfirm:'Xóa toàn bộ lịch sử làm bài?',
    historyEmpty:       'Chưa có lượt làm bài nào được ghi lại trên thiết bị này.',
    historyColNo:       '#',
    historyColDate:     'Ngày giờ',
    historyColScore:    'Đúng / Tổng',
    historyColPoints:   'Điểm',
    dateLocale:         'vi-VN',
  },

  en: {
    // ── App ────────────────────────────────────────────
    loading:        '⏳ Loading questions...',
    errorTitle:     '⚠️ Connection Error',
    errorConnect:   'Cannot connect to backend! Run: uvicorn main:app --reload',
    quizTitle:      '📝 Midterm Quiz',
    tabQuiz:        '📝 Quiz',
    tabHistory:     '📋 History',
    tabQuestions:   '📚 Manage Quiz',
    tabUsers:       '👥 Accounts',
    tabSubmissions: '📊 Results',
    logout:         '🚪 Logout',
    unansweredAlert: n => `${n} question(s) unanswered!`,

    // ── LoginScreen ────────────────────────────────────
    loginTitle:    '🎓 Quiz App',
    loginSubtitle: 'Login to take the quiz',
    loginUsername: 'Username',
    loginPassword: 'Password',
    loginBtn:      '🔐 Login',
    loginLoading:  '⏳ Logging in...',
    loginHintTitle:   'Demo accounts:',
    loginHintAdmin:   'Administrator',
    loginHintStudent: 'Student',

    // ── QuizView ──────────────────────────────────────
    timerLabel:      'Time remaining:',
    timerWarning:    '⚠️ Time is almost up! Submit now!',
    instrSelect:     n => `Choose the correct answer for all ${n} questions.`,
    instrAutoSubmit: ' The quiz will auto-submit when time runs out.',
    questionLabel:   id => `Q${id}:`,
    answeredCount:   (a, t) => `Answered: ${a} / ${t}`,
    submitBtn:       '✅ Submit',
    submittingBtn:   '⏳ Grading...',
    timeUpBtn:       '✅ Time\'s up',

    // ── ResultScreen ──────────────────────────────────
    resultTitle:    '📋 Quiz Results',
    correctCount:   (c, t) => `Correct: ${c} / ${t}`,
    scoreLabel:     s => `Score: ${s} / 10`,
    submittedBy:    name => `Submitted by: ${name}`,
    statsTitle:     '📊 Statistics',
    statsCorrect:   'Correct',
    statsWrong:     'Wrong',
    statsBlank:     'Unanswered',
    statsUnit:      'question(s)',
    detailTitle:    'Question details:',
    correctAnswer:  '(Correct answer)',
    explainLabel:   '💡 Explanation:',
    retryBtn:       '🔄 Retry',
    exportBtn:      '📥 Export JSON',

    // ── HistoryScreen ─────────────────────────────────
    historyTitle:       '📋 Quiz History',
    historyClear:       '🗑️ Clear History',
    historyClearConfirm:'Delete all quiz history?',
    historyEmpty:       'No attempts recorded on this device yet.',
    historyColNo:       '#',
    historyColDate:     'Date & Time',
    historyColScore:    'Correct / Total',
    historyColPoints:   'Score',
    dateLocale:         'en-US',
  },
}
