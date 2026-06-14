import { useState, useEffect } from 'react'
import api from '../api/axios'

export default function Eleves() {
  const [eleves, setEleves] = useState([])
  const [recherche, setRecherche] = useState('')
  const [filtre, setFiltre]       = useState('TOUS')
  const [loadingAction, setLoadingAction] = useState(null)

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    try {
      const res = await api.get('/api/auth/utilisateurs/')
      const data = Array.isArray(res.data) ? res.data : res.data.data || []

      const elevesFormates = data
        .filter(e => e.role === 'ELEVE')
        .map(e => ({
          id: e.id,
          nom: e.nom_complet,
          // ✅ المعلم منفصل عن المحضرة
          enseignant: e.enseignant || 'غير محدد',
          mahdara: e.mahdara || 'غير محدد',
          hizb: e.hizb_actuel || 'غير محدد',
          progression: e.pourcentage || 0,
          derniere_session: '-',
          statut: e.is_active || e.actif ? 'ACTIF' : 'EN_ATTENTE',
        }))

      setEleves(elevesFormates)
    } catch (err) {
      console.log(err)
      setEleves([])
    }
  }

  async function valider(id) {
    setLoadingAction(id)
    try {
      await api.post(`/api/auth/utilisateurs/${id}/valider/`, { action: 'valider' })
      setEleves(prev =>
        prev.map(e => e.id === id ? { ...e, statut: 'ACTIF' } : e)
      )
    } catch (err) {
      console.log(err)
    } finally {
      setLoadingAction(null)
    }
  }

  async function rejeter(id) {
    setLoadingAction(id)
    try {
      await api.post(`/api/auth/utilisateurs/${id}/valider/`, { action: 'rejeter' })
      setEleves(prev => prev.filter(e => e.id !== id))
    } catch (err) {
      console.log(err)
    } finally {
      setLoadingAction(null)
    }
  }

  const affiche = eleves.filter(e => {
    const matchRecherche = e.nom.includes(recherche) ||
                           e.enseignant?.includes(recherche)
    const matchFiltre =
      filtre === 'TOUS'      ? true :
      filtre === 'EN_ATTENTE'? e.statut === 'EN_ATTENTE' :
      filtre === 'AVANCE'    ? e.progression >= 75 :
      filtre === 'MOYEN'     ? e.progression >= 40 && e.progression < 75 :
                               e.progression < 40
    return matchRecherche && matchFiltre
  })

  function couleurProgression(p) {
    if (p >= 75) return '#16a34a'
    if (p >= 40) return '#d97706'
    return '#dc2626'
  }

  return (
    <div className="p-6" dir="rtl">

      {/* ── Header ── */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">الطلاب</h1>
        <p className="text-gray-500 text-sm mt-1">{eleves.length} طالب مسجل</p>
      </div>

      {/* ── إحصاءات سريعة ── */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'إجمالي الطلاب', val: eleves.length,                                        color: '#1B5E20' },
          { label: 'في الانتظار',   val: eleves.filter(e => e.statut === 'EN_ATTENTE').length, color: '#F9A825' },
          { label: 'يحتاج متابعة',  val: eleves.filter(e => e.progression < 40).length,        color: '#dc2626' },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold" style={{ color: s.color }}>{s.val}</p>
            <p className="text-gray-500 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── بحث وفلتر ── */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="ابحث عن طالب أو معلم..."
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 outline-none text-right text-sm focus:border-green-500"
        />
        <select
          value={filtre}
          onChange={e => setFiltre(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-gray-200 outline-none text-sm"
        >
          <option value="TOUS">الكل</option>
          <option value="EN_ATTENTE">في الانتظار</option>
          <option value="AVANCE">متقدم (+75%)</option>
          <option value="MOYEN">متوسط (40-75%)</option>
          <option value="FAIBLE">يحتاج دعم (-40%)</option>
        </select>
      </div>

      {/* ── جدول الطلاب ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">الطالب</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">المعلم</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">المحضرة</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">الحزب الحالي</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">التقدم</th>
              <th className="px-5 py-4 text-center text-sm font-semibold text-gray-600">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {affiche.map((e) => (
              <tr key={e.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm"
                      style={{ background: e.statut === 'ACTIF' ? '#1B5E20' : '#F9A825' }}
                    >
                      {e.nom ? e.nom.charAt(0) : '?'}
                    </div>
                    <div>
                      <span className="font-medium text-gray-800 text-sm block">{e.nom}</span>
                      {e.statut === 'EN_ATTENTE' && (
                        <span className="text-[10px] text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-full">في الانتظار</span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">{e.enseignant}</td>
                <td className="px-5 py-4 text-sm text-gray-600">{e.mahdara}</td>
                <td className="px-5 py-4 text-sm text-gray-600">{e.hizb}</td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-100 rounded-full h-2 w-24">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${e.progression}%`,
                          background: couleurProgression(e.progression)
                        }}
                      />
                    </div>
                    <span className="text-xs font-bold w-10" style={{ color: couleurProgression(e.progression) }}>
                      {e.progression}%
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-center">
                  {e.statut === 'EN_ATTENTE' ? (
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => valider(e.id)}
                        disabled={loadingAction === e.id}
                        className="px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition-all font-medium"
                      >
                        قبول
                      </button>
                      <button
                        onClick={() => rejeter(e.id)}
                        disabled={loadingAction === e.id}
                        className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 transition-all font-medium"
                      >
                        رفض
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 font-normal">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}