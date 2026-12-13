"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { seededRandom } from "../random"

// `boost` multiplies rise speed (used for the splash when the bottle is clicked).
export function BottleBubbles({ count = 20, boost }: { count?: number; boost?: { current: number } }) {
  const mesh = useRef<THREE.InstancedMesh>(null)

  const particles = useMemo(() => {
    const rand = seededRandom(count + 11)
    const temp = []
    for (let i = 0; i < count; i++) {
      // Bottle inner radius is ~0.7, height is ~3
      const x = (rand() - 0.5) * 1.2
      const y = rand() * 2.5
      const z = (rand() - 0.5) * 1.2
      
      const factor = rand() * 0.5 + 0.5
      const speed = rand() * 0.005 + 0.002
      
      temp.push({ x, y, z, factor, speed })
    }
    return temp
  }, [count])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    if (!mesh.current) return

    particles.forEach((particle, i) => {
      particle.y += particle.speed * (boost?.current ?? 1)
      if (particle.y > 2.5) {
        particle.y = 0 // Reset to bottom of bottle
        particle.x = (Math.random() - 0.5) * 1.2
        particle.z = (Math.random() - 0.5) * 1.2
      }

      const wobble = Math.sin(state.clock.elapsedTime * particle.factor + i) * 0.02
      const scale = particle.factor * 0.05

      dummy.position.set(particle.x + wobble, particle.y, particle.z)
      dummy.scale.set(scale, scale, scale)
      dummy.updateMatrix()
      
      mesh.current!.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.7} depthWrite={false} />
    </instancedMesh>
  )
}
