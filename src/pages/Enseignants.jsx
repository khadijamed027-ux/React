import { useState, useEffect } from 'react'
import api from '../api/axios'

export default function Enseignants() {
  const [enseignants, setEnseignants] = useState([])
  const [mahdaras, setMahdaras]       = useState([])
  const [recherche, setRecherche]     = useState('')
  const [loading, setLoading]         = useState(false)
  const [showAjout, setShowAjout]     = useState(false)
  const [showSuppr, setShowSuppr]     = useState(null)

  // champs du formulaire d'ajout
  const [prenom, setPrenom]       = useState('')
  const [nom, setNom]             = useState('')
  const [telephone, setTelephone] = useState('')
  const [mahdaraId, setMahdaraId] = useState('')
  const [msgAjout, setMsgAjout]   = useState('')

  useEffect(() => {
    charger()
    chargerMahdaras()
  }, [])

  async function charger() {
    try {
      const res = await api.get('/api/auth/utilisateurs/')
      const all = Array.isArray(res.data) ? res.data
          : res.data.data || res.data.utilisateurs || []

      const enseignantsDjango = all
        .filter(e => e.role === 'ENSEIGNANT')
        .map(e => ({
          id:        e.id,
          nom:       e.nom_complet,
          telephone: e.telephone,
          nb_eleves: e.nb_eleves || 0,
          mahdara:   e.mahdara || 'غير محددة',
          statut:    e.actif ? 'ACTIF' : 'EN_ATTENTE',
          score:     Number(e.score_test_coran || 0),
        }))
      setEnseignants(enseignantsDjango)
    } catch {}
  }

  async function chargerMahdaras() {
    try {
      const res = await api.get('/api/mahdara/publique/')
      const data = Array.isArray(res.data) ? res.data : (res.data.data || [])
      setMahdaras(data)
    } catch {}
  }

  // ✅ المدير يضيف المعلم مباشرة
  async function ajouterEnseignant() {
    if (!prenom.trim() || !nom.trim() || !telephone.trim()) {
      setMsgAjout('املأ كل الحقول')
      return
    }
    setLoading(true)
    setMsgAjout('')
    try {
      await api.post('/api/auth/ajouter-enseignant/', {
        prenom:     prenom.trim(),
        nom:        nom.trim(),
        telephone:  telephone.trim(),
        mahdara_id: mahdaraId || null,
      })
      // réinitialiser + fermer + recharger
      setPrenom(''); setNom(''); setTelephone(''); setMahdaraId('')
      setShowAjout(false)
      await charger()
    } catch (err) {
      const data = err.response?.data
      setMsgAjout(data?.['رسالة'] || data?.error || 'فشل الإضافة')
    }
    setLoading(false)
  }

  // ✅ حذف معلم
  async function supprimer(id) {
    setLoading(true)
    try {
      await api.delete(`/api/auth/enseignants/${id}/supprimer/`)
      setEnseignants(prev => prev.filter(e => e.id !== id))
    } catch {}
    setShowSuppr(null)
    setLoading(false)
  }

  const affiche = enseignants.filter(e =>
    e.nom.includes(recherche) || e.telephone.includes(recherche)
  )

  return (
    <div className="p-6" dir="rtl">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">المعلمون</h1>
          <p className="text-gray-500 text-sm mt-1">
            {enseignants.length} معلم
          </p>
        </div>
        {/* ✅ زر إضافة معلم */}
        <button
          onClick={() => { setShowAjout(true); setMsgAjout('') }}
          className="px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
          style={{ background: '#1B5E20' }}
        >
          + إضافة معلم
        </button>
      </div>

      {/* ── بحث ── */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="ابحث عن معلم..."
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none text-right text-sm focus:border-green-500"
        />
      </div>

      {/* ── قائمة المعلمين ── */}
      <div className="grid grid-cols-1 gap-4">
        {affiche.length === 0 && (
          <div className="text-center text-gray-400 py-12">
            لا يوجد معلمون — اضغط "إضافة معلم"
          </div>
        )}
        {affiche.map(e => (
          <div key={e.id}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                  style={{ background: e.statut === 'ACTIF' ? '#1B5E20' : '#F9A825' }}
                >
                  {e.nom.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-800">{e.nom}</p>
                  <p className="text-gray-500 text-sm">+222 {e.telephone}</p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-xs text-gray-500">
                      👨‍🎓 {e.nb_eleves} طالب
                    </span>
                    <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                      📚 {e.mahdara}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`text-xs px-3 py-1 rounded-full font-medium
                  ${e.statut === 'ACTIF'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-orange-50 text-orange-700'}`}
                >
                  {e.statut === 'ACTIF' ? 'نشط' : 'في الانتظار'}
                </span>
                {/* ✅ زر حذف */}
                <button
                  onClick={() => setShowSuppr(e.id)}
                  disabled={loading}
                  className="px-3 py-2 rounded-xl text-sm font-medium transition-all"
                  style={{ background: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3' }}
                >
                  حذف 🗑
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── نافذة إضافة معلم ── */}
      {showAjout && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 shadow-2xl" dir="rtl">
            <h3 className="font-bold text-gray-800 mb-4 text-lg">إضافة معلم جديد</h3>

            <label className="text-xs font-semibold text-gray-600">الاسم</label>
            <input
              value={prenom}
              onChange={e => setPrenom(e.target.value)}
              placeholder="الاسم"
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none mb-3 mt-1 focus:border-green-500"
            />

            <label className="text-xs font-semibold text-gray-600">اللقب</label>
            <input
              value={nom}
              onChange={e => setNom(e.target.value)}
              placeholder="اللقب"
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none mb-3 mt-1 focus:border-green-500"
            />

            <label className="text-xs font-semibold text-gray-600">رقم الهاتف</label>
            <input
              value={telephone}
              onChange={e => setTelephone(e.target.value)}
              placeholder="مثال: 32400003"
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none mb-3 mt-1 focus:border-green-500"
            />

            <label className="text-xs font-semibold text-gray-600">المحضرة (اختياري)</label>
            <select
              value={mahdaraId}
              onChange={e => setMahdaraId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none mb-4 mt-1 focus:border-green-500 bg-white"
            >
              <option value="">— بدون محضرة —</option>
              {mahdaras.map(m => (
                <option key={m.id} value={m.id}>{m.nom}</option>
              ))}
            </select>

            {msgAjout && (
              <p className="text-red-600 text-sm mb-3">{msgAjout}</p>
            )}

            <div className="flex gap-3">
              <button
                onClick={ajouterEnseignant}
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-medium"
                style={{ background: '#1B5E20' }}
              >
                {loading ? 'جارٍ الإضافة...' : 'إضافة ✓'}
              </button>
              <button
                onClick={() => { setShowAjout(false); setMsgAjout('') }}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-gray-100 text-gray-600"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── نافذة تأكيد الحذف ── */}
      {showSuppr && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-80 shadow-2xl" dir="rtl">
            <h3 className="font-bold text-gray-800 mb-4">حذف المعلم</h3>
            <p className="text-gray-600 text-sm mb-4">
              هل تريد حذف هذا المعلم نهائياً؟
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => supprimer(showSuppr)}
                className="flex-1 py-2 rounded-xl text-white text-sm font-medium"
                style={{ background: '#e11d48' }}
              >
                حذف
              </button>
              <button
                onClick={() => setShowSuppr(null)}
                className="flex-1 py-2 rounded-xl text-sm font-medium bg-gray-100 text-gray-600"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}