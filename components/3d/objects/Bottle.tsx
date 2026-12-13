"use client"

import { useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { BottleBubbles } from "../environment/BottleBubbles"
import { Toon, Ink } from "../materials"
import { PALETTE, FONT_URL } from "../palette"
import { Text } from "@react-three/drei"

export function Bottle({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const liquidRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    const time = state.clock.elapsedTime
    if (liquidRef.current) {
      // Subtle liquid swelling
      liquidRef.current.scale.y = 1 + Math.sin(time * 2) * 0.02
      liquidRef.current.scale.x = 1 + Math.cos(time * 1.5) * 0.01
      liquidRef.current.scale.z = 1 + Math.cos(time * 1.5) * 0.01
    }
  })
  // Bottle profile points for the mason jar / wide-mouth clear bottle shape
  const points = useMemo(() => {
    const pts = []
    const radius = 0.8
    const bottom = -2
    const top = 1
    const neckStart = 0.8
    const neckRadius = 0.5

    // Bottom flat and curve
    for (let i = 0; i <= 10; i++) {
      pts.push(new THREE.Vector2(Math.sin((i / 10) * Math.PI * 0.5) * radius, bottom + Math.cos((i / 10) * Math.PI * 0.5) * 0.1 - 0.1))
    }
    // Main straight body
    pts.push(new THREE.Vector2(radius, bottom + 0.1))
    pts.push(new THREE.Vector2(radius, neckStart))
    
    // Shoulder curve
    for (let i = 0; i <= 10; i++) {
      const t = i / 10
      const r = radius - (radius - neckRadius) * Math.sin(t * Math.PI * 0.5)
      const y = neckStart + t * 0.2
      pts.push(new THREE.Vector2(r, y))
    }
    
    // Neck straight
    pts.push(new THREE.Vector2(neckRadius, top))
    pts.push(new THREE.Vector2(neckRadius, top + 0.1)) // Neck lip
    
    return pts
  }, [])

  // Handle path (arched over)
  const handlePath = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.6, 1.2, 0),
      new THREE.Vector3(-0.7, 1.8, 0),
      new THREE.Vector3(-0.4, 2.3, 0),
      new THREE.Vector3(0.4, 2.3, 0),
      new THREE.Vector3(0.7, 1.8, 0),
      new THREE.Vector3(0.6, 1.2, 0),
    ])
  }, [])

  return (
    <group position={position}>
        {/* Coaster */}
        <mesh position={[0, -2.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1, 1.1, 0.1, 32]} />
          <Toon color={PALETTE.wood} />
        </mesh>

        {/* Glass shell: flat tint + ink outline (toon has no transmission) */}
        <mesh>
          <latheGeometry args={[points, 32]} />
          <meshBasicMaterial color={PALETTE.white} transparent opacity={0.25} depthWrite={false} />
          <Ink thickness={0.05} />
        </mesh>
        {/* Painted highlight */}
        <mesh position={[-0.45, -0.3, 0.62]} rotation={[0, -0.6, 0]}>
          <planeGeometry args={[0.12, 1.8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.6} depthWrite={false} />
        </mesh>

        {/* Water */}
        <mesh ref={liquidRef} position={[0, -0.6, 0]}>
          <cylinderGeometry args={[0.74, 0.74, 2.8, 32]} />
          <meshBasicMaterial color="#9fd8e8" transparent opacity={0.55} depthWrite={false} />
        </mesh>

        <group position={[0, -2, 0]}>
          <BottleBubbles count={25} />
        </group>

        {/* Label sticker */}
        <group position={[0, -0.9, 0.81]}>
          <mesh>
            <circleGeometry args={[0.42, 32]} />
            <Toon color={PALETTE.mustard} />
          </mesh>
          <Text font={FONT_URL} position={[0, 0, 0.01]} fontSize={0.26} color={PALETTE.ink} anchorX="center" anchorY="middle">
            H2O
          </Text>
        </group>

        {/* Cap */}
        <group position={[0, 1.3, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.55, 0.55, 0.4, 32]} />
            <Toon color={PALETTE.teal} />
            <Ink thickness={0.04} />
          </mesh>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.3, 0.2, 32]} />
            <Toon color={PALETTE.ink} />
          </mesh>
        </group>

        {/* Handle */}
        <mesh castShadow>
          <tubeGeometry args={[handlePath, 32, 0.06, 8, false]} />
          <Toon color={PALETTE.teal} />
          <Ink thickness={0.03} />
        </mesh>
    </group>
  )
}
