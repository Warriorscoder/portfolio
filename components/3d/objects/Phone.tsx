"use client"

import { useEffect, useRef, useState } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { RoundedBox, Text } from "@react-three/drei"
import { Interactive } from "../interaction/Interactive"
import { useStore } from "@/store/useStore"
import { Toon, Ink } from "../materials"
import { PALETTE, FONT_URL } from "../palette"
import { Surface } from "../inworld/Surface"
import { ContactContent } from "../inworld/ContactContent"
import { useHoverLift } from "./useHoverLift"

const BUZZ_EVERY = 15 // seconds
const BUZZ_LENGTH = 0.6
const PHONE_VIOLET = "#5b4f8c"
const PHONE_VIOLET_DARK = "#3a3160"
const STYLUS_GREY = "#4a4a52"

let wallpaper: THREE.CanvasTexture | null = null
// Lavender-to-pink wallpaper with a soft purple "S" wave, drawn once.
function getWallpaper() {
  if (!wallpaper) {
    const canvas = document.createElement("canvas")
    canvas.width = 256
    canvas.height = 512
    const ctx = canvas.getContext("2d")!
    const bg = ctx.createLinearGradient(0, 0, 0, 512)
    bg.addColorStop(0, "#c7b3ff")
    bg.addColorStop(0.5, "#f2c4e4")
    bg.addColorStop(1, "#a993f5")
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 256, 512)
    ctx.lineCap = "round"
    const wave = (width: number, color: string, offset: number) => {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(210 + offset, 40)
      ctx.bezierCurveTo(-60 + offset, 90, 40 + offset, 250, 128 + offset, 270)
      ctx.bezierCurveTo(240 + offset, 300, 300 + offset, 440, 40 + offset, 480)
      ctx.stroke()
    }
    wave(90, "rgba(124, 92, 230, 0.55)", 0)
    wave(46, "rgba(178, 150, 255, 0.6)", 14)
    wave(14, "rgba(255, 220, 245, 0.7)", 26)
    wallpaper = new THREE.CanvasTexture(canvas)
    wallpaper.colorSpace = THREE.SRGBColorSpace
  }
  return wallpaper
}

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
}

function formatDate(date: Date) {
  return date.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })
}

// Lock screen time, refreshed every minute.
function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(id)
  }, [])
  return now
}

export function Phone() {
  const liftRef = useRef<THREE.Group>(null)
  const buzzRef = useRef<THREE.Group>(null)
  const screenRef = useRef<THREE.MeshBasicMaterial>(null)
  const now = useClock()
  useHoverLift("phone", liftRef, 0.05, 0.04)

  useFrame((state) => {
    const { cameraTarget, timeOfDay } = useStore.getState()
    const time = state.clock.elapsedTime
    const sinceBuzz = time % BUZZ_EVERY
    // Buzz only in the room view, never while someone is typing in the form.
    const buzzing = cameraTarget === "ROOM" && sinceBuzz < BUZZ_LENGTH
    if (buzzRef.current) {
      buzzRef.current.position.x = buzzing ? Math.sin(time * 90) * 0.015 : 0
      buzzRef.current.rotation.y = buzzing ? Math.sin(time * 70) * 0.03 : 0
    }
    if (screenRef.current) {
      const night = timeOfDay === "sunset" || timeOfDay === "night"
      const pulse = buzzing ? 0.3 : 0
      screenRef.current.color.setScalar((night ? 1.2 : 0.95) + pulse)
    }
  })

  return (
    <group>
      <Interactive id="phone">
        <group ref={liftRef} position={[-2.5, 0.05, 2.2]} rotation={[0, 0.08, 0]}>
          <group ref={buzzRef}>
            {/* Violet body with squared-off corners */}
            <RoundedBox args={[0.75, 0.06, 1.5]} radius={0.025} smoothness={3} castShadow receiveShadow>
              <Toon color={PHONE_VIOLET} />
              <Ink thickness={0.012} />
            </RoundedBox>
            {/* Volume + power, both on the right edge */}
            {[-0.42, -0.2].map((z, i) => (
              <mesh key={z} position={[0.38, 0, z]}>
                <boxGeometry args={[0.02, 0.025, i === 0 ? 0.2 : 0.1]} />
                <Toon color={PHONE_VIOLET_DARK} />
              </mesh>
            ))}

            {/* Thin bezel + wallpaper lock screen (brighter at night, pulses on a buzz) */}
            <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.72, 1.47]} />
              <Toon color={PALETTE.ink} />
            </mesh>
            <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.69, 1.44]} />
              <meshBasicMaterial ref={screenRef} map={getWallpaper()} toneMapped={false} />
            </mesh>

            <group position={[0, 0.034, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              {/* Punch-hole camera */}
              <mesh position={[0, 0.66, 0]}>
                <circleGeometry args={[0.022, 16]} />
                <meshBasicMaterial color={PALETTE.ink} />
              </mesh>
              <Text font={FONT_URL} position={[0, 0.36, 0]} fontSize={0.17} color="#ffffff" outlineWidth={0.004} outlineColor={PHONE_VIOLET_DARK} anchorX="center" anchorY="middle">
                {formatTime(now)}
              </Text>
              <Text font={FONT_URL} position={[0, 0.21, 0]} fontSize={0.04} color="#ffffff" outlineWidth={0.002} outlineColor={PHONE_VIOLET_DARK} anchorX="center" anchorY="middle">
                {formatDate(now)}
              </Text>

              {/* Notification card */}
              <group position={[0, -0.12, 0.001]}>
                <RoundedBox args={[0.58, 0.2, 0.002]} radius={0.001} smoothness={2}>
                  <meshBasicMaterial color={PALETTE.paper} />
                </RoundedBox>
                {/* Chat-bubble icon */}
                <group position={[-0.22, 0.02, 0.002]}>
                  <mesh>
                    <circleGeometry args={[0.04, 20]} />
                    <meshBasicMaterial color={PHONE_VIOLET} />
                  </mesh>
                  <mesh position={[-0.025, -0.035, 0]} rotation={[0, 0, 0.6]}>
                    <circleGeometry args={[0.018, 3]} />
                    <meshBasicMaterial color={PHONE_VIOLET} />
                  </mesh>
                </group>
                <Text font={FONT_URL} position={[-0.16, 0.05, 0.002]} fontSize={0.033} color={PALETTE.ink} anchorX="left" anchorY="top">
                  New message
                </Text>
                <Text font={FONT_URL} position={[-0.16, 0.01, 0.002]} fontSize={0.026} maxWidth={0.42} color={PALETTE.ink} anchorX="left" anchorY="top">
                  {"Let's build something together"}
                </Text>
              </group>
            </group>

            <Surface id="phone" width={0.68} height={1.4} px={270} position={[0, 0.036, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ContactContent />
            </Surface>
          </group>
        </group>
      </Interactive>
      {/* Stylus lying beside the phone */}
      <group position={[-2.0, 0.075, 2.25]} rotation={[0, 0.12, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.026, 1.25, 12]} />
          <Toon color={STYLUS_GREY} />
          <Ink thickness={0.006} />
        </mesh>
        <mesh position={[0, 0, -0.68]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.026, 0.1, 12]} />
          <Toon color={STYLUS_GREY} />
        </mesh>
        <mesh position={[0, 0, 0.64]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.05, 12]} />
          <Toon color={PHONE_VIOLET} />
        </mesh>
        <mesh position={[0.024, 0, 0.25]}>
          <boxGeometry args={[0.012, 0.012, 0.12]} />
          <Toon color={PALETTE.ink} />
        </mesh>
      </group>
    </group>
  )
}
