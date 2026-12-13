"use client"

import { useEffect, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { useStore, CameraTarget } from "@/store/useStore"
import { focusSurfaces, isPortrait } from "../inworld/Surface"
import { INTERACTION_REGISTRY } from "../interaction/InteractionRegistry"

// Hand-placed shots for targets without a content surface.
const FIXED_SHOTS: Partial<Record<CameraTarget, { position: THREE.Vector3; lookAt: THREE.Vector3 }>> = {
  ROOM: { position: new THREE.Vector3(0, 5, 14), lookAt: new THREE.Vector3(0, 1.5, 0) },
}

const FOV_LANDSCAPE = 45
const FOV_PORTRAIT = 60
const FRAME_MARGIN = 1.15
const WORLD_UP = new THREE.Vector3(0, 1, 0)

const surfaceIdFor = (target: CameraTarget) =>
  Object.values(INTERACTION_REGISTRY).find((c) => c.cameraTarget === target)?.id

export function CameraController() {
  const cameraTarget = useStore((state) => state.cameraTarget)
  const setCameraTarget = useStore((state) => state.setCameraTarget)

  const currentLookAt = useRef(new THREE.Vector3(0, 1.5, 0))
  const scratch = useRef({
    position: new THREE.Vector3(),
    lookAt: new THREE.Vector3(),
    normal: new THREE.Vector3(),
    up: new THREE.Vector3(),
    quat: new THREE.Quaternion(),
  })

  useEffect(() => {
    // Global escape listener to reliably return to ROOM state
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && useStore.getState().cameraTarget !== "ROOM") {
        setCameraTarget("ROOM")
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [setCameraTarget])

  useFrame((state, delta) => {
    const camera = state.camera as THREE.PerspectiveCamera
    const tmp = scratch.current
    const aspect = state.size.width / state.size.height
    const portrait = isPortrait(state.size)

    const fov = portrait ? FOV_PORTRAIT : FOV_LANDSCAPE
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }

    const surfaceId = surfaceIdFor(cameraTarget)
    const surface = surfaceId ? focusSurfaces.get(surfaceId) : undefined

    if (surface) {
      // Back off along the surface normal until the whole surface fits the viewport.
      const halfTan = Math.tan(THREE.MathUtils.degToRad(fov) / 2)
      const distance = Math.max(
        surface.height / 2 / halfTan,
        surface.width / 2 / (halfTan * aspect),
      ) * FRAME_MARGIN
      surface.object.getWorldPosition(tmp.lookAt)
      surface.object.getWorldQuaternion(tmp.quat)
      tmp.normal.set(0, 0, 1).applyQuaternion(tmp.quat)
      // Align screen-up with the surface's top edge so content is upright and face-on,
      // even for things lying flat on the desk.
      tmp.up.set(0, 1, 0).applyQuaternion(tmp.quat)
      tmp.position.copy(tmp.lookAt).addScaledVector(tmp.normal, distance)
    } else {
      const shot = FIXED_SHOTS[cameraTarget] ?? FIXED_SHOTS.ROOM!
      tmp.up.copy(WORLD_UP)
      tmp.position.copy(shot.position)
      tmp.lookAt.copy(shot.lookAt)
      // Pull the room shot back on narrow screens so the desk still fits.
      if (cameraTarget === "ROOM" && aspect < 1) {
        tmp.position.z += (1 - aspect) * 14
        tmp.position.y += (1 - aspect) * 3
      }
    }

    // Damped, non-snapping movement
    const t = 1 - Math.exp(-4 * delta)
    camera.position.lerp(tmp.position, t)
    currentLookAt.current.lerp(tmp.lookAt, t)
    camera.up.lerp(tmp.up, t).normalize()
    camera.lookAt(currentLookAt.current)
  })

  return null
}
