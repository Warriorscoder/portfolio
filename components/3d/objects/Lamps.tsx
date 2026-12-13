"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { Interactive } from "../interaction/Interactive"
import { useStore } from "@/store/useStore"
import { Toon, Ink } from "../materials"
import { PALETTE } from "../palette"
import { Cable, GROMMET } from "./Cable"
import { seededRandom } from "../random"

const DESK_LAMP_INTENSITY = 4
const MOON_LAMP_INTENSITY = 1.5
const LAMP_WARM = new THREE.Color("#ffd9a0")
const MOON_WARM = new THREE.Color("#fff3dc")
const WALNUT = "#4a3326"
const WALNUT_LIGHT = "#6b4a35"

let moonTexture: THREE.CanvasTexture | null = null
// Equirectangular moon surface: pale ground, grey "seas", craters and speckles (drawn once, seeded).
function getMoonTexture() {
  if (!moonTexture) {
    const rand = seededRandom(1969)
    const canvas = document.createElement("canvas")
    canvas.width = 512
    canvas.height = 256
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = "#f3efe6"
    ctx.fillRect(0, 0, 512, 256)
    const blob = (x: number, y: number, r: number, color: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, color)
      g.addColorStop(1, "rgba(0,0,0,0)")
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    // Maria: clusters of soft grey patches
    for (let i = 0; i < 14; i++) {
      const cx = rand() * 512
      const cy = 60 + rand() * 140
      for (let j = 0; j < 5; j++) {
        blob(cx + (rand() - 0.5) * 80, cy + (rand() - 0.5) * 50, 20 + rand() * 40, "rgba(150, 143, 132, 0.45)")
      }
    }
    // Craters: dark ring with a bright rim
    for (let i = 0; i < 40; i++) {
      const x = rand() * 512
      const y = 20 + rand() * 216
      const r = 2 + rand() * 7
      blob(x, y, r * 1.6, "rgba(255, 255, 250, 0.6)")
      blob(x, y, r, "rgba(120, 113, 104, 0.55)")
    }
    // Fine speckles
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.5)" : "rgba(130,124,115,0.35)"
      ctx.fillRect(rand() * 512, rand() * 256, 1.5, 1.5)
    }
    moonTexture = new THREE.CanvasTexture(canvas)
    moonTexture.colorSpace = THREE.SRGBColorSpace
  }
  return moonTexture
}

// 0..1 brightness that eases with the switch and does a quick double blink when turning on.
export function useLampLevel(on: boolean) {
  const state = useRef({ level: on ? 1 : 0, wasOn: on, switchedAt: -10 })
  useFrame((frame, delta) => {
    const s = state.current
    const now = frame.clock.elapsedTime
    if (on && !s.wasOn) s.switchedAt = now
    s.wasOn = on
    const sinceOn = now - s.switchedAt
    const blinkOff = on && ((sinceOn > 0.07 && sinceOn < 0.14) || (sinceOn > 0.2 && sinceOn < 0.26))
    const target = on && !blinkOff ? 1 : 0
    s.level = blinkOff || sinceOn < 0.3 ? target : THREE.MathUtils.lerp(s.level, target, 1 - Math.exp(-6 * delta))
  })
  return state
}

// Desk-lamp geometry, in the lamp's local space: a gooseneck that rises from the base,
// arcs over and ends in a round head facing down at the desk.
const GOOSENECK = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.15, 0.2, 0),
  new THREE.Vector3(-0.12, 1.2, 0),
  new THREE.Vector3(0.0, 2.3, 0),
  new THREE.Vector3(0.35, 2.95, 0),
  new THREE.Vector3(0.9, 3.2, 0),
  new THREE.Vector3(1.25, 3.15, 0),
])
const HEAD_POSITION: [number, number, number] = [1.55, 3.05, 0]

// Desk-lamp cable from the base to the cable grommet (desk space).
const DESK_LAMP_CABLE: [number, number, number][] = [
  [-6.2, 0.03, -1.3], [-6.0, 0.03, -2.2], [-5.0, 0.03, -2.9], [GROMMET[0], 0.03, GROMMET[2]],
]

export function Lamps() {
  const deskLampOn = useStore((state) => state.deskLampOn)
  const moonLampOn = useStore((state) => state.moonLampOn)
  const toggleDeskLamp = useStore((state) => state.toggleDeskLamp)
  const toggleMoonLamp = useStore((state) => state.toggleMoonLamp)
  const lampHovered = useStore((state) => state.hoveredObject === "desk_lamp")

  const desk = useLampLevel(deskLampOn)
  const moon = useLampLevel(moonLampOn)

  const deskLightRef = useRef<THREE.PointLight>(null)
  const headRef = useRef<THREE.Group>(null)
  const ledRef = useRef<THREE.MeshBasicMaterial>(null)
  const coneRef = useRef<THREE.MeshBasicMaterial>(null)
  const switchRef = useRef<THREE.MeshBasicMaterial>(null)
  const moonLightRef = useRef<THREE.PointLight>(null)
  const moonGroupRef = useRef<THREE.Group>(null)
  const moonMaterialRef = useRef<THREE.MeshBasicMaterial>(null)

  useFrame((state, delta) => {
    const d = desk.current.level
    const m = moon.current.level
    const ease = 1 - Math.exp(-6 * delta)

    if (deskLightRef.current) deskLightRef.current.intensity = d * DESK_LAMP_INTENSITY
    if (ledRef.current) ledRef.current.color.copy(LAMP_WARM).multiplyScalar(0.55 + d * 1.7)
    if (switchRef.current) switchRef.current.color.set(PALETTE.ink).lerp(LAMP_WARM, d).multiplyScalar(1 + d * 0.5)
    if (coneRef.current) coneRef.current.opacity = d * 0.13
    if (headRef.current) {
      // Hover feedback: the head nods slightly
      const target = lampHovered ? -0.25 : -0.12
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, target, ease)
    }

    if (moonLightRef.current) moonLightRef.current.intensity = m * MOON_LAMP_INTENSITY
    // Unlit it reads as a pale grey moon; lit it glows (values > 1 feed the bloom).
    moonMaterialRef.current?.color.copy(MOON_WARM).multiplyScalar(0.8 + m * 0.75)
    if (moonGroupRef.current) {
      // Levitating: slow turn plus a gentle bob above the base.
      const t = state.clock.elapsedTime
      moonGroupRef.current.rotation.y = t * 0.12
      moonGroupRef.current.position.y = 0.95 + Math.sin(t * 1.2) * 0.03
    }
  })

  return (
    <group>
      {/* DESK LAMP */}
      <Interactive id="desk_lamp" focusable={false} onClick={() => toggleDeskLamp()}>
        <group position={[-6, 0, -1]} rotation={[0, 0.4, 0]}>
          <pointLight ref={deskLightRef} position={[1.6, 2.75, 0]} intensity={0} distance={10} decay={2} color="#ffaa55" castShadow shadow-bias={-0.0001} />

          {/* Base: a thick round puck with a switch on top */}
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.62, 0.66, 0.2, 48]} />
            <Toon color={PALETTE.paper} />
            <Ink thickness={0.015} />
          </mesh>
          <mesh position={[0.28, 0.201, 0.28]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.06, 20]} />
            <meshBasicMaterial ref={switchRef} toneMapped={false} />
          </mesh>

          {/* Collar where the gooseneck meets the base */}
          <mesh position={[-0.15, 0.26, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.1, 0.14, 20]} />
            <Toon color={PALETTE.coral} />
            <Ink thickness={0.008} />
          </mesh>

          {/* Gooseneck */}
          <mesh castShadow>
            <tubeGeometry args={[GOOSENECK, 64, 0.055, 12, false]} />
            <Toon color={PALETTE.paper} />
            <Ink thickness={0.01} />
          </mesh>

          {/* Head: slim round disc with a glowing face underneath */}
          <group ref={headRef} position={HEAD_POSITION} rotation={[0, 0, -0.12]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.44, 0.5, 0.14, 48]} />
              <Toon color={PALETTE.paper} />
              <Ink thickness={0.012} />
            </mesh>
            <mesh position={[0, -0.071, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.44, 48]} />
              <meshBasicMaterial ref={ledRef} toneMapped={false} />
            </mesh>
            {/* Soft light cone down to the desk */}
            <mesh position={[0, -1.5, 0]} raycast={() => null}>
              <cylinderGeometry args={[0.44, 1.5, 2.8, 32, 1, true]} />
              <meshBasicMaterial ref={coneRef} color="#ffcf8a" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
            </mesh>
          </group>
        </group>
      </Interactive>
      <Cable points={DESK_LAMP_CABLE} />

      {/* MOON LAMP — levitating moon over a walnut base, on the wall shelf at ~60% scale */}
      <Interactive id="moon_lamp" focusable={false} onClick={() => toggleMoonLamp()}>
        <group position={[-1.2, 6.65, -3.3]} scale={0.6}>
          <pointLight ref={moonLightRef} position={[0, 0.95, 0.4]} intensity={0} color="#fff0d4" distance={8} />
          {/* Walnut base */}
          <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.5, 0.54, 0.18, 40]} />
            <Toon color={WALNUT} />
            <Ink thickness={0.012} />
          </mesh>
          <mesh position={[0, 0.181, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.38, 0.5, 40]} />
            <Toon color={WALNUT_LIGHT} />
          </mesh>
          {/* Floating moon */}
          <group ref={moonGroupRef} position={[0, 0.95, 0]}>
            <mesh>
              <sphereGeometry args={[0.6, 48, 32]} />
              <meshBasicMaterial ref={moonMaterialRef} map={getMoonTexture()} toneMapped={false} />
              <Ink thickness={0.015} />
            </mesh>
          </group>
        </group>
      </Interactive>
    </group>
  )
}
