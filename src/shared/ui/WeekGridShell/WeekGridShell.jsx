import { Fragment } from 'react'

import styles from './WeekGridShell.module.css'

/**
 * Reusable week × hours grid skeleton (member calendar, modify picker,
 * admin availability). The header cells and each body cell are supplied by
 * the caller via render props, so each feature controls content/interaction
 * while sharing the layout scaffolding.
 *
 * headerCells: ReactNode[] (length = number of columns, usually 7)
 * hours: number[]
 * renderHourLabel: (hour) => ReactNode
 * renderCell: (colIndex, hour) => ReactNode
 */
function WeekGridShell({
  headerCells,
  hours,
  renderHourLabel,
  renderCell,
  timeColWidth = 52,
  rowHeight = 40,
  minWidth = 600,
  gap = false,
}) {
  const cols = headerCells.length
  return (
    <div
      className={`${styles.grid} ${gap ? styles.gapped : ''}`}
      style={{
        gridTemplateColumns: `${timeColWidth}px repeat(${cols}, 1fr)`,
        minWidth,
      }}
    >
      <div className={styles.corner} />
      {headerCells.map((cell, i) => (
        <div key={`h-${i}`} className={styles.headCell}>
          {cell}
        </div>
      ))}

      {hours.map((hour) => (
        <Fragment key={hour}>
          <div className={styles.timeCell} style={{ height: rowHeight }}>
            {renderHourLabel ? renderHourLabel(hour) : <span>{hour}:00</span>}
          </div>
          {Array.from({ length: cols }, (_, ci) => (
            <div key={`${hour}-${ci}`} className={styles.bodyCell} style={{ height: rowHeight }}>
              {renderCell(ci, hour)}
            </div>
          ))}
        </Fragment>
      ))}
    </div>
  )
}

export default WeekGridShell
