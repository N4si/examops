import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

// Social card: the logo on Midnight with the home headline. Rendered at build
// time; the font is bundled (src/assets/fonts, SIL OFL) so no network is needed.
export const alt = "ExamOps: know you're ready before exam day"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpengraphImage() {
  const spaceGrotesk = await readFile(
    join(process.cwd(), "src/assets/fonts/SpaceGrotesk-Bold.ttf")
  )

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0B1020",
          backgroundImage: "radial-gradient(#1E2740 2px, transparent 2px)",
          backgroundSize: "40px 40px",
          fontFamily: "Space Grotesk",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="88" height="88" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="8" fill="#4F46E5" />
            <path
              d="M6 10l5 6-5 6"
              fill="none"
              stroke="#FFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M15.5 18l3.5 3.5 6.5-9"
              fill="none"
              stroke="#FFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span style={{ fontSize: 64, color: "#FFFFFF", letterSpacing: "-0.02em" }}>
            ExamOps
          </span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 84,
            lineHeight: 1.04,
            color: "#FFFFFF",
            letterSpacing: "-0.025em",
            maxWidth: 960,
          }}
        >
          Know you&apos;re ready before exam day.
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#A5B4FC" }}>
          Cloud · DevOps · Kubernetes · AI
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Space Grotesk", data: spaceGrotesk, weight: 700, style: "normal" }],
    }
  )
}
