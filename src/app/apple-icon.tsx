import { ImageResponse } from "next/og"

// Apple touch icon generated from the brand mark. iOS rounds the corners
// itself, so the mark is drawn full-bleed on Signal.
export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#4F46E5",
        }}
      >
        <svg width="180" height="180" viewBox="0 0 32 32">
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
      </div>
    ),
    { ...size }
  )
}
