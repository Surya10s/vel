/**
 * components/SectionContent.jsx
 *
 * Left-side section panel (label → heading → divider → body → CTA).
 *
 * Optimisations:
 *   - Wrapped in React.memo — only re-renders when `section` or `visible` changes.
 *   - All style objects that depend only on `accent` are memoized via useMemo.
 *   - Static layout classes live in scene.css — no inline style objects per render.
 *   - Framer-motion variants are imported from constants (stable object refs).
 */

import { memo, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { VARIANTS } from '../constants'

// Transition shared across all section panels
const PANEL_TRANSITION = { duration: 0.55, ease: [0.16, 1, 0.3, 1] }

const SectionContent = memo(function SectionContent({ section, visible }) {
  // Only recomputed when accent color changes (1–2× per user session)
  const accentStyles = useMemo(() => ({
    label:   { color: section.accent },
    divider: { background: section.accent },
    cta:     {
      border: `1.5px solid ${section.accent}`,
      color:  section.accent,
    },
    ctaHover: { background: section.accent, color: '#111' },
  }), [section.accent])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={section.id}
          className="section-panel"
          initial={VARIANTS.fadeLeft.initial}
          animate={VARIANTS.fadeLeft.animate}
          exit={VARIANTS.fadeLeft.exit}
          transition={PANEL_TRANSITION}
        >
          {/* Label */}
          <motion.p
            className="section-label"
            style={accentStyles.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            ── {section.label}
          </motion.p>

          {/* Heading */}
          <motion.h1
            className="section-heading"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
          >
            {section.heading}
          </motion.h1>

          {/* Accent divider */}
          <motion.div
            className="section-divider"
            style={accentStyles.divider}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          />

          {/* Body copy */}
          <motion.p
            className="section-body"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            {section.sub}
          </motion.p>

          {/* CTA — rendered only when section defines one */}
          {section.cta && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
            >
              <a
                href={section.cta.href}
                className="section-cta"
                style={accentStyles.cta}
                onMouseEnter={e => Object.assign(e.currentTarget.style, accentStyles.ctaHover)}
                onMouseLeave={e => Object.assign(e.currentTarget.style, accentStyles.cta)}
              >
                {section.cta.label}
              </a>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
})

export default SectionContent
