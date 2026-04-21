/**
 * constants/index.js
 *
 * All hardcoded data and configuration values live here.
 * Keeping them outside components means zero re-creation cost per render.
 */

// ── Navigation sections ────────────────────────────────────────────────────
export const SECTIONS = [
  {
    id: 'home',
    label: 'HOME',
    heading: 'Building \nMaterial\nSupplier\nchennai - tn',
    sub: 'Premium Msand & gravel delivered across Chennai with our own fleet of trucks. From 5 tons to 50 tons — reliable supply, on-time delivery, every project.',
    cta: { label: '26 years', href: 'tel:9500007779' },
    accent: '#FFFFFF',
    // 3-D truck target pose for this section
    pose: { x: 13, y: 0, z: -5, rotY: 0 },
  },
  {
    id: 'product',
    label: 'PRODUCT',
    heading: 'OUR PRODUCTS',
    sub: 'High-quality building materials for every project scale',
    accent: '#ff6b35',
    pose: { x: 0, y: 0, z: -5, rotY: 0 },
  },
  {
    id: 'service',
    label: 'OUR FLEET',
    heading: 'Any size\nyour timeline.',
    sub: 'We own and operate every truck — no brokers, no surprises. Every delivery is tracked and confirmed before dispatch.',
    accent: '#00d4ff',
    pose: { x: 7, y: 0, z: 10, rotY: -Math.PI / 2 },
  },
  {
    id: 'contact',
    label: 'CONTACT',
    heading: 'Need materials \ntoday?',
    sub: 'Call or WhatsApp us to place your order. Fast delivery across Chennai with trusted quality and transparent pricing.',
    cta: { label: 'Get In Touch →', href: 'tel:9500007779' },
    accent: '#c084fc',
    pose: { x: -3, y: 12, z: 5, rotY: -Math.PI },
  },
]

// ── Product catalogue ──────────────────────────────────────────────────────
export const PRODUCTS = [
  { title: 'M Sand',       img: '/msand.jpg' },
  { title: 'White M Sand', img: '/white msand.jpg' },
  { title: 'P Sand',       img: '/psand.jpg' },
  { title: '20MM',         img: '/20mm.jpg' },
  { title: 'Aggregates',   img: '/aggregates.jpeg' },
  { title: 'Dust',         img: '/dust.jpg' },
]

// ── Fleet stats ────────────────────────────────────────────────────────────
export const FLEET_STATS = ['5 TON - 150 TON', 'SAME DAY DELIVERY']

// ── Contact info ───────────────────────────────────────────────────────────
export const CONTACT_INFO = [
  { icon: '📞', value: '9500007779' },
  { icon: '📍', value: 'Chennai, TN' },
]

// ── Navigation config ──────────────────────────────────────────────────────
export const NAV_CONFIG = {
  HOLD_MS: 900,          // ms before scroll advances to next section
  WHEEL_THRESHOLD: 100,  // wheel delta accumulation threshold
  TOUCH_THRESHOLD: 50,   // touch swipe distance threshold (px)
  TRANSITION_MS: 280,    // section swap delay (ms)
}

// ── Animation thresholds ───────────────────────────────────────────────────
export const TRUCK_CONFIG = {
  POSITION_SPEED: 3,     // damp speed for position
  ROTATION_SPEED: 2,     // damp speed for rotation
  EPS: 0.0005,           // min delta before writing to transform (saves GPU uploads)
}

// ── Shared framer-motion variants (stable refs — never recreated) ──────────
export const VARIANTS = {
  fadeLeft: {
    initial: { opacity: 0, x: -40 },
    animate: { opacity: 1, x: 0 },
    exit:    { opacity: 0, x: -40 },
  },
  fadeRight: {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    exit:    { opacity: 0, x: 40 },
  },
  productContainer: {
    hidden: {},
    show: { transition: { delayChildren: 0.1, staggerChildren: 0.07 } },
  },
  productItem: {
    hidden: { opacity: 0, y: 24, scale: 0.96 },
    show:   { opacity: 1, y: 0,  scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
  },
}

// ── TWO_PI_R for hold indicator SVG stroke ─────────────────────────────────
export const SVG_DASH = 2 * Math.PI * 12
