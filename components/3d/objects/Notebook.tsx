"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { RoundedBox, Text } from "@react-three/drei"
import { Interactive } from "../interaction/Interactive"
import { useStore } from "@/store/useStore"
import { Toon, Ink } from "../materials"
import { PALETTE, FONT_URL } from "../palette"
import { Surface } from "../inworld/Surface"
import { ResumeContent } from "../inworld/ResumeContent"

// Sticky tabs on the page edge, one per resume page (Cover … Education).
const STICKY_TABS = [PALETTE.coral, PALETTE.mustard, PALETTE.teal, PALETTE.lavender, PALETTE.leaf]

export function Notebook() {
  const coverRef = useRef<THREE.Group>(null)
  const strapRef = useRef<THREE.Mesh>(null)
  const open = useStore((state) => state.activeObject === "notebook")

  useFrame((_, delta) => {
    const ease = 1 - Math.exp(-5 * delta)
    // Front cover swings open around the spine while the resume is shown.
    if (coverRef.current) {
      coverRef.current.rotation.z = THREE.MathUtils.lerp(coverRef.current.rotation.z, open ? Math.PI * 0.98 : 0, ease)
    }
    // Elastic strap slides off the page edge so it doesn't cross the open pages.
    if (strapRef.current) {
      strapRef.current.position.x = THREE.MathUtils.lerp(strapRef.current.position.x, open ? 1.0 : 0.6, ease)
    }
  })

  return (
    <Interactive id="notebook">
      <group position={[-5, 0, 2.1]} rotation={[0, 0.12, 0]}>
        {/* Back cover */}
        <RoundedBox args={[1.6, 0.02, 2.2]} radius={0.01} smoothness={4} position={[0, 0.01, 0]} castShadow receiveShadow>
          <Toon color={PALETTE.coral} />
        </RoundedBox>

        {/* Page block with stacked page-edge lines */}
        <RoundedBox args={[1.5, 0.15, 2.1]} radius={0.01} smoothness={2} position={[0.02, 0.09, 0]} receiveShadow>
          <Toon color={PALETTE.paper} />
          <Ink thickness={0.012} />
        </RoundedBox>
        {[0.045, 0.075, 0.105, 0.135].map((y) => (
          <group key={y}>
            <mesh position={[0.02, y, 1.051]}>
              <planeGeometry args={[1.46, 0.004]} />
              <meshBasicMaterial color={PALETTE.ink} transparent opacity={0.25} />
            </mesh>
            <mesh position={[0.771, y, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[2.06, 0.004]} />
              <meshBasicMaterial color={PALETTE.ink} transparent opacity={0.25} />
            </mesh>
          </group>
        ))}

        {/* Sticky tabs poking out of the right page edge */}
        {STICKY_TABS.map((color, i) => (
          <mesh key={color} position={[0.8, 0.12 + (i % 2) * 0.012, -0.8 + i * 0.32]} castShadow>
            <boxGeometry args={[0.14, 0.01, 0.18]} />
            <Toon color={color} />
          </mesh>
        ))}

        {/* Bookmark ribbon hanging out of the bottom edge */}
        <mesh position={[-0.4, 0.09, 1.2]} rotation={[-1.2, 0, 0.08]} castShadow>
          <boxGeometry args={[0.07, 0.36, 0.006]} />
          <Toon color={PALETTE.mustard} />
        </mesh>

        {/* Front cover, pivoting on the spine at x = -0.8 */}
        <group ref={coverRef} position={[-0.8, 0.175, 0]}>
          <RoundedBox args={[1.6, 0.02, 2.2]} radius={0.01} smoothness={4} position={[0.8, 0, 0]} castShadow receiveShadow>
            <Toon color={PALETTE.coral} />
            <Ink thickness={0.012} />
          </RoundedBox>
          <group position={[0.8, 0.011, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <mesh>
              <planeGeometry args={[0.9, 0.34]} />
              <Toon color={PALETTE.paper} />
            </mesh>
            <Text font={FONT_URL} position={[0, 0.05, 0.002]} fontSize={0.11} letterSpacing={0.12} color={PALETTE.ink} anchorX="center" anchorY="middle">
              RESUME
            </Text>
            <Text font={FONT_URL} position={[0, -0.08, 0.002]} fontSize={0.055} color={PALETTE.ink} anchorX="center" anchorY="middle">
              Aniket Bharane
            </Text>
          </group>
        </group>

        {/* Elastic strap */}
        <mesh ref={strapRef} position={[0.6, 0.09, 0]} castShadow>
          <boxGeometry args={[0.08, 0.2, 2.22]} />
          <Toon color={PALETTE.ink} />
        </mesh>

        <Surface id="notebook" width={1.5} height={2.1} px={360} position={[0.02, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ResumeContent />
        </Surface>
      </group>
    </Interactive>
  )
}
