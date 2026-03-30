// =====================================================
// frontend/src/components/ResultScreen.jsx
// =====================================================
// Màn hình kết quả bài thi.
// Feature toggles được áp dụng:
//   enableExplainer     → bật/tắt hộp giải thích
//   enableResultsExport → bật/tắt nút Export JSON
// =====================================================

import { featuresConfig } from '../config/appToggles'
import { useDarkMode } from '../context/DarkModeContext'
import { useLanguage } from '../context/LanguageContext'

// Props:
//   result    — object từ POST /submit: { correct_count, total_questions, score, details[] }
//   questions — mảng câu hỏi gốc (để hiển thị lại text + options)
//   onRetry() — callback khi nhấn "Làm Lại"
export default function ResultScreen({ result, questions, onRetry }) {
  const { darkMode } = useDarkMode()
  const { tr } = useLanguage()
  // =====================================================
  // THỐNG KÊ ĐÚNG / SAI / CHƯA TRẢ LỜI
  // =====================================================
  const correct     = result.details.filter(d => d.is_correct).length
  const incorrect   = result.details.filter(d => !d.is_correct).length
  const unanswered  = result.total_questions - result.details.length
  const total       = result.total_questions
  const pctCorrect  = Math.round((correct   / total) * 100)
  const pctWrong    = Math.round((incorrect / total) * 100)
  const pctBlank    = 100 - pctCorrect - pctWrong
  function handleExportJSON() {
    const exportData = {
      timestamp: new Date().toISOString(),
      score: {
        correct_count: result.correct_count,
        total_questions: result.total_questions,
        score: result.score,
        percentage: ((result.correct_count / result.total_questions) * 100).toFixed(1),
      },
      questions: questions.map(q => {
        const detail = result.details.find(d => d.question_id === q.id)
        return {
          id: q.id,
          question: q.question,
          options: q.options,
          user_selected: detail?.selected_answer || null,
          correct_answer: detail?.correct_answer || null,
          is_correct: detail?.is_correct || false,
          explanation: detail?.explanation || '',
        }
      }),
    }

    // Tạo file JSON và trigger download
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `quiz-result-${Date.now()}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)  // Giải phóng memory
  }

  const styles = getStyles(darkMode)

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------
  return (
    <div>
      <h1 style={styles.title}>{tr.resultTitle}</h1>

      {/* Bảng tổng điểm — luôn hiển thị */}
      <div style={styles.scoreCard}>
        <p style={{ margin: '0 0 8px', fontSize: 18 }}>
          {tr.correctCount(result.correct_count, result.total_questions)}
        </p>
        <p style={{ margin: 0, fontSize: 32, fontWeight: 'bold', color: result.score >= 5 ? '#16a34a' : '#dc2626' }}>
          {tr.scoreLabel(result.score)}
        </p>
        {result.submitted_by && result.submitted_by !== 'anonymous' && (
          <p style={{ margin: '8px 0 0', color: '#64748b', fontSize: 14 }}>
            {tr.submittedBy(result.submitted_by)}
          </p>
        )}
      </div>

      {/* ==========================================================
          THỐNG KÊ ĐÚNG/SAI — chỉ hiển khi enableStats=true
          ========================================================== */}
      {featuresConfig.enableStats && (
        <div style={styles.statsCard}>
          <p style={styles.statsTitle}>{tr.statsTitle}</p>

          {/* Thanh progress bar phân màu */}
          <div style={styles.bar}>
            {pctCorrect > 0  && <div style={{ ...styles.barSeg, background: '#22c55e', width: `${pctCorrect}%` }} title={`Đúng: ${pctCorrect}%`} />}
            {pctWrong   > 0  && <div style={{ ...styles.barSeg, background: '#ef4444', width: `${pctWrong}%`   }} title={`Sai: ${pctWrong}%`} />}
            {pctBlank   > 0  && <div style={{ ...styles.barSeg, background: '#d1d5db', width: `${pctBlank}%`   }} title={`Chưa trả lời: ${pctBlank}%`} />}
          </div>

          {/* Số liệu chi tiết */}
          <div style={styles.statsRow}>
            <div style={styles.statItem}>
              <span style={{ ...styles.dot, background: '#22c55e' }} />
              <span>{tr.statsCorrect}</span>
              <strong style={{ color: '#16a34a' }}>{correct} {tr.statsUnit} ({pctCorrect}%)</strong>
            </div>
            <div style={styles.statItem}>
              <span style={{ ...styles.dot, background: '#ef4444' }} />
              <span>{tr.statsWrong}</span>
              <strong style={{ color: '#dc2626' }}>{incorrect} {tr.statsUnit} ({pctWrong}%)</strong>
            </div>
            {unanswered > 0 && (
              <div style={styles.statItem}>
                <span style={{ ...styles.dot, background: '#d1d5db' }} />
                <span>{tr.statsBlank}</span>
                <strong style={{ color: '#6b7280' }}>{unanswered} {tr.statsUnit} ({pctBlank}%)</strong>
              </div>
            )}
          </div>
        </div>
      )}

      <h2 style={{ marginBottom: 12 }}>{tr.detailTitle}</h2>

      {/* =====================================================
          CHI TIẾT TỪNG CÂU — luôn hiển thị
          ===================================================== */}
      {questions.map(q => {
        const detail = result.details.find(d => d.question_id === q.id)
        const isCorrect = detail?.is_correct

        return (
          <div
            key={q.id}
            style={{
              ...styles.questionCard,
              background: isCorrect
                ? (darkMode ? '#14532d' : '#dcfce7')
                : (darkMode ? '#7f1d1d' : '#fee2e2'),
              borderColor: isCorrect
                ? (darkMode ? '#166534' : '#86efac')
                : (darkMode ? '#991b1b' : '#fca5a5'),
            }}
          >
            <p style={{ fontWeight: 'bold', margin: '0 0 10px', fontSize: 15 }}>
              {isCorrect ? '✅' : '❌'} {tr.questionLabel ? tr.questionLabel(q.id) : `Câu ${q.id}:`} {q.question}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {q.options.map(option => {
                const isSelected = detail?.selected_answer === option
                const isCorrectOpt = detail?.correct_answer === option

                let optBg = darkMode ? '#1e293b' : '#f9fafb'
                if (isCorrectOpt) optBg = darkMode ? '#14532d' : '#bbf7d0'
                else if (isSelected && !isCorrect) optBg = darkMode ? '#7f1d1d' : '#fecaca'

                return (
                  <div key={option} style={{ ...styles.optionResult, background: optBg }}>
                    {isSelected && '▶ '}{option}
                    {isCorrectOpt && !isSelected && (
                      <span style={{ color: '#16a34a', marginLeft: 8, fontWeight: 'bold' }}>
                        {tr.correctAnswer}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>

            {/* =====================================================
                EXPLANATION BOX — chỉ render khi enableExplainer=true
                VÀ backend có trả về trường explanation
                ===================================================== */}
            {featuresConfig.enableExplainer && detail?.explanation && (
              <div style={styles.explainerBox}>
                <strong>{tr.explainLabel}</strong>
                <p style={{ margin: '6px 0 0' }}>{detail.explanation}</p>
              </div>
            )}
          </div>
        )
      })}

      {/* =====================================================
          NÚT BẤM Ở CUỐI TRANG
          ===================================================== */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, margin: '28px 0 60px' }}>

        {/* Nút Làm Lại - luôn hiển thị */}
        <button onClick={onRetry} style={styles.btnRetry}>
          {tr.retryBtn}
        </button>

        {/* Nút Export JSON — chỉ render khi enableResultsExport=true */}
        {featuresConfig.enableResultsExport && (
          <button onClick={handleExportJSON} style={styles.btnExport}>
            {tr.exportBtn}
          </button>
        )}
      </div>
    </div>
  )
}

const styles = null  // styles are now computed inside the component via getStyles(darkMode)

function getStyles(dark) {
  return {
    title: {
      textAlign: 'center', fontSize: 26, fontWeight: 'bold',
      marginBottom: 20, color: dark ? '#f8fafc' : '#0f172a',
    },
    scoreCard: {
      background: dark ? '#1e293b' : '#fff',
      border: dark ? '1px solid #334155' : '1px solid #e2e8f0',
      borderRadius: 12, padding: '24px', textAlign: 'center', marginBottom: 32,
      boxShadow: '0 1px 6px rgba(0,0,0,0.07)',
      color: dark ? '#e2e8f0' : 'inherit',
    },
    questionCard: {
      background: dark ? '#1e293b' : '#fff',
      border: dark ? '1px solid #334155' : '1px solid #e2e8f0',
      borderRadius: 10, padding: '20px 22px', marginBottom: 18,
      boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
      color: dark ? '#e2e8f0' : 'inherit',
    },
    optionResult: {
      padding: '9px 14px', borderRadius: 7, fontSize: 15,
      display: 'flex', alignItems: 'center',
      color: dark ? '#e2e8f0' : 'inherit',
    },
    explainerBox: {
      marginTop: 14, padding: '12px 14px',
      background: dark ? '#292119' : '#fef3c7',
      border: dark ? '1px solid #78350f' : '1px solid #fcd34d',
      borderRadius: 7, fontSize: 14, lineHeight: 1.6,
      color: dark ? '#fbbf24' : '#92400e',
    },
    statsCard: {
      background: dark ? '#1e293b' : '#fff',
      border: dark ? '1px solid #334155' : '1px solid #e2e8f0',
      borderRadius: 12, padding: '20px 24px', marginBottom: 28,
      boxShadow: '0 1px 6px rgba(0,0,0,0.07)',
      color: dark ? '#e2e8f0' : 'inherit',
    },
    statsTitle: { margin: '0 0 14px', fontWeight: 'bold', fontSize: 16, color: dark ? '#f1f5f9' : '#0f172a' },
    bar: {
      display: 'flex', height: 16, borderRadius: 8, overflow: 'hidden',
      background: dark ? '#0f172a' : '#f1f5f9', marginBottom: 16,
    },
    barSeg:   { transition: 'width 0.4s ease' },
    statsRow: { display: 'flex', gap: 20, flexWrap: 'wrap' },
    statItem: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 },
    dot:      { display: 'inline-block', width: 12, height: 12, borderRadius: '50%', flexShrink: 0 },
    btnRetry: {
      padding: '11px 32px', fontSize: 15, fontWeight: 'bold',
      background: '#2563eb', color: '#fff', border: 'none',
      borderRadius: 8, cursor: 'pointer',
    },
    btnExport: {
      padding: '11px 32px', fontSize: 15, fontWeight: 'bold',
      background: '#7c3aed', color: '#fff', border: 'none',
      borderRadius: 8, cursor: 'pointer',
    },
  }
}
