/**
 * hooks/useMobile.js
 *
 * Returns true when viewport width < 768px.
 *
 * Optimisations:
 *   - Uses requestAnimationFrame debouncing (not setTimeout) to coalesce
 *     rapid resize events without delaying a full frame.
 *   - Detects low-end devices via hardwareConcurrency for DPR capping.
 */

import { useState, useEffect } from 'react'

const BREAKPOINT = 768

/** Returns [isMobile, dpr] */
export function useMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < BREAKPOINT : false
  )

  useEffect(() => {
    let raf
    const check = () => setIsMobile(window.innerWidth < BREAKPOINT)
    const debounced = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(check) }
    window.addEventListener('resize', debounced)
    return () => { window.removeEventListener('resize', debounced); cancelAnimationFrame(raf) }
  }, [])

  return isMobile
}

/**
 * Pick pixel-ratio range based on device capability.
 * Low-end mobile (≤4 cores) → hard [1, 1] cap to avoid GPU overload.
 * Mid-range mobile           → [1, 1.5]
 * Desktop                   → [1, 2]
 */
export function getAdaptiveDPR(isMobile) {
  if (!isMobile) return [1, 2]
  const cores = typeof navigator !== 'undefined' ? (navigator.hardwareConcurrency ?? 4) : 4
  return cores <= 4 ? [1, 1] : [1, 1.5]
}
