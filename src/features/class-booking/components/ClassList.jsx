import { useState } from 'react'

import ClassCard from './ClassCard'
import styles from './ClassList.module.css'

import { SegmentedControl } from '@/shared/ui'

const FILTERS = [
  { value: 'all', label: '全部' },
  { value: 'open', label: '可報名' },
  { value: 'mine', label: '我的' },
]

function ClassList({ schedules, onAction, disabled }) {
  const [filter, setFilter] = useState('all')

  const filtered = schedules.filter((s) => {
    if (filter === 'mine') return s.myStatus === 'enrolled' || s.myStatus === 'waitlist'
    if (filter === 'open') return !s.myStatus && s.enrolled < s.capacity
    return true
  })

  return (
    <div className={styles.wrap}>
      <SegmentedControl value={filter} onChange={setFilter} options={FILTERS} />
      <div className={styles.grid}>
        {filtered.map((s) => (
          <ClassCard key={s.id} schedule={s} onAction={onAction} disabled={disabled} />
        ))}
        {filtered.length === 0 && <div className={styles.empty}>沒有符合條件的課程</div>}
      </div>
    </div>
  )
}

export default ClassList
