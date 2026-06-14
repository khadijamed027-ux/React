import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import theme from '../config/theme'

const MODE_SIMULATION = false

export default function Login() {
  const [phone, setPhone]     = useState('')
  const [otp, setOtp]         = useState(['', '', '', '', '', ''])
  const [step, setStep]       = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const navigate              = useNavigate()

  async function handleSendOTP(e) {
    e.preventDefault()
    if (phone.length < 8) { setError('أدخل رقم هاتف صحيح'); return }
    setLoading(true); setError('')

    try {
      const res = await api.post('/api/auth/otp/demander/', {
        telephone: phone
      })

      // 1. Ajoutez ce log pour inspecter la réponse exacte dans la console du navigateur (F12)
      console.log("Réponse complète du serveur :", res.data)

      // 2. Sécurisez l'alerte pour afficher le code peu importe son nom (otp_dev ou otp)
      const codeOtp = res.data.otp_dev || res.data.otp || JSON.stringify(res.data);
      alert("OTP : " + codeOtp)

      setStep(2)
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'رقم غير موجود'
      )
    } finally {
      setLoading(false)
    }
  }
  async function handleVerifyOTP(e) {
    e.preventDefault()
    const code = [...otp].reverse().join('')
    if (code.length < 6) { setError('أدخل الرمز المكون من 6 أرقام'); return }
    setLoading(true); setError('')

    try {
      // ✅ URL الصحيح
      const res  = await api.post('/api/auth/otp/verifier/', {
        telephone: phone,
        code_otp:  code,   // ✅ Django يستخدم code_otp
      })
      const data = res.data

      const role = data.user?.role

      // ✅ حفظ الـ tokens
      localStorage.setItem('access_token',  data.tokens.access)
      localStorage.setItem('refresh_token', data.tokens.refresh)
      localStorage.setItem('user_role',     role)
      localStorage.setItem('user_nom',
          data.user?.nom_complet || data.user?.nom || '')
      localStorage.setItem('user_id',       data.user?.id || '')

      if (role === 'GERANT') {
        navigate('/')
      } else {
        setError('هذه اللوحة مخصصة للمدير فقط')
        localStorage.clear()
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'رمز خاطئ'
      )
    } finally {
      setLoading(false)
    }
  }
  function handleOtpChange(value, index) {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    if (value && index < 5) document.getElementById(`otp-${index+1}`)?.focus()
  }

  function handleOtpKeyDown(e, index) {
    if (e.key === 'Backspace' && !otp[index] && index > 0)
      document.getElementById(`otp-${index-1}`)?.focus()
  }

  // ── خلفية الصفحة حسب theme ───────────────────────────────
  const bgStyle = theme.loginBgType === 'image'
    ? {
        backgroundImage:    `url(${theme.loginBgImage})`,
        backgroundSize:     'cover',
        backgroundPosition: 'center',
      }
    : {
        background: `linear-gradient(135deg, ${theme.loginBgFrom} 0%, ${theme.loginBgTo} 100%)`,
      }

  return (
    <div className="min-h-screen flex items-center justify-center relative" style={bgStyle}>

      {/* طبقة شفافة فوق الصورة */}
      {theme.loginBgType === 'image' && (
        <div className="absolute inset-0"
          style={{ background: 'rgba(0,0,0,0.5)' }}
        />
      )}

      {/* نقش إسلامي */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      {/* المسجد في الأسفل */}
      <div className="absolute bottom-0 left-0 right-0 h-24 opacity-20"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 96'%3E%3Cpath fill='%23ffffff' d='M0,64 L80,64 L80,32 L100,16 L120,32 L120,64 L280,64 L280,48 L300,28 L320,8 L340,28 L360,48 L360,64 L520,64 L520,48 L540,28 L560,8 L580,28 L600,48 L600,64 L760,64 L760,32 L780,16 L800,32 L800,64 L960,64 L960,48 L980,28 L1000,8 L1020,28 L1040,48 L1040,64 L1200,64 L1200,32 L1220,16 L1240,32 L1240,64 L1440,64 L1440,96 L0,96 Z'/%3E%3C/svg%3E")`,
          backgroundRepeat:   'no-repeat',
          backgroundPosition: 'bottom',
          backgroundSize:     'cover',
        }}
      />

      {/* المحتوى */}
      <div className="relative z-10 w-full max-w-sm mx-4">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4"
            style={{ background: `linear-gradient(135deg, ${theme.gold}, #f0d080)` }}
          >
            <img src="/icons/logo.png" alt="logo" className="w-12 h-12 object-contain"
              onError={e => { e.target.outerHTML = '<span style="font-size:2.5rem">📖</span>' }}
            />
          </div>
          <h1 className="text-white text-4xl font-bold mb-2"
            style={{ fontFamily: 'serif' }}
          >
            المحظرة
          </h1>
          <p style={{ color: theme.gold }} className="text-sm">
            نظام إدارة المحظرة الإسلامية
          </p>
        </div>

        {/* الكارد */}
        <div className="rounded-2xl p-8 shadow-2xl border border-white border-opacity-20"
          style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)' }}
        >
          {step === 1 ? (
            <form onSubmit={handleSendOTP}>
              <p className="text-white text-center mb-6 text-sm opacity-80">
                أدخل رقم هاتفك للدخول إلى النظام
              </p>
              <div className="mb-6">
                <label className="block text-green-200 text-sm mb-2 text-right">
                  رقم الهاتف
                </label>
                <div className="flex items-center rounded-xl overflow-hidden border border-white border-opacity-20"
                  style={{ background: 'rgba(255,255,255,0.15)' }}
                >
                  <span className="px-3 py-3 text-green-300 text-sm border-l border-white border-opacity-20"
                    style={{ background: 'rgba(255,255,255,0.1)' }}
                  >
                    +222
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g,'').slice(0,8))}
                    placeholder="XXXXXXXX"
                    className="flex-1 bg-transparent px-3 py-3 outline-none text-right"
                    style={{ color: '#ffffff', caretColor: theme.gold }}
                    dir="ltr"
                    autoFocus
                  />
                </div>
              </div>
              {error && <p className="text-red-300 text-sm text-center mb-4">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl font-bold transition-all"
                style={{
                  background: loading ? '#666' : `linear-gradient(135deg, ${theme.gold}, #f0d080)`,
                  color: theme.sidebarBg,
                }}
              >
                {loading ? '...' : 'تسجيل الدخول'}
              </button>
            </form>

          ) : (
            <form onSubmit={handleVerifyOTP}>
              <p className="text-white text-center mb-2 font-bold">التحقق من الرمز</p>
              <p className="text-green-300 text-center text-sm mb-6 opacity-80">
                تم إرسال رمز إلى +222{phone}
              </p>
              <div className="flex justify-center gap-2 mb-6 flex-row-reverse">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(e.target.value, i)}
                    onKeyDown={e => handleOtpKeyDown(e, i)}
                    className="w-10 h-12 text-center font-bold text-xl rounded-xl outline-none border-2 transition-all"
                    style={{
                      background:  'rgba(255,255,255,0.15)',
                      borderColor: digit ? theme.gold : 'rgba(255,255,255,0.2)',
                      color:       '#ffffff',
                    }}
                  />
                ))}
              </div>
              {error && <p className="text-red-300 text-sm text-center mb-4">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl font-bold transition-all"
                style={{
                  background: loading ? '#666' : `linear-gradient(135deg, ${theme.gold}, #f0d080)`,
                  color: theme.sidebarBg,
                }}
              >
                {loading ? '...' : 'تأكيد'}
              </button>
              <button type="button"
                onClick={() => { setStep(1); setError('') }}
                className="w-full mt-3 py-2 text-sm transition-all"
                style={{ color: '#bbf7d0' }}
              >
                تغيير رقم الهاتف
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}