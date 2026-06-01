import { Outlet } from 'react-router-dom'

import styles from './AdminLayout.module.css'
import AdminSidebar from './AdminSidebar'

function AdminLayout() {
  return (
    <div className={styles.app}>
      <AdminSidebar />
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout
