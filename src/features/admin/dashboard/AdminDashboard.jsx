import styles from './AdminDashboard.module.css'

import { Avatar, StatCard, StatusBadge } from '@/shared/ui'

/** Admin dashboard: KPI cards + today's hourly chart + today's bookings. */
function AdminDashboard({ data }) {
  if (!data) return <div className={styles.title}>載入中…</div>
  const { stats, hourCounts = [], todayBookings = [], dateLabel } = data
  const maxCount = Math.max(...hourCounts.map((x) => x.count), 1)

  return (
    <div className={styles.wrap}>
      <div>
        <div className={styles.title}>儀表板</div>
        <div className={styles.dateLabel}>{dateLabel}</div>
      </div>

      <div className={styles.stats}>
        <StatCard value={stats.today} label="今日預約" delta={stats.todayDelta} icon="📅" />
        <StatCard value={stats.confirmed} label="確認中" icon="✅" />
        <StatCard value={stats.waitlisted} label="候補中" icon="⏳" />
        <StatCard value={stats.cancelled} label="已取消" icon="❌" />
      </div>

      <div className={styles.card}>
        <div className={styles.cardTitle}>今日各時段預約量</div>
        <div className={styles.chart}>
          {hourCounts.map(({ h, count }) => (
            <div key={h} className={styles.bar}>
              <div
                className={styles.barFill}
                style={{
                  height: `${(count / maxCount) * 68 + (count > 0 ? 4 : 0)}px`,
                  background: count > 0 ? 'var(--color-accent)' : 'var(--color-border-soft)',
                  minHeight: count > 0 ? 8 : 2,
                }}
              />
              <span className={styles.barLabel}>{h}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.listCard}>
        <div className={styles.listHead}>今日預約</div>
        {todayBookings.length === 0 && <div className={styles.empty}>今日尚無預約</div>}
        {todayBookings.map((b) => (
          <div key={b.id} className={styles.row}>
            <Avatar size={32}>{b.avatar}</Avatar>
            <div className={styles.rowBody}>
              <div className={styles.rowName}>{b.user}</div>
              <div className={styles.rowMeta}>
                {b.type === 'venue' ? b.venueName : b.className} · {b.hour}:00
              </div>
            </div>
            <StatusBadge status={b.checkedIn ? 'checkedin' : b.status} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default AdminDashboard
