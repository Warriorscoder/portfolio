"use client"
import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { useScroll } from "@react-three/drei"

export default function Bubbles({ count = 50 }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const scroll = useScroll()

  const particles = useMemo(() => {
    const temp = []
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 3
      const y = (Math.random() - 0.5) * 12
      const z = (Math.random() - 0.5) * 3
      
      const factor = Math.random() * 0.5 + 0.5
      const speed = Math.random() * 0.01 + 0.005
      
      temp.push({ x, y, z, factor, speed })
    }
    return temp
  }, [count])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    if (!mesh.current) return

    particles.forEach((particle, i) => {
      // Make bubbles float upwards
      particle.y += particle.speed
      if (particle.y > 6) particle.y = -6 // Reset to bottom

      // Add slight horizontal wobble
      const wobble = Math.sin(state.clock.elapsedTime * particle.factor + i) * 0.02
      
      // Calculate depth based scale (bubbles shrink slightly as they rise, or grow)
      const scale = particle.factor * 0.1

      dummy.position.set(particle.x + wobble, particle.y, particle.z)
      dummy.scale.set(scale, scale, scale)
      dummy.updateMatrix()
      
      mesh.current!.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
    
    // Parallax effect based on scroll
    mesh.current.position.y = scroll.offset * 2
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshPhysicalMaterial 
        color="#ffffff"
        transmission={0.9}
        transparent
        opacity={0.6}
        roughness={0}
        ior={1.2}
      />
    </instancedMesh>
  )
}
