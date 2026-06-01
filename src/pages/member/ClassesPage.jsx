import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'

import { cancelEnrollment, enroll, joinWaitlist } from '@/features/class-booking/api/classApi'
import ClassList from '@/features/class-booking/components/ClassList'
import WaitlistModal from '@/features/class-booking/components/WaitlistModal'
import { useClassSchedules } from '@/features/class-booking/hooks/useClassSchedules'
import { DAY_LABELS_FULL } from '@/shared/lib/date'
import { Button, ModalOverlay, SuccessModal } from '@/shared/ui'
import { useUiStore } from '@/stores/uiStore'

function ClassesPage() {
  const { isOffline, loggedIn } = useOutletContext()
  const openModal = useUiStore((s) => s.openModal)
  const { schedules, reload } = useClassSchedules()
  const [modal, setModal] = useState(null)

  const handleAction = (s) => {
    if (!loggedIn) {
      openModal({ type: 'login', context: 'class' })
      return
    }
    if (s.myStatus === 'enrolled' || s.myStatus === 'waitlist') {
      setModal({ type: 'cancel-class', schedule: s })
      return
    }
    if (s.enrolled >= s.capacity) {
      setModal({ type: 'waitlist', schedule: s })
      return
    }
    setModal({ type: 'confirm-class', schedule: s })
  }

  const refresh = async () => {
    await reload()
  }

  return (
    <>
      <ClassList schedules={schedules} onAction={handleAction} disabled={isOffline} />

      {modal && (
        <ModalOverlay onClose={() => setModal(null)}>
          {modal.type === 'confirm-class' && (
            <div>
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>確認報名</div>
              <div style={{ color: 'var(--color-muted)', fontSize: 14, marginBottom: 20 }}>
                {modal.schedule.cls?.name} — {DAY_LABELS_FULL[modal.schedule.day]}{' '}
                {modal.schedule.hour}:00
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <Button variant="ghost" onClick={() => setModal(null)}>
                  取消
                </Button>
                <Button
                  onClick={async () => {
                    try {
                      await enroll(modal.schedule.id)
                      await refresh()
                      setModal({ type: 'success-class' })
                    } catch {
                      setModal({ type: 'waitlist', schedule: modal.schedule })
                    }
                  }}
                >
                  確認報名
                </Button>
              </div>
            </div>
          )}
          {modal.type === 'waitlist' && (
            <WaitlistModal
              schedule={modal.schedule}
              onJoin={async () => {
                await joinWaitlist(modal.schedule.id)
                await refresh()
              }}
              onClose={() => setModal(null)}
            />
          )}
          {modal.type === 'cancel-class' && (
            <div>
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>取消課程</div>
              <div style={{ color: 'var(--color-muted)', fontSize: 14, marginBottom: 20 }}>
                確定要取消「{modal.schedule.cls?.name}」嗎？
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <Button variant="ghost" onClick={() => setModal(null)}>
                  保留
                </Button>
                <Button
                  variant="danger"
                  onClick={async () => {
                    await cancelEnrollment(modal.schedule.id)
                    await refresh()
                    setModal(null)
                  }}
                >
                  確定取消
                </Button>
              </div>
            </div>
          )}
          {modal.type === 'success-class' && (
            <SuccessModal
              title="報名成功！"
              subtitle="已加入課程，系統將於前一天提醒您"
              onClose={() => setModal(null)}
            />
          )}
        </ModalOverlay>
      )}
    </>
  )
}

export default ClassesPage
