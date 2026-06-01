import styles from './MyBookings.module.css'

import { DAY_LABELS_FULL } from '@/shared/lib/date'
import { Badge, Button } from '@/shared/ui'

/**
 * "我的預約" — venue bookings (cancel / modify) + class bookings.
 * `venues` / `classes` provide display metadata for ids.
 */
function MyBookings({
  venueBookings,
  classBookings,
  venues,
  classes,
  onCancelVenue,
  onModifyVenue,
  onCancelClass,
  disabled,
}) {
  const venueById = (id) => venues.find((v) => v.id === id)
  const classById = (id) => classes.find((c) => c.id === id)

  const sortedVenues = [...venueBookings].sort(
    (a, b) =>
      new Date(`${a.date}T${String(a.hour).padStart(2, '0')}:00`) -
      new Date(`${b.date}T${String(b.hour).padStart(2, '0')}:00`)
  )

  return (
    <div className={styles.wrap}>
      <section>
        <div className={styles.sectionTitle}>場地預約</div>
        {sortedVenues.length === 0 && <div className={styles.empty}>尚無場地預約</div>}
        <div className={styles.list}>
          {sortedVenues.map((b) => {
            const venue = venueById(b.venueId)
            const d = new Date(b.date)
            return (
              <div key={b.id} className={styles.item}>
                <div className={styles.iconBox} style={{ background: 'var(--color-purple-soft)' }}>
                  {venue?.emoji}
                </div>
                <div className={styles.itemBody}>
                  <div className={styles.itemName}>{venue?.name}</div>
                  <div className={styles.itemMeta}>
                    {d.toLocaleDateString('zh-TW', {
                      month: 'long',
                      day: 'numeric',
                      weekday: 'short',
                    })}{' '}
                    · {b.hour}:00–{b.hour + 1}:00
                  </div>
                </div>
                <Badge color="var(--color-purple)" bg="var(--color-purple-soft)">
                  已確認
                </Badge>
                <div className={styles.actions}>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onModifyVenue(b)}
                    disabled={disabled}
                  >
                    修改
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => onCancelVenue(b)}
                    disabled={disabled}
                  >
                    取消
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section>
        <div className={styles.sectionTitle}>課程報名</div>
        {classBookings.length === 0 && <div className={styles.empty}>尚無課程報名</div>}
        <div className={styles.list}>
          {classBookings.map((b) => {
            const cls = classById(b.classId)
            return (
              <div key={b.scheduleId} className={styles.item}>
                <div className={styles.iconBox} style={{ background: cls?.light }}>
                  🏃
                </div>
                <div className={styles.itemBody}>
                  <div className={styles.itemName}>{cls?.name}</div>
                  <div className={styles.itemMeta}>
                    {DAY_LABELS_FULL[b.day]} {b.hour}:00 · {cls?.coach}
                  </div>
                </div>
                {b.myStatus === 'enrolled' ? (
                  <Badge color="var(--color-success)" bg="var(--color-success-soft)">
                    已報名
                  </Badge>
                ) : (
                  <Badge color="var(--color-warning)" bg="var(--color-warning-soft)">
                    候補 #{b.myWaitPos}
                  </Badge>
                )}
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => onCancelClass(b)}
                  disabled={disabled}
                >
                  取消
                </Button>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default MyBookings
