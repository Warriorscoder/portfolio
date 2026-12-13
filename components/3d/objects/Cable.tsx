"use client"

import { useMemo } from "react"
import * as THREE from "three"
import { Toon } from "../materials"
import { PALETTE } from "../palette"

// A soft cable through the given points (desk-local coordinates).
export function Cable({ points, radius = 0.018, color = PALETTE.ink }: {
  points: [number, number, number][]
  radius?: number
  color?: string
}) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), [points])
  return (
    <mesh castShadow raycast={() => null}>
      <tubeGeometry args={[curve, Math.max(24, points.length * 12), radius, 6, false]} />
      <Toon color={color} />
    </mesh>
  )
}

// Where desk cables disappear (back of the desk, behind the laptop).
export const GROMMET: [number, number, number] = [-3.6, 0.01, -3.4]
