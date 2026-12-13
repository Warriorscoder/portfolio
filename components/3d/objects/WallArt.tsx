"use client"

import { useEffect, useMemo } from "react"
import { useTexture } from "@react-three/drei"
import * as THREE from "three"
import { PALETTE } from "../palette"

// Fractions of the source image to trim (baked-in borders): [left, right, top, bottom].
type Crop = [number, number, number, number]

interface PosterArtProps {
  src: string
  width: number
  height: number
  crop?: Crop
  position?: [number, number, number]
  // Lifts shadows and midtones of a dark image (0 = as-is). Whites stay at 1, so nothing blooms.
  brighten?: number
}

// An image texture that trims its borders, then "cover"-fits the given rectangle.
export function PosterArt({ src, width, height, crop = [0, 0, 0, 0], position, brighten = 0 }: PosterArtProps) {
  const source = useTexture(src)

  const texture = useMemo(() => {
    const tex = source.clone()
    tex.colorSpace = THREE.SRGBColorSpace
    const img = source.image as { width: number; height: number }
    const [left, right, top, bottom] = crop
    let u = 1 - left - right
    let v = 1 - top - bottom
    let offsetU = left
    let offsetV = bottom

    // Trim further on one axis so the image keeps its proportions in the frame.
    const imageAspect = (img.width * u) / (img.height * v)
    const frameAspect = width / height
    if (imageAspect > frameAspect) {
      const keep = frameAspect / imageAspect
      offsetU += (u * (1 - keep)) / 2
      u *= keep
    } else {
      const keep = imageAspect / frameAspect
      offsetV += (v * (1 - keep)) / 2
      v *= keep
    }
    tex.repeat.set(u, v)
    tex.offset.set(offsetU, offsetV)
    tex.needsUpdate = true
    return tex
  }, [source, crop, width, height])

  const material = useMemo(() => {
    const mat = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
    if (brighten > 0) {
      // Gamma curve on the decoded texel: x^g with g < 1 raises darks and mids, keeps 0 and 1 fixed.
      const gamma = (1 / (1 + brighten)).toFixed(3)
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <map_fragment>",
          `#include <map_fragment>\n\tdiffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(0.0)), vec3(${gamma}));`,
        )
      }
      mat.customProgramCacheKey = () => `poster-gamma-${gamma}`
    }
    return mat
  }, [texture, brighten])
  useEffect(() => () => material.dispose(), [material])

  return (
    <mesh position={position} material={material}>
      <planeGeometry args={[width, height]} />
    </mesh>
  )
}

// Nail above the frame with a wire triangle down to its top corners.
export function Hanger({ frameWidth, frameHeight, rise = 0.45 }: { frameWidth: number; frameHeight: number; rise?: number }) {
  const top = frameHeight / 2
  const nailY = top + rise
  const wire = (fromX: number) => {
    const dx = -fromX
    const dy = nailY - top
    const length = Math.hypot(dx, dy)
    return {
      position: [fromX / 2, top + dy / 2, -0.02] as [number, number, number],
      rotation: [0, 0, Math.atan2(dx, dy) * -1] as [number, number, number],
      length,
    }
  }
  const sides = [wire(-frameWidth * 0.35), wire(frameWidth * 0.35)]

  return (
    <group>
      <mesh position={[0, nailY, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.08, 12]} />
        <meshBasicMaterial color={PALETTE.metal} />
      </mesh>
      {sides.map((w, i) => (
        <mesh key={i} position={w.position} rotation={w.rotation}>
          <cylinderGeometry args={[0.008, 0.008, w.length, 6]} />
          <meshBasicMaterial color={PALETTE.ink} />
        </mesh>
      ))}
    </group>
  )
}
