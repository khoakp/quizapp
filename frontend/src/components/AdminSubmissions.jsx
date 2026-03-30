// =====================================================
// frontend/src/components/AdminSubmissions.jsx
// =====================================================
// Hiển thị tất cả lượt nộp bài cho admin.
// Fetch từ GET /admin/submissions (yêu cầu role=admin).
// =====================================================

import { useState, useEffect } from 'react'

const API_BASE = 'http://localhost:8000'

export default function AdminSubmissions({ getHeaders }) {

  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading]         = useState(true)

  useEffect(() => { loadSubmissions() }, [])

  async function loadSubmissions() {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/admin/submissions`, { headers: getHeaders() })
      if (!res.ok) throw new Error()
      setSubmissions(await res.json())
    } catch {
      alert('Không tải được dữ liệu nộp bài.')
    } finally {
      setLoading(false)
    }
  }

  // Thống kê nhanh
  const total  = submissions.length
  const passed = submissions.filter(s => s.score >= 5).length
  const avg    = total ? (submissions.reduce((s, x) => s + x.score, 0) / total).toFixed(1) : '—'

  if (loading) return <div style={{ textAlign: 'center', marginTop: 40 }}>⏳ Đang tải...</div>

  return (
    <div style={styles.wrap}>
      <h2 style={styles.title}>📊 Kết quả nộp bài</h2>

      {/* Thống kê tổng quan */}
      <div style={styles.statsRow}>
        <div style={styles.statBox}>
          <div style={styles.statNum}>{total}</div>
          <div style={styles.statLabel}>Tổng lượt nộp</div>
        </div>
        <div style={styles.statBox}>
          <div style={{ ...styles.statNum, color: '#16a34a' }}>{passed}</div>
          <div style={styles.statLabel}>Đạt (≥ 5 điểm)</div>
        </div>
        <div style={styles.statBox}>
          <div style={{ ...styles.statNum, color: '#2563eb' }}>{avg}</div>
          <div style={styles.statLabel}>Điểm trung bình</div>
        </div>
      </div>

      {total === 0 ? (
        <p style={styles.empty}>Chưa có ai nộp bài.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>#</th>
              <th style={styles.th}>Tên đăng nhập</th>
              <th style={styles.th}>Họ tên</th>
              <th style={styles.th}>Đúng / Tổng</th>
              <th style={styles.th}>Điểm</th>
              <th style={styles.th}>Thời gian nộp</th>
            </tr>
          </thead>
          <tbody>
            {/* Hiển thị mới nhất trước */}
            {[...submissions].reverse().map((s, i) => (
              <tr key={i} style={i % 2 === 0 ? styles.rowEven : {}}>
                <td style={styles.td}>{total - i}</td>
                <td style={styles.td}>{s.username}</td>
                <td style={styles.td}>{s.full_name}</td>
                <td style={styles.td}>{s.correct_count}/{s.total_questions}</td>
                <td style={{ ...styles.td, fontWeight: 'bold', color: s.score >= 5 ? '#16a34a' : '#dc2626' }}>
                  {s.score}/10
                </td>
                <td style={{ ...styles.td, color: '#6b7280', fontSize: 13 }}>
                  {new Date(s.submitted_at).toLocaleString('vi-VN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

const styles = {
  wrap:      { maxWidth: 900, margin: '32px auto', fontFamily: 'sans-serif', padding: '0 16px' },
  title:     { color: '#1e3a5f', marginBottom: 20 },
  empty:     { color: '#888', textAlign: 'center', marginTop: 40 },
  statsRow:  { display: 'flex', gap: 16, marginBottom: 24 },
  statBox:   { flex: 1, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 16, textAlign: 'center' },
  statNum:   { fontSize: 32, fontWeight: 'bold', color: '#1e3a5f' },
  statLabel: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  table:     { width: '100%', borderCollapse: 'collapse' },
  th:        { background: '#f1f5f9', padding: '10px 14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', fontSize: 14 },
  td:        { padding: '10px 14px', borderBottom: '1px solid #e2e8f0', fontSize: 14 },
  rowEven:   { background: '#f8fafc' },
}
