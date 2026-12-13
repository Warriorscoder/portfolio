"use client"

import { Notebook } from "./Notebook"
import { DeskClutter } from "./DeskClutter"

// Paper goods and small things on the desk.
export function Stationery() {
  return (
    <group>
      <Notebook />
      <DeskClutter />
    </group>
  )
}
