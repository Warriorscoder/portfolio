"use client"
import { useEffect } from "react"
import DeskRoom from "@/components/3d/scene/DeskRoom"
import HUD from "@/components/HUD"
import { useStore } from "@/store/useStore"

const SECTION_NAMES = ["About", "Experience", "Skills", "Projects", "Resume", "Contact"]

export default function Home() {
  const setActiveSection = useStore((state) => state.setActiveSection)

  // Deep links (and the old /about, /projects… routes) land on the matching object: /?section=Projects
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("section")
    const section = SECTION_NAMES.find((s) => s.toLowerCase() === param?.toLowerCase())
    if (section) setActiveSection(section)
  }, [setActiveSection])

  return (
    <main className="w-full h-full relative bg-ink">
      <HUD />
      <div className="absolute inset-0 z-10">
        <DeskRoom />
      </div>
    </main>
  )
}
