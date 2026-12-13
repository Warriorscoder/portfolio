"use client"

import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { Interactive } from "../interaction/Interactive"
import { useStore } from "@/store/useStore"
import { Toon, Ink } from "../materials"
import { PALETTE } from "../palette"
import { Cable } from "./Cable"
import { Mouse } from "./Mouse"
import { AudioManager } from "../audio/AudioManager"
import { MUSIC_TRACKS } from "@/data/music"

// Mouse cable tucks behind the keyboard.
const MOUSE_CABLE: [number, number, number][] = [
  [2.39, 0.05, 1.08], [2.3, 0.03, 0.8], [2.2, 0.03, 0.65], [2.0, 0.03, 0.6], [1.3, 0.03, 0.82],
]

export function Peripherals() {
  const musicTrack = useStore((state) => state.musicTrack)
  const setMusicTrack = useStore((state) => state.setMusicTrack)
  const cupRefs = useRef<THREE.Group[]>([])

  // Click to skip: 1 -> 2 -> 3 -> off.
  const skipTrack = () => {
    const next = musicTrack >= MUSIC_TRACKS.length ? 0 : musicTrack + 1
    setMusicTrack(next)
    AudioManager.playMusic(next)
  }

  // Coiled headphone cable lying on the desk.
  const coil = useMemo(() => {
    const points = Array.from({ length: 120 }, (_, i) => {
      const t = i / 119
      const angle = t * Math.PI * 2 * 7
      return new THREE.Vector3(t * 0.7, 0.05 + Math.sin(angle) * 0.035, Math.cos(angle) * 0.035)
    })
    return new THREE.CatmullRomCurve3(points)
  }, [])

  useFrame((state) => {
    const playing = useStore.getState().musicTrack > 0
    // Cups pulse to a rough beat while music plays.
    const beat = playing ? 1 + Math.max(0, Math.sin(state.clock.elapsedTime * 7.5)) * 0.06 : 1
    cupRefs.current.forEach((cup) => cup?.scale.setScalar(beat))
  })

  return (
    <group>
      {/* Angled so the thumb side faces the room */}
      <Mouse position={[2.6, 0.02, 1.5]} rotation={0.45} />
      <Cable points={MOUSE_CABLE} radius={0.014} color={PALETTE.paper} />

      {/* HEADPHONES — lying on the desk; click to play / skip music */}
      <Interactive id="headphones" focusable={false} onClick={skipTrack}>
        <group position={[4.75, 0, 0.15]} rotation={[0, -0.2, 0]}>
          {/* Headband, flat on the desk */}
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.45, 0.06, 16, 48, Math.PI]} />
            <Toon color={PALETTE.teal} />
            <Ink thickness={0.015} />
          </mesh>
          {/* Cups lying cushion-down */}
          {[-0.45, 0.45].map((x, i) => (
            <group key={x} position={[x, 0, 0.05]} ref={(g) => { if (g) cupRefs.current[i] = g }}>
              <mesh position={[0, 0.03, 0]}>
                <cylinderGeometry args={[0.22, 0.22, 0.06, 32]} />
                <Toon color={PALETTE.cream} />
              </mesh>
              <mesh position={[0, 0.12, 0]} castShadow>
                <cylinderGeometry args={[0.25, 0.25, 0.12, 32]} />
                <Toon color={PALETTE.teal} />
                <Ink thickness={0.015} />
              </mesh>
            </group>
          ))}
          {/* Coiled cable from the left cup */}
          <group position={[-0.5, 0, 0.35]} rotation={[0, 2.3, 0]}>
            <mesh castShadow raycast={() => null}>
              <tubeGeometry args={[coil, 240, 0.012, 5, false]} />
              <Toon color={PALETTE.ink} />
            </mesh>
          </group>
        </group>
      </Interactive>
    </group>
  )
}
