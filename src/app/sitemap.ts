import type { MetadataRoute } from "next"

import { CATALOG } from "@/lib/catalog"

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/certifications",
    "/pricing",
    "/about",
    "/faq",
    "/privacy",
    "/terms",
    "/contact",
  ].map((path) => ({ url: `${SITE_URL}${path}`, lastModified: new Date() }))

  const certRoutes = CATALOG.map((cert) => ({
    url: `${SITE_URL}/certs/${cert.slug}`,
    lastModified: new Date(),
  }))

  return [...staticRoutes, ...certRoutes]
}
