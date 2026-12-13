"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { RoundedBox, Text } from "@react-three/drei"
import { useStore } from "@/store/useStore"
import { Toon, Ink } from "../materials"
import { PALETTE, FONT_URL } from "../palette"
import { seededRandom } from "../random"
import { PenHolder } from "./PenHolder"

type V3 = [number, number, number]

// Currently reading (the rest of the library lives on the wall bookshelf).
const BOOKS: { position: V3; rotation: number; size: V3; color: string; title: string; ink: string }[] = [
  { position: [0, 0.1, 0], rotation: 0, size: [1.8, 0.2, 2.4], color: "#efe9dc", title: "The Psychology of Money", ink: "#3f6f5c" },
  { position: [-0.1, 0.3, -0.1], rotation: 0.1, size: [1.7, 0.15, 2.2], color: "#c8302a", title: "Super Pumped", ink: PALETTE.white },
  { position: [0.05, 0.45, 0.05], rotation: -0.05, size: [1.5, 0.12, 2.0], color: PALETTE.white, title: "The 12 Week Year", ink: "#c8202a" },
]

const CUBE_COLORS = [PALETTE.coral, PALETTE.mustard, PALETTE.teal, PALETTE.lavender, PALETTE.paper, PALETTE.leaf]
// Sticker colours for the three visible cube faces, fixed so they don't change between renders.
const CUBE_STICKERS = (() => {
  const rand = seededRandom(42)
  return Array.from({ length: 27 }, () => CUBE_COLORS[Math.floor(rand() * CUBE_COLORS.length)])
})()

// Steam wisps rising off the mug: horizontal offset and phase.
const STEAM: [number, number][] = [[-0.08, 0], [0.06, 0.33], [0, 0.66]]

function RubiksCube() {
  const size = 0.3
  const cell = size / 3
  const faces: { position: (i: number, j: number) => V3; rotation: V3 }[] = [
    { position: (i, j) => [(i - 1) * cell, size / 2 + 0.001, (j - 1) * cell], rotation: [-Math.PI / 2, 0, 0] },
    { position: (i, j) => [(i - 1) * cell, (j - 1) * cell, size / 2 + 0.001], rotation: [0, 0, 0] },
    { position: (i, j) => [size / 2 + 0.001, (j - 1) * cell, (i - 1) * cell], rotation: [0, Math.PI / 2, 0] },
  ]
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[size, size, size]} />
        <Toon color={PALETTE.ink} />
      </mesh>
      {faces.map((face, f) =>
        Array.from({ length: 9 }, (_, k) => (
          <mesh key={`${f}-${k}`} position={face.position(k % 3, Math.floor(k / 3))} rotation={face.rotation}>
            <planeGeometry args={[cell * 0.82, cell * 0.82]} />
            <Toon color={CUBE_STICKERS[f * 9 + k]} />
          </mesh>
        )),
      )}
    </group>
  )
}

export function DeskClutter() {
  const steamRefs = useRef<THREE.Mesh[]>([])

  useFrame((state) => {
    const time = state.clock.elapsedTime
    // Steam reads best in daylight; it fades out after dark.
    const { timeOfDay } = useStore.getState()
    const strength = timeOfDay === "day" || timeOfDay === "noon" ? 1 : 0.4
    steamRefs.current.forEach((wisp, i) => {
      if (!wisp) return
      const t = (time * 0.35 + STEAM[i][1]) % 1
      wisp.position.y = 0.85 + t * 0.7
      wisp.position.x = STEAM[i][0] + Math.sin(time * 1.5 + i) * 0.05
      wisp.scale.setScalar(0.06 + t * 0.08)
      ;(wisp.material as THREE.MeshBasicMaterial).opacity = Math.sin(t * Math.PI) * 0.45 * strength
    })
  })

  return (
    <group>
      <PenHolder position={[-7.2, 0, 0.3]} />

      {/* SCRAP NOTE — tiny API -> DB doodle, plus a loose pen */}
      <group position={[-3.4, 0.03, 1.9]} rotation={[0, -0.2, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.8, 1.1]} />
          <Toon color={PALETTE.white} />
        </mesh>
        <group position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          {[[-0.2, 0.25, "API"], [0.15, -0.15, "DB"]].map(([x, y, label]) => (
            <group key={label as string} position={[x as number, y as number, 0]}>
              {[[0, 0.08, 0.3, 0.012], [0, -0.08, 0.3, 0.012], [-0.15, 0, 0.012, 0.17], [0.15, 0, 0.012, 0.17]].map(([bx, by, w, h], i) => (
                <mesh key={i} position={[bx, by, 0]}>
                  <planeGeometry args={[w, h]} />
                  <meshBasicMaterial color={PALETTE.ink} transparent opacity={0.7} />
                </mesh>
              ))}
              <Text font={FONT_URL} fontSize={0.07} color={PALETTE.ink} anchorX="center" anchorY="middle" position={[0, 0, 0.001]}>
                {label as string}
              </Text>
            </group>
          ))}
          {/* Arrow from API down to DB */}
          <mesh position={[-0.04, 0.05, 0]} rotation={[0, 0, 0.85]}>
            <planeGeometry args={[0.012, 0.3]} />
            <meshBasicMaterial color={PALETTE.coral} />
          </mesh>
          <mesh position={[0.06, -0.04, 0]} rotation={[0, 0, 0.85 + Math.PI]}>
            <circleGeometry args={[0.035, 3]} />
            <meshBasicMaterial color={PALETTE.coral} />
          </mesh>
        </group>
        <mesh position={[0.25, 0.03, 0.35]} rotation={[0, 0.8, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.8]} />
          <Toon color={PALETTE.ink} />
        </mesh>
      </group>

      {/* BOOK STACK — titled spines, Rubik's cube on top */}
      <group position={[6.5, 0, 1]} rotation={[0, -0.2, 0]}>
        {BOOKS.map(({ position, rotation, size, color, title, ink }) => (
          <group key={title} position={position} rotation={[0, rotation, 0]}>
            <RoundedBox args={size} radius={0.02} smoothness={2} castShadow receiveShadow>
              <Toon color={color} />
              <Ink thickness={0.015} />
            </RoundedBox>
            <mesh position={[0.03, 0, 0.02]}>
              <boxGeometry args={[size[0] - 0.04, size[1] - 0.04, size[2] - 0.02]} />
              <Toon color={PALETTE.paper} />
            </mesh>
            {/* Spine faces the room */}
            <Text font={FONT_URL} position={[0, 0, size[2] / 2 + 0.002]} fontSize={size[1] * 0.42} maxWidth={size[0] - 0.1} color={ink} anchorX="center" anchorY="middle">
              {title}
            </Text>
          </group>
        ))}
        <group position={[0.2, 0.66, -0.1]} rotation={[0, 0.5, 0]}>
          <RubiksCube />
        </group>
      </group>

      {/* COFFEE MUG — "</>" print and steam */}
      <group position={[3.5, 0, -0.5]}>
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <cylinderGeometry args={[0.5, 0.5, 0.02, 32]} />
          <Toon color={PALETTE.wood} />
        </mesh>
        {/* Open-topped mug: outer wall, inner wall, rim */}
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.4, 0.4, 0.8, 32, 1, true]} />
          <Toon color={PALETTE.white} />
          <Ink thickness={0.015} />
        </mesh>
        <mesh position={[0, 0.41, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.78, 32, 1, true]} />
          <meshToonMaterial color={PALETTE.white} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, 0.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.36, 0.4, 32]} />
          <Toon color={PALETTE.white} />
        </mesh>
        {/* Coffee a little below the rim, with a lighter crema ring at the edge */}
        <mesh position={[0, 0.7, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.36, 32]} />
          <Toon color="#2e1c12" />
        </mesh>
        <mesh position={[0, 0.701, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.31, 0.36, 32]} />
          <Toon color="#7a5232" />
        </mesh>
        <mesh position={[0.4, 0.4, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.2, 0.06, 12, 24, Math.PI]} />
          <Toon color={PALETTE.white} />
          <Ink thickness={0.01} />
        </mesh>
        {/* Print on the side facing the room */}
        <Text font={FONT_URL} position={[0, 0.42, 0.405]} fontSize={0.2} color={PALETTE.coral} anchorX="center" anchorY="middle">
          {"</>"}
        </Text>
        {STEAM.map((_, i) => (
          <mesh key={i} ref={(m) => { if (m) steamRefs.current[i] = m }} position={[0, 0.9, 0]} raycast={() => null}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
