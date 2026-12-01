import { useEffect, useState } from 'react'

/**
 * useState that remembers its value in this browser (localStorage), so a
 * prototype walkthrough keeps the bag, wishlist and demo orders between pages
 * and reloads. Falls back to memory when storage is unavailable.
 */
export function useLocalState<T>(key: string, initial: T, revive?: (raw: unknown) => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(`goodherb:${key}`)
      if (raw == null) return initial
      const parsed = JSON.parse(raw) as unknown
      return revive ? revive(parsed) : (parsed as T)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      window.localStorage.setItem(`goodherb:${key}`, JSON.stringify(value))
    } catch {
      /* storage unavailable: keep it in memory */
    }
  }, [key, value])
  return [value, setValue] as const
}
