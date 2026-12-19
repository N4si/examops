import { permanentRedirect } from "next/navigation"

// The catalog moved to /certifications; keep old links working.
export default function CertsIndex() {
  permanentRedirect("/certifications")
}
