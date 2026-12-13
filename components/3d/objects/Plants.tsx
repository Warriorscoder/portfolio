"use client"

import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { Toon, Ink } from "../materials"
import { PALETTE } from "../palette"

// Monstera leaf: a heart-ish outline with three slits per side.
function monsteraShape() {
  const shape = new THREE.Shape()
  const outline: [number, number][] = []
  const steps = 48
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2
    // Rounded leaf, pointed tip at the top, notch at the stem.
    const r = 0.5 * (1 - 0.18 * Math.cos(t * 2)) * (1 - 0.12 * Math.sin(t))
    outline.push([Math.cos(t) * r * 0.85, Math.sin(t) * r + 0.45])
  }
  // Cut slits: pull every 8th point toward the midrib.
  outline.forEach((p, i) => {
    if (i % 8 === 4 && Math.abs(p[0]) > 0.15) outline[i] = [p[0] * 0.45, p[1] * 0.9 + 0.04]
  })
  shape.moveTo(0, 0)
  outline.forEach(([x, y]) => shape.lineTo(x, y))
  shape.lineTo(0, 0)
  return new THREE.ShapeGeometry(shape, 4)
}

function smallLeafShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.quadraticCurveTo(0.09, 0.07, 0, 0.18)
  shape.quadraticCurveTo(-0.09, 0.07, 0, 0)
  return new THREE.ShapeGeometry(shape, 4)
}

// Leaves fanning out of the pot: [yaw, tilt, stem length, scale]
const MONSTERA_LEAVES: [number, number, number, number][] = [
  [0, 0.25, 1.0, 0.9], [1.2, 0.6, 0.8, 0.75], [2.4, 0.5, 0.9, 0.8],
  [3.6, 0.7, 0.7, 0.7], [4.8, 0.45, 0.95, 0.85], [5.7, 0.8, 0.6, 0.6],
]

// Trailing vine strands over the shelf edge: x offset and length.
const VINE_STRANDS: [number, number][] = [[-0.15, 0.75], [0.05, 0.55], [0.22, 0.9]]

export function Plants() {
  const monsteraRef = useRef<THREE.Group>(null)
  const vineRef = useRef<THREE.Group>(null)
  const leaf = useMemo(() => monsteraShape(), [])
  const smallLeaf = useMemo(() => smallLeafShape(), [])

  useFrame((state) => {
    const time = state.clock.elapsedTime
    if (monsteraRef.current) {
      monsteraRef.current.rotation.x = Math.sin(time * 0.5) * 0.03
      monsteraRef.current.rotation.z = Math.cos(time * 0.4) * 0.03
    }
    if (vineRef.current) vineRef.current.rotation.x = Math.sin(time * 0.6) * 0.04
  })

  return (
    <group>
      {/* DESK MONSTERA */}
      <group position={[6, 0, -1]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.3, 0.8, 24]} />
          <Toon color={PALETTE.coral} />
          <Ink thickness={0.02} />
        </mesh>
        {/* Soil */}
        <mesh position={[0, 0.79, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.37, 24]} />
          <Toon color="#4a3426" />
        </mesh>
        <group ref={monsteraRef} position={[0, 0.78, 0]}>
          {MONSTERA_LEAVES.map(([yaw, tilt, stem, scale], i) => (
            <group key={i} rotation={[0, yaw, 0]}>
              <group rotation={[tilt, 0, 0]}>
                <mesh position={[0, stem / 2, 0]}>
                  <cylinderGeometry args={[0.018, 0.022, stem, 6]} />
                  <Toon color={PALETTE.leafDark} />
                </mesh>
                {/* Leaf blade, angled out from the stem tip */}
                <mesh position={[0, stem, 0]} rotation={[-0.9, 0, 0]} scale={scale} geometry={leaf} castShadow>
                  <Toon color={i % 2 ? PALETTE.leaf : PALETTE.leafDark} doubleSided />
                </mesh>
              </group>
            </group>
          ))}
        </group>
      </group>

      {/* SHELF VINE — pot on the wall shelf with strands draping over the edge */}
      <group position={[-2.1, 6.65, -3.3]}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.15, 0.4, 20]} />
          <Toon color={PALETTE.mustard} />
          <Ink thickness={0.015} />
        </mesh>
        <mesh position={[0, 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.18, 20]} />
          <Toon color="#4a3426" />
        </mesh>
        <group ref={vineRef} position={[0, 0.4, 0.15]}>
          {VINE_STRANDS.map(([x, length], s) => {
            const count = Math.round(length / 0.09)
            return (
              <group key={s} position={[x, 0, 0]}>
                {Array.from({ length: count }, (_, i) => {
                  const t = i / count
                  // Arc forward over the shelf lip, then hang down.
                  const z = Math.min(t * 3, 1) * 0.35
                  const y = 0.05 - Math.max(0, t - 0.25) * length * 1.5
                  return (
                    <mesh
                      key={i}
                      position={[Math.sin(i * 1.7) * 0.04, y, z]}
                      rotation={[0.3, (i % 2 ? 1 : -1) * 0.9, (i % 2 ? 1 : -1) * 0.6]}
                      geometry={smallLeaf}
                    >
                      <Toon color={i % 3 ? PALETTE.leaf : PALETTE.leafDark} doubleSided />
                    </mesh>
                  )
                })}
              </group>
            )
          })}
        </group>
      </group>

      {/* ROCKET FIGURINE on the wall shelf */}
      <group position={[-0.3, 6.65, -3.3]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 0.4, 20]} />
          <Toon color={PALETTE.coral} />
          <Ink thickness={0.012} />
        </mesh>
        <mesh position={[0, 0.6, 0]} castShadow>
          <coneGeometry args={[0.1, 0.2, 20]} />
          <Toon color={PALETTE.paper} />
          <Ink thickness={0.012} />
        </mesh>
        <mesh position={[0, 0.36, 0.11]}>
          <circleGeometry args={[0.045, 16]} />
          <Toon color={PALETTE.teal} />
        </mesh>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle) => (
          <group key={angle} rotation={[0, angle, 0]}>
            <mesh position={[0.13, 0.14, 0]} castShadow>
              <boxGeometry args={[0.1, 0.18, 0.02]} />
              <Toon color={PALETTE.teal} />
              <Ink thickness={0.008} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
