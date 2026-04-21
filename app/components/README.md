# VetriVel Scene — Production Refactor

## File Structure

```
vetri-scene/
├── Scene.jsx                  ← Main entry point (thin orchestrator)
├── styles/
│   └── scene.css              ← All layout, typography, CSS tokens
├── constants/
│   └── index.js               ← Data, animation variants, config
├── hooks/
│   ├── useNavigation.js       ← All input handling & section state
│   └── useMobile.js           ← Responsive breakpoint + adaptive DPR
└── components/
    ├── Truck.jsx              ← 3D truck + AccentLight
    ├── SectionContent.jsx     ← Left copy panel
    ├── RightPanel.jsx         ← Product / fleet / contact panels
    ├── Navbar.jsx             ← Top nav + sidebar dots
    └── HoldIndicator.jsx      ← Circular progress ring
```

---

## Critical Optimisations (by impact)

### 1. `frameloop="demand"` — biggest GPU win
The canvas now renders **only when `invalidate()` is called**. The Truck's
`useFrame` calls `invalidate()` while animating, and stops once all axes
settle within `EPS`. When the truck is idle, the GPU does **nothing** — no
draw calls, no battery drain. This is the single most impactful change for
mobile FPS and battery life.

### 2. EPS guard in `useFrame`
Three.js marks objects "dirty" on every property assignment, triggering
a GPU matrix upload even for sub-pixel movements. The EPS check (`> 0.0005`)
skips writes when the change is imperceptible. On mobile this eliminates
hundreds of wasted GPU uploads per second during the tail of an animation.

### 3. Environment HDRI — conditional load
On mobile, `<Environment preset="city">` is not mounted. The HDRI preset
downloads 2–4 MB and occupies a cube texture slot on the GPU. Instead,
mobile gets a boosted ambient light + spot + accent point light, which
looks good enough and saves significant load time on cellular.

### 4. Singleton wireframe material (`WIRE_MAT`)
Created once at module load. All mesh children of the wireframe clone share
the exact same material reference — only one GPU upload ever occurs.

### 5. `AccentLight` — color mutation vs remount
Changing `pointLight.color.set()` on an existing light is a single uniform
update. Remounting the light (original code) forces WebGL to re-link the
shader program — an expensive stall visible as a frame hitch on mobile.

### 6. `stencil: false` on WebGL context
Avoids allocating a stencil buffer when we don't use it. Saves GPU memory
and slightly reduces per-frame overhead.

### 7. `antialias: !isMobile`
MSAA antialiasing can consume 15–25% of GPU time on mobile. Disabled on
mobile with no perceptible quality loss at typical phone viewing distance.

### 8. Adaptive DPR via `hardwareConcurrency`
Phones with ≤4 CPU cores get a hard `[1, 1]` pixel ratio cap instead of
`[1, 1.5]`. Reduces the number of fragments shaded by ~50% on low-end devices.

### 9. Hooks extracted (`useNavigation`, `useMobile`)
Event listeners (`wheel`, `touchstart`, `touchend`, `keydown`) are registered
once and never torn down/re-attached on unrelated re-renders. Previously, any
Scene state change could cause listener churn.

### 10. CSS over inline styles
All layout, typography, and spacing moved to `scene.css`. React no longer
allocates new style objects on every render. The browser's style engine
handles layout with zero JS overhead.

### 11. `memo()` on all leaf components
`SectionContent`, `RightPanel`, `ProductCard`, `Navbar`, `NavButton`, `NavDot`,
`HoldIndicator` — all wrapped in `React.memo`. They only re-render when their
specific props change.

### 12. Stable `navGoTo` callbacks
`useMemo(() => SECTIONS.map((_, i) => () => goTo(i)), [goTo])` creates the
callbacks once. Without this, every `setActiveSection` call created 4 new
arrow functions, causing all NavButton/NavDot children to re-render.

### 13. `decoding="async"` on all images
Moves JPEG/PNG decode off the main thread, preventing it from blocking the
animation frame that fires immediately after a section transition.

### 14. Font import in CSS
`@import` in `scene.css` is injected once by Next.js into the document head.
The original code embedded a `<style>` tag inside a component, which React
re-created on every render cycle.

---

## Bonus: Scalability Suggestions

### Asset optimisation (do these first)
- **Convert truck.glb to Draco-compressed GLB** — Draco compression typically
  achieves 60–90% geometry size reduction. Use `gltf-pipeline`:
  ```
  npx gltf-pipeline -i truck.glb -o truck-draco.glb --draco.compressionLevel 7
  ```
  Then add `<DracoLoader>` from `@react-three/drei`.

- **Downscale textures to 1024×1024** for mobile. Use separate texture atlases
  served via `<picture>` or the `sizes` attribute.

- **Use KTX2 / Basis compressed textures** for GPU-native texture formats that
  skip CPU decode entirely. drei's `useKTX2` handles this.

### Animation strategy improvements
- Replace `THREE.MathUtils.damp` with a custom spring that uses `invalidate()`
  only when velocity > threshold — gives snappier feel at section start and
  cleaner settle at end.
- Consider **GSAP + ScrollTrigger** if the section count grows — it handles
  complex multi-step timelines better than raw damp loops.

### Architecture at scale
- Move `SECTIONS` data to a CMS (Sanity, Contentful) — content editors can
  update products/copy without a deploy.
- Split `RightPanel` sub-panels into `React.lazy()` chunks — the product grid
  images and fleet panel only load when those sections are visited.
- Add `<Preload all />` from drei inside `<Suspense>` to warm the texture cache
  before the user navigates to section 2.

### Accessibility
- Add `role="region"` + `aria-label` to each section panel.
- Ensure keyboard focus is moved to the new section heading after navigation
  (`useEffect` → `headingRef.current.focus()`).
- Add `prefers-reduced-motion` media query to disable Framer-motion animations.
