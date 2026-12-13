"use client"

import { Frames } from "./Frames"
import { Lamps } from "./Lamps"
import { Plants } from "./Plants"

// Wall art, lamps and plants.
export function Decor() {
  return (
    <group>
      <Frames />
      <Lamps />
      <Plants />
    </group>
  )
}
