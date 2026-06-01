import { useEffect, useState } from 'react'

import { getDashboard } from '@/features/admin/api/adminApi'
import AdminDashboard from '@/features/admin/dashboard/AdminDashboard'
import { formatISODate } from '@/shared/lib/date'

function AdminDashboardPage() {
  const [data, setData] = useState(null)
  useEffect(() => {
    getDashboard(formatISODate(new Date()))
      .then(setData)
      .catch(() => setData(null))
  }, [])
  return <AdminDashboard data={data} />
}

export default AdminDashboardPage
