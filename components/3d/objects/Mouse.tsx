"use client"

import { useMemo } from "react"
import * as THREE from "three"
import { RoundedBox } from "@react-three/drei"
import { Toon, Ink } from "../materials"
import { PALETTE } from "../palette"

const BODY_WHITE = "#f3f1f6"
const SEAM = "#8f8aa0"
const GRIP = "#d6d3de"

// Ergonomic right-handed mouse body (front of the mouse points to -Z):
// flat bottom, hump toward the rear, narrower nose, thumb waist on the left, lower right flank.
function buildBody() {
  const geometry = new THREE.SphereGeometry(1, 64, 40)
  const pos = geometry.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    let { x, y } = v
    const z = v.z
    if (y < 0) y *= 0.12
    // Height profile peaks just behind the middle.
    y *= 0.72 + 0.4 * Math.exp(-((z - 0.25) ** 2) / 0.45)
    // Nose narrower than the palm.
    x *= 0.8 + 0.2 * (z + 1) / 2
    // Thumb waist on the left side.
    if (x < 0) x *= 1 - 0.12 * Math.exp(-(z * z) / 0.15)
    // Right flank slopes lower than the left.
    if (x > 0 && y > 0) y *= 1 - 0.18 * x
    pos.setXYZ(i, x * 0.31, y * 0.2, z * 0.48)
  }
  geometry.computeBoundingBox()
  geometry.translate(0, -geometry.boundingBox!.min.y, 0)
  geometry.computeVertexNormals()
  return geometry
}

export function Mouse({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const { body, top, side } = useMemo(() => {
    const body = buildBody()
    const probe = new THREE.Mesh(body)
    const ray = new THREE.Raycaster()
    const down = new THREE.Vector3(0, -1, 0)
    const right = new THREE.Vector3(1, 0, 0)
    // Point on the top surface above (x, z), nudged outward so details sit just on it.
    const top = (x: number, z: number, lift = 0.004) => {
      ray.set(new THREE.Vector3(x, 1, z), down)
      const hit = ray.intersectObject(probe)[0]
      return hit ? hit.point.clone().add(hit.face!.normal.clone().multiplyScalar(lift)) : new THREE.Vector3(x, 0, z)
    }
    // Point on the left flank at height y and depth z.
    const side = (y: number, z: number, lift = 0.004) => {
      ray.set(new THREE.Vector3(-1, y, z), right)
      const hit = ray.intersectObject(probe)[0]
      return hit ? hit.point.clone().add(hit.face!.normal.clone().multiplyScalar(lift)) : new THREE.Vector3(-0.3, y, z)
    }
    return { body, top, side }
  }, [])

  // Seams as thin tubes laid over the surface.
  const seams = useMemo(() => {
    const line = (pts: [number, number][]) =>
      new THREE.CatmullRomCurve3(pts.map(([x, z]) => top(x, z)))
    return [
      line([[0, -0.41], [0, -0.32], [0, -0.2], [0, -0.08]]), // left/right button split
      line([[-0.12, -0.4], [-0.14, -0.28], [-0.13, -0.15], [-0.11, -0.04]]), // left button edge
      line([[0.12, -0.4], [0.14, -0.28], [0.13, -0.15], [0.11, -0.04]]), // right button edge
    ]
  }, [top])

  const wheel = top(0, -0.27, 0)
  const thumbButtons = [side(0.11, -0.17), side(0.11, -0.03)]
  const grip = side(0.06, 0.12, 0.002)

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={body} castShadow receiveShadow>
        <Toon color={BODY_WHITE} />
        <Ink thickness={0.012} />
      </mesh>

      {seams.map((curve, i) => (
        <mesh key={i}>
          <tubeGeometry args={[curve, 32, 0.007, 5, false]} />
          <meshBasicMaterial color={SEAM} />
        </mesh>
      ))}

      {/* Scroll wheel in a dark slot */}
      <group position={wheel}>
        <mesh position={[0, 0.002, 0]}>
          <boxGeometry args={[0.06, 0.014, 0.15]} />
          <meshBasicMaterial color={PALETTE.ink} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.046, 0.046, 0.04, 20]} />
          <Toon color={PALETTE.white} />
          <Ink thickness={0.004} />
        </mesh>
      </group>

      {/* Thumb buttons on the left flank */}
      {thumbButtons.map((p, i) => (
        <RoundedBox key={i} args={[0.02, 0.05, 0.13]} radius={0.01} smoothness={2} position={[p.x - 0.006, p.y, p.z]}>
          <Toon color={PALETTE.white} />
          <Ink thickness={0.004} />
        </RoundedBox>
      ))}

      {/* Textured thumb grip */}
      <mesh position={grip} rotation={[0, -Math.PI / 2, 0]} scale={[1, 0.6, 1]}>
        <circleGeometry args={[0.11, 24]} />
        <Toon color={GRIP} doubleSided />
      </mesh>
    </group>
  )
}
