// =====================================================
// frontend/src/App.jsx — Orchestrator (Main Component)
// =====================================================
// App.jsx đọc featuresConfig và quyết định:
//   - Hiển thị LoginScreen hay bỏ qua đăng nhập
//   - Đính kèm Authorization header khi enableLogin=true
//   - Render QuizView hoặc ResultScreen tùy trạng thái bài thi
// =====================================================

import { useState, useEffect } from 'react'
import { featuresConfig } from './config/appToggles'
import { useDarkMode } from './context/DarkModeContext'
import { useLanguage } from './context/LanguageContext'
import LoginScreen      from './components/LoginScreen'
import QuizView         from './components/QuizView'
import ResultScreen     from './components/ResultScreen'
import AdminQuestions   from './components/AdminQuestions'
import AdminUsers       from './components/AdminUsers'
import HistoryScreen    from './components/HistoryScreen'
import AdminSubmissions from './components/AdminSubmissions'

const API_BASE = 'http://localhost:8000'

export default function App() {

  const { darkMode } = useDarkMode()
  const { tr } = useLanguage()

  // --------------------------------------------------
  // AUTH STATE (chỉ có ý nghĩa khi enableLogin=true)
  // --------------------------------------------------
  const [user, setUser] = useState(() => {
    // Lazy initializer: đọc localStorage 1 lần khi app khởi động.
    // Nếu enableLogin=false, bỏ qua hoàn toàn.
    if (!featuresConfig.enableLogin) return null
    try { return JSON.parse(localStorage.getItem('quiz_user')) } catch { return null }
  })

  // --------------------------------------------------
  // QUIZ STATE
  // --------------------------------------------------
  const [questions, setQuestions]     = useState([])
  const [userAnswers, setUserAnswers] = useState({})
  const [result, setResult]           = useState(null)
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState('')
  const [submitting, setSubmitting]   = useState(false)

  // Tab điều hướng cho admin: 'quiz' | 'questions' | 'users'
  const [adminTab, setAdminTab]       = useState('quiz')

  // --------------------------------------------------
  // Đồng bộ user → localStorage (chỉ khi enableLogin=true)
  // --------------------------------------------------
  useEffect(() => {
    if (!featuresConfig.enableLogin) return
    if (user) localStorage.setItem('quiz_user', JSON.stringify(user))
    else localStorage.removeItem('quiz_user')
  }, [user])

  // --------------------------------------------------
  // Load câu hỏi:
  //   enableLogin=false → tải ngay sau khi mount
  //   enableLogin=true  → tải khi user.token có giá trị
  // --------------------------------------------------
  useEffect(() => {
    const canLoad = !featuresConfig.enableLogin || user
    if (canLoad) loadQuestions()
  }, [user?.token])  // eslint-disable-line

  // --------------------------------------------------
  // Helper: tạo headers cho mọi request API
  // --------------------------------------------------
  function getHeaders() {
    const base = { 'Content-Type': 'application/json' }
    if (featuresConfig.enableLogin && user?.token) {
      return { ...base, 'Authorization': `Bearer ${user.token}` }
    }
    return base
  }

  // --------------------------------------------------
  // Tải danh sách câu hỏi từ GET /questions
  // --------------------------------------------------
  async function loadQuestions() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE}/questions`, { headers: getHeaders() })
      // Token hết hạn → tự động logout
      if (res.status === 401) { setUser(null); return }
      if (!res.ok) throw new Error(`Lỗi HTTP ${res.status}`)
      setQuestions(await res.json())
    } catch (err) {
      setError('Không kết nối được backend! Hãy chạy: uvicorn main:app --reload')
    } finally {
      setLoading(false)
    }
  }

  // --------------------------------------------------
  // Callback từ LoginScreen khi đăng nhập thành công
  // --------------------------------------------------
  function handleLogin(userData) {
    setUser(userData)
  }

  // --------------------------------------------------
  // Đăng xuất
  // --------------------------------------------------
  async function handleLogout() {
    try {
      await fetch(`${API_BASE}/logout`, { method: 'POST', headers: getHeaders() })
    } catch { /* Bỏ qua lỗi mạng */ }
    setUser(null)
    setQuestions([])
    setUserAnswers({})
    setResult(null)
    setAdminTab('quiz')
  }

  // --------------------------------------------------
  // Chọn đáp án — callback truyền xuống QuizView
  // --------------------------------------------------
  function handleSelect(questionId, option) {
    setUserAnswers(prev => ({ ...prev, [questionId]: option }))
  }

  // --------------------------------------------------
  // Nộp bài — callback truyền xuống QuizView
  //   isAutoSubmit=true: do timer hết giờ, bỏ qua kiểm tra đủ câu
  // --------------------------------------------------
  async function handleSubmit(isAutoSubmit = false) {
    if (!isAutoSubmit && Object.keys(userAnswers).length < questions.length) {
      alert(tr.unansweredAlert(questions.length - Object.keys(userAnswers).length))
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch(`${API_BASE}/submit`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          answers: Object.entries(userAnswers).map(([id, answer]) => ({
            question_id: parseInt(id),
            selected_answer: answer,
          })),
        }),
      })
      if (!res.ok) throw new Error(`Lỗi HTTP ${res.status}`)
      const data = await res.json()
      setResult(data)
      // Lưu lịch sử làm bài vào localStorage
      const prev = (() => { try { return JSON.parse(localStorage.getItem('quiz_history')) || [] } catch { return [] } })()
      localStorage.setItem('quiz_history', JSON.stringify([...prev, {
        date: new Date().toISOString(),
        score: data.score,
        correct_count: data.correct_count,
        total_questions: data.total_questions,
      }]))
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // --------------------------------------------------
  // Làm lại — reset về màn hình quiz
  // --------------------------------------------------
  function handleRetry() {
    setResult(null)
    setUserAnswers({})
  }

  const styles = getStyles(darkMode)

  // =====================================================
  // RENDER LOGIC
  // =====================================================

  // ── Màn hình Login ──────────────────────────────────
  // Chỉ hiển thị khi: enableLogin=true VÀ chưa đăng nhập
  if (featuresConfig.enableLogin && !user) {
    return <LoginScreen onLogin={handleLogin} />
  }

  // ── Loading / Error ─────────────────────────────────
  if (loading) {
    return (
      <div style={styles.center}>
        <p style={{ color: '#888', fontSize: 18 }}>{tr.loading}</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={styles.center}>
        <div style={styles.errorBox}>
          <strong>{tr.errorTitle}</strong>
          <p style={{ margin: '8px 0 0' }}>{error}</p>
        </div>
      </div>
    )
  }

  // ── Nội dung chính (quiz hoặc kết quả) ──────────────
  return (
    <div style={styles.container}>

      {/* Header — hiển thị thông tin user + tabs admin nếu đã đăng nhập */}
      {featuresConfig.enableLogin && user && (
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ marginRight: 4 }}>
              👤 {user.full_name}
              <span style={{ color: user.role === 'admin' ? '#7c3aed' : '#16a34a', fontWeight: 'bold', marginLeft: 4 }}>({user.role})</span>
            </span>
            {/* Tab cơ bản — tất cả user */}
            <button onClick={() => setAdminTab('quiz')} style={{ ...styles.tabBtn, ...(adminTab === 'quiz' ? styles.tabActive : {}) }}>{tr.tabQuiz}</button>
            {featuresConfig.enableHistory && (
              <button onClick={() => setAdminTab('history')} style={{ ...styles.tabBtn, ...(adminTab === 'history' ? styles.tabActive : {}) }}>{tr.tabHistory}</button>
            )}
            {/* Tab admin — chỉ hiện với admin */}
            {user.role === 'admin' && (
              <>
                <button onClick={() => setAdminTab('questions')} style={{ ...styles.tabBtn, ...(adminTab === 'questions' ? styles.tabActive : {}) }}>{tr.tabQuestions}</button>
                <button onClick={() => setAdminTab('users')} style={{ ...styles.tabBtn, ...(adminTab === 'users' ? styles.tabActive : {}) }}>{tr.tabUsers}</button>
                <button onClick={() => setAdminTab('submissions')} style={{ ...styles.tabBtn, ...(adminTab === 'submissions' ? styles.tabActive : {}) }}>{tr.tabSubmissions}</button>
              </>
            )}
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn}>{tr.logout}</button>
        </div>
      )}

      {/* ── Admin: Quản lý câu hỏi ── */}
      {adminTab === 'questions' && (
        <AdminQuestions getHeaders={getHeaders} />
      )}

      {/* ── Admin: Quản lý tài khoản ── */}
      {adminTab === 'users' && (
        <AdminUsers getHeaders={getHeaders} currentUser={user} />
      )}

      {/* ── Tất cả: Lịch sử làm bài (lưu localStorage) ── */}
      {featuresConfig.enableHistory && adminTab === 'history' && (
        <HistoryScreen />
      )}

      {/* ── Admin: Kết quả nộp bài (tất cả sinh viên) ── */}
      {adminTab === 'submissions' && (
        <AdminSubmissions getHeaders={getHeaders} />
      )}

      {/* ── Tab Quiz: Kết quả ── */}
      {adminTab === 'quiz' && result && (
        <ResultScreen
          result={result}
          questions={questions}
          onRetry={handleRetry}
        />
      )}

      {/* ── Tab Quiz: Màn hình làm bài ── */}
      {adminTab === 'quiz' && !result && (
        <>
          <h1 style={styles.title}>{tr.quizTitle}</h1>
          <QuizView
            questions={questions}
            userAnswers={userAnswers}
            onSelect={handleSelect}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        </>
      )}

    </div>
  )
}

// =====================================================
// STYLES
// =====================================================
function getStyles(dark) {
  return {
    center: {
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      minHeight: '100vh', background: dark ? '#0f172a' : '#f1f5f9',
    },
    container: {
      maxWidth: 680, margin: '0 auto',
      padding: '32px 20px',
      fontFamily: "'Segoe UI', Arial, sans-serif",
      color: dark ? '#e2e8f0' : '#1e293b', minHeight: '100vh',
      background: dark ? '#0f172a' : '#f1f5f9',
    },
    header: {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      background: dark ? '#1e293b' : '#fff', borderRadius: 10, padding: '12px 20px',
      marginBottom: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
      fontSize: 15, color: dark ? '#e2e8f0' : 'inherit',
      border: dark ? '1px solid #334155' : 'none',
    },
    logoutBtn: {
      padding: '7px 18px', background: '#ef4444', color: '#fff',
      border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: 14,
    },
    tabBtn: {
      padding: '6px 14px',
      background: dark ? '#334155' : '#f1f5f9',
      border: dark ? '1px solid #475569' : '1px solid #e2e8f0',
      borderRadius: 6, cursor: 'pointer', fontSize: 13,
      color: dark ? '#cbd5e1' : '#374151',
    },
    tabActive: {
      background: '#2563eb', color: '#fff', border: '1px solid #2563eb',
      fontWeight: 'bold',
    },
    title: {
      textAlign: 'center', fontSize: 26, fontWeight: 'bold',
      marginBottom: 20, color: dark ? '#f8fafc' : '#0f172a',
    },
    errorBox: {
      background: dark ? '#292524' : '#fef9c3',
      border: dark ? '1px solid #57534e' : '1px solid #fde047',
      borderRadius: 10, padding: '20px 28px', maxWidth: 480,
      color: dark ? '#e7e5e4' : 'inherit',
    },
  }
}
