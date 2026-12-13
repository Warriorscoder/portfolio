"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { useStore, TimeOfDay } from "@/store/useStore"

interface LightingPreset {
  ambient: string
  ambientInt: number
  sun: string
  sunInt: number
  // Placed behind the back wall so light only enters through the window.
  sunPos: [number, number, number]
  fillInt: number
  skyTop: string
  skyBottom: string
  sunDisc: number
  sunsetDisc: number
  moon: number
  screenGlow: number
}

const PRESETS: Record<TimeOfDay, LightingPreset> = {
  day: {
    ambient: "#fff1dc", ambientInt: 0.75, sun: "#fff4e0", sunInt: 2.2, sunPos: [-24, 12, -16], fillInt: 0.6,
    skyTop: "#8fcdf0", skyBottom: "#bfe3f5", sunDisc: 0, sunsetDisc: 0, moon: 0, screenGlow: 0.3,
  },
  noon: {
    ambient: "#ffffff", ambientInt: 0.85, sun: "#ffffff", sunInt: 3, sunPos: [-20, 18, -16], fillInt: 0.7,
    skyTop: "#4fa8e8", skyBottom: "#7cc4f0", sunDisc: 1, sunsetDisc: 0, moon: 0, screenGlow: 0.3,
  },
  sunset: {
    ambient: "#ffc9a8", ambientInt: 0.55, sun: "#ff9a55", sunInt: 2.6, sunPos: [-25, 6, -14], fillInt: 0.4,
    skyTop: "#7a4a8c", skyBottom: "#ff8a5c", sunDisc: 0, sunsetDisc: 1, moon: 0, screenGlow: 1.2,
  },
  night: {
    ambient: "#5a6aa8", ambientInt: 0.35, sun: "#8fa8e0", sunInt: 0.9, sunPos: [-18, 14, -16], fillInt: 0.15,
    skyTop: "#0b0f24", skyBottom: "#141a33", sunDisc: 0, sunsetDisc: 0, moon: 1, screenGlow: 1.2,
  },
}

// Current (faded) values, read by the sky every frame.
export const lightingState = {
  skyTop: new THREE.Color(PRESETS.day.skyTop),
  skyBottom: new THREE.Color(PRESETS.day.skyBottom),
  sunDisc: 0,
  sunsetDisc: 0,
  moon: 0,
}

const FADE_SPEED = 2

export function LightingSystem() {
  const timeOfDay = useStore((state) => state.timeOfDay)
  const laptopActive = useStore((state) => state.activeObject === "laptop")

  const ambientRef = useRef<THREE.AmbientLight>(null)
  const sunRef = useRef<THREE.DirectionalLight>(null)
  const fillRef = useRef<THREE.DirectionalLight>(null)
  const monitorGlowRef = useRef<THREE.PointLight>(null)

  const target = useRef({
    ambient: new THREE.Color(),
    sun: new THREE.Color(),
    sunPos: new THREE.Vector3(),
    skyTop: new THREE.Color(),
    skyBottom: new THREE.Color(),
  })

  useFrame((state, delta) => {
    const preset = PRESETS[timeOfDay]
    const { snapLighting, clearSnapLighting } = useStore.getState()
    const t = snapLighting ? 1 : 1 - Math.exp(-FADE_SPEED * delta)
    const lerp = (from: number, to: number) => THREE.MathUtils.lerp(from, to, t)
    const goal = target.current

    goal.ambient.set(preset.ambient)
    goal.sun.set(preset.sun)
    goal.sunPos.set(...preset.sunPos)
    goal.skyTop.set(preset.skyTop)
    goal.skyBottom.set(preset.skyBottom)

    lightingState.skyTop.lerp(goal.skyTop, t)
    lightingState.skyBottom.lerp(goal.skyBottom, t)
    lightingState.sunDisc = lerp(lightingState.sunDisc, preset.sunDisc)
    lightingState.sunsetDisc = lerp(lightingState.sunsetDisc, preset.sunsetDisc)
    lightingState.moon = lerp(lightingState.moon, preset.moon)

    if (state.scene.background instanceof THREE.Color) {
      state.scene.background.copy(lightingState.skyTop)
    } else {
      state.scene.background = lightingState.skyTop.clone()
    }

    if (ambientRef.current) {
      ambientRef.current.color.lerp(goal.ambient, t)
      ambientRef.current.intensity = lerp(ambientRef.current.intensity, preset.ambientInt)
    }
    if (sunRef.current) {
      sunRef.current.color.lerp(goal.sun, t)
      sunRef.current.intensity = lerp(sunRef.current.intensity, preset.sunInt)
      sunRef.current.position.lerp(goal.sunPos, t)
    }
    if (fillRef.current) {
      fillRef.current.intensity = lerp(fillRef.current.intensity, preset.fillInt)
    }
    if (monitorGlowRef.current) {
      const glow = laptopActive ? preset.screenGlow * 1.5 : preset.screenGlow
      monitorGlowRef.current.intensity = lerp(monitorGlowRef.current.intensity, glow)
    }

    if (snapLighting) clearSnapLighting()
  })

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0} />

      {/* Sun / moon light — enters the room only through the window */}
      <directionalLight
        ref={sunRef}
        intensity={0}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.001}
        shadow-normalBias={0.06}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={0.5}
        shadow-camera-far={70}
      />

      {/* Soft front fill so faces toward the viewer get toon banding */}
      <directionalLight ref={fillRef} position={[4, 8, 14]} intensity={0} />

      {/* Monitor glow (soft fill hitting the desk and keyboard) */}
      <pointLight
        ref={monitorGlowRef}
        position={[-3, 1.2, 0.5]}
        intensity={0}
        color="#aaccff"
        distance={4}
        decay={2}
      />
    </>
  )
}
