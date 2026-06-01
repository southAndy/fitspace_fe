import { useState } from 'react'

import styles from './myBookingsModals.module.css'

import { DAY_LABELS, formatISODate } from '@/shared/lib/date'
import { Button, WeekGridShell } from '@/shared/ui'

const MODIFY_HOURS = [8, 9, 10, 11, 14, 15, 16, 17, 18, 19, 20]

/**
 * Pick a new slot for an existing booking. `venueSlots` is the selected
 * venue's availability map ({ 'date|hour': status }); only `available` cells
 * are selectable. Confirms with { date, hour }.
 */
function ModifyModal({ venue, weekDates, venueSlots, onConfirm, onClose }) {
  const [selected, setSelected] = useState(null) // { date, hour }

  const headerCells = weekDates.map((d, i) => (
    <div key={i} className={styles.modHead}>
      {DAY_LABELS[i]}
      <br />
      <span className={styles.modDate}>{d.getDate()}</span>
    </div>
  ))

  const renderCell = (colIndex, hour) => {
    const d = weekDates[colIndex]
    const ds = formatISODate(d)
    const selectable = venueSlots[`${ds}|${hour}`] === 'available'
    const isSelected = selected && selected.date === ds && selected.hour === hour
    return (
      <div
        className={`${styles.modCell} ${selectable ? styles.modFree : styles.modBlocked} ${
          isSelected ? styles.modSelected : ''
        }`}
        onClick={selectable ? () => setSelected({ date: ds, hour }) : undefined}
        role={selectable ? 'button' : undefined}
        tabIndex={selectable ? 0 : undefined}
      />
    )
  }

  return (
    <div style={{ maxWidth: 520, width: '100%' }}>
      <div className={styles.title}>修改預約 — {venue?.name}</div>
      <div className={styles.sub}>選擇新的時段（綠色格可選）</div>
      <div className={styles.modScroll}>
        <WeekGridShell
          headerCells={headerCells}
          hours={MODIFY_HOURS}
          timeColWidth={44}
          rowHeight={32}
          minWidth={420}
          gap
          renderHourLabel={(h) => <span className={styles.modHour}>{h}:00</span>}
          renderCell={renderCell}
        />
      </div>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onClose}>
          取消
        </Button>
        <Button disabled={!selected} onClick={() => selected && onConfirm(selected)}>
          確認修改
        </Button>
      </div>
    </div>
  )
}

export default ModifyModal
