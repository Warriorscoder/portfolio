"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { Interactive } from "../interaction/Interactive"
import { useStore } from "@/store/useStore"
import { Toon, Ink } from "../materials"
import { PALETTE } from "../palette"
import { Sky } from "../environment/Sky"
import { Cable, GROMMET } from "../objects/Cable"
import { useLampLevel } from "../objects/Lamps"
import { Desk } from "./Desk"
import { Bookshelf } from "./Bookshelf"

type V3 = [number, number, number]

const BACK_WALL_Z = -3.75 // front face of the back wall
const FLOOR_Y = -2.75
const CEILING_Y = 11.75
const PLANK_COLOR = "#8d6141"
const PENDANT_WARM = new THREE.Color("#ffd9a0")
// Ceiling light at full brightness: the bulb lights the whole room (falling off with distance),
// and a warm fill lifts the corners it can't reach directly.
const PENDANT_INTENSITY = 26
const PENDANT_FILL = 0.55

// Back wall in four pieces around a 4x6 window hole centred at (-8, 4).
const BACK_WALL: { position: V3; size: V3 }[] = [
  { position: [3, 4.5, -4], size: [18, 15, 0.5] },
  { position: [-11, 4.5, -4], size: [2, 15, 0.5] },
  { position: [-8, 9.5, -4], size: [4, 5, 0.5] },
  { position: [-8, -1, -4], size: [4, 4, 0.5] },
]

// Window frame bars and crossbars, relative to the window centre.
const WINDOW_BARS: { position: V3; size: V3 }[] = [
  { position: [0, 3, 0.1], size: [4.2, 0.2, 0.6] },
  { position: [0, -3, 0.1], size: [4.2, 0.2, 0.6] },
  { position: [-2, 0, 0.1], size: [0.2, 6.2, 0.6] },
  { position: [2, 0, 0.1], size: [0.2, 6.2, 0.6] },
  { position: [0, 0, 0.1], size: [0.1, 6, 0.1] },
  { position: [0, 0, 0.1], size: [4, 0.1, 0.1] },
]

// Lower-wall wainscot panels on the back wall (x centres), skipping the window opening.
const WAINSCOT_PANELS = [-11, -5, -3, -1, 1, 3, 5, 7, 9, 11]

// Outlet low on the back wall, cable down to the desk grommet.
const OUTLET: V3 = [-5.2, 0.35, BACK_WALL_Z]
const OUTLET_CABLE: V3[] = [
  [-5.1, 0.25, -3.7], [-4.7, 0.04, -3.6], [GROMMET[0], 0.03, GROMMET[2]],
]

// Curtain panel: a row of soft vertical folds.
function Curtain({ x }: { x: number }) {
  return (
    // Hangs from the rod (y 7.6) to just above the sill.
    <group position={[x, 4.3, -3.5]}>
      {[-0.2, 0, 0.2].map((dx, i) => (
        <mesh key={i} position={[dx, 0, (i % 2) * 0.06]} scale={[1, 1, 0.55]} castShadow>
          <cylinderGeometry args={[0.12, 0.13, 6.6, 12]} />
          <Toon color={i % 2 ? PALETTE.leafDark : PALETTE.leaf} />
          <Ink thickness={0.012} />
        </mesh>
      ))}
    </group>
  )
}

// Wall clock on the left side wall showing the visitor's time.
function WallClock() {
  const hourRef = useRef<THREE.Group>(null)
  const minuteRef = useRef<THREE.Group>(null)

  useFrame(() => {
    const now = new Date()
    const minutes = now.getMinutes() + now.getSeconds() / 60
    const hours = (now.getHours() % 12) + minutes / 60
    if (minuteRef.current) minuteRef.current.rotation.z = -(minutes / 60) * Math.PI * 2
    if (hourRef.current) hourRef.current.rotation.z = -(hours / 12) * Math.PI * 2
  })

  return (
    <group position={[-11.98, 5.2, -2]} rotation={[0, Math.PI / 2, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.6, 0.08, 40]} />
        <Toon color={PALETTE.ink} />
        <Ink thickness={0.015} />
      </mesh>
      <mesh position={[0, 0, 0.041]}>
        <circleGeometry args={[0.52, 40]} />
        <Toon color={PALETTE.paper} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.sin(angle) * 0.43, Math.cos(angle) * 0.43, 0.043]} rotation={[0, 0, -angle]}>
            <planeGeometry args={[0.025, i % 3 ? 0.06 : 0.12]} />
            <meshBasicMaterial color={PALETTE.ink} />
          </mesh>
        )
      })}
      {/* Hands pivot at the centre: each group rotates, the hand is offset to one side */}
      <group ref={hourRef} position={[0, 0, 0.046]}>
        <mesh position={[0, 0.12, 0]}>
          <planeGeometry args={[0.045, 0.26]} />
          <meshBasicMaterial color={PALETTE.ink} />
        </mesh>
      </group>
      <group ref={minuteRef} position={[0, 0, 0.048]}>
        <mesh position={[0, 0.18, 0]}>
          <planeGeometry args={[0.03, 0.38]} />
          <meshBasicMaterial color={PALETTE.coral} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.05]}>
        <circleGeometry args={[0.035, 16]} />
        <meshBasicMaterial color={PALETTE.ink} />
      </mesh>
    </group>
  )
}

// Ceiling pendant hanging over the keyboard (desk-space x/z), so its pool of light lands on it.
// Nudged right of centre so the shade clears the moon-lamp shelf in the room view.
// Switched from the wall switch, independent of the desk lamp.
const PENDANT_XZ: [number, number] = [0.5, 1.5]

function PendantLight() {
  const ceilingLightOn = useStore((state) => state.ceilingLightOn)
  const level = useLampLevel(ceilingLightOn)
  const lightRef = useRef<THREE.PointLight>(null)
  const fillRef = useRef<THREE.AmbientLight>(null)
  const bulbRef = useRef<THREE.MeshBasicMaterial>(null)

  useFrame(() => {
    const l = level.current.level
    if (lightRef.current) lightRef.current.intensity = l * PENDANT_INTENSITY
    if (fillRef.current) fillRef.current.intensity = l * PENDANT_FILL
    bulbRef.current?.color.copy(PENDANT_WARM).multiplyScalar(0.7 + l * 1.8)
  })

  const shadeBottom = 6.9
  return (
    <group position={[PENDANT_XZ[0], 0, PENDANT_XZ[1]]}>
      <mesh position={[0, (CEILING_Y + shadeBottom + 0.6) / 2, 0]}>
        <cylinderGeometry args={[0.015, 0.015, CEILING_Y - shadeBottom - 0.6, 6]} />
        <Toon color={PALETTE.ink} />
      </mesh>
      <mesh position={[0, shadeBottom + 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.55, 0.6, 24, 1, true]} />
        <Toon color={PALETTE.mustard} doubleSided />
        <Ink thickness={0.015} />
      </mesh>
      <mesh position={[0, shadeBottom + 0.12, 0]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshBasicMaterial ref={bulbRef} toneMapped={false} />
      </mesh>
      <pointLight ref={lightRef} position={[0, shadeBottom - 0.2, 0]} intensity={0} distance={0} decay={2} color="#ffd39a" />
      <ambientLight ref={fillRef} intensity={0} color="#ffe2b8" />
    </group>
  )
}

// Wall switch for the ceiling pendant; the rocker flips with the light.
function LightSwitch() {
  const on = useStore((state) => state.ceilingLightOn)
  const toggle = useStore((state) => state.toggleCeilingLight)
  const rockerRef = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (!rockerRef.current) return
    const target = on ? -0.35 : 0.35
    rockerRef.current.rotation.x = THREE.MathUtils.lerp(rockerRef.current.rotation.x, target, 1 - Math.exp(-20 * delta))
  })

  return (
    <Interactive id="light_switch" focusable={false} onClick={() => toggle()}>
      <group position={[0.6, 2.3, BACK_WALL_Z]}>
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[0.3, 0.46, 0.04]} />
          <Toon color={PALETTE.white} />
          <Ink thickness={0.006} />
        </mesh>
        <mesh ref={rockerRef} position={[0, 0, 0.055]}>
          <boxGeometry args={[0.1, 0.18, 0.04]} />
          <Toon color={PALETTE.cream} />
          <Ink thickness={0.004} />
        </mesh>
      </group>
    </Interactive>
  )
}

export function Room() {
  const cycleTimeOfDay = useStore((state) => state.cycleTimeOfDay)

  return (
    <group>
      {/* 1. STRUCTURE — every wall casts shadows so sunlight only enters via the window */}
      <group>
        <mesh position={[0, -3, 6]} receiveShadow>
          <boxGeometry args={[25, 0.5, 20]} />
          <Toon color={PALETTE.floor} />
        </mesh>
        {/* Floor planks */}
        {Array.from({ length: 30 }, (_, i) => (
          <mesh key={i} position={[-12 + i * 0.8, FLOOR_Y + 0.002, 6]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.03, 20]} />
            <meshBasicMaterial color={PLANK_COLOR} />
          </mesh>
        ))}
        <mesh position={[0, 12, 6]} castShadow receiveShadow>
          <boxGeometry args={[25, 0.5, 20]} />
          <Toon color={PALETTE.wall} />
        </mesh>
        <mesh position={[-12.25, 4.5, 6]} castShadow receiveShadow>
          <boxGeometry args={[0.5, 15, 20]} />
          <Toon color={PALETTE.wall} />
        </mesh>
        <mesh position={[12.25, 4.5, 6]} castShadow receiveShadow>
          <boxGeometry args={[0.5, 15, 20]} />
          <Toon color={PALETTE.wall} />
        </mesh>

        {/* The back wall always faces away from the sun, so it only needs to cast */}
        {BACK_WALL.map(({ position, size }, i) => (
          <mesh key={i} position={position} castShadow>
            <boxGeometry args={size} />
            <Toon color={PALETTE.accentWall} />
          </mesh>
        ))}

        {/* Wainscot: chair rail + panel outlines on the lower back wall */}
        <mesh position={[0, 0.55, BACK_WALL_Z + 0.04]}>
          <boxGeometry args={[24, 0.12, 0.08]} />
          <Toon color={PALETTE.white} />
        </mesh>
        {WAINSCOT_PANELS.map((x) => (
          <mesh key={x} position={[x, -1.1, BACK_WALL_Z + 0.005]}>
            <ringGeometry args={[0.72, 0.78, 4, 1, Math.PI / 4]} />
            <meshBasicMaterial color={PALETTE.white} transparent opacity={0.6} />
          </mesh>
        ))}

        {/* Skirting on all three walls */}
        <mesh position={[0, -2.55, BACK_WALL_Z + 0.05]}>
          <boxGeometry args={[24, 0.4, 0.1]} />
          <Toon color={PALETTE.white} />
        </mesh>
        {[-11.95, 11.95].map((x) => (
          <mesh key={x} position={[x, -2.55, 6]}>
            <boxGeometry args={[0.1, 0.4, 20]} />
            <Toon color={PALETTE.white} />
          </mesh>
        ))}

        {/* Crown molding along the ceiling */}
        <mesh position={[0, CEILING_Y - 0.12, BACK_WALL_Z + 0.12]}>
          <boxGeometry args={[24, 0.24, 0.24]} />
          <Toon color={PALETTE.white} />
          <Ink thickness={0.01} />
        </mesh>
        {[-11.88, 11.88].map((x) => (
          <mesh key={x} position={[x, CEILING_Y - 0.12, 6]}>
            <boxGeometry args={[0.24, 0.24, 20]} />
            <Toon color={PALETTE.white} />
          </mesh>
        ))}

        {/* Ink trim where the back wall meets the side walls */}
        {[-11.99, 11.99].map((x) => (
          <mesh key={x} position={[x, 4.5, BACK_WALL_Z + 0.01]}>
            <boxGeometry args={[0.05, 15, 0.05]} />
            <meshBasicMaterial color={PALETTE.ink} />
          </mesh>
        ))}

        {/* Power outlet */}
        <group position={OUTLET}>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.32, 0.32, 0.04]} />
            <Toon color={PALETTE.white} />
            <Ink thickness={0.006} />
          </mesh>
          {[-0.05, 0.05].map((x) => (
            <mesh key={x} position={[x, 0.02, 0.041]}>
              <planeGeometry args={[0.025, 0.07]} />
              <meshBasicMaterial color={PALETTE.ink} />
            </mesh>
          ))}
        </group>
        <Cable points={OUTLET_CABLE} />
      </group>

      <Sky />
      <Desk />
      <WallClock />
      <PendantLight />
      <LightSwitch />

      {/* 2. WINDOW — click cycles the time of day */}
      <Interactive id="window" focusable={false} onClick={() => cycleTimeOfDay()}>
        <group position={[-8, 4, -4]}>
          {WINDOW_BARS.map(({ position, size }, i) => (
            <mesh key={i} position={position} castShadow>
              <boxGeometry args={size} />
              <Toon color={PALETTE.white} />
              <Ink thickness={0.02} />
            </mesh>
          ))}

          {/* Latch on the crossbar + handle on the right stile */}
          <mesh position={[0.18, -0.12, 0.2]}>
            <boxGeometry args={[0.22, 0.08, 0.06]} />
            <Toon color={PALETTE.metal} />
            <Ink thickness={0.006} />
          </mesh>
          <group position={[1.85, -0.4, 0.42]}>
            <mesh>
              <cylinderGeometry args={[0.05, 0.05, 0.08, 12]} />
              <Toon color={PALETTE.metal} />
            </mesh>
            <mesh position={[0, -0.18, 0.03]}>
              <boxGeometry args={[0.06, 0.36, 0.05]} />
              <Toon color={PALETTE.metal} />
              <Ink thickness={0.006} />
            </mesh>
          </group>

          {/* Sill */}
          <mesh position={[0, -3.15, 0.4]} castShadow receiveShadow>
            <boxGeometry args={[4.8, 0.15, 1.0]} />
            <Toon color={PALETTE.wood} />
            <Ink thickness={0.02} />
          </mesh>

          {/* Cactus on the sill */}
          <group position={[1.2, -3.075, 0.45]}>
            <mesh position={[0, 0.13, 0]} castShadow>
              <cylinderGeometry args={[0.17, 0.13, 0.26, 16]} />
              <Toon color={PALETTE.coral} />
              <Ink thickness={0.01} />
            </mesh>
            <mesh position={[0, 0.48, 0]} castShadow>
              <capsuleGeometry args={[0.1, 0.36, 6, 12]} />
              <Toon color={PALETTE.leaf} />
              <Ink thickness={0.01} />
            </mesh>
            <mesh position={[0.14, 0.52, 0]} rotation={[0, 0, -0.5]} castShadow>
              <capsuleGeometry args={[0.05, 0.14, 4, 8]} />
              <Toon color={PALETTE.leaf} />
              <Ink thickness={0.008} />
            </mesh>
          </group>

          {/* Glass: faint tint plus painted highlight streaks (also the click target) */}
          <mesh>
            <planeGeometry args={[4, 6]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.06} depthWrite={false} />
          </mesh>
          <mesh position={[-0.9, 1.2, 0.01]} rotation={[0, 0, 0.6]}>
            <planeGeometry args={[0.18, 2.2]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.35} depthWrite={false} />
          </mesh>
          <mesh position={[-0.5, 1.5, 0.01]} rotation={[0, 0, 0.6]}>
            <planeGeometry args={[0.08, 1.6]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.35} depthWrite={false} />
          </mesh>
        </group>
      </Interactive>

      {/* Curtains with a rod */}
      <mesh position={[-8, 7.6, -3.45]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 6.4, 10]} />
        <Toon color={PALETTE.metal} />
      </mesh>
      <Curtain x={-10.65} />
      <Curtain x={-5.4} />

      <Bookshelf />

      {/* WALL SHELF above the experience frame */}
      <group position={[-1.2, 6.6, -3.35]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.1, 0.8]} />
          <Toon color={PALETTE.wood} />
          <Ink thickness={0.015} />
        </mesh>
        {[-1.2, 1.2].map((x) => (
          <mesh key={x} position={[x, -0.2, -0.2]} castShadow>
            <boxGeometry args={[0.05, 0.35, 0.4]} />
            <Toon color={PALETTE.ink} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
