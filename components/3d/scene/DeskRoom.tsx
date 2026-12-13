"use client"

import { Canvas } from "@react-three/fiber"
import { Suspense, useEffect, useState } from "react"
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing"
import { useStore } from "@/store/useStore"

import { CameraController } from "../camera/CameraController"
import { InteractionManager } from "../interaction/InteractionManager"
import { LightingSystem } from "../environment/LightingSystem"
import { DustParticles } from "../environment/DustParticles"
import { HintOverlay } from "../interaction/HintOverlay"

import { Room } from "./Room"
import { Tech } from "../objects/Tech"
import { Decor } from "../objects/Decor"
import { Stationery } from "../objects/Stationery"
import { Bottle } from "../objects/Bottle"

export default function DeskRoom() {
  const initTimeFromClock = useStore((state) => state.initTimeFromClock)
  // The Canvas waits for the visitor's clock so the first frame already shows the right time.
  const ready = useStore((state) => state.timeReady)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    initTimeFromClock()
  }, [initTimeFromClock])

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  return (
    <div className="w-full h-full bg-ink">
      {ready && (
        <Canvas
          shadows
          flat
          camera={{ position: [0, 5, 14], fov: 45 }}
          dpr={isMobile ? 1 : [1, 2]}
          gl={{ antialias: !isMobile, powerPreference: "high-performance" }}
        >
          <LightingSystem />
          <DustParticles count={isMobile ? 60 : 150} />

          <Suspense fallback={null}>
            <group position={[0, -1, 0]}>
              <Room />
              <Tech />
              <Decor />
              <Stationery />
              <group position={[2.5, 0.63, -1]} scale={0.3}>
                <Bottle />
              </group>
            </group>
          </Suspense>

          <CameraController />
          <InteractionManager />

          {/* Only emissive surfaces (values > 1) bloom; walls stay crisp. */}
          {!isMobile && (
            <EffectComposer>
              <Bloom luminanceThreshold={1} mipmapBlur intensity={0.6} />
              <Vignette eskil={false} offset={0.2} darkness={0.6} />
            </EffectComposer>
          )}
        </Canvas>
      )}

      <HintOverlay />
    </div>
  )
}
