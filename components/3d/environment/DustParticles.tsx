"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { seededRandom } from "../random"

export function DustParticles({ count = 150 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  
  const dummy = useMemo(() => new THREE.Object3D(), [])
  
  const particles = useMemo(() => {
    const rand = seededRandom(count)
    const temp = []
    for (let i = 0; i < count; i++) {
      const x = (rand() - 0.5) * 20
      const y = rand() * 10
      const z = (rand() - 0.5) * 15
      const speed = 0.05 + rand() * 0.1
      const offset = rand() * Math.PI * 2
      temp.push({ x, y, z, speed, offset })
    }
    return temp
  }, [count])

  useFrame((state) => {
    if (!meshRef.current) return
    const time = state.clock.elapsedTime
    particles.forEach((p, i) => {
      // Subtle floating
      dummy.position.set(
        p.x + Math.sin(time * p.speed + p.offset) * 1.5,
        p.y + Math.cos(time * p.speed * 0.8 + p.offset) * 0.5,
        p.z + Math.sin(time * p.speed * 1.2 + p.offset) * 1.5
      )
      
      const scale = 0.02 + Math.sin(time * 2 + p.offset) * 0.01
      dummy.scale.set(scale, scale, scale)
      
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} renderOrder={1}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.15} blending={THREE.AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  )
}
