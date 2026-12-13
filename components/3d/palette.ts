import * as THREE from "three"

// Single source of truth for every color in the room.
export const PALETTE = {
  wall: "#e8dcc8",
  accentWall: "#9fb8ad",
  floor: "#a0704a",
  desk: "#d9a66b",
  deskFrame: "#3d3a4a",
  ink: "#2a2233",
  paper: "#f7efe2",
  cream: "#efe4d2",
  white: "#fbf7f0",
  coral: "#e8806a",
  mustard: "#e6b84a",
  teal: "#4a9a96",
  lavender: "#9a8ac0",
  leaf: "#6a9a5b",
  leafDark: "#4f7a45",
  wood: "#b98552",
  metal: "#8d8a99",
  screen: "#1f1b2e",
} as const

// Served locally so 3D text never waits on a CDN (Noto Sans, OFL; Latin glyphs only).
export const FONT_URL = "/fonts/noto-sans.ttf"

export const SKILL_GROUP_COLORS = {
  frontend: PALETTE.coral,
  backend: PALETTE.teal,
  data: PALETTE.mustard,
  devops: PALETTE.lavender,
} as const

let gradientMap: THREE.DataTexture | null = null

// 3-step ramp shared by every toon material.
export function getToonGradient() {
  if (!gradientMap) {
    gradientMap = new THREE.DataTexture(new Uint8Array([110, 185, 255]), 3, 1, THREE.RedFormat)
    gradientMap.minFilter = THREE.NearestFilter
    gradientMap.magFilter = THREE.NearestFilter
    gradientMap.generateMipmaps = false
    gradientMap.needsUpdate = true
  }
  return gradientMap
}
