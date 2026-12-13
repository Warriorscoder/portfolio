"use client"

import { useRef, useState } from "react"
import { useFrame, ThreeEvent } from "@react-three/fiber"
import { Html, RoundedBox, Text } from "@react-three/drei"
import * as THREE from "three"
import { useStore } from "@/store/useStore"
import { skills, Skill, SKILL_GROUP_LABELS } from "@/data/skills"
import { Toon, Ink } from "../materials"
import { PALETTE, SKILL_GROUP_COLORS, FONT_URL } from "../palette"
import { Surface } from "../inworld/Surface"
import { AudioManager } from "../audio/AudioManager"
import { useLampLevel } from "./Lamps"

const UNIT = 0.2 // one key width
const ROW_DEPTH = 0.2
const KEY_GAP = 0.03
const KEY_HEIGHT = 0.08

type RowItem = { label: string; width: number } | { skills: number }

// Each row is 15 units wide: standard keys around a run of skill keys (46 skills in total).
const ROWS: RowItem[][] = [
  [{ label: "Esc", width: 1 }, { skills: 12 }, { label: "Bksp", width: 2 }],
  [{ label: "Tab", width: 1.5 }, { skills: 12 }, { label: "|", width: 1.5 }],
  [{ label: "Caps", width: 1.75 }, { skills: 11 }, { label: "Enter", width: 2.25 }],
  [{ label: "Shift", width: 2.25 }, { skills: 11 }, { label: "Shift", width: 1.75 }],
  [
    { label: "Ctrl", width: 1.25 }, { label: "Win", width: 1.25 }, { label: "Alt", width: 1.25 },
    { label: "build cool things", width: 5.75 },
    { label: "Alt", width: 1.25 }, { label: "Fn", width: 1.25 },
    { label: "Left", width: 1 }, { label: "Down", width: 1 }, { label: "Right", width: 1 },
  ],
]

interface KeyLayout {
  id: string
  label: string
  x: number
  z: number
  width: number
  skill?: Skill
}

function layoutKeys(): KeyLayout[] {
  const keys: KeyLayout[] = []
  let skillIndex = 0
  ROWS.forEach((row, r) => {
    let cursor = -7.5 // row starts at -7.5 units so it is centred
    const z = (r - 2) * ROW_DEPTH
    const place = (label: string, width: number, skill?: Skill) => {
      keys.push({ id: `${r}-${keys.length}`, label, x: (cursor + width / 2) * UNIT, z, width: width * UNIT - KEY_GAP, skill })
      cursor += width
    }
    for (const item of row) {
      if ("skills" in item) {
        for (let i = 0; i < item.skills; i++) {
          const skill = skills[skillIndex++]
          if (skill) place(skill.short, 1, skill)
        }
      } else {
        place(item.label, item.width)
      }
    }
  })
  return keys
}

const KEYS = layoutKeys()

function Key({ layout, interactive, pressed, onHover, onLeave, onTap }: {
  layout: KeyLayout
  interactive: boolean
  pressed: boolean
  onHover: () => void
  onLeave: () => void
  onTap: () => void
}) {
  const ref = useRef<THREE.Group>(null)
  const color = layout.skill ? SKILL_GROUP_COLORS[layout.skill.group] : PALETTE.cream

  useFrame((_, delta) => {
    if (!ref.current) return
    const target = pressed ? -0.035 : 0
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, target, 1 - Math.exp(-18 * delta))
  })

  const handlers = interactive && layout.skill ? {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onHover() },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onLeave() },
    onClick: (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onTap() },
  } : {}

  return (
    <group position={[layout.x, KEY_HEIGHT / 2 + 0.05, layout.z]}>
      <group ref={ref} {...handlers}>
        <RoundedBox args={[layout.width, KEY_HEIGHT, ROW_DEPTH - KEY_GAP]} radius={0.015} smoothness={2} castShadow receiveShadow>
          <Toon color={color} />
        </RoundedBox>
        <Text
          font={FONT_URL}
          position={[0, KEY_HEIGHT / 2 + 0.001, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={layout.label.length > 5 ? 0.034 : 0.044}
          maxWidth={layout.width - 0.02}
          color={PALETTE.ink}
          anchorX="center"
          anchorY="middle"
          textAlign="center"
        >
          {layout.label}
        </Text>
      </group>
    </group>
  )
}

const UNDERGLOW = new THREE.Color("#ffaa55")

// Faint amber backlight between the keys; on with the ceiling light (and flickers with it).
function Underglow() {
  const plateRef = useRef<THREE.MeshBasicMaterial>(null)
  const ceilingLightOn = useStore((state) => state.ceilingLightOn)
  const lamp = useLampLevel(ceilingLightOn)

  useFrame(() => {
    const level = lamp.current.level
    plateRef.current?.color.copy(UNDERGLOW).multiplyScalar(level * 0.65)
  })

  return (
    <group raycast={() => null}>
      {/* Glows through the gaps between keys */}
      <mesh position={[0, 0.051, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[3.15, 1.02]} />
        <meshBasicMaterial ref={plateRef} toneMapped={false} />
      </mesh>
    </group>
  )
}

export function Keyboard() {
  const active = useStore((state) => state.activeObject === "keyboard")
  const keyboardHovered = useStore((state) => state.hoveredObject === "keyboard")
  const groupRef = useRef<THREE.Group>(null)
  const [selected, setSelected] = useState<string | null>(null)

  const selectedKey = active ? KEYS.find((k) => k.id === selected) : undefined

  const press = (id: string) => {
    setSelected(id)
    AudioManager.playKeyClack()
  }

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const targetY = keyboardHovered && !active ? 0.07 : 0.05
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 1 - Math.exp(-8 * delta))
  })

  return (
    <group ref={groupRef} position={[0, 0.05, 1.5]}>
      {/* Chassis */}
      <RoundedBox args={[3.4, 0.1, 1.2]} radius={0.03} smoothness={4} castShadow receiveShadow>
        <Toon color={PALETTE.ink} />
        <Ink thickness={0.02} />
      </RoundedBox>
      <Underglow />

      {KEYS.map((k) => (
        <Key
          key={k.id}
          layout={k}
          interactive={active}
          pressed={selectedKey?.id === k.id}
          onHover={() => press(k.id)}
          onLeave={() => setSelected((s) => (s === k.id ? null : s))}
          onTap={() => press(k.id)}
        />
      ))}

      {/* Floating card above the hovered / tapped key */}
      {selectedKey?.skill && (
        <Html position={[selectedKey.x, 0.45, selectedKey.z - 0.1]} center zIndexRange={[45, 0]} style={{ pointerEvents: "none" }}>
          <div className="paper-card rounded-lg px-3 py-2 w-56">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full border border-ink" style={{ background: SKILL_GROUP_COLORS[selectedKey.skill.group] }} />
              <span className="font-extrabold text-[14px]">{selectedKey.skill.name}</span>
            </div>
            <div className="font-mono text-[9px] uppercase tracking-widest opacity-60 mt-0.5">{SKILL_GROUP_LABELS[selectedKey.skill.group]}</div>
            <p className="text-[12px] leading-snug mt-1">{selectedKey.skill.description}</p>
          </div>
        </Html>
      )}

      {/* Camera framing target: the key area, facing up, with headroom for the card */}
      <Surface id="keyboard" width={3.4} height={1.9} rotation={[-Math.PI / 2 + 0.55, 0, 0]} position={[0, 0.1, -0.15]} />
    </group>
  )
}
