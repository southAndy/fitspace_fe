import { useCallback, useEffect, useMemo, useState } from 'react'

import { getClassSchedules, getClasses } from '../api/classApi'

import { formatISODate, startOfWeek } from '@/shared/lib/date'

/**
 * Loads classes + this week's schedules and resolves each schedule's class
 * metadata (`cls`). Exposes `reload` so booking actions can refresh.
 */
export function useClassSchedules() {
  const [classes, setClasses] = useState([])
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)

  const weekStart = useMemo(() => formatISODate(startOfWeek(new Date())), [])

  const reload = useCallback(async () => {
    try {
      const [cls, sch] = await Promise.all([getClasses(), getClassSchedules(weekStart)])
      setClasses(cls)
      setSchedules(sch)
    } catch {
      setClasses([])
      setSchedules([])
    } finally {
      setLoading(false)
    }
  }, [weekStart])

  useEffect(() => {
    reload()
  }, [reload])

  const resolved = useMemo(
    () => schedules.map((s) => ({ ...s, cls: classes.find((c) => c.id === s.classId) })),
    [schedules, classes]
  )

  return { classes, schedules: resolved, loading, reload }
}
