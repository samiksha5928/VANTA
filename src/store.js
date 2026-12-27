import { useEffect, useState } from 'react'
export function useLocal(key, initial) {
  const [value, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vanta-' + key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem('vanta-' + key, JSON.stringify(value))
    } catch {}
  }, [key, value])
  return [value, set]
}
export const money = (n) => '₹' + n.toLocaleString('en-IN')
export const pic = (i) => window.__renders?.[i] ?? './shape' + i + '.webp'
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
