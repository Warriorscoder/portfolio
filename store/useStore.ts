import { create } from 'zustand'

export type CameraTarget =
  | "ROOM"
  | "LAPTOP"
  | "KEYBOARD"
  | "ABOUT_FRAME"
  | "EXPERIENCE_FRAME"
  | "NOTEBOOK"
  | "PHONE";

export type TimeOfDay = "day" | "noon" | "sunset" | "night";

const TIME_CYCLE: Record<TimeOfDay, TimeOfDay> = {
  day: "noon",
  noon: "sunset",
  sunset: "night",
  night: "day",
}

const lampsFor = (time: TimeOfDay) => {
  const on = time === "sunset" || time === "night"
  return { deskLampOn: on, moonLampOn: on, ceilingLightOn: on }
}

// Visitor's local hour -> time of day (day 06–11, noon 11–16, sunset 16–19, night 19–06).
export function timeOfDayForHour(hour: number): TimeOfDay {
  if (hour >= 6 && hour < 11) return "day"
  if (hour >= 11 && hour < 16) return "noon"
  if (hour >= 16 && hour < 19) return "sunset"
  return "night"
}

interface State {
  activeSection: string | null;
  setActiveSection: (section: string | null) => void;

  cameraTarget: CameraTarget;
  setCameraTarget: (target: CameraTarget) => void;

  hoveredObject: string | null;
  // Optional tooltip text for hovered things that aren't in the interaction registry (books).
  hoverHint: { title: string; subtitle?: string } | null;
  setHoveredObject: (id: string | null, hint?: { title: string; subtitle?: string } | null) => void;
  activeObject: string | null;
  setActiveObject: (id: string | null) => void;

  timeOfDay: TimeOfDay;
  // Set once the visitor's clock has been read; the canvas waits for it.
  timeReady: boolean;
  // When true the lighting jumps straight to the current preset instead of fading.
  snapLighting: boolean;
  clearSnapLighting: () => void;
  initTimeFromClock: () => void;
  cycleTimeOfDay: () => void;

  // Lamps follow the time of day; a click overrides each lamp until the next time change.
  deskLampOn: boolean;
  moonLampOn: boolean;
  // Ceiling pendant, switched from the wall switch.
  ceilingLightOn: boolean;
  toggleDeskLamp: () => void;
  toggleMoonLamp: () => void;
  toggleCeilingLight: () => void;

  // Headphone music: 0 = off, otherwise the 1-based track number.
  musicTrack: number;
  setMusicTrack: (track: number) => void;
}

export const useStore = create<State>((set) => ({
  activeSection: null,
  setActiveSection: (section) => set({ activeSection: section }),

  cameraTarget: "ROOM",
  setCameraTarget: (target) => set({ cameraTarget: target }),

  hoveredObject: null,
  hoverHint: null,
  setHoveredObject: (id, hint = null) => set({ hoveredObject: id, hoverHint: hint }),
  activeObject: null,
  setActiveObject: (id) => set({ activeObject: id }),

  timeOfDay: "day",
  timeReady: false,
  snapLighting: true,
  clearSnapLighting: () => set({ snapLighting: false }),
  initTimeFromClock: () => {
    const time = timeOfDayForHour(new Date().getHours())
    set({ timeOfDay: time, ...lampsFor(time), snapLighting: true, timeReady: true })
  },
  cycleTimeOfDay: () => set((state) => {
    const next = TIME_CYCLE[state.timeOfDay]
    return { timeOfDay: next, ...lampsFor(next) }
  }),

  deskLampOn: false,
  moonLampOn: false,
  ceilingLightOn: false,
  toggleDeskLamp: () => set((state) => ({ deskLampOn: !state.deskLampOn })),
  toggleMoonLamp: () => set((state) => ({ moonLampOn: !state.moonLampOn })),
  toggleCeilingLight: () => set((state) => ({ ceilingLightOn: !state.ceilingLightOn })),

  musicTrack: 0,
  setMusicTrack: (track) => set({ musicTrack: track }),
}));
