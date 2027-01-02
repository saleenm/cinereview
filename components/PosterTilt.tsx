'use client'

import { useEffect } from 'react'

/**
 * Posters lean toward the pointer, with a glint of light where it rests,
 * like a printed poster turned under the lobby lamps. One listener serves the
 * whole page; it only runs with a mouse and when motion is allowed.
 */
export default function PosterTilt() {
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let el: HTMLElement | null = null
    let frame = 0
    const reset = (p: HTMLElement) => { p.classList.remove('tilting'); p.style.removeProperty('--rx'); p.style.removeProperty('--ry') }
    const move = (e: PointerEvent) => {
      const p = (e.target as Element | null)?.closest?.<HTMLElement>('.poster') ?? null
      if (p !== el) { if (el) reset(el); el = p }
      if (!p) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const b = p.getBoundingClientRect()
        const x = (e.clientX - b.left) / b.width
        const y = (e.clientY - b.top) / b.height
        p.classList.add('tilting')
        p.style.setProperty('--rx', `${(0.5 - y) * 14}deg`)
        p.style.setProperty('--ry', `${(x - 0.5) * 16}deg`)
        p.style.setProperty('--gx', `${x * 100}%`)
        p.style.setProperty('--gy', `${y * 100}%`)
      })
    }
    const out = () => { if (el) reset(el); el = null }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', out)
    window.addEventListener('blur', out)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', out)
      window.removeEventListener('blur', out)
    }
  }, [])
  return null
}
