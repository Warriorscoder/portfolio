"use client"

import { Interactive } from "../interaction/Interactive"
import { Keyboard } from "./Keyboard"
import { Laptop } from "./Laptop"
import { Phone } from "./Phone"
import { Peripherals } from "./Peripherals"

// Devices on the desk.
export function Tech() {
  return (
    <group>
      <Laptop />
      <Interactive id="keyboard">
        <Keyboard />
      </Interactive>
      <Phone />
      <Peripherals />
    </group>
  )
}
