import { CameraTarget } from "@/store/useStore"

export interface InteractiveObjectConfig {
  id: string
  portfolioSection?: string
  cameraTarget?: CameraTarget
  hintLabel: string
}

export const INTERACTION_REGISTRY: Record<string, InteractiveObjectConfig> = {
  laptop: {
    id: "laptop",
    portfolioSection: "Projects",
    cameraTarget: "LAPTOP",
    hintLabel: "Projects"
  },
  keyboard: {
    id: "keyboard",
    portfolioSection: "Skills",
    cameraTarget: "KEYBOARD",
    hintLabel: "Skills"
  },
  about_frame: {
    id: "about_frame",
    portfolioSection: "About",
    cameraTarget: "ABOUT_FRAME",
    hintLabel: "About Me"
  },
  experience_frame: {
    id: "experience_frame",
    portfolioSection: "Experience",
    cameraTarget: "EXPERIENCE_FRAME",
    hintLabel: "Experience"
  },
  notebook: {
    id: "notebook",
    portfolioSection: "Resume",
    cameraTarget: "NOTEBOOK",
    hintLabel: "Resume"
  },
  phone: {
    id: "phone",
    portfolioSection: "Contact",
    cameraTarget: "PHONE",
    hintLabel: "Contact"
  },
  headphones: {
    id: "headphones",
    hintLabel: "Play music / next track"
  },
  moon_lamp: {
    id: "moon_lamp",
    hintLabel: "Toggle moon lamp"
  },
  window: {
    id: "window",
    hintLabel: "Change time"
  },
  desk_lamp: {
    id: "desk_lamp",
    hintLabel: "Toggle desk lamp"
  },
  light_switch: {
    id: "light_switch",
    hintLabel: "Toggle ceiling light"
  }
}
