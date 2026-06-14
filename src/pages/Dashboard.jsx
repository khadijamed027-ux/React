import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import api from '../api/axios'

export default function Dashboard() {
  // ✅ Le state du graphique est maintenant correctement placé à l'intérieur du composant
  const [chartData, setChartData] = useState([])
  
  const nom = localStorage.getItem('user_nom') || 'المدير'
  const [stats, setStats] = useState({
    nb_eleves: 250, 
    nb_enseignants: 13,
    hizb_termines: 600, 
    revenus: 200,
  })
  const [activites, setActivites] = useState([])
  const [enseignantsEnAttente, setEnseignantsEnAttente] = useState([])
  const [loading, setLoading] = useState(false)
  const [elevesEnAttente, setElevesEnAttente] = useState([])
  const [paiementsEnAttente, setPaiementsEnAttente] = useState([])
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    chargerDonnees()
  }, [])

  async function chargerDonnees() {
      setLoading(true)
    try {
      // Dashboard stats
      const dashboardRes = await api.get('/api/rapports/dashboard-gerant/')

      if (dashboardRes.data?.statistiques) {
        setStats({
          nb_eleves: dashboardRes.data.statistiques.nb_eleves || 0,
          nb_enseignants: dashboardRes.data.statistiques.nb_enseignants || 0,
          hizb_termines: dashboardRes.data?.statistiques?.nb_sessions || 0,
          revenus: dashboardRes.data?.statistiques?.total_paiements || 0,
        })
      }

      // Paiements
      const paiementRes = await api.get('/api/finances/paiements/')
      const paiements = paiementRes.data?.paiements || []

      setActivites(
        paiements.slice(0, 5).map((p) => ({
          nom: p.eleve || 'طالب',
          action: `دفع ${p.montant} MRU`,
          temps: p.date || '',
          type: p.statut === 'VALIDE' ? 'success' : p.statut === 'REJETE' ? 'warning' : 'info',
        }))
      )

      // Graph
      setChartData([
        {
          mois: 'المدفوعات',
          hizb: paiements.length,
        },
        {
          mois: 'الطلاب',
          hizb: dashboardRes.data?.statistiques?.nb_eleves || 0,
        },
        {
          mois: 'المعلمين',
          hizb: dashboardRes.data?.statistiques?.nb_enseignants || 0,
        },
      ])

      // Utilisateurs
      const usersRes = await api.get('/api/auth/utilisateurs/')
      const all = Array.isArray(usersRes.data) ? usersRes.data : usersRes.data.data || []
      const enseignants = all.filter(
        (e) => e.role === 'ENSEIGNANT' && e.is_active === false
      )

      const eleves = all.filter(
        (e) => e.role === 'ELEVE' && e.is_active === false
      )

      setEnseignantsEnAttente(enseignants)
      setElevesEnAttente(eleves)

      const paiementsAttenteRes = await api.get(
        '/api/finances/paiements/en-attente/'
      )

      setPaiementsEnAttente(
        Array.isArray(paiementsAttenteRes.data)
          ? paiementsAttenteRes.data
          : []
      )

    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  async function valider(id) {
    setLoading(true)

    try {
      await api.post(
        `/api/auth/utilisateurs/${id}/valider/`,
        { action: 'valider' }
      )

      setEnseignantsEnAttente(prev =>
        prev.filter(e => e.id !== id)
      )

      setElevesEnAttente(prev =>
        prev.filter(e => e.id !== id)
      )

    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  async function rejeter(id) {
    setLoading(true)

    try {
      await api.post(
        `/api/auth/utilisateurs/${id}/valider/`,
        { action: 'rejeter' }
      )

      setEnseignantsEnAttente(prev =>
        prev.filter(e => e.id !== id)
      )

      setElevesEnAttente(prev =>
        prev.filter(e => e.id !== id)
      )

    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }
  const totalNotifications =
  enseignantsEnAttente.length +
  elevesEnAttente.length +
  paiementsEnAttente.length

  const statCards = [
    {
      valeur: stats.nb_eleves,
      label: 'إجمالي الطلاب',
      icon: '👨‍🎓',
      bg: 'bg-green-500',
      trend: '+12%',
    },
    {
      valeur: stats.nb_enseignants,
      label: 'إجمالي المعلمين',
      icon: '👨‍🏫',
      bg: 'bg-teal-500',
      trend: '+2',
    },
    {
      valeur: stats.hizb_termines,
      label: 'الأحزاب المكتملة',
      icon: '📖',
      bg: 'bg-green-600',
      trend: '+45',
    },
    {
      valeur: `${stats.revenus} MRU`,
      label: 'الإيرادات الشهرية (الأوقية)',
      icon: '💰',
      bg: 'bg-orange-400',
      trend: '+8%',
    },
  ]

  return (
    <div className="p-6 space-y-6" dir="rtl">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">مرحباً</h1>
        <div className="flex items-center gap-3">
          <div className="relative">

  <button
    onClick={() => setShowNotifications(!showNotifications)}
    className="relative p-2 text-gray-500 hover:text-gray-700"
  >
    <span className="text-xl">🔔</span>

    {totalNotifications > 0 && (
      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full px-1.5 py-0.5">
        {totalNotifications}
      </span>
    )}
  </button>

  {showNotifications && (
    <div className="absolute left-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border z-50 p-4 max-h-[500px] overflow-y-auto">

      <h3 className="font-bold mb-4 text-sm">
        الإشعارات
      </h3>

      {/* ELEVES */}

      {elevesEnAttente.map((e) => (
        <div
          key={`eleve-${e.id}`}
          className="border-b pb-3 mb-3"
        >
          <p className="font-semibold text-sm">
            👨‍🎓 {e.nom_complet}
          </p>

          <p className="text-xs text-gray-500">
            طالب جديد بانتظار الموافقة
          </p>

          <div className="flex gap-2 mt-2">

            <button
              onClick={() => valider(e.id)}
              className="px-2 py-1 bg-green-600 text-white rounded text-xs"
            >
              قبول
            </button>

            <button
              onClick={() => rejeter(e.id)}
              className="px-2 py-1 bg-red-500 text-white rounded text-xs"
            >
              رفض
            </button>

          </div>
        </div>
      ))}

      {/* ENSEIGNANTS */}

      {enseignantsEnAttente.map((e) => (
        <div
          key={`ens-${e.id}`}
          className="border-b pb-3 mb-3"
        >
          <p className="font-semibold text-sm">
            👨‍🏫 {e.nom_complet}
          </p>

          <p className="text-xs text-gray-500">
            معلم جديد بانتظار الموافقة
          </p>

          <div className="flex gap-2 mt-2">

            <button
              onClick={() => valider(e.id)}
              className="px-2 py-1 bg-green-600 text-white rounded text-xs"
            >
              قبول
            </button>

            <button
              onClick={() => rejeter(e.id)}
              className="px-2 py-1 bg-red-500 text-white rounded text-xs"
            >
              رفض
            </button>

          </div>
        </div>
      ))}

      {/* PAIEMENTS */}

      {paiementsEnAttente.map((p) => (
        <div
          key={`paiement-${p.id}`}
          className="border-b pb-3 mb-3"
        >
          <p className="font-semibold text-sm">
            💰 {p.parent}
          </p>

          <p className="text-xs text-gray-500">
            Paiement {p.montant} MRU
          </p>

          <p className="text-xs text-gray-400 mt-1">
            {p.eleve}
          </p>

          <div className="flex gap-2 mt-2">

            <button
              onClick={async () => {
                await api.post(
                  `/api/finances/paiement/${p.id}/valider/`,
                  { action: 'valider' }
                )

                setPaiementsEnAttente(prev =>
                  prev.filter(x => x.id !== p.id)
                )
              }}
              className="px-2 py-1 bg-green-600 text-white rounded text-xs"
            >
              قبول
            </button>

            <button
              onClick={async () => {
                await api.post(
                  `/api/finances/paiement/${p.id}/valider/`,
                  { action: 'rejeter' }
                )

                setPaiementsEnAttente(prev =>
                  prev.filter(x => x.id !== p.id)
                )
              }}
              className="px-2 py-1 bg-red-500 text-white rounded text-xs"
            >
              رفض
            </button>

          </div>
        </div>
      ))}

      {totalNotifications === 0 && (
        <p className="text-xs text-gray-500 text-center">
          لا توجد إشعارات
        </p>
      )}

    </div>
  )}

</div>
          <div className="w-9 h-9 rounded-full bg-green-600 flex items-center justify-center text-white font-bold">
            {nom.charAt(0)}
          </div>
        </div>
      </div>

      <h2 className="text-xl font-semibold text-gray-700">
        مرحباً، {nom} 👋
      </h2>

      {/* ── Stat Cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center text-lg`}>
                {card.icon}
              </span>
              <span className="text-green-600 text-xs font-semibold bg-green-50 px-2 py-1 rounded-full">
                ↑ {card.trend}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{card.valeur}</p>
            <p className="text-gray-500 text-xs mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* ── Graphique ──────────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4 text-sm">
          تقدم محضرة القرآن الشهري
        </h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="mois" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="hizb" fill="#1B5E20" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Activités récentes ─────────────────────────────── */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4 text-sm">النشاط الأخير</h3>
        <div className="space-y-3">
          {activites.map((a, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white
                  ${a.type === 'success' ? 'bg-green-500' : a.type === 'warning' ? 'bg-orange-400' : 'bg-blue-500'}`}
                >
                  {a.nom.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-700">{a.nom}</p>
                  <p className="text-xs text-gray-400">{a.action}</p>
                </div>
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-400">{a.temps}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full
                  ${a.type === 'success' ? 'bg-green-50 text-green-600' : a.type === 'warning' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'}`}
                >
                  {a.type === 'success' ? 'إنجاز' : a.type === 'warning' ? 'دفع' : 'نشاط'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Enseignants en attente ─────────────────────────── */}
      {enseignantsEnAttente.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4 text-sm">
            طلبات المعلمين المعلقة
          </h3>
          <div className="space-y-3">
            {enseignantsEnAttente.map((e) => (
              <div key={e.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm">
                    {e.nom_complet?.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-700">
                      {e.nom_complet}
                    </p>
                    <p className="text-xs text-gray-400">{e.date_joined}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => valider(e.id)}
                    disabled={loading}
                    className="px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-all font-medium"
                  >
                    قبول
                  </button>
                  <button
                    onClick={() => rejeter(e.id)}
                    disabled={loading}
                    className="px-3 py-1.5 bg-red-50 text-red-600 text-xs rounded-lg hover:bg-red-100 transition-all font-medium border border-red-200"
                  >
                    رفض
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}