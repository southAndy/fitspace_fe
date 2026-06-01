import { Navigate } from 'react-router-dom'

import { useAuthStore } from '@/stores/authStore'

/** Gate for admin pages. Non-admins are redirected to the member app. */
function RequireAdmin({ children }) {
  const isAdmin = useAuthStore((s) => s.user?.role === 'admin')
  if (!isAdmin) return <Navigate to="/venues" replace />
  return children
}

export default RequireAdmin
