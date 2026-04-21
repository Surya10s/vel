/**
 * components/HoldIndicator.jsx
 *
 * Circular progress ring that fills during the hold period,
 * then reveals a SCROLL / END label.
 *
 * Memo'd — only re-renders when accent, activeSection, or isMobile changes.
 */

import { memo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { SECTIONS, SVG_DASH, NAV_CONFIG } from '../constants'

const HoldIndicator = memo(function HoldIndicator({ accent, activeSection, isMobile }) {
  const [held, setHeld] = useState(false)

  useEffect(() => {
    setHeld(false)
    const t = setTimeout(() => setHeld(true), NAV_CONFIG.HOLD_MS)
    return () => clearTimeout(t)
  }, [activeSection])

  const isLast = activeSection === SECTIONS.length - 1

  return (
    <div
      className="hold-indicator"
      aria-hidden="true"
      style={{ bottom: isMobile ? 20 : 40 }}
    >
      <svg width="32" height="32" viewBox="0 0 32 32" style={{ transform: 'rotate(-90deg)' }}>
        {/* Track */}
        <circle cx="16" cy="16" r="12" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
        {/* Fill — keyed on activeSection to retrigger animation on every section */}
        <motion.circle
          key={activeSection}
          cx="16" cy="16" r="12"
          fill="none"
          stroke={accent}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={SVG_DASH}
          initial={{ strokeDashoffset: SVG_DASH }}
          animate={{ strokeDashoffset: held ? 0 : SVG_DASH }}
          transition={{ duration: 0.9, ease: 'linear' }}
        />
      </svg>

      <motion.span
        animate={{ opacity: held ? 0.6 : 0.2 }}
        transition={{ duration: 0.3 }}
      >
        {held ? (isLast ? 'END' : 'SCROLL') : 'HOLD'}
      </motion.span>
    </div>
  )
})

export default HoldIndicator
