// =====================================================
// frontend/src/components/QuizView.jsx
// =====================================================
// Màn hình làm bài quiz.
// Feature toggles được áp dụng:
//   enableTimer → bật/tắt đồng hồ đếm ngược + auto-submit
// =====================================================

import { useState, useEffect } from 'react'
import { featuresConfig, timerConfig } from '../config/appToggles'
import { useDarkMode } from '../context/DarkModeContext'
import { useLanguage } from '../context/LanguageContext'

// Props:
//   questions   — mảng câu hỏi từ API
//   userAnswers — object { questionId: "đáp án đã chọn" }
//   onSelect(questionId, option) — callback khi chọn đáp án
//   onSubmit(isAutoSubmit)       — callback khi nộp bài
//   submitting  — boolean, đang chờ API trả về
export default function QuizView({ questions, userAnswers, onSelect, onSubmit, submitting }) {

  const { darkMode } = useDarkMode()
  const { tr } = useLanguage()

  // =====================================================
  // TIMER STATE (chỉ khởi tạo khi enableTimer=true)
  // =====================================================
  const [timeRemaining, setTimeRemaining] = useState(
    featuresConfig.enableTimer ? timerConfig.durationSeconds : null
  )
  const [isTimeUp, setIsTimeUp] = useState(false)

  // =====================================================
  // useEffect: ĐẾNG NGƯỢC — chỉ chạy khi enableTimer=true
  // =====================================================
  useEffect(() => {
    // Guard: không làm gì nếu timer tắt hoặc đã hết giờ
    if (!featuresConfig.enableTimer || isTimeUp) return

    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          setIsTimeUp(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    // Cleanup: xóa interval khi component unmount hoặc khi isTimeUp đổi
    return () => clearInterval(interval)
  }, [isTimeUp])

  // =====================================================
  // useEffect: TỰ ĐỘNG NỘP BÀI khi hết giờ
  // =====================================================
  useEffect(() => {
    if (!featuresConfig.enableTimer) return

    if (isTimeUp && !submitting) {
      // isAutoSubmit = true → QuizView tự kích hoạt, bỏ qua kiểm tra đủ câu
      onSubmit(true)
    }
  }, [isTimeUp])  // eslint-disable-line

  // --------------------------------------------------
  // Helpers
  // --------------------------------------------------
  function formatTime(secs) {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const isWarning = featuresConfig.enableTimer && timeRemaining !== null && timeRemaining <= timerConfig.warningSeconds
  const timerColor = isWarning ? '#dc2626' : '#16a34a'

  const styles = getStyles(darkMode)

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------
  return (
    <div>

      {/* =====================================================
          TIMER BOX — chỉ render khi enableTimer=true
          ===================================================== */}
      {featuresConfig.enableTimer && timeRemaining !== null && (
        <div style={{
          ...styles.timerBox,
          borderColor: timerColor,
          background: darkMode
            ? (isWarning ? '#450a0a' : '#052e16')
            : (isWarning ? '#fef2f2' : '#f0fdf4'),
          animation: isWarning ? 'timerPulse 1s infinite' : 'none',
        }}>
          <div style={{ fontSize: 14, color: '#666', marginBottom: 6 }}>{tr.timerLabel}</div>
          <div style={{ fontSize: 48, fontWeight: 'bold', color: timerColor, fontFamily: 'monospace' }}>
            {formatTime(timeRemaining)}
          </div>
          {isWarning && (
            <div style={{ fontSize: 13, color: '#dc2626', marginTop: 8, fontWeight: 'bold' }}>
              {tr.timerWarning}
            </div>
          )}
        </div>
      )}

      <p style={{ textAlign: 'center', color: darkMode ? '#94a3b8' : '#666', marginBottom: 28 }}>
        {tr.instrSelect(questions.length)}
        {featuresConfig.enableTimer && tr.instrAutoSubmit}
      </p>

      {/* =====================================================
          DANH SÁCH CÂU HỎI — luôn luôn hiển thị
          ===================================================== */}
      {questions.map(q => (
        <div key={q.id} style={styles.questionCard}>
          <p style={{ fontWeight: 'bold', fontSize: 16, margin: '0 0 14px' }}>
            {tr.questionLabel(q.id)} {q.question}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {q.options.map(option => {
              const isSelected = userAnswers[q.id] === option
              return (
                <div
                  key={option}
                  onClick={() => !isTimeUp && onSelect(q.id, option)}
                  style={{
                    ...styles.optionBtn,
                    background: isSelected
                      ? (darkMode ? '#1e3a5f' : '#dbeafe')
                      : (darkMode ? '#0f172a' : '#f8fafc'),
                    border: isSelected
                      ? '1.5px solid #60a5fa'
                      : (darkMode ? '1.5px solid #334155' : '1.5px solid #e2e8f0'),
                    fontWeight: isSelected ? '600' : 'normal',
                    opacity: isTimeUp ? 0.5 : 1,
                    cursor: isTimeUp ? 'not-allowed' : 'pointer',
                    pointerEvents: isTimeUp ? 'none' : 'auto',
                  }}
                >
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    value={option}
                    checked={isSelected}
                    onChange={() => onSelect(q.id, option)}
                    disabled={isTimeUp}
                    style={{ marginRight: 10, accentColor: '#3b82f6' }}
                  />
                  {option}
                </div>
              )
            })}
          </div>
        </div>
      ))}

      <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: 16 }}>
        {tr.answeredCount(Object.keys(userAnswers).length, questions.length)}
      </p>

      <div style={{ textAlign: 'center', marginBottom: 60 }}>
        <button
          onClick={() => onSubmit(false)}
          disabled={submitting || isTimeUp}
          style={{ ...styles.btnSubmit, opacity: submitting || isTimeUp ? 0.6 : 1 }}
        >
          {submitting ? tr.submittingBtn : isTimeUp ? tr.timeUpBtn : tr.submitBtn}
        </button>
      </div>

      {/* CSS Keyframe animation cho timer pulse (inject thẳng vào DOM) */}
      <style>{`
        @keyframes timerPulse {
          0%   { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.35); }
          70%  { box-shadow: 0 0 0 10px rgba(220, 38, 38, 0); }
          100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
        }
      `}</style>
    </div>
  )
}

const styles = null  // styles are now computed inside the component via getStyles(darkMode)

function getStyles(dark) {
  return {
    timerBox: {
      border: '2px solid #16a34a', borderRadius: 14,
      padding: '22px', textAlign: 'center', marginBottom: 24,
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    },
    questionCard: {
      background: dark ? '#1e293b' : '#fff',
      border: dark ? '1px solid #334155' : '1px solid #e2e8f0',
      borderRadius: 10,
      padding: '20px 22px', marginBottom: 18,
      boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
      color: dark ? '#e2e8f0' : 'inherit',
    },
    optionBtn: {
      padding: '10px 14px', borderRadius: 7,
      display: 'flex', alignItems: 'center', fontSize: 15,
      transition: 'background 0.15s', userSelect: 'none',
      color: dark ? '#e2e8f0' : 'inherit',
    },
    btnSubmit: {
      padding: '13px 48px', fontSize: 17, fontWeight: 'bold',
      background: '#16a34a', color: '#fff', border: 'none',
      borderRadius: 8, cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
    },
  }
}
