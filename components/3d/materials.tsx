"use client"

import { createContext, useContext, useMemo } from "react"
import * as THREE from "three"
import { Outlines } from "@react-three/drei"
import { PALETTE, getToonGradient } from "./palette"

// True inside an <Interactive> that is currently hovered.
export const HoverContext = createContext(false)

interface ToonProps {
  color: string
  transparent?: boolean
  opacity?: number
  // Flat shapes (leaves, paper) need both faces lit.
  doubleSided?: boolean
  map?: THREE.Texture
}

export function Toon({ color, transparent, opacity, doubleSided, map }: ToonProps) {
  return (
    <meshToonMaterial
      color={color}
      gradientMap={getToonGradient()}
      map={map}
      transparent={transparent}
      opacity={opacity}
      side={doubleSided ? THREE.DoubleSide : THREE.FrontSide}
    />
  )
}

// Ink outline; turns coral and thicker while the parent interactive is hovered.
export function Ink({ thickness = 0.025 }: { thickness?: number }) {
  const hovered = useContext(HoverContext)
  return (
    <Outlines
      thickness={hovered ? thickness * 1.8 : thickness}
      color={hovered ? PALETTE.coral : PALETTE.ink}
    />
  )
}

// Unlit glowing surface (lamp bulbs, screens). Values above 1 feed the bloom pass.
export function Glow({ color, intensity = 1 }: { color: string; intensity?: number }) {
  const value = useMemo(() => new THREE.Color(color).multiplyScalar(intensity), [color, intensity])
  return <meshBasicMaterial color={value} toneMapped={false} />
}
