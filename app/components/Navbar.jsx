/**
 * components/Navbar.jsx
 *
 * Top navigation bar + sidebar dots.
 *
 * Optimisations:
 *   - NavButton and NavDot are memo'd — they only re-render when their
 *     own `active` prop or the accent color changes.
 *   - goTo callbacks are passed in as a stable memoized array from the
 *     parent, so clicking any button doesn't re-render its siblings.
 *   - layoutId="nav-line" uses Framer's shared layout animation —
 *     smoother than CSS transitions for the underline movement.
 */

import { memo } from 'react'
import { motion } from 'framer-motion'
import { SECTIONS } from '../constants'

// ── NavButton ─────────────────────────────────────────────────────────────────
const NavButton = memo(function NavButton({ section, active, onClick }) {
  return (
    <button
      className="nav-btn"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      style={{ color: active ? section.accent : 'rgba(245,240,232,0.45)' }}
    >
      {section.label}
      {active && (
        <motion.div
          layoutId="nav-line"
          style={{
            position: 'absolute', bottom: -2, left: 0, right: 0,
            height: '1.5px',
            background: section.accent,
            borderRadius: '1px',
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}
    </button>
  )
})

// ── NavDot ────────────────────────────────────────────────────────────────────
const NavDot = memo(function NavDot({ section, active, onClick }) {
  return (
    <button className="nav-dot-btn" onClick={onClick} title={section.label} aria-label={section.label}>
      <motion.div
        animate={{
          width:     active ? 10 : 6,
          height:    active ? 10 : 6,
          background: active ? section.accent : 'rgba(255,255,255,0.3)',
          boxShadow:  active ? `0 0 8px ${section.accent}` : 'none',
        }}
        transition={{ duration: 0.3 }}
        style={{ borderRadius: '50%' }}
      />
    </button>
  )
})

// ── Navbar ────────────────────────────────────────────────────────────────────
const Navbar = memo(function Navbar({ activeSection, isMobile, accent, navGoTo }) {
  return (
    <>
      <nav className="navbar">
        {/* Logo */}
        <div className="navbar-logo" aria-label="VetriVel">
          VETRI
          <motion.span animate={{ color: accent }} transition={{ duration: 0.5 }}>
            VEL
          </motion.span>
        </div>

        {/* Section links */}
        <div className="navbar-links" role="navigation" aria-label="Main navigation">
          {SECTIONS.map((s, i) => (
            <NavButton
              key={s.id}
              section={s}
              active={i === activeSection}
              onClick={navGoTo[i]}
            />
          ))}
        </div>
      </nav>

      {/* Sidebar dots — desktop only */}
      {!isMobile && (
        <div className="nav-dots" role="navigation" aria-label="Section dots">
          {SECTIONS.map((s, i) => (
            <NavDot
              key={s.id}
              section={s}
              active={i === activeSection}
              onClick={navGoTo[i]}
            />
          ))}
        </div>
      )}
    </>
  )
})

export default Navbar
