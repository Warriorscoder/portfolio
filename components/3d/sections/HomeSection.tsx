"use client"
import { Text } from "@react-three/drei"
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

export default function HomeSection() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1
    }
  })

  return (
    <group ref={groupRef}>
      <Text
        position={[0, 0.5, 0]}
        fontSize={0.4}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
      >
        ANIKET BHARANE
      </Text>
      
      <Text
        position={[0, -0.2, 0]}
        fontSize={0.12}
        color="#a0a0a0"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.2}
      >
        FRONTEND ENGINEER & ARCHITECT
      </Text>

      <Text
        position={[0, -0.7, 0]}
        fontSize={0.08}
        color="#00ffcc"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.1}
      >
        AVAILABLE FOR FULL-TIME ROLES
      </Text>
    </group>
  )
}
