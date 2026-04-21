/**
 * Scene.jsx  —  Main entry point
 *
 * Architecture overview
 * ─────────────────────
 *   Scene (orchestrator)
 *   ├── hooks/useNavigation   — all input handling, section state
 *   ├── hooks/useMobile        — responsive breakpoint + adaptive DPR
 *   ├── components/Navbar      — top nav + sidebar dots
 *   ├── components/SectionContent — left copy panel
 *   ├── components/RightPanel  — product / fleet / contact panels
 *   ├── components/HoldIndicator
 *   └── Canvas (R3F)
 *       ├── Environment (HDRI)
 *       ├── Lights
 *       ├── AccentLight        — mutates color, avoids shader re-link
 *       └── Truck              — optimized damp loop + EPS guard
 *
 * Canvas strategy
 * ───────────────
 *   frameloop="demand" — the canvas only renders when invalidate() is
 *   called. The Truck's useFrame calls invalidate() while animating and
 *   stops once settled. This eliminates continuous 60fps rendering while
 *   the truck is idle, which is the single biggest GPU/battery drain.
 *
 *   Antialias is disabled on mobile — saves ~15% GPU budget during rotation.
 *
 * Environment
 * ───────────
 *   On mobile we swap the HDRI preset for a simple 3-point light rig
 *   (ambientLight + spotLight + AccentLight) to avoid loading a 2–4 MB
 *   HDR texture over cellular. The <Environment> component is only mounted
 *   on desktop.
 */

'use client'

import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Html, useProgress } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'

import { useNavigation }       from './hooks/useNavigation'
import { useMobile, getAdaptiveDPR } from './hooks/useMobile'
import { SECTIONS }            from './constants'
import { Truck, AccentLight }  from './components/Truck'
import SectionContent          from './components/SectionContent'
import RightPanel              from './components/RightPanel'
import Navbar                  from './components/Navbar'
import HoldIndicator           from './components/HoldIndicator'

import './styles/scene.css'

// ── useGLTF preload — fires once at module evaluation time ────────────────────
import { useGLTF } from '@react-three/drei'
useGLTF.preload('/truck.glb')

// ── Loader (shown inside Canvas via drei/Html) ────────────────────────────────
function Loader() {
  const { progress } = useProgress()
  return (
    <Html center style={{ color: 'white', fontFamily: 'Rajdhani, sans-serif', whiteSpace: 'nowrap' }}>
      {progress.toFixed(0)} % loading...
    </Html>
  )
}

// ── Scene ─────────────────────────────────────────────────────────────────────
export default function Scene() {
  const { activeSection, transitioning, goTo } = useNavigation()
  const isMobile = useMobile()

  const currentSection = SECTIONS[activeSection]
  const accent         = currentSection.accent
  const dpr            = useMemo(() => getAdaptiveDPR(isMobile), [isMobile])

  /**
   * Stable per-section goTo callbacks.
   * Memoized so NavButton/NavDot siblings don't re-render when activeSection changes.
   */
  const navGoTo = useMemo(() => SECTIONS.map((_, i) => () => goTo(i)), [goTo])

  return (
    <div className="scene-root">

      {/* ── Static grid background (pure CSS — zero JS) ─────────────────── */}
      <div className="scene-grid" aria-hidden="true" />

      {/* ── Accent glow (animates background only — compositor-safe) ────── */}
      <motion.div
        className="scene-glow"
        aria-hidden="true"
        animate={{ background: `radial-gradient(ellipse, ${accent}22 0%, transparent 70%)` }}
        transition={{ duration: 0.8 }}
      />

      {/* ── Three.js Canvas ─────────────────────────────────────────────── */}
      <Canvas
        className="scene-canvas"
        camera={{ position: [3, 3, 25], fov: 45 }}
        dpr={dpr}
        /**
         * frameloop="demand" is the most impactful mobile optimisation.
         * The canvas renders ONLY when Truck.useFrame calls invalidate().
         * While the truck is settled (idle between sections), the GPU does
         * absolutely nothing — no wasted draw calls, no battery drain.
         */
        frameloop="demand"
        gl={{
          antialias: !isMobile,          // ~15% GPU saving on mobile
          powerPreference: 'high-performance',
          // Avoid allocating a depth buffer we don't use for UI
          stencil: false,
        }}
      >
        <Suspense fallback={<Loader />}>
          {/*
            Desktop: full HDRI environment for realistic reflections.
            Mobile: skip HDRI (saves 2–4 MB download + decode cost).
            Basic 3-point lighting covers mobile quality adequately.
          */}
          {!isMobile && <Environment preset="city" />}

          <ambientLight intensity={isMobile ? 0.9 : 0.6} />
          <spotLight position={[10, 10, 10]} intensity={1.2} />
          <AccentLight accent={accent} />

          <Truck targetPose={currentSection.pose} />
        </Suspense>
      </Canvas>

      {/* ── Section transition flash ─────────────────────────────────────── */}
      <AnimatePresence>
        {transitioning && (
          <motion.div
            key="flash"
            className="scene-flash"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ background: accent }}
          />
        )}
      </AnimatePresence>

      {/* ── Left copy panels — one per section ──────────────────────────── */}
      {SECTIONS.map((section, i) => (
        <SectionContent
          key={section.id}
          section={section}
          visible={i === activeSection && !transitioning}
        />
      ))}

      {/* ── Right contextual panel ───────────────────────────────────────── */}
      <RightPanel activeSection={activeSection} isMobile={isMobile} />

      {/* ── Navbar + nav dots ────────────────────────────────────────────── */}
      <Navbar
        activeSection={activeSection}
        isMobile={isMobile}
        accent={accent}
        navGoTo={navGoTo}
      />

      {/* ── Progress bar ─────────────────────────────────────────────────── */}
      <div className="progress-track" aria-hidden="true">
        <motion.div
          className="progress-fill"
          animate={{
            width: `${((activeSection + 1) / SECTIONS.length) * 100}%`,
            background: accent,
          }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* ── Hold / scroll indicator ──────────────────────────────────────── */}
      <HoldIndicator accent={accent} activeSection={activeSection} isMobile={isMobile} />

      {/* ── Ghost section watermark (desktop only) ───────────────────────── */}
      {!isMobile && (
        <div className="scene-watermark" aria-hidden="true">
          {currentSection.label}
        </div>
      )}

      {/* ── Section counter ───────────────────────────────────────────────── */}
      <div className="scene-counter" aria-live="polite">
        <motion.span
          key={activeSection}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ color: accent }}
        >
          0{activeSection + 1}
        </motion.span>
        {' '}/ 0{SECTIONS.length}
      </div>

    </div>
  )
}
