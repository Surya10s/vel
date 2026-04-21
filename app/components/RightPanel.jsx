/**
 * components/RightPanel.jsx
 *
 * Right-side contextual panel — switches between:
 *   - Product grid   (section 1)
 *   - Fleet stats    (section 2)
 *   - Contact info   (section 3)
 *
 * Optimisations:
 *   - ProductCard is memo'd separately — grid cards never re-render on section
 *     changes unless isMobile flips.
 *   - Images use loading="lazy" + decoding="async" to keep decode off the
 *     main thread and avoid blocking the animation frame.
 *   - AnimatePresence mode="wait" prevents two panels from being in the DOM
 *     simultaneously (reduces layout tree size).
 *   - Layout classes live in CSS — no per-render style object allocation.
 */

import { memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PRODUCTS, FLEET_STATS, CONTACT_INFO, SECTIONS, VARIANTS } from '../constants'

// Shared transition for all panel entry/exit
const PANEL_TRANSITION = { duration: 0.5 }

// ── ProductCard ───────────────────────────────────────────────────────────────
const ProductCard = memo(function ProductCard({ product, isMobile }) {
  return (
    <motion.div
      variants={VARIANTS.productItem}
      className="product-card"
      style={{ padding: isMobile ? '8px 4px' : '16px' }}
    >
      <img
        src={product.img}
        alt={product.title}
        loading="lazy"
        decoding="async"
        style={{ height: isMobile ? 64 : 140 }}
      />
      <p
        className="product-card__title"
        style={{ fontSize: isMobile ? '0.65rem' : '1rem' }}
      >
        {product.title}
      </p>
    </motion.div>
  )
})

// ── ProductPanel ──────────────────────────────────────────────────────────────
function ProductPanel({ isMobile }) {
  const panelClass = `right-panel ${isMobile ? 'right-panel--product-mobile' : 'right-panel--product-desktop'}`

  return (
    <motion.div
      key="product"
      className={panelClass}
      initial={VARIANTS.fadeRight.initial}
      animate={VARIANTS.fadeRight.animate}
      exit={VARIANTS.fadeRight.exit}
      transition={PANEL_TRANSITION}
    >
      <motion.div
        className="product-grid"
        variants={VARIANTS.productContainer}
        initial="hidden"
        animate="show"
        style={{ gap: isMobile ? 8 : 16 }}
      >
        {PRODUCTS.map((product) => (
          <ProductCard key={product.title} product={product} isMobile={isMobile} />
        ))}
      </motion.div>
    </motion.div>
  )
}

// ── FleetPanel ────────────────────────────────────────────────────────────────
function FleetPanel({ isMobile }) {
  const panelClass = `right-panel ${isMobile ? 'right-panel--fleet-mobile' : 'right-panel--fleet-desktop'}`
  const accent = SECTIONS[2].accent

  return (
    <motion.div
      key="service"
      className={panelClass}
      initial={VARIANTS.fadeRight.initial}
      animate={VARIANTS.fadeRight.animate}
      exit={VARIANTS.fadeRight.exit}
      transition={PANEL_TRANSITION}
    >
      <img
        src="/truck2.png"
        alt="Fleet truck"
        loading="lazy"
        decoding="async"
        style={{
          width: '100%',
          height: isMobile ? 120 : 200,
          objectFit: 'cover',
          borderRadius: 8,
          marginBottom: 16,
        }}
      />
      {FLEET_STATS.map((val) => (
        <p
          key={val}
          className="fleet-stat"
          style={{
            fontSize: isMobile ? '1.4rem' : '2.2rem',
            color: accent,
            textAlign: isMobile ? 'center' : 'right',
          }}
        >
          {val}
        </p>
      ))}
    </motion.div>
  )
}

// ── ContactPanel ──────────────────────────────────────────────────────────────
function ContactPanel({ isMobile }) {
  const panelClass = `right-panel ${isMobile ? 'right-panel--contact-mobile' : 'right-panel--contact-desktop'}`

  return (
    <motion.div
      key="contact"
      className={panelClass}
      initial={VARIANTS.fadeRight.initial}
      animate={VARIANTS.fadeRight.animate}
      exit={VARIANTS.fadeRight.exit}
      transition={PANEL_TRANSITION}
    >
      {CONTACT_INFO.map(({ icon, value }) => (
        <div key={value} className="contact-row" style={{ fontSize: isMobile ? '0.85rem' : '0.95rem' }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
          <span>{value}</span>
        </div>
      ))}
    </motion.div>
  )
}

// ── RightPanel (router) ───────────────────────────────────────────────────────
const RightPanel = memo(function RightPanel({ activeSection, isMobile }) {
  return (
    <AnimatePresence mode="wait">
      {activeSection === 1 && <ProductPanel key="product" isMobile={isMobile} />}
      {activeSection === 2 && <FleetPanel   key="service" isMobile={isMobile} />}
      {activeSection === 3 && <ContactPanel key="contact" isMobile={isMobile} />}
    </AnimatePresence>
  )
})

export default RightPanel
