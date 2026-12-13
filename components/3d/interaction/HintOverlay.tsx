"use client"

import { useEffect, useState } from "react"
import { useStore } from "@/store/useStore"
import { INTERACTION_REGISTRY } from "./InteractionRegistry"

export function HintOverlay() {
  const hoveredObject = useStore((state) => state.hoveredObject)
  const hoverHint = useStore((state) => state.hoverHint)
  const inRoom = useStore((state) => state.cameraTarget === "ROOM")
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  if (!hoveredObject || !inRoom) return null

  const style = { left: mousePos.x + 16, top: mousePos.y + 16 }

  // Books: full title in readable case, author underneath.
  if (hoverHint) {
    return (
      <div className="paper-card fixed pointer-events-none z-50 px-3 py-2 rounded-lg max-w-72" style={style}>
        <div className="text-[15px] font-extrabold leading-tight">{hoverHint.title}</div>
        {hoverHint.subtitle && <div className="text-[12px] mt-0.5 opacity-70">{hoverHint.subtitle}</div>}
      </div>
    )
  }

  const config = INTERACTION_REGISTRY[hoveredObject]
  if (!config) return null

  return (
    <div
      className="paper-card fixed pointer-events-none z-50 px-3 py-1.5 rounded-lg font-mono text-[11px] font-bold uppercase tracking-wider whitespace-nowrap"
      style={style}
    >
      {config.hintLabel}
    </div>
  )
}
