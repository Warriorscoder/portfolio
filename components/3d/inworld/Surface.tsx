"use client"

import { ReactNode, useEffect, useRef, useState } from "react"
import { Html } from "@react-three/drei"
import { useThree } from "@react-three/fiber"
import * as THREE from "three"
import { useStore } from "@/store/useStore"

export interface FocusSurface {
  object: THREE.Object3D
  width: number
  height: number
}

// Content surfaces by interactive id; the camera frames these when focused.
export const focusSurfaces = new Map<string, FocusSurface>()

export const isPortrait = (size: { width: number; height: number }) => size.width / size.height < 1

interface SurfaceProps {
  id: string
  width: number
  height: number
  // CSS width of the content in px; narrower on portrait screens so text stays legible.
  // Omit for camera-only surfaces with no HTML content.
  px?: number
  pxPortrait?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  children?: ReactNode
}

// A flat rectangle in the scene (facing +Z) that shows HTML content while its object is focused.
export function Surface({ id, width, height, px, pxPortrait, position, rotation, children }: SurfaceProps) {
  const ref = useRef<THREE.Group>(null)
  const active = useStore((state) => state.activeObject === id)
  const size = useThree((state) => state.size)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!ref.current) return
    focusSurfaces.set(id, { object: ref.current, width, height })
    return () => { focusSurfaces.delete(id) }
  }, [id, width, height])

  // Fade content in once the camera has mostly arrived.
  useEffect(() => {
    if (!active) return
    const t = setTimeout(() => setVisible(true), 450)
    return () => {
      clearTimeout(t)
      setVisible(false)
    }
  }, [active])

  const cssWidth = (isPortrait(size) && pxPortrait) || px || 0
  const cssHeight = Math.round(cssWidth * (height / width))

  return (
    <group ref={ref} position={position} rotation={rotation}>
      {active && children && cssWidth > 0 && (
        <Html
          transform
          position={[0, 0, 0.002]}
          distanceFactor={(400 * width) / cssWidth}
          zIndexRange={[40, 0]}
          style={{ width: cssWidth, height: cssHeight, opacity: visible ? 1 : 0, transition: "opacity 300ms ease" }}
        >
          <div className="inworld" style={{ width: cssWidth, height: cssHeight }}>
            {children}
          </div>
        </Html>
      )}
    </group>
  )
}
