import { Navigate, Route, Routes } from 'react-router-dom'

import RequireAdmin from './guards/RequireAdmin'
import RequireAuth from './guards/RequireAuth'

import AdminLayout from '@/app/layouts/admin/AdminLayout'
import MemberLayout from '@/app/layouts/member/MemberLayout'
import AdminBookingsPage from '@/pages/admin/AdminBookingsPage'
import AdminClassesPage from '@/pages/admin/AdminClassesPage'
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminVenuesPage from '@/pages/admin/AdminVenuesPage'
import ClassesPage from '@/pages/member/ClassesPage'
import MyBookingsPage from '@/pages/member/MyBookingsPage'
import VenuesPage from '@/pages/member/VenuesPage'

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MemberLayout />}>
        <Route index element={<Navigate to="/venues" replace />} />
        <Route path="/venues" element={<VenuesPage />} />
        <Route path="/classes" element={<ClassesPage />} />
        <Route
          path="/my-bookings"
          element={
            <RequireAuth>
              <MyBookingsPage />
            </RequireAuth>
          }
        />
      </Route>

      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="venues" element={<AdminVenuesPage />} />
        <Route path="classes" element={<AdminClassesPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/venues" replace />} />
    </Routes>
  )
}

export default AppRoutes
