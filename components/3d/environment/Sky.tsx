"use client"

import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { lightingState } from "./LightingSystem"
import { seededRandom } from "../random"

const SKY_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 top;
  uniform vec3 bottom;
  varying vec2 vUv;
  void main() {
    gl_FragColor = vec4(mix(bottom, top, smoothstep(0.2, 0.85, vUv.y)), 1.0);
    #include <colorspace_fragment>
  }
`

// Backdrop seen through the window. Lives in the room's local space (window centre at -8, 4, -4).
export function Sky() {
  const uniforms = useMemo(() => ({
    top: { value: new THREE.Color() },
    bottom: { value: new THREE.Color() },
  }), [])

  const sunRef = useRef<THREE.MeshBasicMaterial>(null)
  const sunsetRef = useRef<THREE.MeshBasicMaterial>(null)
  const moonRef = useRef<THREE.MeshBasicMaterial>(null)
  const starsRef = useRef<THREE.PointsMaterial>(null)

  const starPositions = useMemo(() => {
    const rand = seededRandom(7)
    const arr = new Float32Array(160 * 3)
    for (let i = 0; i < 160; i++) {
      arr[i * 3] = -22 + rand() * 26
      arr[i * 3 + 1] = 2 + rand() * 12
      arr[i * 3 + 2] = -14.5
    }
    return arr
  }, [])

  useFrame(() => {
    uniforms.top.value.copy(lightingState.skyTop)
    uniforms.bottom.value.copy(lightingState.skyBottom)
    if (sunRef.current) sunRef.current.opacity = lightingState.sunDisc
    if (sunsetRef.current) sunsetRef.current.opacity = lightingState.sunsetDisc
    if (moonRef.current) moonRef.current.opacity = lightingState.moon
    if (starsRef.current) starsRef.current.opacity = lightingState.moon
  })

  return (
    <group>
      <mesh position={[-8, 4, -15]}>
        <planeGeometry args={[40, 24]} />
        <shaderMaterial uniforms={uniforms} vertexShader={SKY_VERTEX} fragmentShader={SKY_FRAGMENT} />
      </mesh>

      {/* Noon sun, high in the window */}
      <mesh position={[-11.5, 6.2, -14]}>
        <circleGeometry args={[1.1, 48]} />
        <meshBasicMaterial ref={sunRef} color={new THREE.Color("#fff6c8").multiplyScalar(2)} toneMapped={false} transparent opacity={0} />
      </mesh>

      {/* Sunset sun, low and orange */}
      <mesh position={[-11, 1.6, -14]}>
        <circleGeometry args={[1.5, 48]} />
        <meshBasicMaterial ref={sunsetRef} color={new THREE.Color("#ff8a3c").multiplyScalar(1.6)} toneMapped={false} transparent opacity={0} />
      </mesh>

      {/* Moon */}
      <mesh position={[-12, 5.5, -14]}>
        <circleGeometry args={[0.8, 48]} />
        <meshBasicMaterial ref={moonRef} color={new THREE.Color("#f4f1ff").multiplyScalar(1.4)} toneMapped={false} transparent opacity={0} />
      </mesh>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial ref={starsRef} color="#ffffff" size={0.08} transparent opacity={0} />
      </points>
    </group>
  )
}
