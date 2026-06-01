import { memo, useCallback, useMemo } from 'react'

import styles from './VenueCalendar.module.css'

import {
  BOOKING_HOURS,
  DAY_LABELS,
  formatISODate,
  formatMonthDay,
  isSameDay,
} from '@/shared/lib/date'
import { PillSelect, WeekGridShell } from '@/shared/ui'

const STATUS_LABEL = { available: '可預', mine: '我的' }

const LEGEND = [
  ['var(--slot-available-bg)', 'var(--slot-available-fg)', '可預約'],
  ['var(--slot-mine-bg)', 'var(--slot-mine-fg)', '我的預約'],
  ['var(--slot-taken-bg)', 'var(--slot-taken-fg)', '已佔用'],
]

/** A single calendar cell — memoized since the grid renders 16×7 of them. */
const SlotCell = memo(function SlotCell({ status, cls, isPast, isOffline, onClick }) {
  const interactive = !isPast && (status === 'available' || status === 'mine')
  const classNames = [styles.cell, styles[`slot_${status}`], isPast ? styles.past : '']
    .filter(Boolean)
    .join(' ')
  const dimmed = !isPast && isOffline && status === 'available'

  return (
    <div
      className={classNames}
      style={{
        opacity: isPast ? 0.35 : dimmed ? 0.6 : 1,
        cursor: interactive ? 'pointer' : 'default',
      }}
      onClick={interactive && !isOffline ? onClick : undefined}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
    >
      {!isPast && cls ? (
        <span
          className={styles.classTag}
          style={{ color: cls.color, background: cls.light, borderColor: `${cls.color}40` }}
        >
          {cls.name}
        </span>
      ) : (
        !isPast && <span className={styles.slotLabel}>{STATUS_LABEL[status] || ''}</span>
      )}
    </div>
  )
})

function VenueCalendar({
  venues,
  selectedVenueId,
  onSelectVenue,
  weekDates,
  weekOffset,
  onPrevWeek,
  onNextWeek,
  slots, // { 'date|hour': status } for the selected venue
  schedules, // [{ classId, day, hour }] with class meta resolved
  onSlotClick,
  isOffline,
  today,
}) {
  const categories = useMemo(() => [...new Set(venues.map((v) => v.category))], [venues])

  const classAt = useCallback(
    (dayIdx, hour) => schedules?.find((s) => s.day === dayIdx && s.hour === hour)?.cls || null,
    [schedules]
  )

  const handleSlotClick = useCallback(
    (dateStr, hour) => onSlotClick(selectedVenueId, dateStr, hour),
    [onSlotClick, selectedVenueId]
  )

  const headerCells = weekDates.map((d, i) => {
    const todayCell = isSameDay(d, today)
    return (
      <div key={i}>
        <div className={styles.dayLabel}>{DAY_LABELS[i]}</div>
        <div className={`${styles.dateNum} ${todayCell ? styles.dateToday : ''}`}>
          {d.getDate()}
        </div>
      </div>
    )
  })

  const renderCell = (colIndex, hour) => {
    const d = weekDates[colIndex]
    const ds = formatISODate(d)
    const status = slots[`${ds}|${hour}`] || 'available'
    const isToday = isSameDay(d, today)
    const isPast = (!isToday && d < today) || (isToday && hour <= today.getHours())
    const cls = status === 'taken' || status === 'full' ? classAt(colIndex, hour) : null
    return (
      <SlotCell
        status={status === 'full' ? 'taken' : status}
        cls={cls}
        isPast={isPast}
        isOffline={isOffline}
        onClick={() => handleSlotClick(ds, hour)}
      />
    )
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.venuePicker}>
        {categories.map((cat) => (
          <div key={cat} className={styles.categoryRow}>
            <span className={styles.categoryLabel}>{cat}</span>
            <PillSelect
              value={selectedVenueId}
              onChange={onSelectVenue}
              options={venues
                .filter((v) => v.category === cat)
                .map((v) => ({ value: v.id, label: v.name }))}
            />
          </div>
        ))}
      </div>

      <div className={styles.weekNav}>
        <button className={styles.navBtn} onClick={onPrevWeek} disabled={weekOffset <= 0}>
          ← 上週
        </button>
        <span className={styles.weekRange}>
          {formatMonthDay(weekDates[0])} – {formatMonthDay(weekDates[6])}
        </span>
        <button className={styles.navBtn} onClick={onNextWeek} disabled={weekOffset >= 1}>
          下週 →
        </button>
        <div className={styles.legend}>
          {LEGEND.map(([bg, c, label]) => (
            <span key={label} className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: bg, borderColor: c }} />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      <div className={styles.gridScroll}>
        <WeekGridShell
          headerCells={headerCells}
          hours={BOOKING_HOURS}
          renderHourLabel={(h) => <span>{h}:00</span>}
          renderCell={renderCell}
        />
      </div>
    </div>
  )
}

export default VenueCalendar
