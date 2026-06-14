export default function StatCard({ valeur, label, icon, bg, trend }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <span className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center text-lg`}>
          {icon}
        </span>
        <span className="text-green-600 text-xs font-semibold bg-green-50 px-2 py-1 rounded-full">
          ↑ {trend}
        </span>
      </div>
      <p className="text-2xl font-bold text-gray-800">{valeur}</p>
      <p className="text-gray-500 text-xs mt-1">{label}</p>
    </div>
  )
}
