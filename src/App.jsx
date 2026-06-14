import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Enseignants from './pages/Enseignants'
import Eleves from './pages/Eleves'
import Parents from './pages/Parents'
import Finances from './pages/Finances'
import Sidebar from './components/Sidebar'

function ProtectedLayout({ children }) {
  const token = localStorage.getItem('access_token')
  if (!token) return <Navigate to="/login" />
  return (
    <div className="flex flex-row-reverse min-h-screen bg-gray-50" dir="rtl">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        {children}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <ProtectedLayout><Dashboard /></ProtectedLayout>
        }/>
        <Route path="/enseignants" element={
          <ProtectedLayout><Enseignants /></ProtectedLayout>
        }/>
        <Route path="/eleves" element={
          <ProtectedLayout><Eleves /></ProtectedLayout>
        }/>
        <Route path="/parents" element={
          <ProtectedLayout><Parents /></ProtectedLayout>
        }/>
        <Route path="/finances" element={
          <ProtectedLayout><Finances /></ProtectedLayout>
        }/>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}