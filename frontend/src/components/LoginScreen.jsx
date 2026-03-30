// =====================================================
// frontend/src/components/LoginScreen.jsx
// =====================================================
// Màn hình đăng nhập — chỉ render khi enableLogin=true
// Được trích xuất từ version02_login/App.jsx
// =====================================================

import { useState } from 'react'
import { useDarkMode } from '../context/DarkModeContext'
import { useLanguage } from '../context/LanguageContext'

const API_BASE = 'http://localhost:8000'

// Props:
//   onLogin(userData) — callback khi đăng nhập thành công
//                       userData = { token, username, role, full_name }
export default function LoginScreen({ onLogin }) {
  const { darkMode } = useDarkMode()
  const { tr } = useLanguage()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()  // Ngăn form HTML reload trang
    setLoading(true)
    setError('')

    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || tr.loginFailed)

      // Gọi callback để App.jsx lưu user vào state
      onLogin(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const styles = getStyles(darkMode)

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={{ textAlign: 'center', margin: '0 0 6px', fontSize: 28 }}>{tr.loginTitle}</h1>
        <p style={{ textAlign: 'center', color: '#64748b', margin: '0 0 28px' }}>
          {tr.loginSubtitle}
        </p>

        {error && (
          <div style={styles.errorBox}>⚠️ {error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>{tr.loginUsername}</label>
          <input
            style={styles.input}
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="admin / student1"
            autoFocus
            required
          />

          <label style={styles.label}>{tr.loginPassword}</label>
          <input
            style={styles.input}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="admin123 / pass123"
            required
          />

          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? tr.loginLoading : tr.loginBtn}
          </button>
        </form>

        <div style={styles.hint}>
          <strong>{tr.loginHintTitle}</strong><br />
          <code>admin</code> / <code>admin123</code> — {tr.loginHintAdmin}<br />
          <code>student1</code> / <code>pass123</code> — {tr.loginHintStudent}
        </div>
      </div>
    </div>
  )
}

const styles = null  // styles are now computed inside the component via getStyles(darkMode)

function getStyles(dark) {
  return {
    page: {
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      minHeight: '100vh', background: dark ? '#0f172a' : '#f1f5f9',
    },
    card: {
      background: dark ? '#1e293b' : '#fff', borderRadius: 14, padding: '40px 36px',
      width: '100%', maxWidth: 400,
      boxShadow: dark ? '0 4px 24px rgba(0,0,0,0.4)' : '0 4px 24px rgba(0,0,0,0.10)',
      color: dark ? '#e2e8f0' : 'inherit',
      border: dark ? '1px solid #334155' : 'none',
    },
    label: { display: 'block', fontWeight: '600', marginBottom: 6, color: dark ? '#cbd5e1' : '#374151', fontSize: 14 },
    input: {
      width: '100%', padding: '10px 12px', borderRadius: 7, fontSize: 15,
      border: dark ? '1.5px solid #334155' : '1.5px solid #d1d5db',
      marginBottom: 16, boxSizing: 'border-box', outline: 'none',
      background: dark ? '#0f172a' : '#fff',
      color: dark ? '#e2e8f0' : 'inherit',
    },
    btn: {
      width: '100%', padding: '12px', fontSize: 16, fontWeight: 'bold',
      background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8,
      cursor: 'pointer', marginTop: 4,
    },
    errorBox: {
      background: dark ? '#450a0a' : '#fee2e2',
      border: dark ? '1px solid #991b1b' : '1px solid #fca5a5',
      color: dark ? '#fca5a5' : '#991b1b',
      borderRadius: 8, padding: '12px 14px', marginBottom: 16, fontSize: 14,
    },
    hint: {
      background: dark ? '#0c1a2e' : '#f0f9ff',
      border: dark ? '1px solid #1e3a5f' : '1px solid #bae6fd',
      borderRadius: 8, padding: '14px', marginTop: 20,
      fontSize: 13, lineHeight: 1.8,
      color: dark ? '#7dd3fc' : '#0c4a6e',
    },
  }
}
