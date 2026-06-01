import { useEffect, useState } from 'react'

import styles from './AdminClasses.module.css'

import { getAdminClassSchedules, updateAdminClassSchedule } from '@/features/admin/api/adminApi'
import { getClasses } from '@/features/class-booking/api/classApi'
import { DAY_LABELS_FULL } from '@/shared/lib/date'
import { Button, CapacityBar, ModalOverlay } from '@/shared/ui'

function AdminClasses() {
  const [classes, setClasses] = useState([])
  const [schedules, setSchedules] = useState([])
  const [showAdd, setShowAdd] = useState(false)

  useEffect(() => {
    Promise.all([getClasses(), getAdminClassSchedules()])
      .then(([c, s]) => {
        setClasses(c)
        setSchedules(s)
      })
      .catch(() => {})
  }, [])

  const toggleActive = async (id, active) => {
    setSchedules((prev) => prev.map((s) => (s.id === id ? { ...s, active: !active } : s)))
    try {
      await updateAdminClassSchedule(id, { active: !active })
    } catch {
      setSchedules((prev) => prev.map((s) => (s.id === id ? { ...s, active } : s)))
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div className={styles.title}>課程管理</div>
        <Button onClick={() => setShowAdd(true)}>+ 新增課程場次</Button>
      </div>

      {classes.map((cls) => {
        const clsSchedules = schedules.filter((s) => s.classId === cls.id)
        return (
          <div key={cls.id} className={styles.card}>
            <div className={styles.cardHead}>
              <div className={styles.dot} style={{ background: cls.color }} />
              <div className={styles.cardName}>{cls.name}</div>
              <div className={styles.coach}>— {cls.coach}</div>
              <span className={styles.typeTag} style={{ background: cls.light, color: cls.color }}>
                {cls.type === 'private' ? '私教' : '團課'}
              </span>
              <div className={styles.capacity}>容量 {cls.capacity}</div>
            </div>
            <div className={styles.scheduleList}>
              {clsSchedules.length === 0 && <div className={styles.noSchedule}>尚無固定場次</div>}
              {clsSchedules.map((s) => (
                <div
                  key={s.id}
                  className={styles.scheduleRow}
                  style={{
                    background: s.active ? 'var(--color-canvas)' : '#f3f4f6',
                    opacity: s.active ? 1 : 0.6,
                  }}
                >
                  <div className={styles.day}>{DAY_LABELS_FULL[s.day]}</div>
                  <div className={styles.hour}>{s.hour}:00</div>
                  <div className={styles.capCol}>
                    <div className={styles.capLabel}>
                      <span>
                        {s.enrolled}/{s.capacity}
                      </span>
                      {s.waitlistCount > 0 && (
                        <span className={styles.wait}>+{s.waitlistCount} 候補</span>
                      )}
                    </div>
                    <CapacityBar
                      enrolled={s.enrolled}
                      capacity={s.capacity}
                      color={cls.color}
                      height={4}
                    />
                  </div>
                  <button
                    type="button"
                    className={s.active ? styles.disableBtn : styles.enableBtn}
                    onClick={() => toggleActive(s.id, s.active)}
                  >
                    {s.active ? '停用' : '啟用'}
                  </button>
                  <button type="button" className={styles.editBtn} aria-label="編輯">
                    ✏️
                  </button>
                </div>
              ))}
            </div>
          </div>
        )
      })}

      {showAdd && (
        <ModalOverlay onClose={() => setShowAdd(false)} maxWidth={400}>
          <div className={styles.modalTitle}>新增課程場次</div>
          {[
            ['課程', '— 選擇課程 —'],
            ['星期', '— 選擇星期 —'],
            ['時段', '— 選擇時段 —'],
            ['容量', '12'],
          ].map(([label, placeholder]) => (
            <div key={label} className={styles.field}>
              <label className={styles.fieldLabel}>{label}</label>
              <div className={styles.fieldBox}>{placeholder}</div>
            </div>
          ))}
          <div className={styles.modalActions}>
            <Button variant="ghost" onClick={() => setShowAdd(false)}>
              取消
            </Button>
            <Button onClick={() => setShowAdd(false)}>新增</Button>
          </div>
        </ModalOverlay>
      )}
    </div>
  )
}

export default AdminClasses
