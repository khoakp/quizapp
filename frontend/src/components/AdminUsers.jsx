// =====================================================
// frontend/src/components/AdminUsers.jsx
// =====================================================
// Quản lý tài khoản: Xem / Thêm / Sửa / Xóa
// Chỉ admin mới thấy component này
// =====================================================

import { useState, useEffect } from 'react'

const API_BASE = 'http://localhost:8000'

const EMPTY_FORM = { username: '', password: '', full_name: '', role: 'student' }

// Props:
//   getHeaders()  — hàm trả về headers với Authorization token
//   currentUser   — object user đang đăng nhập (để không tự xóa mình)
export default function AdminUsers({ getHeaders, currentUser }) {
  const [users, setUsers]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [form, setForm]           = useState(EMPTY_FORM)
  // editingId: null = thêm mới, number = đang sửa
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm]   = useState(false)
  const [saving, setSaving]       = useState(false)
  const [msg, setMsg]             = useState('')

  // --------------------------------------------------
  // Load danh sách users
  // --------------------------------------------------
  useEffect(() => { loadUsers() }, [])

  async function loadUsers() {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/users`, { headers: getHeaders() })
      if (!res.ok) throw new Error()
      setUsers(await res.json())
    } catch {
      setMsg('❌ Lỗi khi tải danh sách tài khoản.')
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
  // Mở form SỬA user
  // --------------------------------------------------
  function openEditForm(u) {
    setForm({
      username: u.username,   // Hiển thị để biết đang sửa ai, nhưng readonly
      password: '',           // Để trống (không lộ mật khẩu cũ)
      full_name: u.full_name,
      role: u.role,
    })
    setEditingId(u.id)
    setShowForm(true)
    setMsg('')
  }

  // --------------------------------------------------
  // LƯU (thêm mới hoặc cập nhật)
  // --------------------------------------------------
  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setMsg('')
    try {
      let res, data

      if (editingId) {
        // UPDATE: chỉ gửi các trường thay đổi
        const body = { full_name: form.full_name, role: form.role }
        if (form.password) body.password = form.password  // Chỉ gửi nếu người dùng điền password mới

        res = await fetch(`${API_BASE}/admin/users/${editingId}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(body),
        })
      } else {
        // CREATE: gửi đủ thông tin
        res = await fetch(`${API_BASE}/admin/users`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(form),
        })
      }

      data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Lỗi lưu tài khoản.')

      setMsg(editingId ? `✅ Đã cập nhật tài khoản "${data.username}".` : `✅ Đã tạo tài khoản "${data.username}".`)
      setShowForm(false)
      loadUsers()
    } catch (err) {
      setMsg(`❌ ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  // --------------------------------------------------
  // XÓA user
  // --------------------------------------------------
  async function handleDelete(id, username) {
    if (!confirm(`Xóa tài khoản "${username}"? Hành động này không thể hoàn tác.`)) return
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}`, { method: 'DELETE', headers: getHeaders() })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Lỗi khi xóa.')
      setMsg(`✅ ${data.message}`)
      loadUsers()
    } catch (err) {
      setMsg(`❌ ${err.message}`)
    }
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------
  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={{ margin: 0 }}>👥 Quản Lý Tài Khoản</h2>
        <button onClick={openAddForm} style={styles.btnAdd}>➕ Thêm Tài Khoản</button>
      </div>

      {/* Thông báo */}
      {msg && <div style={{ ...styles.msgBox, background: msg.startsWith('✅') ? '#dcfce7' : '#fee2e2', borderColor: msg.startsWith('✅') ? '#86efac' : '#fca5a5' }}>{msg}</div>}

      {/* ── FORM THÊM / SỬA ── */}
      {showForm && (
        <form onSubmit={handleSave} style={styles.formCard}>
          <h3 style={{ margin: '0 0 16px' }}>{editingId ? `✏️ Sửa Tài Khoản: ${form.username}` : '➕ Thêm Tài Khoản Mới'}</h3>

          {/* Username — chỉ hiển thị khi thêm mới (readonly khi sửa) */}
          <label style={styles.label}>Username *</label>
          <input
            style={{ ...styles.input, background: editingId ? '#f8fafc' : '#fff', color: editingId ? '#94a3b8' : '#111' }}
            type="text"
            value={form.username}
            onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
            placeholder="Tên đăng nhập (không dấu, không khoảng trắng)"
            required={!editingId}
            readOnly={!!editingId}
          />

          <label style={styles.label}>{editingId ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu *'}</label>
          <input
            style={styles.input}
            type="password"
            value={form.password}
            onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
            placeholder={editingId ? 'Nhập mật khẩu mới (để trống = giữ nguyên)' : 'Nhập mật khẩu'}
            required={!editingId}
          />

          <label style={styles.label}>Họ tên đầy đủ *</label>
          <input
            style={styles.input}
            type="text"
            value={form.full_name}
            onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))}
            placeholder="Nguyễn Văn A"
            required
          />

          <label style={styles.label}>Quyền *</label>
          <select
            style={styles.input}
            value={form.role}
            onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
          >
            <option value="student">student — Sinh Viên</option>
            <option value="admin">admin — Quản Trị Viên</option>
          </select>

          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <button type="submit" disabled={saving} style={styles.btnSave}>
              {saving ? '⏳ Đang lưu...' : (editingId ? '💾 Cập Nhật' : '➕ Tạo Tài Khoản')}
            </button>
            <button type="button" onClick={() => setShowForm(false)} style={styles.btnCancel}>Huỷ</button>
          </div>
        </form>
      )}

      {/* ── BẢNG DANH SÁCH USERS ── */}
      {loading ? (
        <p style={{ color: '#888' }}>⏳ Đang tải...</p>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Username</th>
                <th style={styles.th}>Họ Tên</th>
                <th style={styles.th}>Quyền</th>
                <th style={styles.th}>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={styles.td}>{u.id}</td>
                  <td style={styles.td}>
                    <code style={{ fontSize: 13 }}>{u.username}</code>
                    {u.username === currentUser?.username && (
                      <span style={{ marginLeft: 6, fontSize: 11, color: '#6366f1', fontWeight: 'bold' }}>(bạn)</span>
                    )}
                  </td>
                  <td style={styles.td}>{u.full_name}</td>
                  <td style={styles.td}>
                    <span style={{
                      padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 'bold',
                      background: u.role === 'admin' ? '#ede9fe' : '#dcfce7',
                      color: u.role === 'admin' ? '#7c3aed' : '#166534',
                    }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => openEditForm(u)} style={styles.btnEdit}>✏️ Sửa</button>
                      {/* Không cho tự xóa mình */}
                      {u.username !== currentUser?.username && (
                        <button onClick={() => handleDelete(u.id, u.username)} style={styles.btnDelete}>🗑️ Xóa</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
  tableWrapper: { background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: 13, color: '#475569', borderBottom: '1px solid #e2e8f0' },
  td: { padding: '12px 16px', fontSize: 14, color: '#1e293b' },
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
    padding: '5px 12px', background: '#f59e0b', color: '#fff',
    border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12,
  },
  btnDelete: {
    padding: '5px 12px', background: '#ef4444', color: '#fff',
    border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12,
  },
}
