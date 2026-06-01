import styles from './StatCard.module.css'

/** KPI card for the admin dashboard. */
function StatCard({ value, label, delta, icon }) {
  const positive = delta?.startsWith('+')
  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <span className={styles.label}>{label}</span>
        <span className={styles.icon}>{icon}</span>
      </div>
      <div className={styles.value}>{value}</div>
      {delta && <div className={positive ? styles.deltaUp : styles.deltaDown}>{delta} 較昨日</div>}
    </div>
  )
}

export default StatCard
