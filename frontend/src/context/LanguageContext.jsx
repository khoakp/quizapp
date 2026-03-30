// =====================================================
// frontend/src/context/LanguageContext.jsx — Language
// =====================================================
// Cung cấp:
//   LanguageProvider — bọc toàn bộ app, quản lý state lang
//   useLanguage()    — hook trả về { lang, tr, toggle }
//                      tr = object chứa tất cả chuỗi dịch
//   LanguageToggle   — nút VI/EN cố định góc trên-phải màn hình
// =====================================================

import { createContext, useContext, useState } from 'react'
import { featuresConfig } from '../config/appToggles'
import { translations } from '../config/translations'

const LanguageContext = createContext({
  lang: 'vi',
  tr: translations.vi,
  toggle: () => {},
})

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('quiz_lang') || 'vi' }
    catch { return 'vi' }
  })

  function toggle() {
    setLang(prev => {
      const next = prev === 'vi' ? 'en' : 'vi'
      localStorage.setItem('quiz_lang', next)
      return next
    })
  }

  return (
    <LanguageContext.Provider value={{ lang, tr: translations[lang], toggle }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}

// Nút toggle cố định góc trên-phải, cạnh DarkModeToggle
// Chỉ render khi enableLanguage = true trong appToggles.js
export function LanguageToggle() {
  const { lang, toggle } = useLanguage()

  if (!featuresConfig.enableLanguage) return null

  // Đặt cách DarkModeToggle (right: 16) một khoảng để không chồng lên nhau
  const rightOffset = featuresConfig.enableDarkMode ? 72 : 16

  return (
    <button
      onClick={toggle}
      title={lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
      style={{
        position: 'fixed', top: 14, right: rightOffset, zIndex: 9999,
        background: '#2563eb', color: '#fff',
        border: 'none', borderRadius: 20,
        padding: '6px 12px', cursor: 'pointer',
        fontSize: 13, fontWeight: 'bold', lineHeight: 1,
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
      }}
    >
      {lang === 'vi' ? 'EN' : 'VI'}
    </button>
  )
}
