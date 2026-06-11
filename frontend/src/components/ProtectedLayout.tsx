import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { AppLayout } from './AppLayout'

export function ProtectedLayout() {
  const { token, ready } = useAuth()

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Loading…
      </div>
    )
  }

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return <AppLayout />
}
