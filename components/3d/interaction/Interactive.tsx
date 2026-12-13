"use client"

import { useStore } from "@/store/useStore"
import { ReactNode } from "react"
import { ThreeEvent } from "@react-three/fiber"
import { HoverContext } from "../materials"

interface InteractiveProps {
  id: string
  children: ReactNode
  onClick?: (e: ThreeEvent<MouseEvent>) => void
  // False for toggles (window, lamp) that act in place instead of flying the camera in.
  focusable?: boolean
}

export function Interactive({ id, children, onClick, focusable = true }: InteractiveProps) {
  const setHoveredObject = useStore((state) => state.setHoveredObject)
  const setActiveObject = useStore((state) => state.setActiveObject)
  const hovered = useStore((state) => state.hoveredObject === id)
  // While zoomed into this object, its own content takes over the pointer.
  const isActive = useStore((state) => state.activeObject === id)

  // While zoomed into a section, the rest of the room is scenery: no hints, no clicks.
  const inRoom = () => useStore.getState().cameraTarget === "ROOM"

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation() // Prevent triggering objects behind this one
    if (!isActive && inRoom()) setHoveredObject(id)
  }

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (useStore.getState().hoveredObject === id) setHoveredObject(null)
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (isActive || !inRoom()) return
    if (focusable) {
      setHoveredObject(null)
      setActiveObject(id)
    }
    onClick?.(e)
  }

  return (
    <group onPointerOver={handlePointerOver} onPointerOut={handlePointerOut} onClick={handleClick}>
      <HoverContext.Provider value={hovered && !isActive}>{children}</HoverContext.Provider>
    </group>
  )
}
