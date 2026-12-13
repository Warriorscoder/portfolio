"use client"

import { MUSIC_TRACKS } from "@/data/music"

export class AudioManager {
  private static audioCtx: AudioContext | null = null;

  private static getContext() {
    if (typeof window === "undefined") return null;
    
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return null;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  static playHoverSound() {
    const ctx = this.getContext()
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator()
      const gainNode = ctx.createGain()
      
      osc.type = "sine"
      osc.frequency.setValueAtTime(400, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.05)
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime)
      gainNode.gain.linearRampToValueAtTime(0.02, ctx.currentTime + 0.01)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1)
      
      osc.connect(gainNode)
      gainNode.connect(ctx.destination)
      
      osc.start()
      osc.stop(ctx.currentTime + 0.1)
    } catch (e) {
      console.warn("Audio play failed", e)
    }
  }

  static playClickSound() {
    const ctx = this.getContext()
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator()
      const gainNode = ctx.createGain()
      
      osc.type = "sine"
      osc.frequency.setValueAtTime(800, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1)
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime)
      gainNode.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.02)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2)
      
      osc.connect(gainNode)
      gainNode.connect(ctx.destination)
      
      osc.start()
      osc.stop(ctx.currentTime + 0.2)
    } catch (e) {
      console.warn("Audio play failed", e)
    }
  }

  // Short mechanical "clack" for keycaps: a burst of filtered noise.
  static playKeyClack() {
    const ctx = this.getContext()
    if (!ctx) return;

    try {
      const length = Math.floor(ctx.sampleRate * 0.04)
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3)
      }
      const source = ctx.createBufferSource()
      source.buffer = buffer
      const filter = ctx.createBiquadFilter()
      filter.type = "bandpass"
      filter.frequency.value = 2400
      const gainNode = ctx.createGain()
      gainNode.gain.value = 0.25
      source.connect(filter)
      filter.connect(gainNode)
      gainNode.connect(ctx.destination)
      source.start()
    } catch (e) {
      console.warn("Audio play failed", e)
    }
  }

  private static music: HTMLAudioElement | null = null;

  // Plays a 1-based track on loop; 0 stops the music. Files stream on demand.
  static playMusic(track: number) {
    if (typeof window === "undefined") return;
    if (!this.music) {
      this.music = new Audio()
      this.music.preload = "none"
      this.music.loop = true
      this.music.volume = 0.5
      document.addEventListener("visibilitychange", () => {
        if (!this.music?.src) return
        if (document.hidden) this.music.pause()
        else this.music.play().catch(() => {})
      })
    }
    if (track <= 0) {
      this.music.pause()
      this.music.removeAttribute("src")
      return
    }
    this.music.src = MUSIC_TRACKS[track - 1]
    this.music.play().catch((e) => console.warn("Music play failed", e))
  }
}
