"use client"

import { RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { useStore } from "@/store/useStore"

// Lift an object slightly while hovered (and not focused).
export function useHoverLift(id: string, ref: RefObject<THREE.Group | null>, base: number, lift: number) {
  useFrame((_, delta) => {
    if (!ref.current) return
    const { hoveredObject, activeObject } = useStore.getState()
    const target = hoveredObject === id && activeObject !== id ? base + lift : base
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, target, 1 - Math.exp(-8 * delta))
  })
}
