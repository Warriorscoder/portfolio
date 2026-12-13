"use client"

import { RoundedBox, Text } from "@react-three/drei"
import { Toon, Ink } from "../materials"
import { PALETTE, FONT_URL } from "../palette"
import { GROMMET } from "../objects/Cable"
import { seededRandom } from "../random"

type V3 = [number, number, number]

const MAT_COLOR = "#3b2c44"
const GRAIN_COLOR = "#c38f57"
const EDGE_HIGHLIGHT = "#ecc28c"

// Painted grain stripes across the desk top: [x, z, length].
const GRAIN = (() => {
  const rand = seededRandom(5)
  return Array.from({ length: 14 }, () => [(rand() - 0.5) * 12, -3.6 + rand() * 7.2, 1.5 + rand() * 4] as V3)
})()

// Stitched border dashes around the mat (9 x 4, centred at z 1).
const STITCHES = (() => {
  const dashes: { position: V3; vertical: boolean }[] = []
  const halfW = 4.35
  const halfD = 1.85
  for (let x = -halfW; x <= halfW; x += 0.25) {
    dashes.push({ position: [x, 0.021, 1 - halfD], vertical: false })
    dashes.push({ position: [x, 0.021, 1 + halfD], vertical: false })
  }
  for (let z = -halfD; z <= halfD; z += 0.25) {
    dashes.push({ position: [-halfW, 0.021, 1 + z], vertical: true })
    dashes.push({ position: [halfW, 0.021, 1 + z], vertical: true })
  }
  return dashes
})()

// Hairpin leg: two rods meeting at the floor.
function HairpinLeg({ position }: { position: V3 }) {
  const height = 2.35
  return (
    <group position={position}>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.12, -height / 2, 0]} rotation={[0, 0, side * 0.1]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, height, 8]} />
          <Toon color={PALETTE.deskFrame} />
        </mesh>
      ))}
    </group>
  )
}

export function Desk() {
  return (
    <group>
      {/* Top */}
      <mesh position={[0, -0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[16, 0.4, 8]} />
        <Toon color={PALETTE.desk} />
        <Ink thickness={0.03} />
      </mesh>
      {GRAIN.map(([x, z, length], i) => (
        <mesh key={i} position={[x, 0.002, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[length, 0.035]} />
          <meshBasicMaterial color={GRAIN_COLOR} transparent opacity={0.55} />
        </mesh>
      ))}
      {/* Rounded front edge highlight */}
      <mesh position={[0, -0.03, 4.0]}>
        <boxGeometry args={[16, 0.05, 0.05]} />
        <Toon color={EDGE_HIGHLIGHT} />
      </mesh>

      {/* Mat: dark plum, stitched border, initials in the corner */}
      <mesh position={[0, 0.01, 1]} receiveShadow>
        <boxGeometry args={[9, 0.02, 4]} />
        <Toon color={MAT_COLOR} />
      </mesh>
      {STITCHES.map(({ position, vertical }, i) => (
        <mesh key={i} position={position} rotation={[-Math.PI / 2, 0, vertical ? Math.PI / 2 : 0]}>
          <planeGeometry args={[0.13, 0.02]} />
          <meshBasicMaterial color={PALETTE.cream} transparent opacity={0.7} />
        </mesh>
      ))}
      <Text font={FONT_URL} position={[3.95, 0.022, 2.6]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.22} letterSpacing={0.1} color={PALETTE.cream} fillOpacity={0.35} anchorX="center" anchorY="middle">
        AB
      </Text>

      {/* Cable grommet at the back */}
      <group position={GROMMET}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.16, 0.22, 24]} />
          <Toon color={PALETTE.metal} />
        </mesh>
        <mesh position={[0, -0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.16, 24]} />
          <meshBasicMaterial color={PALETTE.ink} />
        </mesh>
      </group>

      {/* Drawer unit under the right side */}
      <group position={[5.6, -1.0, 0.4]}>
        <RoundedBox args={[3, 1.2, 6]} radius={0.04} smoothness={2} castShadow receiveShadow>
          <Toon color={PALETTE.desk} />
          <Ink thickness={0.02} />
        </RoundedBox>
        <mesh position={[0, 0, 3.001]}>
          <planeGeometry args={[2.9, 0.02]} />
          <meshBasicMaterial color={PALETTE.ink} />
        </mesh>
        {[0.3, -0.3].map((y) => (
          <mesh key={y} position={[0, y, 3.05]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.04, 0.5, 4, 8]} />
            <Toon color={PALETTE.ink} />
          </mesh>
        ))}
      </group>

      {/* Hairpin legs */}
      {([[-7.6, -3.6], [-7.6, 3.6], [7.6, -3.6], [7.6, 3.6]] as const).map(([x, z]) => (
        <HairpinLeg key={`${x}${z}`} position={[x, -0.4, z]} />
      ))}

      {/* Chair, pushed back to the right as if someone just got up */}
      <group position={[4.6, -2.75, 6.2]} rotation={[0, -0.52, 0]}>
        {/* Base + stem */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.9, 0.9, 0.08, 5]} />
          <Toon color={PALETTE.ink} />
        </mesh>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 1.2, 10]} />
          <Toon color={PALETTE.ink} />
        </mesh>
        {/* Seat */}
        <RoundedBox args={[1.8, 0.25, 1.7]} radius={0.1} smoothness={3} position={[0, 1.4, 0]} castShadow>
          <Toon color={PALETTE.coral} />
          <Ink thickness={0.02} />
        </RoundedBox>
        {/* Backrest */}
        <RoundedBox args={[1.8, 1.9, 0.25]} radius={0.12} smoothness={3} position={[0, 2.55, 0.85]} rotation={[-0.12, 0, 0]} castShadow>
          <Toon color={PALETTE.coral} />
          <Ink thickness={0.02} />
        </RoundedBox>
        {/* Armrests */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.95, 1.85, 0.1]}>
            <mesh position={[0, -0.2, 0]}>
              <boxGeometry args={[0.08, 0.5, 0.08]} />
              <Toon color={PALETTE.ink} />
            </mesh>
            <RoundedBox args={[0.18, 0.08, 1.1]} radius={0.03} smoothness={2} castShadow>
              <Toon color={PALETTE.ink} />
            </RoundedBox>
          </group>
        ))}
      </group>

      {/* Round rug under the desk */}
      <mesh position={[0, -2.74, 2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[6, 48]} />
        <Toon color={PALETTE.lavender} />
      </mesh>
      <mesh position={[0, -2.739, 2.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.4, 5.6, 48]} />
        <meshBasicMaterial color={PALETTE.cream} transparent opacity={0.6} />
      </mesh>
    </group>
  )
}
