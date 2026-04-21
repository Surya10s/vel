/**
 * hooks/useNavigation.js
 *
 * Encapsulates all section-navigation logic:
 *   - wheel accumulation
 *   - touch swipe
 *   - keyboard arrows
 *   - hold-before-advance guard
 *
 * Keeping this outside the Scene component means:
 *   - Zero event listener teardown/reattach on unrelated re-renders
 *   - Logic is testable in isolation
 *   - Scene component stays clean and declarative
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { NAV_CONFIG, SECTIONS } from '../constants'

const { HOLD_MS, WHEEL_THRESHOLD, TOUCH_THRESHOLD, TRANSITION_MS } = NAV_CONFIG
const TOTAL = SECTIONS.length

export function useNavigation() {
  const [activeSection, setActiveSection]   = useState(0)
  const [transitioning,  setTransitioning]  = useState(false)

  // Refs avoid stale closures in event callbacks without re-registering listeners
  const activeSectionRef = useRef(0)
  const isAnimatingRef   = useRef(false)
  const canAdvanceRef    = useRef(false)
  const wheelAccumRef    = useRef(0)
  const holdTimerRef     = useRef(null)
  const touchStartYRef   = useRef(0)

  /** Navigate to a specific section index */
  const goTo = useCallback((idx) => {
    if (isAnimatingRef.current)            return
    if (idx === activeSectionRef.current)  return
    if (idx < 0 || idx >= TOTAL)           return

    isAnimatingRef.current = true
    canAdvanceRef.current  = false
    wheelAccumRef.current  = 0
    clearTimeout(holdTimerRef.current)

    setTransitioning(true)

    // Two-phase transition: fade out → swap content → fade in
    setTimeout(() => {
      activeSectionRef.current = idx
      setActiveSection(idx)
      setTransitioning(false)

      // Enforce a hold period before the user can advance again
      holdTimerRef.current = setTimeout(() => {
        canAdvanceRef.current  = true
        isAnimatingRef.current = false
      }, HOLD_MS)
    }, TRANSITION_MS)
  }, []) // no deps — all state accessed via refs

  /** Advance/retreat by delta (+1 or -1) */
  const step = useCallback((dir) => goTo(activeSectionRef.current + dir), [goTo])

  // ── Initial hold ──────────────────────────────────────────────────────────
  useEffect(() => {
    holdTimerRef.current = setTimeout(() => { canAdvanceRef.current = true }, HOLD_MS)
    return () => clearTimeout(holdTimerRef.current)
  }, [])

  // ── Wheel ─────────────────────────────────────────────────────────────────
  // NOTE: passive:false is required to call preventDefault and block native scroll.
  // However, this blocks the browser's scroll compositor thread.
  // Mitigation: only preventDefault when a transition would actually happen.
  useEffect(() => {
    const onWheel = (e) => {
      if (!canAdvanceRef.current) return
      wheelAccumRef.current += e.deltaY

      if (Math.abs(wheelAccumRef.current) < WHEEL_THRESHOLD) return

      // Only now prevent default (avoids blocking compositor on small deltas)
      e.preventDefault()
      const dir = wheelAccumRef.current > 0 ? 1 : -1
      wheelAccumRef.current = 0
      step(dir)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [step])

  // ── Touch ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const onTouchStart = (e) => { touchStartYRef.current = e.touches[0].clientY }
    const onTouchEnd   = (e) => {
      if (!canAdvanceRef.current) return
      const dy = touchStartYRef.current - e.changedTouches[0].clientY
      if (Math.abs(dy) < TOUCH_THRESHOLD) return
      step(dy > 0 ? 1 : -1)
    }
    // passive:true — touch listeners never need to block scroll
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend',   onTouchEnd,   { passive: true })
    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend',   onTouchEnd)
    }
  }, [step])

  // ── Keyboard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (!canAdvanceRef.current) return
      if (e.key === 'ArrowDown' || e.key === 'PageDown') step(1)
      if (e.key === 'ArrowUp'   || e.key === 'PageUp')   step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step])

  return { activeSection, transitioning, goTo }
}
