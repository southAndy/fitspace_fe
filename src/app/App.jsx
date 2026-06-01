import { BrowserRouter } from 'react-router-dom'

import styles from './App.module.css'
import DevRoleBar from './DevRoleBar'
import AppRoutes from './routes'

import AuthModals from '@/features/auth/components/AuthModals'
import { useBootstrapSession } from '@/features/auth/hooks/useBootstrapSession'

function App() {
  // Restore the session (or fall back to guest) before rendering routes.
  const status = useBootstrapSession()

  if (status === 'loading') {
    return <div className={styles.boot}>載入中…</div>
  }

  return (
    <BrowserRouter>
      <div className={styles.shell}>
        {import.meta.env.DEV && <DevRoleBar />}
        <div className={styles.content}>
          <AppRoutes />
        </div>
      </div>
      <AuthModals />
    </BrowserRouter>
  )
}

export default App
