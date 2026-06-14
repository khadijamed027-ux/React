const theme = {
  // ── ألوان السايدبار ───────────────────────────────────────
  sidebarBg:     '#1B5E20',   // لون خلفية السايدبار
  sidebarActive: '#ffffff',   // لون العنصر النشط
  sidebarText:   '#bbf7d0',   // لون النص

  // ── ألوان صفحة Login ─────────────────────────────────────
  loginBgFrom:   '#0d3b1e',   // بداية التدرج
  loginBgTo:     '#1a5c32',   // نهاية التدرج
  loginCard:     'rgba(255,255,255,0.1)', // لون الكارد

  // ── ألوان Dashboard ──────────────────────────────────────
  dashboardBg:   '#f9fafb',   // خلفية الصفحة
  primary:       '#1B5E20',   // اللون الأساسي
  gold:          '#F9A825',   // اللون الذهبي

  // ── خلفية Login — اختر واحدة فقط ────────────────────────
  // 'gradient'  → تدرج لوني
  // 'image'     → صورة من مجلد public
  // 'pattern'   → نقش إسلامي
  loginBgType:   'gradient',
  loginBgImage:  '/backgrounds/mosque.jpg', // إذا اخترت 'image'
}

export default theme