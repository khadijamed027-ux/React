import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import api from '../api/axios'

// ✅ تسمية النوع بوضوح حسب القيمة القادمة من Backend
function labelType(type) {
  switch ((type || '').toUpperCase()) {
    case 'SADAQA':      return 'صدقة'
    case 'INSCRIPTION': return 'تسجيل'
    case 'MENSUEL':
    case 'FRAIS':       return 'رسوم شهرية'
    default:            return 'رسوم'   // ✅ افتراضي = رسوم (ليس صدقة)
  }
}

// ✅ لون شارة النوع
function couleurType(type) {
  switch ((type || '').toUpperCase()) {
    case 'SADAQA':      return 'bg-purple-50 text-purple-700'
    case 'INSCRIPTION': return 'bg-teal-50 text-teal-700'
    default:            return 'bg-blue-50 text-blue-700'
  }
}

export default function Finances() {
  const [paiements, setPaiements] = useState([])
  const [filtre, setFiltre]       = useState('TOUS')
  const [loadingAction, setLoadingAction] = useState(null)

  async function charger() {
    try {
      const res = await api.get('/api/finances/paiements/')
      if (res.data?.paiements) {
        const formates = res.data.paiements.map(p => ({
          id: p.id,
          parent: p.parent || '',
          montant: Number(p.montant),
          type: p.type,
          date: p.date?.slice(0, 10),
          statut: p.statut,
        }))
        setPaiements(formates)
      }
    } catch (err) {
      console.error("Erreur lors du chargement des finances :", err)
    }
  }

  useEffect(() => {
    charger()
  }, [])

  async function gererStatutPaiement(id, action) {
    setLoadingAction(id)
    try {
      await api.post(`/api/finances/paiement/${id}/valider/`, { action })
      setPaiements(prev =>
        prev.map(p => p.id === id
          ? { ...p, statut: action === 'valider' ? 'VALIDE' : 'REJETE' }
          : p)
      )
    } catch (err) {
      console.error("Erreur modification statut :", err)
    } finally {
      setLoadingAction(null)
    }
  }

  // ✅ الصدقة = SADAQA فقط ؛ الباقي = رسوم
  const estSadaqa = (p) => (p.type || '').toUpperCase() === 'SADAQA'

  const totalFrais  = paiements
    .filter(p => !estSadaqa(p) && p.statut === 'VALIDE')
    .reduce((s, p) => s + p.montant, 0)
  const totalSadaqa = paiements
    .filter(p => estSadaqa(p) && p.statut === 'VALIDE')
    .reduce((s, p) => s + p.montant, 0)
  const enAttente   = paiements
    .filter(p => p.statut === 'EN_ATTENTE')
    .reduce((s, p) => s + p.montant, 0)

  const pieData = [
    { name: 'الرسوم', value: totalFrais  },
    { name: 'الصدقة', value: totalSadaqa },
  ]

  const affiche = paiements.filter(p =>
    filtre === 'TOUS' || p.statut === filtre
  )

  function badgeStatut(statut) {
    switch (statut) {
      case 'VALIDE':     return 'bg-green-50 text-green-700'
      case 'EN_ATTENTE': return 'bg-orange-50 text-orange-700'
      case 'REJETE':     return 'bg-red-50 text-red-700'
      default:           return 'bg-gray-50 text-gray-700'
    }
  }

  function labelStatut(statut) {
    switch (statut) {
      case 'VALIDE':     return 'مدفوع'
      case 'EN_ATTENTE': return 'في الانتظار'
      case 'REJETE':     return 'مرفوض'
      default:           return statut
    }
  }

  return (
    <div className="p-6" dir="rtl">

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">المالية</h1>
        <p className="text-gray-500 text-sm mt-1">إدارة المدفوعات والصدقات</p>
      </div>

      {/* ── بطاقات ملخص ── */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <span className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-xl">💵</span>
            <span className="text-green-600 text-xs bg-green-50 px-2 py-1 rounded-full">مدفوع</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{totalFrais} MRU</p>
          <p className="text-gray-500 text-xs mt-1">إجمالي الرسوم</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <span className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-xl">🤲</span>
            <span className="text-blue-600 text-xs bg-blue-50 px-2 py-1 rounded-full">مدفوع</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{totalSadaqa} MRU</p>
          <p className="text-gray-500 text-xs mt-1">إجمالي الصدقات</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <span className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-xl">⏳</span>
            <span className="text-orange-600 text-xs bg-orange-50 px-2 py-1 rounded-full">معلق</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{enAttente} MRU</p>
          <p className="text-gray-500 text-xs mt-1">في الانتظار</p>
        </div>
      </div>

      {/* ── رسم بياني دائري ── */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
        <h3 className="font-bold text-gray-800 mb-4 text-sm">توزيع المدفوعات</h3>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%"
              innerRadius={60} outerRadius={80} dataKey="value">
              <Cell fill="#1B5E20" />
              <Cell fill="#F9A825" />
            </Pie>
            <Tooltip formatter={(val) => `${val} MRU`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* ── فلتر ── */}
      <div className="flex gap-2 mb-4">
        {[
          { val: 'TOUS',       label: 'الكل'         },
          { val: 'VALIDE',     label: 'مدفوع'        },
          { val: 'EN_ATTENTE', label: 'في الانتظار'  },
          { val: 'REJETE',     label: 'مرفوض'        },
        ].map(f => (
          <button
            key={f.val}
            onClick={() => setFiltre(f.val)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
            style={filtre === f.val
              ? { background: '#1B5E20', color: 'white' }
              : { background: '#f3f4f6', color: '#6b7280' }
            }
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* ── جدول المدفوعات ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">ولي الأمر</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">المبلغ</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">النوع</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">التاريخ</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">الحالة</th>
              <th className="px-5 py-4 text-center text-sm font-semibold text-gray-600">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {affiche.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-sm">
                      {p.parent ? p.parent.charAt(0) : '?'}
                    </div>
                    <span className="text-sm font-medium text-gray-800">{p.parent}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm font-bold text-gray-800">
                  {p.montant} MRU
                </td>
                <td className="px-5 py-4">
                  {/* ✅ تسمية صحيحة للنوع */}
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${couleurType(p.type)}`}>
                    {labelType(p.type)}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-gray-500">{p.date}</td>
                <td className="px-5 py-4">
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${badgeStatut(p.statut)}`}>
                    {labelStatut(p.statut)}
                  </span>
                </td>
                <td className="px-5 py-4 text-center">
                  {p.statut === 'EN_ATTENTE' ? (
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => gererStatutPaiement(p.id, 'valider')}
                        disabled={loadingAction === p.id}
                        className="px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 font-medium transition-all"
                      >
                        قبول
                      </button>
                      <button
                        onClick={() => gererStatutPaiement(p.id, 'rejeter')}
                        disabled={loadingAction === p.id}
                        className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 font-medium transition-all"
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