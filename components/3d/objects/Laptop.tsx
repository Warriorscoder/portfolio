"use client"

import { useRef } from "react"
import * as THREE from "three"
import { RoundedBox, Instances, Instance, Text } from "@react-three/drei"
import { Interactive } from "../interaction/Interactive"
import { Toon, Ink, Glow } from "../materials"
import { PALETTE, FONT_URL } from "../palette"
import { Surface } from "../inworld/Surface"
import { ProjectsContent } from "../inworld/ProjectsContent"
import { useHoverLift } from "./useHoverLift"

const METAL_DARK = "#6f6c7d"

// Fixed "code" on the idle laptop screen: [indent, width, color]
const CODE_LINES: [number, number, string][] = [
  [0, 0.9, PALETTE.coral],
  [0.15, 1.3, PALETTE.teal],
  [0.15, 0.7, PALETTE.mustard],
  [0.3, 1.1, PALETTE.lavender],
  [0.3, 0.6, PALETTE.teal],
  [0.15, 0.5, PALETTE.coral],
  [0, 0.4, PALETTE.coral],
  [0, 1.0, PALETTE.mustard],
  [0.15, 1.4, PALETTE.lavender],
  [0.15, 0.8, PALETTE.teal],
  [0, 0.3, PALETTE.coral],
]

// Built-in keyboard: 5 rows x 13 keys, with a space bar replacing the middle of the last row.
const KEY_STEP_X = 0.205
const KEY_STEP_Z = 0.2
const LAPTOP_KEYS = (() => {
  const keys: { position: [number, number, number]; scaleX: number }[] = []
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 13; c++) {
      const x = (c - 6) * KEY_STEP_X
      const z = -0.6 + r * KEY_STEP_Z
      if (r === 4 && c >= 4 && c <= 8) {
        if (c === 6) keys.push({ position: [0, 0.07, z], scaleX: 5 * KEY_STEP_X / 0.17 - 0.2 })
        continue
      }
      keys.push({ position: [x, 0.07, z], scaleX: 1 })
    }
  }
  return keys
})()

// React atom sticker: three thin orbits plus a nucleus.
function ReactSticker() {
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <circleGeometry args={[0.2, 32]} />
        <Toon color={PALETTE.paper} />
      </mesh>
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((angle) => (
        <mesh key={angle} position={[0, 0, 0.002]} rotation={[0, 0, angle]} scale={[1, 0.38, 1]}>
          <torusGeometry args={[0.14, 0.012, 6, 40]} />
          <Toon color={PALETTE.coral} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.003]}>
        <circleGeometry args={[0.028, 16]} />
        <Toon color={PALETTE.coral} />
      </mesh>
    </group>
  )
}

// Terminal ">_" badge sticker.
function TerminalSticker() {
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <circleGeometry args={[0.18, 32]} />
        <Toon color={PALETTE.teal} />
      </mesh>
      <Text font={FONT_URL} position={[0, 0, 0.002]} fontSize={0.13} color={PALETTE.paper} anchorX="center" anchorY="middle">
        {">_"}
      </Text>
    </group>
  )
}

export function Laptop() {
  const groupRef = useRef<THREE.Group>(null)
  useHoverLift("laptop", groupRef, 0.05, 0.04)

  return (
    <Interactive id="laptop">
      <group ref={groupRef} position={[-3, 0.05, -0.5]} rotation={[0, 0.2, 0]}>
        {/* Base */}
        <RoundedBox args={[3.2, 0.1, 2.2]} radius={0.03} smoothness={4} castShadow receiveShadow>
          <Toon color={PALETTE.metal} />
          <Ink thickness={0.02} />
        </RoundedBox>

        {/* Keyboard well + keys */}
        <mesh position={[0, 0.051, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.8, 1.1]} />
          <Toon color={PALETTE.deskFrame} />
        </mesh>
        <Instances limit={LAPTOP_KEYS.length} castShadow>
          <boxGeometry args={[0.17, 0.03, 0.16]} />
          <Toon color={PALETTE.ink} />
          {LAPTOP_KEYS.map((k, i) => (
            <Instance key={i} position={k.position} scale={[k.scaleX, 1, 1]} />
          ))}
        </Instances>

        {/* Recessed trackpad */}
        <RoundedBox args={[1.0, 0.012, 0.62]} radius={0.004} smoothness={2} position={[0, 0.048, 0.66]}>
          <Toon color={METAL_DARK} />
          <Ink thickness={0.006} />
        </RoundedBox>

        {/* Palm-rest stickers */}
        <group position={[-1.0, 0.052, 0.66]} rotation={[0, 0.3, 0]}>
          <ReactSticker />
        </group>
        <group position={[1.0, 0.052, 0.7]} rotation={[0, -0.2, 0]}>
          <TerminalSticker />
        </group>

        {/* Status lights: power + caps lock */}
        <mesh position={[1.3, 0.052, 0.98]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.022, 12]} />
          <Glow color="#7fe08a" intensity={1.6} />
        </mesh>
        <mesh position={[1.2, 0.052, 0.98]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.022, 12]} />
          <Glow color="#ffb347" intensity={1.6} />
        </mesh>

        {/* Side ports (right side faces the room camera) */}
        {[-0.5, -0.25, 0.1].map((z, i) => (
          <mesh key={z} position={[1.601, 0, z]}>
            <boxGeometry args={[0.004, 0.035, i === 2 ? 0.06 : 0.14]} />
            <Toon color={PALETTE.ink} />
          </mesh>
        ))}
        {/* Front notch for opening the lid */}
        <mesh position={[0, 0.02, 1.101]}>
          <boxGeometry args={[0.45, 0.025, 0.004]} />
          <Toon color={METAL_DARK} />
        </mesh>

        {/* Hinge */}
        <mesh position={[0, 0.07, -1.06]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 2.9, 16]} />
          <Toon color={METAL_DARK} />
          <Ink thickness={0.008} />
        </mesh>

        {/* Lid */}
        <group position={[0, 0.05, -1.05]} rotation={[-0.15, 0, 0]}>
          <RoundedBox args={[3.2, 2.1, 0.05]} radius={0.02} smoothness={4} castShadow receiveShadow position={[0, 1.05, -0.025]}>
            <Toon color={PALETTE.metal} />
            <Ink thickness={0.02} />
          </RoundedBox>
          <mesh position={[0, 1.05, 0.002]}>
            <planeGeometry args={[3.1, 2.0]} />
            <Toon color={PALETTE.ink} />
          </mesh>
          <mesh position={[0, 1.05, 0.006]}>
            <planeGeometry args={[3.0, 1.8]} />
            <Glow color={PALETTE.screen} intensity={1} />
          </mesh>
          <group position={[-1.3, 1.75, 0.01]}>
            {CODE_LINES.map(([indent, width, color], i) => (
              <mesh key={i} position={[indent + width / 2, -i * 0.13, 0]}>
                <planeGeometry args={[width, 0.05]} />
                <Glow color={color} intensity={1.1} />
              </mesh>
            ))}
          </group>
          <Surface id="laptop" width={3.0} height={1.8} px={600} pxPortrait={380} position={[0, 1.05, 0.012]}>
            <ProjectsContent />
          </Surface>
        </group>
      </group>
    </Interactive>
  )
}
