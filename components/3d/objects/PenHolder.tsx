"use client"

import * as THREE from "three"
import { Toon, Ink } from "../materials"
import { PALETTE } from "../palette"
import { seededRandom } from "../random"

const CUP_RADIUS = 0.32
const CUP_HEIGHT = 0.8
const PENCIL_BLUE = "#3c66b8"
const WOOD = "#e8c79a"
const MARKER_CAP = "#9a98a3"
const HIGHLIGHTER = "#f2d64b"

let reliefTexture: THREE.CanvasTexture | null = null
// White cup with a wavy diamond relief: columns of lens shapes, lit on one side, shaded on the other.
function getReliefTexture() {
  if (!reliefTexture) {
    const canvas = document.createElement("canvas")
    canvas.width = 512
    canvas.height = 256
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, 512, 256)
    const columns = 16
    const rows = 4
    const w = 512 / columns
    const h = 256 / rows
    for (let c = 0; c < columns; c++) {
      for (let r = -1; r <= rows; r++) {
        const cx = c * w + w / 2
        const cy = r * h + (c % 2 ? h / 2 : 0) + h / 2
        // Lens outline
        ctx.beginPath()
        ctx.moveTo(cx, cy - h / 2)
        ctx.quadraticCurveTo(cx + w * 0.55, cy, cx, cy + h / 2)
        ctx.quadraticCurveTo(cx - w * 0.55, cy, cx, cy - h / 2)
        const shade = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0)
        shade.addColorStop(0, "#ffffff")
        shade.addColorStop(0.6, "#ecebf0")
        shade.addColorStop(1, "#cfcdd8")
        ctx.fillStyle = shade
        ctx.fill()
        ctx.strokeStyle = "rgba(160, 156, 175, 0.55)"
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }
    reliefTexture = new THREE.CanvasTexture(canvas)
    reliefTexture.colorSpace = THREE.SRGBColorSpace
    reliefTexture.wrapS = THREE.RepeatWrapping
  }
  return reliefTexture
}

type Kind = "pencil" | "marker" | "pen" | "highlighter" | "cutter"

// Fill the cup: a ring of items plus a few in the middle, each leaning slightly outward.
const ITEMS = (() => {
  const rand = seededRandom(17)
  const kinds: Kind[] = [
    "pencil", "marker", "pen", "pencil", "pencil", "marker", "pen", "pencil",
    "highlighter", "pencil", "pen", "marker", "pencil", "cutter", "pencil", "pen",
  ]
  return kinds.map((kind, i) => {
    const ring = i < 11
    const angle = ring ? (i / 11) * Math.PI * 2 : ((i - 11) / 5) * Math.PI * 2 + 0.4
    const radius = ring ? 0.2 : 0.08
    const lean = ring ? 0.1 + rand() * 0.08 : rand() * 0.05
    return {
      kind,
      position: [Math.cos(angle) * radius, 0, Math.sin(angle) * radius] as [number, number, number],
      // Tilt outward from the centre
      rotation: [Math.sin(angle) * lean, rand() * Math.PI, -Math.cos(angle) * lean] as [number, number, number],
      length: kind === "pencil" ? 0.95 + rand() * 0.25 : kind === "cutter" ? 0.75 : 0.85 + rand() * 0.15,
    }
  })
})()

function Item({ kind, length }: { kind: Kind; length: number }) {
  const mid = length / 2
  switch (kind) {
    case "pencil":
      return (
        <group>
          <mesh position={[0, mid, 0]} castShadow>
            <cylinderGeometry args={[0.026, 0.026, length, 6]} />
            <Toon color={PENCIL_BLUE} />
          </mesh>
          <mesh position={[0, length + 0.05, 0]}>
            <coneGeometry args={[0.026, 0.1, 6]} />
            <Toon color={WOOD} />
          </mesh>
          <mesh position={[0, length + 0.11, 0]}>
            <coneGeometry args={[0.009, 0.03, 6]} />
            <Toon color={PALETTE.ink} />
          </mesh>
        </group>
      )
    case "marker":
      return (
        <group>
          <mesh position={[0, mid, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.042, length, 12]} />
            <Toon color={PALETTE.white} />
            <Ink thickness={0.004} />
          </mesh>
          <mesh position={[0, length + 0.07, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.14, 12]} />
            <Toon color={MARKER_CAP} />
          </mesh>
        </group>
      )
    case "highlighter":
      return (
        <group>
          <mesh position={[0, mid, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, length, 12]} />
            <Toon color={PALETTE.white} />
          </mesh>
          <mesh position={[0, length + 0.06, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.12, 12]} />
            <Toon color={HIGHLIGHTER} />
          </mesh>
        </group>
      )
    case "cutter":
      return (
        <mesh position={[0, mid, 0]} castShadow>
          <boxGeometry args={[0.09, length, 0.04]} />
          <Toon color={PALETTE.metal} />
          <Ink thickness={0.004} />
        </mesh>
      )
    default:
      return (
        <group>
          <mesh position={[0, mid, 0]} castShadow>
            <cylinderGeometry args={[0.024, 0.024, length, 10]} />
            <Toon color={PALETTE.ink} />
          </mesh>
          <mesh position={[0.026, length - 0.12, 0]}>
            <boxGeometry args={[0.008, 0.16, 0.016]} />
            <Toon color={PALETTE.metal} />
          </mesh>
        </group>
      )
  }
}

export function PenHolder({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Textured cup (open top) with a dark inside */}
      <mesh position={[0, CUP_HEIGHT / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[CUP_RADIUS, CUP_RADIUS * 0.97, CUP_HEIGHT, 48, 1, true]} />
        <Toon color={PALETTE.white} map={getReliefTexture()} />
        <Ink thickness={0.012} />
      </mesh>
      <mesh position={[0, CUP_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[CUP_RADIUS - 0.02, CUP_RADIUS - 0.02, CUP_HEIGHT - 0.02, 32, 1, true]} />
        <meshBasicMaterial color={PALETTE.ink} side={THREE.BackSide} />
      </mesh>
      {/* Rim */}
      <mesh position={[0, CUP_HEIGHT, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[CUP_RADIUS - 0.02, CUP_RADIUS, 48]} />
        <Toon color={PALETTE.white} />
      </mesh>
      {/* Base */}
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[CUP_RADIUS * 0.97, CUP_RADIUS * 0.97, 0.03, 48]} />
        <Toon color={PALETTE.white} />
      </mesh>

      {/* Contents, standing on the bottom of the cup */}
      {ITEMS.map(({ kind, position: p, rotation, length }, i) => (
        <group key={i} position={[p[0], 0.05, p[2]]} rotation={rotation}>
          <Item kind={kind} length={length} />
        </group>
      ))}
    </group>
  )
}
