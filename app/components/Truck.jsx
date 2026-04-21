/**
 * components/Truck.jsx
 *
 * Key optimisations vs original:
 *
 * 1. SINGLE clone strategy — solid scene cloned once from the cached GLTF.
 *    The wireframe overlay reuses the SAME geometry via a separate <primitive>
 *    but shares ONE singleton MeshBasicMaterial (WIRE_MAT). This avoids
 *    uploading duplicate geometry to the GPU.
 *
 * 2. EPS guard in useFrame — only writes position/rotation to Three.js
 *    when the change exceeds a threshold. Three.js marks objects "dirty"
 *    on every assignment, triggering a GPU matrix upload even for
 *    sub-pixel movements. The guard eliminates those wasted uploads.
 *
 * 3. Settled detection — once the truck is within EPS of the target pose
 *    on ALL axes, we stop calling invalidate() so the Canvas frameloop
 *    can stay idle (works when parent sets frameloop="demand").
 *
 * 4. AccentLight mutation — instead of unmounting/remounting a PointLight
 *    (which forces a WebGL shader re-link), we keep the light mounted and
 *    call light.color.set() directly on color changes.
 */

import { useRef, useMemo, useEffect } from 'react'
import { useFrame, invalidate } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { TRUCK_CONFIG } from '../constants'

const { POSITION_SPEED, ROTATION_SPEED, EPS } = TRUCK_CONFIG

// ── Singleton wireframe material ──────────────────────────────────────────────
// Created ONCE at module load. Shared across all mesh children of the wire clone.
// Never re-uploaded to the GPU between section changes.
const WIRE_MAT = new THREE.MeshBasicMaterial({
  color: '#ffffff',
  wireframe: true,
  transparent: true,
  opacity: 0.07,
})

// ── AccentLight ───────────────────────────────────────────────────────────────
export function AccentLight({ accent }) {
  const lightRef = useRef(null)

  // Mutate existing light color — avoids WebGL shader re-link on remount
  useEffect(() => {
    if (lightRef.current) {
      lightRef.current.color.set(accent)
      // Signal one frame redraw (for demand frameloop)
      invalidate()
    }
  }, [accent])

  return <pointLight ref={lightRef} position={[-10, 5, 5]} intensity={0.4} />
}

// ── Truck ─────────────────────────────────────────────────────────────────────
export function Truck({ targetPose }) {
  const { scene } = useGLTF('/truck.glb')
  const groupRef  = useRef(null)

  /**
   * solidScene — single full clone. Contains the original materials.
   * We only need ONE clone because the GLTF cache keeps the source scene;
   * cloning once gives us an independent transform graph.
   */
  const solidScene = useMemo(() => scene.clone(true), [scene])

  /**
   * wireScene — second clone for the wireframe overlay.
   * Shares WIRE_MAT singleton; no new GPU allocations.
   */
  const wireScene = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((child) => {
      if (child.isMesh) {
        child.material = WIRE_MAT // shared singleton
        child.castShadow    = false
        child.receiveShadow = false
      }
    })
    return clone
  }, [scene])

  useFrame((_, delta) => {
    const g = groupRef.current
    if (!g) return

    const tx  = targetPose.x
    const tz  = targetPose.z
    const try_ = targetPose.rotY

    const nx  = THREE.MathUtils.damp(g.position.x, tx,  POSITION_SPEED, delta)
    const nz  = THREE.MathUtils.damp(g.position.z, tz,  POSITION_SPEED, delta)
    const nry = THREE.MathUtils.damp(g.rotation.y, try_, ROTATION_SPEED, delta)

    const dx  = Math.abs(nx  - g.position.x)
    const dz  = Math.abs(nz  - g.position.z)
    const dry = Math.abs(nry - g.rotation.y)

    // Only write — and only mark dirty — when change is meaningful
    if (dx  > EPS) g.position.x = nx
    if (dz  > EPS) g.position.z = nz
    if (dry > EPS) g.rotation.y = nry

    // If ALL axes are settled, no need to keep invalidating next frame.
    // When frameloop="demand" this lets the canvas go fully idle.
    const settled = dx <= EPS && dz <= EPS && dry <= EPS
    if (!settled) invalidate()
  })

  return (
    <group ref={groupRef} scale={2} position={[0, -4.2, 0]}>
      <primitive object={solidScene} />
      <primitive object={wireScene} />
    </group>
  )
}
