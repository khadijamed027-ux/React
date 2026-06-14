import { useState, useEffect } from 'react'
import api from '../api/axios'



export default function Parents() {
  const [parents, setParents] = useState([])
  const [recherche, setRecherche]   = useState('')

  useEffect(() => {
    charger()
  }, [])

  async function charger() {
    try {
      const res = await api.get('/api/auth/utilisateurs/?role=PARENT')

      console.log(res.data)

      const data = Array.isArray(res.data)
        ? res.data
        : res.data.data || res.data.parents || []

      const parentsFormates = data.map(p => ({
        id: p.id,
        nom: p.nom_complet,
        telephone: p.telephone || '',
        nb_enfants: p.nb_enfants || 0,
        date_inscription: '-',
        statut: p.actif ? 'ACTIF' : 'INACTIF',
      }))

      setParents(parentsFormates)

    } catch (err) {
      console.log(err)
      setParents([])
    }
  }

  const affiche = parents.filter(p =>
    p.nom.toLowerCase().includes(recherche.toLowerCase()) ||
    p.telephone.includes(recherche)
  )

  return (
    <div className="p-6" dir="rtl">

      {/* ── Header ── */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">أولياء الأمور</h1>
        <p className="text-gray-500 text-sm mt-1">{parents.length} ولي أمر مسجل</p>
      </div>

      {/* ── إحصاءات ── */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-2xl font-bold text-green-700">{parents.length}</p>
          <p className="text-gray-500 text-xs mt-1">إجمالي أولياء الأمور</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-2xl font-bold text-blue-600">
            {parents.reduce((s, p) => s + (p.nb_enfants || 0), 0)}
          </p>
          <p className="text-gray-500 text-xs mt-1">إجمالي الأطفال</p>
        </div>
      </div>

      {/* ── بحث ── */}
      <input
        type="text"
        placeholder="ابحث عن ولي أمر..."
        value={recherche}
        onChange={e => setRecherche(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none text-right text-sm mb-6 focus:border-green-500"
      />

      {/* ── جدول ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">الاسم</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">الهاتف</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">عدد الأطفال</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">تاريخ التسجيل</th>
              <th className="px-5 py-4 text-right text-sm font-semibold text-gray-600">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {affiche.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm">
                      {p.nom.charAt(0)}
                    </div>
                    <span className="font-medium text-gray-800 text-sm">{p.nom}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600">+222 {p.telephone}</td>
                <td className="px-5 py-4">
                  <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-medium">
                    {p.nb_enfants} طفل
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-gray-500">{p.date_inscription}</td>
                <td className="px-5 py-4">
                  <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                    نشط
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}