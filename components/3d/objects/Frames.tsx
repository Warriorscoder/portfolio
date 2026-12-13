"use client"

import { RoundedBox } from "@react-three/drei"
import { Interactive } from "../interaction/Interactive"
import { Toon, Ink } from "../materials"
import { PALETTE } from "../palette"
import { Surface } from "../inworld/Surface"
import { AboutContent } from "../inworld/AboutContent"
import { ExperienceContent } from "../inworld/ExperienceContent"
import { PosterArt, Hanger } from "./WallArt"

// Baked-in border trims for each poster image: [left, right, top, bottom].
const AOT_CROP: [number, number, number, number] = [0.026, 0.026, 0.022, 0.015]
// Code Geass: 1px dark border on the left/top, and a white wedge along the bottom edge.
const CODE_GEASS_CROP: [number, number, number, number] = [0.004, 0, 0.003, 0.085]
// The AOT art is mostly dark ink; lift it so it reads as brightly as its neighbour.
const AOT_BRIGHTEN = 0.45
const VALORANT_CROP: [number, number, number, number] = [0.046, 0.046, 0.031, 0.031]

// Portrait frame: 2.0 x 2.8 outer, 1.8 x 2.6 art.
const FRAME_W = 2
const FRAME_H = 2.8
const ART_W = 1.8
const ART_H = 2.6

export function Frames() {
  return (
    <group>
      {/* ABOUT FRAME — Attack on Titan */}
      <Interactive id="about_frame">
        <group position={[-3.8, 4.6, -3.7]}>
          <RoundedBox args={[FRAME_W, FRAME_H, 0.1]} radius={0.02} smoothness={4} castShadow>
            <Toon color={PALETTE.ink} />
            <Ink thickness={0.02} />
          </RoundedBox>
          <PosterArt src="/art/aot.png" width={ART_W} height={ART_H} crop={AOT_CROP} position={[0, 0, 0.06]} brighten={AOT_BRIGHTEN} />
          <Hanger frameWidth={FRAME_W} frameHeight={FRAME_H} />
          <Surface id="about_frame" width={ART_W} height={ART_H} px={360} position={[0, 0, 0.08]}>
            <AboutContent />
          </Surface>
        </group>
      </Interactive>

      {/* EXPERIENCE FRAME — Code Geass */}
      <Interactive id="experience_frame">
        <group position={[-1.2, 4.4, -3.7]}>
          <RoundedBox args={[FRAME_W, FRAME_H, 0.1]} radius={0.02} smoothness={4} castShadow>
            <Toon color={PALETTE.white} />
            <Ink thickness={0.02} />
          </RoundedBox>
          <PosterArt src="/art/code-geass.png" width={ART_W} height={ART_H} crop={CODE_GEASS_CROP} position={[0, 0, 0.06]} />
          {/* Lower nail: the wall shelf sits just above this frame */}
          <Hanger frameWidth={FRAME_W} frameHeight={FRAME_H} rise={0.3} />
          <Surface id="experience_frame" width={ART_W} height={ART_H} px={360} position={[0, 0, 0.08]}>
            <ExperienceContent />
          </Surface>
        </group>
      </Interactive>

      {/* ART POSTER — Valorant (decorative) */}
      <group position={[8.6, 4.8, -3.7]}>
        <RoundedBox args={[1.8, 2.6, 0.1]} radius={0.02} smoothness={4} castShadow>
          <Toon color={PALETTE.ink} />
          <Ink thickness={0.02} />
        </RoundedBox>
        <PosterArt src="/art/valorant.png" width={1.6} height={2.4} crop={VALORANT_CROP} position={[0, 0, 0.06]} />
        <Hanger frameWidth={1.8} frameHeight={2.6} />
      </group>
    </group>
  )
}
