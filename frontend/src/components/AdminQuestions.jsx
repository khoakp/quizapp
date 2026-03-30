// =====================================================
// frontend/src/components/AdminQuestions.jsx
// =====================================================
// Quản lý câu hỏi quiz: Xem / Thêm / Sửa / Xóa
// Chỉ admin mới thấy component này
// =====================================================

import { useState, useEffect } from 'react'

const API_BASE = 'http://localhost:8000'

// Trạng thái form rỗng
const EMPTY_FORM = { question: '', options: ['', '', '', ''], correct_answer: '', explanation: '' }

// Props:
//   getHeaders() — hàm trả về headers với Authorization token
export default function AdminQuestions({ getHeaders }) {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading]     = useState(true)

  // form: dữ liệu đang nhập (thêm mới hoặc sửa)
  const [form, setForm]           = useState(EMPTY_FORM)
  // editingId: null = đang thêm mới, number = đang sửa câu hỏi có id đó
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm]   = useState(false)
  const [saving, setSaving]       = useState(false)
  const [msg, setMsg]             = useState('')  // Thông báo thành công/lỗi

  // --------------------------------------------------
  // Load danh sách câu hỏi (full data, chỉ admin mới có)
  // --------------------------------------------------
  useEffect(() => { loadQuestions() }, [])

  async function loadQuestions() {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/admin/questions`, { headers: getHeaders() })
      if (!res.ok) throw new Error()
      setQuestions(await res.json())
    } catch {
      setMsg('❌ Lỗi khi tải câu hỏi.')
    } finally {
      setLoading(false)
    }
  }

  // --------------------------------------------------
  // Mở form THÊM MỚI
  // --------------------------------------------------
  function openAddForm() {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(true)
    setMsg('')
  }

  // --------------------------------------------------
  // Mở form SỬA câu hỏi
  // --------------------------------------------------
  function openEditForm(q) {
    setForm({
      question: q.question,
      // Đảm bảo luôn có đúng 4 ô option (fill '' nếu thiếu)
      options: [...q.options, '', '', '', ''].slice(0, 4),
      correct_answer: q.correct_answer,
      explanation: q.explanation || '',
    })
    setEditingId(q.id)
    setShowForm(true)
    setMsg('')
  }

  // --------------------------------------------------
  // Cập nhật giá trị 1 ô trong mảng options
  // --------------------------------------------------
  function setOption(index, value) {
    setForm(prev => {
      const opts = [...prev.options]
      opts[index] = value
      // Nếu đáp án đúng vừa bị sửa → reset correct_answer
      return { ...prev, options: opts, correct_answer: prev.correct_answer === prev.options[index] ? '' : prev.correct_answer }
    })
  }

  // --------------------------------------------------
  // LƯU (thêm mới hoặc cập nhật)
  // --------------------------------------------------
  async function handleSave(e) {
    e.preventDefault()
    const cleanOptions = form.options.filter(o => o.trim() !== '')
    if (cleanOptions.length < 2) { setMsg('❌ Cần ít nhất 2 lựa chọn.'); return }
    if (!form.correct_answer) { setMsg('❌ Chưa chọn đáp án đúng.'); return }
    if (!cleanOptions.includes(form.correct_answer)) { setMsg('❌ Đáp án đúng phải là một trong các lựa chọn.'); return }

    setSaving(true)
    setMsg('')
    try {
      const body = { ...form, options: cleanOptions }
      const url  = editingId ? `${API_BASE}/admin/questions/${editingId}` : `${API_BASE}/admin/questions`
      const method = editingId ? 'PUT' : 'POST'

      const res = await fetch(url, { method, headers: getHeaders(), body: JSON.stringify(body) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Lỗi lưu câu hỏi.')

      setMsg(editingId ? '✅ Đã cập nhật câu hỏi.' : '✅ Đã thêm câu hỏi mới.')
      setShowForm(false)
      loadQuestions()
    } catch (err) {
      setMsg(`❌ ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  // --------------------------------------------------
  // XÓA câu hỏi
  // --------------------------------------------------
  async function handleDelete(id, questionText) {
    if (!confirm(`Xóa câu hỏi: "${questionText.slice(0, 50)}..."?`)) return
    try {
      const res = await fetch(`${API_BASE}/admin/questions/${id}`, { method: 'DELETE', headers: getHeaders() })
      if (!res.ok) throw new Error()
      setMsg(`✅ Đã xóa câu hỏi ID ${id}.`)
      loadQuestions()
    } catch {
      setMsg('❌ Lỗi khi xóa câu hỏi.')
    }
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------
  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={{ margin: 0 }}>📚 Quản Lý Câu Hỏi Quiz</h2>
        <button onClick={openAddForm} style={styles.btnAdd}>➕ Thêm Câu Hỏi</button>
      </div>

      {/* Thông báo */}
      {msg && <div style={{ ...styles.msgBox, background: msg.startsWith('✅') ? '#dcfce7' : '#fee2e2', borderColor: msg.startsWith('✅') ? '#86efac' : '#fca5a5' }}>{msg}</div>}

      {/* ── FORM THÊM / SỬA ── */}
      {showForm && (
        <form onSubmit={handleSave} style={styles.formCard}>
          <h3 style={{ margin: '0 0 16px' }}>{editingId ? `✏️ Sửa Câu Hỏi #${editingId}` : '➕ Thêm Câu Hỏi Mới'}</h3>

          <label style={styles.label}>Nội dung câu hỏi *</label>
          <textarea
            style={{ ...styles.input, height: 72, resize: 'vertical' }}
            value={form.question}
            onChange={e => setForm(p => ({ ...p, question: e.target.value }))}
            placeholder="Nhập câu hỏi..."
            required
          />

          <label style={styles.label}>Các lựa chọn (tối thiểu 2) *</label>
          {form.options.map((opt, i) => (
            <input
              key={i}
              style={{ ...styles.input, marginBottom: 8 }}
              value={opt}
              onChange={e => setOption(i, e.target.value)}
              placeholder={`Lựa chọn ${i + 1}${i < 2 ? ' (bắt buộc)' : ' (tuỳ chọn)'}`}
              required={i < 2}
            />
          ))}

          <label style={styles.label}>Đáp án đúng *</label>
          <select
            style={styles.input}
            value={form.correct_answer}
            onChange={e => setForm(p => ({ ...p, correct_answer: e.target.value }))}
            required
          >
            <option value="">-- Chọn đáp án đúng --</option>
            {form.options.filter(o => o.trim() !== '').map((opt, i) => (
              <option key={i} value={opt}>{opt}</option>
            ))}
          </select>

          <label style={styles.label}>Giải thích (tuỳ chọn)</label>
          <textarea
            style={{ ...styles.input, height: 60, resize: 'vertical' }}
            value={form.explanation}
            onChange={e => setForm(p => ({ ...p, explanation: e.target.value }))}
            placeholder="Giải thích tại sao đáp án này đúng..."
          />

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="submit" disabled={saving} style={styles.btnSave}>
              {saving ? '⏳ Đang lưu...' : (editingId ? '💾 Cập Nhật' : '➕ Thêm Mới')}
            </button>
            <button type="button" onClick={() => setShowForm(false)} style={styles.btnCancel}>Huỷ</button>
          </div>
        </form>
      )}

      {/* ── DANH SÁCH CÂU HỎI ── */}
      {loading ? (
        <p style={{ color: '#888' }}>⏳ Đang tải...</p>
      ) : questions.length === 0 ? (
        <p style={{ color: '#888' }}>Chưa có câu hỏi nào. Nhấn "Thêm Câu Hỏi" để bắt đầu.</p>
      ) : (
        questions.map(q => (
          <div key={q.id} style={styles.questionCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 'bold', margin: '0 0 8px', fontSize: 15 }}>
                  #{q.id} — {q.question}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                  {q.options.map(opt => (
                    <span key={opt} style={{
                      padding: '3px 10px', borderRadius: 20, fontSize: 13,
                      background: opt === q.correct_answer ? '#dcfce7' : '#f1f5f9',
                      border: opt === q.correct_answer ? '1px solid #86efac' : '1px solid #e2e8f0',
                      fontWeight: opt === q.correct_answer ? 'bold' : 'normal',
                      color: opt === q.correct_answer ? '#166534' : '#374151',
                    }}>
                      {opt === q.correct_answer ? '✓ ' : ''}{opt}
                    </span>
                  ))}
                </div>
                {q.explanation && (
                  <p style={{ margin: 0, fontSize: 13, color: '#92400e', background: '#fef3c7', padding: '6px 10px', borderRadius: 6 }}>
                    💡 {q.explanation}
                  </p>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                <button onClick={() => openEditForm(q)} style={styles.btnEdit}>✏️ Sửa</button>
                <button onClick={() => handleDelete(q.id, q.question)} style={styles.btnDelete}>🗑️ Xóa</button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

const styles = {
  pageHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 20,
  },
  msgBox: {
    padding: '12px 16px', borderRadius: 8, border: '1px solid',
    marginBottom: 16, fontSize: 14,
  },
  formCard: {
    background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12,
    padding: '24px', marginBottom: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  label: { display: 'block', fontWeight: '600', marginBottom: 6, color: '#374151', fontSize: 14, marginTop: 12 },
  input: {
    width: '100%', padding: '9px 12px', borderRadius: 7, fontSize: 14,
    border: '1.5px solid #d1d5db', boxSizing: 'border-box', outline: 'none', marginBottom: 4,
  },
  questionCard: {
    background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10,
    padding: '18px 20px', marginBottom: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  btnAdd: {
    padding: '9px 20px', background: '#16a34a', color: '#fff',
    border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 14,
  },
  btnSave: {
    padding: '9px 24px', background: '#2563eb', color: '#fff',
    border: 'none', borderRadius: 7, cursor: 'pointer', fontWeight: 'bold', fontSize: 14,
  },
  btnCancel: {
    padding: '9px 20px', background: '#f1f5f9', color: '#374151',
    border: '1px solid #d1d5db', borderRadius: 7, cursor: 'pointer', fontSize: 14,
  },
  btnEdit: {
    padding: '6px 14px', background: '#f59e0b', color: '#fff',
    border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13,
  },
  btnDelete: {
    padding: '6px 14px', background: '#ef4444', color: '#fff',
    border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13,
  },
}
