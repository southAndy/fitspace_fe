import { Navigate } from 'react-router-dom'

import { useAuthStore } from '@/stores/authStore'

/** Gate for member-only pages (e.g. 我的預約). Guests bounce to /venues. */
function RequireAuth({ children }) {
  const isAuthed = useAuthStore((s) => !!s.user)
  if (!isAuthed) return <Navigate to="/venues" replace />
  return children
}

export default RequireAuth
