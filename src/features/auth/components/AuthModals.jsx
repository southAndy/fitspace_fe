import LoginModal from './LoginModal'
import RegisterModal from './RegisterModal'

import { ModalOverlay } from '@/shared/ui'
import { useUiStore } from '@/stores/uiStore'

/**
 * App-level auth modal host. Login/Register are global overlays triggered from
 * many places (top nav, guest banner, slot clicks), so they live in the UI
 * store rather than any single feature.
 */
function AuthModals() {
  const modal = useUiStore((s) => s.modal)
  const openModal = useUiStore((s) => s.openModal)
  const closeModal = useUiStore((s) => s.closeModal)

  if (!modal) return null

  return (
    <ModalOverlay onClose={closeModal}>
      {modal.type === 'login' && (
        <LoginModal
          context={modal.context}
          onClose={closeModal}
          onSuccess={closeModal}
          onSwitchToRegister={() => openModal({ type: 'register' })}
        />
      )}
      {modal.type === 'register' && (
        <RegisterModal
          onClose={closeModal}
          onSuccess={closeModal}
          onSwitchToLogin={() => openModal({ type: 'login', context: 'top' })}
        />
      )}
    </ModalOverlay>
  )
}

export default AuthModals
