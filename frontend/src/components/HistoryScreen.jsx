// =====================================================
// frontend/src/components/HistoryScreen.jsx
// =====================================================
// Hiển thị lịch sử làm bài lưu trong localStorage.
// Mỗi lượt làm bài được tự động lưu khi nộp bài.
// =====================================================

import { useState } from 'react'
import { useDarkMode } from '../context/DarkModeContext'
import { useLanguage } from '../context/LanguageContext'

const STORAGE_KEY = 'quiz_history'

export default function HistoryScreen() {

  const { darkMode } = useDarkMode()
  const { tr } = useLanguage()
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [] }
    catch { return [] }
  })

  function handleClear() {
    if (!confirm(tr.historyClearConfirm)) return
    localStorage.removeItem(STORAGE_KEY)
    setHistory([])
  }

  const styles = getStyles(darkMode)

  return (
    <div style={styles.wrap}>
      <div style={styles.headerRow}>
        <h2 style={styles.title}>{tr.historyTitle}</h2>
        {history.length > 0 && (
          <button onClick={handleClear} style={styles.clearBtn}>{tr.historyClear}</button>
        )}
      </div>

      {history.length === 0 ? (
        <p style={styles.empty}>{tr.historyEmpty}</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>{tr.historyColNo}</th>
              <th style={styles.th}>{tr.historyColDate}</th>
              <th style={styles.th}>{tr.historyColScore}</th>
              <th style={styles.th}>{tr.historyColPoints}</th>
            </tr>
          </thead>
          <tbody>
            {/* Hiển thị mới nhất trước */}
            {[...history].reverse().map((entry, i) => (
              <tr key={i} style={i % 2 === 0 ? styles.rowEven : {}}>
                <td style={styles.td}>{history.length - i}</td>
                <td style={styles.td}>{new Date(entry.date).toLocaleString(tr.dateLocale)}</td>
                <td style={styles.td}>{entry.correct_count}/{entry.total_questions}</td>
                <td style={{ ...styles.td, fontWeight: 'bold', color: entry.score >= 5 ? '#16a34a' : '#dc2626' }}>
                  {entry.score}/10
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

const styles = null  // styles are now computed inside the component via getStyles(darkMode)

function getStyles(dark) {
  return {
    wrap:      { maxWidth: 700, margin: '32px auto', fontFamily: 'sans-serif', padding: '0 16px' },
    headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    title:     { margin: 0, color: dark ? '#f1f5f9' : '#1e3a5f' },
    empty:     { color: dark ? '#64748b' : '#888', textAlign: 'center', marginTop: 40 },
    clearBtn:  { background: dark ? '#450a0a' : '#fee2e2', color: dark ? '#fca5a5' : '#dc2626', border: dark ? '1px solid #991b1b' : '1px solid #fca5a5', borderRadius: 6, padding: '6px 14px', cursor: 'pointer', fontWeight: 'bold' },
    table:     { width: '100%', borderCollapse: 'collapse' },
    th:        { background: dark ? '#1e293b' : '#f1f5f9', padding: '10px 14px', textAlign: 'left', borderBottom: dark ? '2px solid #334155' : '2px solid #e2e8f0', fontSize: 14, color: dark ? '#e2e8f0' : 'inherit' },
    td:        { padding: '10px 14px', borderBottom: dark ? '1px solid #334155' : '1px solid #e2e8f0', fontSize: 14, color: dark ? '#e2e8f0' : 'inherit' },
    rowEven:   { background: dark ? '#1e293b' : '#f8fafc' },
  }
}
