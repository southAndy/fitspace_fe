import { useEffect, useMemo, useState } from 'react'

import styles from './AdminBookings.module.css'

import { getAdminBookings, updateAdminBooking } from '@/features/admin/api/adminApi'
import { Avatar, Button, SegmentedControl, StatusBadge } from '@/shared/ui'

const FILTERS = [
  { value: 'all', label: '全部' },
  { value: 'confirmed', label: '已確認' },
  { value: 'waitlist', label: '候補' },
  { value: 'cancelled', label: '已取消' },
]

function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    getAdminBookings()
      .then(setBookings)
      .catch(() => setBookings([]))
  }, [])

  const filtered = useMemo(
    () =>
      bookings.filter((b) => {
        const matchFilter =
          filter === 'all' || b.status === filter || (filter === 'checkedin' && b.checkedIn)
        const matchSearch =
          !search || b.user.includes(search) || (b.venueName || b.className || '').includes(search)
        return matchFilter && matchSearch
      }),
    [bookings, filter, search]
  )

  const patch = async (id, body) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...body } : b)))
    setSelected(null)
    try {
      await updateAdminBooking(id, body)
    } catch {
      getAdminBookings()
        .then(setBookings)
        .catch(() => {})
    }
  }

  const selectedBooking = bookings.find((b) => b.id === selected)

  return (
    <div className={styles.wrap}>
      <div className={styles.title}>預約記錄</div>

      <div className={styles.toolbar}>
        <SegmentedControl value={filter} onChange={setFilter} options={FILTERS} />
        <input
          className={styles.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜尋姓名或場地…"
        />
        <div className={styles.count}>共 {filtered.length} 筆</div>
      </div>

      <div className={styles.tableCard}>
        <div className={`${styles.row} ${styles.headRow}`}>
          {['', '使用者', '項目', '日期', '時段', '狀態'].map((h, i) => (
            <div key={i} className={styles.headCell}>
              {h}
            </div>
          ))}
        </div>
        <div className={styles.tableBody}>
          {filtered.map((b) => (
            <div
              key={b.id}
              className={`${styles.row} ${selected === b.id ? styles.rowSelected : ''}`}
              onClick={() => setSelected(selected === b.id ? null : b.id)}
              role="button"
              tabIndex={0}
            >
              <Avatar size={28}>{b.avatar}</Avatar>
              <div className={styles.cellName}>{b.user}</div>
              <div className={styles.cell}>{b.type === 'venue' ? b.venueName : b.className}</div>
              <div className={styles.cellMuted}>{b.date.slice(5)}</div>
              <div className={styles.cell}>{b.hour}:00</div>
              <div className={styles.cell}>
                <StatusBadge status={b.checkedIn ? 'checkedin' : b.status} />
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className={styles.empty}>查無符合條件的預約</div>}
        </div>
      </div>

      {selectedBooking && (
        <div className={styles.actionPanel}>
          <div className={styles.actionText}>
            已選取：<strong>{selectedBooking.user}</strong> —{' '}
            {selectedBooking.type === 'venue'
              ? selectedBooking.venueName
              : selectedBooking.className}{' '}
            {selectedBooking.date} {selectedBooking.hour}:00
          </div>
          {!selectedBooking.checkedIn && selectedBooking.status === 'confirmed' && (
            <Button
              size="sm"
              variant="success"
              onClick={() => patch(selectedBooking.id, { checkedIn: true })}
            >
              ✓ 報到
            </Button>
          )}
          {selectedBooking.status === 'confirmed' && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => patch(selectedBooking.id, { status: 'cancelled' })}
            >
              取消預約
            </Button>
          )}
          {selectedBooking.status === 'cancelled' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => patch(selectedBooking.id, { status: 'confirmed' })}
            >
              恢復預約
            </Button>
          )}
          {selectedBooking.status === 'waitlist' && (
            <Button size="sm" onClick={() => patch(selectedBooking.id, { status: 'confirmed' })}>
              升為正取
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminBookings
