"use client"

import dynamic from "next/dynamic"

// Client-only, so tsparticles never ships in the server render and only loads
// where the homepage hero mounts it.
export const HeroParticles = dynamic(
  () => import("@/components/particle-background").then((m) => m.ParticleBackground),
  { ssr: false }
)
