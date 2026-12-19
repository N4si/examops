// Certification catalog: vendor, level, status, exam facts, official domains,
// vendor logo and badge for every certification we list. Typed config instead
// of a schema change (Milestone 1). The database still holds the questions
// and practice sets; `slug` matches Certification.slug where one exists.
//
// Exam facts and domains come from each vendor's official exam guide
// (examGuideUrl). Logo and badge files, and where each was downloaded from,
// are listed in public/brand/SOURCES.md.

import type { CertLevel, CertStatus } from "@/lib/catalog-filter"

export type { CertLevel, CertStatus } from "@/lib/catalog-filter"

export type VendorId = "aws" | "azure" | "google-cloud" | "cncf" | "hashicorp"

export type Vendor = {
  id: VendorId
  /** Name used in chips and alt text. */
  name: string
  /** Official logo for light backgrounds, or null if none was found. */
  logo: string | null
  /** Official logo for dark backgrounds, if the vendor provides one. */
  logoOnDark: string | null
  /**
   * Display scale for files with built-in clear space (Microsoft) or a
   * two-line lockup (HashiCorp), so the visible marks look the same size.
   * The file itself is never modified.
   */
  displayScale?: number
}

/** weight is the label from the exam guide: "24%", "25–30%" or "Not published". */
export type ExamDomain = { name: string; weight: string }

export type CatalogCert = {
  slug: string
  code: string
  name: string
  vendor: VendorId
  level: CertLevel
  status: CertStatus
  /** Official vendor logo (light background), from VENDORS. */
  vendorLogo: string | null
  /** Official certification badge, or null (a text badge is shown instead). */
  badgeImage: string | null
  /** Display zoom for badge files with wide built-in padding; the file is unchanged. */
  badgeScale?: number
  /** As published in the exam guide; "Not published" when the vendor doesn't say. */
  facts: {
    questions: string
    duration: string
    passingScore: string
    fee: string
  }
  examGuideUrl: string
  domains: ExamDomain[]
}

// No dark-background AWS or Google Cloud logo is published; the UI shows the
// light file on a white plate. Azure uses the Microsoft logo (no public Azure
// logo is offered).
export const VENDORS: Record<VendorId, Vendor> = {
  aws: { id: "aws", name: "AWS", logo: "/brand/vendors/aws.png", logoOnDark: null },
  azure: {
    id: "azure",
    name: "Microsoft Azure",
    logo: "/brand/vendors/microsoft.png",
    logoOnDark: "/brand/vendors/microsoft-dark.png",
    displayScale: 2,
  },
  "google-cloud": {
    id: "google-cloud",
    name: "Google Cloud",
    logo: "/brand/vendors/google-cloud.svg",
    logoOnDark: null,
  },
  cncf: {
    id: "cncf",
    name: "CNCF and Kubernetes",
    logo: "/brand/vendors/cncf.svg",
    logoOnDark: "/brand/vendors/cncf-dark.svg",
  },
  hashicorp: {
    id: "hashicorp",
    name: "HashiCorp",
    logo: "/brand/vendors/hashicorp.svg",
    logoOnDark: "/brand/vendors/hashicorp-dark.svg",
    displayScale: 1.6,
  },
}

export const VENDOR_ORDER: VendorId[] = ["aws", "azure", "google-cloud", "cncf", "hashicorp"]

type CertInput = Omit<CatalogCert, "vendorLogo">

// Facts checked against the official pages on 2026-12-20. level is our filter
// bucket: vendors label some of these "Beginner" (Microsoft, Linux Foundation);
// Fundamentals exams map to Foundational, "Associate" titles to Associate.
const NP = "Not published"

const CERTS: CertInput[] = [
  {
    slug: "aws-cloud-practitioner",
    code: "CLF-C02",
    name: "AWS Certified Cloud Practitioner",
    vendor: "aws",
    level: "Foundational",
    status: "available",
    badgeImage: "/brand/badges/clf-c02.png",
    badgeScale: 1.5,
    facts: { questions: "65", duration: "90 minutes", passingScore: "700 of 1,000", fee: "$100" },
    examGuideUrl:
      "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html",
    domains: [
      { name: "Cloud Concepts", weight: "24%" },
      { name: "Security and Compliance", weight: "30%" },
      { name: "Cloud Technology and Services", weight: "34%" },
      { name: "Billing, Pricing, and Support", weight: "12%" },
    ],
  },
  {
    slug: "kcna",
    code: "KCNA",
    name: "Kubernetes and Cloud Native Associate",
    vendor: "cncf",
    level: "Associate",
    status: "coming-next",
    badgeImage: "/brand/badges/kcna.png",
    facts: { questions: NP, duration: "90 minutes", passingScore: "75%", fee: "$250" },
    examGuideUrl: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf",
    domains: [
      { name: "Kubernetes Fundamentals", weight: "44%" },
      { name: "Container Orchestration", weight: "28%" },
      { name: "Cloud Native Application Delivery", weight: "16%" },
      { name: "Cloud Native Architecture", weight: "12%" },
    ],
  },
  {
    slug: "aws-ai-practitioner",
    code: "AIF-C01",
    name: "AWS Certified AI Practitioner",
    vendor: "aws",
    level: "Foundational",
    status: "planned",
    badgeImage: "/brand/badges/aif-c01.png",
    badgeScale: 1.5,
    facts: { questions: "65", duration: "90 minutes", passingScore: "700 of 1,000", fee: "$100" },
    examGuideUrl:
      "https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01.html",
    domains: [
      { name: "Fundamentals of AI and ML", weight: "20%" },
      { name: "Fundamentals of GenAI", weight: "24%" },
      { name: "Applications of Foundation Models", weight: "28%" },
      { name: "Guidelines for Responsible AI", weight: "14%" },
      { name: "Security, Compliance, and Governance for AI Solutions", weight: "14%" },
    ],
  },
  {
    slug: "aws-solutions-architect-associate",
    code: "SAA-C03",
    name: "AWS Certified Solutions Architect – Associate",
    vendor: "aws",
    level: "Associate",
    status: "planned",
    badgeImage: "/brand/badges/saa-c03.png",
    badgeScale: 1.5,
    facts: { questions: "65", duration: "130 minutes", passingScore: "720 of 1,000", fee: "$150" },
    examGuideUrl:
      "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html",
    domains: [
      { name: "Design Secure Architectures", weight: "30%" },
      { name: "Design Resilient Architectures", weight: "26%" },
      { name: "Design High-Performing Architectures", weight: "24%" },
      { name: "Design Cost-Optimized Architectures", weight: "20%" },
    ],
  },
  {
    slug: "az-900",
    code: "AZ-900",
    name: "Microsoft Azure Fundamentals",
    vendor: "azure",
    level: "Foundational",
    status: "planned",
    badgeImage: "/brand/badges/az-900.svg",
    facts: {
      questions: NP,
      duration: "45 minutes",
      passingScore: "700 of 1,000",
      fee: "Varies by country",
    },
    examGuideUrl:
      "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900",
    domains: [
      { name: "Describe cloud concepts", weight: "25–30%" },
      { name: "Describe Azure architecture and services", weight: "35–40%" },
      { name: "Describe Azure management and governance", weight: "30–35%" },
    ],
  },
  {
    slug: "associate-cloud-engineer",
    code: "ACE",
    name: "Google Cloud Associate Cloud Engineer",
    vendor: "google-cloud",
    level: "Associate",
    status: "planned",
    badgeImage: null,
    facts: { questions: "50–60", duration: "2 hours", passingScore: NP, fee: "$125" },
    examGuideUrl:
      "https://services.google.com/fh/files/misc/associate_cloud_engineer_exam_guide_english.pdf",
    domains: [
      { name: "Setting up a cloud solution environment", weight: "~20%" },
      { name: "Planning and implementing a cloud solution", weight: "~30%" },
      { name: "Ensuring the successful operation of a cloud solution", weight: "~30%" },
      { name: "Configuring access and security", weight: "~20%" },
    ],
  },
  {
    slug: "terraform-associate",
    code: "Terraform Associate 004",
    name: "HashiCorp Certified: Terraform Associate",
    vendor: "hashicorp",
    level: "Associate",
    status: "planned",
    badgeImage: "/brand/badges/terraform-associate.png",
    badgeScale: 1.9,
    facts: { questions: NP, duration: "1 hour", passingScore: NP, fee: "$70.50" },
    examGuideUrl: "https://developer.hashicorp.com/certifications/terraform-associate",
    domains: [
      { name: "Infrastructure as Code (IaC) with Terraform", weight: NP },
      { name: "Terraform fundamentals", weight: NP },
      { name: "Core Terraform workflow", weight: NP },
      { name: "Terraform configuration", weight: NP },
      { name: "Terraform modules", weight: NP },
      { name: "Terraform state management", weight: NP },
      { name: "Maintain infrastructure with Terraform", weight: NP },
      { name: "HCP Terraform", weight: NP },
    ],
  },
  {
    slug: "kcsa",
    code: "KCSA",
    name: "Kubernetes and Cloud Native Security Associate",
    vendor: "cncf",
    level: "Associate",
    status: "planned",
    badgeImage: "/brand/badges/kcsa.png",
    facts: { questions: NP, duration: "90 minutes", passingScore: "75%", fee: "$250" },
    examGuideUrl: "https://github.com/cncf/curriculum/blob/main/KCSA_Curriculum.pdf",
    domains: [
      { name: "Overview of Cloud Native Security", weight: "14%" },
      { name: "Kubernetes Cluster Component Security", weight: "22%" },
      { name: "Kubernetes Security Fundamentals", weight: "22%" },
      { name: "Kubernetes Threat Model", weight: "16%" },
      { name: "Platform Security", weight: "16%" },
      { name: "Compliance and Security Frameworks", weight: "10%" },
    ],
  },
]

export const CATALOG: CatalogCert[] = CERTS.map((c) => ({
  ...c,
  vendorLogo: VENDORS[c.vendor].logo,
}))

export function getCatalogCert(slug: string): CatalogCert | undefined {
  return CATALOG.find((c) => c.slug === slug)
}

// Maps Certification.logoSlug (database) to a catalog vendor.
const SLUG_TO_VENDOR: Record<string, VendorId> = {
  aws: "aws",
  azure: "azure",
  gcp: "google-cloud",
  "google-cloud": "google-cloud",
  kubernetes: "cncf",
  cncf: "cncf",
  hashicorp: "hashicorp",
  terraform: "hashicorp",
}

export function vendorIdForSlug(slug: string): VendorId | undefined {
  return Object.hasOwn(SLUG_TO_VENDOR, slug) ? SLUG_TO_VENDOR[slug] : undefined
}

/**
 * Key for matching free-text domain names (study notes, seeded questions) to
 * the official domains: ignores case, punctuation and spacing, so
 * "Billing, Pricing and Support" matches "Billing, Pricing, and Support".
 */
export function domainKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "")
}
