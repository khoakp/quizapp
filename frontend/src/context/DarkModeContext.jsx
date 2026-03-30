// =====================================================
// frontend/src/context/DarkModeContext.jsx — Dark Mode
// =====================================================
// Cung cấp:
//   DarkModeProvider — bọc toàn bộ app, quản lý state darkMode
//   useDarkMode()    — hook để bất kỳ component nào đọc { darkMode, toggle }
//   DarkModeToggle   — nút ☀️/🌙 cố định góc trên-phải màn hình
// =====================================================

import { createContext, useContext, useState, useEffect } from 'react'
import { featuresConfig } from '../config/appToggles'

const DarkModeContext = createContext({ darkMode: false, toggle: () => {} })

export function DarkModeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('quiz_dark_mode') === 'true' }
    catch { return false }
  })

  // Đồng bộ preference vào localStorage và cập nhật màu nền body
  useEffect(() => {
    localStorage.setItem('quiz_dark_mode', String(darkMode))
    document.body.style.background = darkMode ? '#0f172a' : '#f1f5f9'
  }, [darkMode])

  return (
    <DarkModeContext.Provider value={{ darkMode, toggle: () => setDarkMode(p => !p) }}>
      {children}
    </DarkModeContext.Provider>
  )
}

export function useDarkMode() {
  return useContext(DarkModeContext)
}

// Nút toggle cố định góc trên-phải, hiển thị trên mọi màn hình
// Chỉ render khi enableDarkMode = true trong appToggles.js
export function DarkModeToggle() {
  const { darkMode, toggle } = useDarkMode()

  if (!featuresConfig.enableDarkMode) return null

  return (
    <button
      onClick={toggle}
      title={darkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
      style={{
        position: 'fixed', top: 14, right: 16, zIndex: 9999,
        background: darkMode ? '#f1f5f9' : '#1e293b',
        color: darkMode ? '#1e293b' : '#f1f5f9',
        border: 'none', borderRadius: 20,
        padding: '6px 13px', cursor: 'pointer',
        fontSize: 18, lineHeight: 1,
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
      }}
    >
      {darkMode ? '☀️' : '🌙'}
    </button>
  )
}
