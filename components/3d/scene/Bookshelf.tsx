"use client"

import { ReactNode, useRef } from "react"
import { useFrame, ThreeEvent } from "@react-three/fiber"
import { Text } from "@react-three/drei"
import * as THREE from "three"
import { useStore } from "@/store/useStore"
import { Toon, Ink, HoverContext } from "../materials"
import { PALETTE, FONT_URL } from "../palette"

type V3 = [number, number, number]

// Wall-mounted bookcase where the pegboard used to hang. Local origin: centre of the case,
// flush against the back wall (z = 0 is the wall, +z towards the room).
const WALL_Z = -3.75
const W = 3.6
const H = 3.4
const D = 0.6
const BOARD = 0.08
const TIERS = 3
const TIER_H = (H - BOARD * (TIERS + 1)) / TIERS
const BOOK_DEPTH = 0.5
const CASE_WOOD = PALETTE.wood
const BACK_PANEL = "#8a5d3b"
// How far a hovered book slides out of the shelf.
const PULL_OUT = 0.2

// Top of the board under tier i (0 = bottom tier).
const tierFloor = (i: number) => -H / 2 + BOARD + i * (TIER_H + BOARD)
const INNER_LEFT = -W / 2 + BOARD

interface Book {
  // Spine text (upper case); `name` is the full title shown on hover.
  title: string
  name: string
  author?: string
  color: string
  ink: string
  height: number
  thickness: number
  // Thin stripes near the top and bottom of the spine.
  band?: string
  // Leans left against the previous book by this many radians.
  lean?: number
}

// Spine colours follow each cover. The three books being read now sit on the desk instead.
const SHELVES: { tier: number; startX: number; books: Book[] }[] = [
  {
    tier: 2,
    startX: INNER_LEFT + 0.12,
    books: [
      { title: "CLEAN ARCHITECTURE", name: "Clean Architecture", author: "Robert C. Martin", color: "#1d2a4a", ink: PALETTE.white, height: 0.95, thickness: 0.22, band: "#4a78c0" },
      { title: "ZERO TO ONE", name: "Zero to One", author: "Peter Thiel", color: "#6fa3d6", ink: "#1d2a4a", height: 0.84, thickness: 0.15 },
      { title: "REWORK", name: "ReWork", author: "Jason Fried & David Heinemeier Hansson", color: "#d9d6d0", ink: "#c0392b", height: 0.8, thickness: 0.14 },
      { title: "THINKING, FAST AND SLOW", name: "Thinking, Fast and Slow", author: "Daniel Kahneman", color: "#f2efe8", ink: PALETTE.ink, height: 0.92, thickness: 0.26, band: "#e6b84a" },
    ],
  },
  {
    tier: 1,
    startX: INNER_LEFT + 0.85,
    books: [
      { title: "SHOE DOG", name: "Shoe Dog", author: "Phil Knight", color: "#1a1a1a", ink: "#e8902a", height: 0.93, thickness: 0.24 },
      { title: "HATCHING TWITTER", name: "Hatching Twitter", author: "Nick Bilton", color: "#f4f1ea", ink: PALETTE.ink, height: 0.9, thickness: 0.2, band: "#e6b84a" },
      { title: "FLASH BOYS", name: "Flash Boys", author: "Michael Lewis", color: "#a8202a", ink: PALETTE.paper, height: 0.88, thickness: 0.18 },
      { title: "BARBARIANS AT THE GATE", name: "Barbarians at the Gate", author: "Bryan Burrough & John Helyar", color: "#d8b25a", ink: PALETTE.ink, height: 0.92, thickness: 0.28, band: "#a8202a" },
      { title: "LAST MAN STANDING", name: "Last Man Standing", author: "Duff McDonald", color: "#1c1c1c", ink: "#d4a640", height: 0.9, thickness: 0.22, lean: 0.24 },
    ],
  },
  {
    tier: 0,
    startX: INNER_LEFT + 0.12,
    books: [
      { title: "GIVE AND TAKE", name: "Give and Take", author: "Adam Grant", color: "#f4c400", ink: "#d93a2b", height: 0.86, thickness: 0.2 },
      { title: "701 LIFE LESSONS", name: "701 Life Lessons", color: "#f5f5f5", ink: "#2c3e8f", height: 0.9, thickness: 0.18, band: "#2c3e8f" },
      { title: "TOOLS OF TITANS", name: "Tools of Titans", author: "Tim Ferriss", color: "#e2552d", ink: PALETTE.paper, height: 0.97, thickness: 0.34, band: "#b8322a" },
    ],
  },
]

// Business Model Generation is a landscape book, so it lies flat.
const FLAT_BOOK = {
  title: "BUSINESS MODEL GENERATION",
  name: "Business Model Generation",
  author: "Alexander Osterwalder & Yves Pigneur",
  color: "#f7f7f2", ink: PALETTE.ink, width: 1.0, thickness: 0.12 }

// Hovering a book slides it out of the shelf, outlines it, and shows its title and author.
function PullOut({ name, author, children }: { name: string; author?: string; children: ReactNode }) {
  const id = `book:${name}`
  const ref = useRef<THREE.Group>(null)
  const hovered = useStore((state) => state.hoveredObject === id)
  const setHoveredObject = useStore((state) => state.setHoveredObject)

  useFrame((_, delta) => {
    if (!ref.current) return
    const target = hovered ? PULL_OUT : 0
    ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, target, 1 - Math.exp(-12 * delta))
  })

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    // Only in the room view, like every other hoverable object.
    if (useStore.getState().cameraTarget !== "ROOM") return
    setHoveredObject(id, { title: name, subtitle: author })
  }
  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (useStore.getState().hoveredObject === id) setHoveredObject(null)
  }

  return (
    <group onPointerOver={handleOver} onPointerOut={handleOut} onClick={(e) => e.stopPropagation()}>
      <group ref={ref}>
        <HoverContext.Provider value={hovered}>{children}</HoverContext.Provider>
      </group>
    </group>
  )
}

// Largest font that fits the spine in both directions.
const spineFont = (title: string, length: number, thickness: number) =>
  Math.min(thickness * 0.42, (length - 0.16) / (title.length * 0.62))

function BookMesh({ book, position, rotation = 0 }: { book: Book; position: V3; rotation?: number }) {
  const { title, name, author, color, ink, height, thickness, band } = book
  return (
    <group position={position} rotation={[0, 0, rotation]}>
      <PullOut name={name} author={author}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[thickness, height, BOOK_DEPTH]} />
          <Toon color={color} />
          <Ink thickness={0.008} />
        </mesh>
        {band && [-1, 1].map((side) => (
          <mesh key={side} position={[0, side * (height / 2 - 0.09), BOOK_DEPTH / 2 + 0.001]}>
            <planeGeometry args={[thickness, 0.035]} />
            <meshBasicMaterial color={band} />
          </mesh>
        ))}
        {/* Spine title, reading top to bottom */}
        <Text
          font={FONT_URL}
          position={[0, 0, BOOK_DEPTH / 2 + 0.002]}
          rotation={[0, 0, -Math.PI / 2]}
          fontSize={spineFont(title, height, thickness)}
          color={ink}
          anchorX="center"
          anchorY="middle"
        >
          {title}
        </Text>
      </PullOut>
    </group>
  )
}

// Places books left to right from startX, standing on the tier floor (computed once).
const BOOK_LAYOUT = SHELVES.flatMap(({ tier, startX, books }) => {
  const floor = tierFloor(tier)
  const z = D - BOOK_DEPTH / 2 - 0.03
  let cursor = startX
  return books.map((book) => {
    const { height: h, thickness: t, lean = 0 } = book
    if (lean) {
      // Rests on its bottom-left corner with its top-left edge against the previous book.
      const cornerX = cursor + h * Math.sin(lean)
      const position: V3 = [
        cornerX + (t / 2) * Math.cos(lean) - (h / 2) * Math.sin(lean),
        floor + (t / 2) * Math.sin(lean) + (h / 2) * Math.cos(lean),
        z,
      ]
      cursor = cornerX + t * Math.cos(lean)
      return { book, position, rotation: lean }
    }
    const position: V3 = [cursor + t / 2, floor + h / 2, z]
    cursor += t + 0.005
    return { book, position, rotation: 0 }
  })
})

function Plant({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.1, 0.24, 16]} />
        <Toon color={PALETTE.teal} />
        <Ink thickness={0.01} />
      </mesh>
      {[-0.5, 0.4, 0, 0.8, -0.9].map((tilt, i) => (
        <mesh key={i} position={[tilt * 0.12, 0.36, (i % 2) * 0.04]} rotation={[0, i, tilt]} castShadow>
          <coneGeometry args={[0.05, 0.34, 6]} />
          <Toon color={i % 2 ? PALETTE.leafDark : PALETTE.leaf} />
        </mesh>
      ))}
    </group>
  )
}

function Radio({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.5, 0.3, 0.22]} />
        <Toon color={PALETTE.lavender} />
        <Ink thickness={0.01} />
      </mesh>
      <mesh position={[-0.1, 0.15, 0.111]}>
        <circleGeometry args={[0.09, 16]} />
        <Toon color={PALETTE.ink} />
      </mesh>
      <mesh position={[0.14, 0.18, 0.111]}>
        <planeGeometry args={[0.12, 0.05]} />
        <Toon color={PALETTE.paper} />
      </mesh>
      <mesh position={[0.15, 0.45, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.008, 0.008, 0.4, 6]} />
        <Toon color={PALETTE.metal} />
      </mesh>
    </group>
  )
}

// Small photo frame leaning against the back panel.
function PhotoFrame({ position }: { position: V3 }) {
  return (
    <group position={position} rotation={[-0.12, 0.15, 0]}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[0.46, 0.56, 0.04]} />
        <Toon color={PALETTE.ink} />
        <Ink thickness={0.006} />
      </mesh>
      <mesh position={[0, 0.28, 0.021]}>
        <planeGeometry args={[0.36, 0.46]} />
        <Toon color={PALETTE.teal} />
      </mesh>
      {/* A little sunset scene */}
      <mesh position={[0.06, 0.36, 0.022]}>
        <circleGeometry args={[0.07, 16]} />
        <Toon color={PALETTE.mustard} />
      </mesh>
      <mesh position={[0, 0.12, 0.023]}>
        <planeGeometry args={[0.36, 0.14]} />
        <Toon color={PALETTE.leaf} />
      </mesh>
    </group>
  )
}

function Globe({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 0.06, 20]} />
        <Toon color={PALETTE.ink} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.14, 8]} />
        <Toon color={PALETTE.metal} />
      </mesh>
      <group position={[0, 0.42, 0]} rotation={[0, 0, 0.4]}>
        <mesh castShadow>
          <sphereGeometry args={[0.24, 24, 16]} />
          <Toon color={PALETTE.teal} />
          <Ink thickness={0.008} />
        </mesh>
        {/* Continents */}
        {[[0.6, 0.3], [2.2, -0.2], [4.1, 0.5]].map(([lon, lat], i) => (
          <mesh key={i} position={[Math.cos(lon) * Math.cos(lat) * 0.235, Math.sin(lat) * 0.235, Math.sin(lon) * Math.cos(lat) * 0.235]} scale={[1, 0.7, 1]}>
            <sphereGeometry args={[0.08, 10, 8]} />
            <Toon color={PALETTE.leaf} />
          </mesh>
        ))}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.27, 0.01, 6, 32, Math.PI * 1.3]} />
          <Toon color={PALETTE.metal} />
        </mesh>
      </group>
    </group>
  )
}

// L-shaped metal bookend holding up the end of a row.
function Bookend({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.03, 0.6, 0.32]} />
        <Toon color={PALETTE.ink} />
        <Ink thickness={0.006} />
      </mesh>
      <mesh position={[0.12, 0.01, 0]}>
        <boxGeometry args={[0.24, 0.02, 0.32]} />
        <Toon color={PALETTE.ink} />
      </mesh>
    </group>
  )
}

export function Bookshelf() {
  const flatZ = D - BOOK_DEPTH / 2 - 0.03
  const flatX = W / 2 - BOARD - 0.14 - FLAT_BOOK.width / 2

  return (
    <group position={[4, 5, WALL_Z]}>
      {/* Case: back panel, sides, and four boards */}
      <mesh position={[0, 0, 0.02]} receiveShadow>
        <boxGeometry args={[W, H, 0.04]} />
        <Toon color={BACK_PANEL} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (W / 2 - BOARD / 2), 0, D / 2]} castShadow receiveShadow>
          <boxGeometry args={[BOARD, H, D]} />
          <Toon color={CASE_WOOD} />
          <Ink thickness={0.012} />
        </mesh>
      ))}
      {Array.from({ length: TIERS + 1 }, (_, i) => (
        <mesh key={i} position={[0, tierFloor(i) - BOARD / 2, D / 2]} castShadow receiveShadow>
          <boxGeometry args={[W, BOARD, D]} />
          <Toon color={CASE_WOOD} />
          <Ink thickness={0.012} />
        </mesh>
      ))}

      {BOOK_LAYOUT.map(({ book, position, rotation }) => (
        <BookMesh key={book.title} book={book} position={position} rotation={rotation} />
      ))}

      {/* Lying flat on the bottom tier, with a small plant on top */}
      <group position={[flatX, tierFloor(0) + FLAT_BOOK.thickness / 2, flatZ]}>
        <PullOut name={FLAT_BOOK.name} author={FLAT_BOOK.author}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[FLAT_BOOK.width, FLAT_BOOK.thickness, BOOK_DEPTH * 0.8]} />
            <Toon color={FLAT_BOOK.color} />
            <Ink thickness={0.008} />
          </mesh>
          <Text
            font={FONT_URL}
            position={[0, 0, BOOK_DEPTH * 0.4 + 0.002]}
            fontSize={spineFont(FLAT_BOOK.title, FLAT_BOOK.width, FLAT_BOOK.thickness)}
            color={FLAT_BOOK.ink}
            anchorX="center"
            anchorY="middle"
          >
            {FLAT_BOOK.title}
          </Text>
        </PullOut>
        <Plant position={[0.15, FLAT_BOOK.thickness / 2, -0.02]} />
      </group>

      {/* Decor on the other tiers */}
      <Plant position={[0.45, tierFloor(2), D / 2 + 0.02]} />
      <Radio position={[1.3, tierFloor(2), D / 2]} />
      <PhotoFrame position={[INNER_LEFT + 0.38, tierFloor(1), D / 2 - 0.05]} />
      <Globe position={[1.15, tierFloor(1), D / 2]} />
      <Bookend position={[-0.84, tierFloor(0), D - BOOK_DEPTH / 2 - 0.03]} />
    </group>
  )
}
