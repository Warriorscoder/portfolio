"use client"

import { useEffect, useRef } from "react"
import { useStore } from "@/store/useStore"
import { INTERACTION_REGISTRY } from "./InteractionRegistry"
import { AudioManager } from "../audio/AudioManager"

export function InteractionManager() {
  const hoveredObject = useStore((state) => state.hoveredObject)
  const activeObject = useStore((state) => state.activeObject)
  const activeSection = useStore((state) => state.activeSection)
  const cameraTarget = useStore((state) => state.cameraTarget)
  const setCameraTarget = useStore((state) => state.setCameraTarget)
  const setActiveObject = useStore((state) => state.setActiveObject)
  const setActiveSection = useStore((state) => state.setActiveSection)
  const setHoveredObject = useStore((state) => state.setHoveredObject)

  // Subtle hover feedback and sound
  useEffect(() => {
    if (hoveredObject) {
      document.body.style.cursor = "pointer"
      AudioManager.playHoverSound()
    } else {
      document.body.style.cursor = "auto"
    }
  }, [hoveredObject])

  // Zooming in drops any stale hover (e.g. from navigating via the HUD).
  useEffect(() => {
    if (cameraTarget !== "ROOM") setHoveredObject(null)
  }, [cameraTarget, setHoveredObject])

  // 1. 3D -> UI (user clicked an object in the scene)
  useEffect(() => {
    if (!activeObject) return
    const config = INTERACTION_REGISTRY[activeObject]
    if (!config?.cameraTarget) return
    setCameraTarget(config.cameraTarget)
    if (config.portfolioSection) setActiveSection(config.portfolioSection)
    AudioManager.playClickSound()
  }, [activeObject, setCameraTarget, setActiveSection])

  // 2. UI -> 3D (HUD navigation or ?section= deep link)
  useEffect(() => {
    if (!activeSection || activeSection === "Home") {
      setCameraTarget("ROOM")
      return
    }
    const config = Object.values(INTERACTION_REGISTRY).find((c) => c.portfolioSection === activeSection)
    if (config?.cameraTarget) {
      setActiveObject(config.id)
      setCameraTarget(config.cameraTarget)
    }
  }, [activeSection, setCameraTarget, setActiveObject])

  // 3. Camera returned to ROOM (Esc / back button) -> reset selection.
  // Only on a real transition, so a ?section= deep link survives the first mount.
  const prevTarget = useRef(cameraTarget)
  useEffect(() => {
    const cameFromFocus = prevTarget.current !== "ROOM"
    prevTarget.current = cameraTarget
    if (cameraTarget !== "ROOM" || !cameFromFocus) return
    setActiveObject(null)
    setActiveSection("Home")
  }, [cameraTarget, setActiveObject, setActiveSection])

  return null
}
