import { useEffect, useState } from 'react'

import styles from './AdminVenues.module.css'

import { getVenueAvailability, updateVenueAvailability } from '@/features/admin/api/adminApi'
import { useVenues } from '@/features/venue-booking/hooks/useVenues'
import { BOOKING_HOURS, DAY_LABELS_FULL } from '@/shared/lib/date'
import { Button, PillSelect, WeekGridShell } from '@/shared/ui'

/** Visual availability editor — toggling an hour closes/opens it for the venue. */
function AdminVenues() {
  const venues = useVenues()
  const [selected, setSelected] = useState(null)
  const [closedHours, setClosedHours] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!selected && venues.length) setSelected(venues[0].id)
  }, [venues, selected])

  useEffect(() => {
    if (!selected) return
    getVenueAvailability(selected)
      .then((d) => {
        const map = {}
        ;(d.closedHours || []).forEach((h) => (map[h] = true))
        setClosedHours(map)
      })
      .catch(() => setClosedHours({}))
  }, [selected])

  const toggleHour = (h) => setClosedHours((prev) => ({ ...prev, [h]: !prev[h] }))

  const save = async () => {
    setSaving(true)
    try {
      const hours = Object.keys(closedHours)
        .filter((h) => closedHours[h])
        .map(Number)
      await updateVenueAvailability(selected, hours)
    } finally {
      setSaving(false)
    }
  }

  const venue = venues.find((v) => v.id === selected)
  const headerCells = DAY_LABELS_FULL.map((d) => <span key={d}>{d}</span>)

  const renderCell = (_colIndex, hour) => {
    const closed = closedHours[hour]
    return (
      <div
        className={`${styles.cell} ${closed ? styles.closed : styles.open}`}
        onClick={() => toggleHour(hour)}
        role="button"
        tabIndex={0}
      >
        {closed ? '關' : '開'}
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.title}>場地管理</div>

      <PillSelect
        value={selected}
        onChange={setSelected}
        options={venues.map((v) => ({ value: v.id, label: `${v.emoji} ${v.name}` }))}
      />

      <div className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <div className={styles.cardTitle}>
              {venue?.emoji} {venue?.name} — 可用時段設定
            </div>
            <div className={styles.cardSub}>點擊格子可關閉/開放時段，灰色 = 關閉</div>
          </div>
          <Button size="sm" onClick={save} disabled={saving}>
            {saving ? '儲存中…' : '儲存變更'}
          </Button>
        </div>
        <div className={styles.gridScroll}>
          <WeekGridShell
            headerCells={headerCells}
            hours={BOOKING_HOURS}
            timeColWidth={52}
            rowHeight={34}
            minWidth={560}
            gap
            renderHourLabel={(h) => <span className={styles.hourLabel}>{h}:00</span>}
            renderCell={renderCell}
          />
        </div>
      </div>
    </div>
  )
}

export default AdminVenues
