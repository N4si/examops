import { expect, test } from "@playwright/test"

test.describe("certification page", () => {
  test("available cert shows the official domains, exam guide and readiness empty state", async ({ page }) => {
    const response = await page.goto("/certs/aws-cloud-practitioner")
    expect(response?.status()).toBe(200)

    await expect(
      page.getByRole("heading", { level: 1, name: "AWS Certified Cloud Practitioner" })
    ).toBeVisible()

    const studyPath = page.getByRole("region", { name: "Study path" })
    const domains: [string, string][] = [
      ["Cloud Concepts", "24%"],
      ["Security and Compliance", "30%"],
      ["Cloud Technology and Services", "34%"],
      ["Billing, Pricing, and Support", "12%"],
    ]
    for (let i = 0; i < domains.length; i++) {
      const [name, weight] = domains[i]
      const item = studyPath.getByRole("listitem").filter({
        has: page.getByRole("heading", { level: 3, name: `Domain ${i + 1}: ${name}` }),
      })
      await expect(item).toHaveCount(1)
      await expect(item.getByText(`${weight} of exam`, { exact: true })).toBeVisible()
    }

    const guide = page.getByRole("link", { name: /Official exam guide/ })
    await expect(guide).toHaveAttribute("href", /^https:\/\/docs\.aws\.amazon\.com\//)
    await expect(guide).toHaveAttribute("target", "_blank")

    await expect(
      page.getByRole("complementary").getByText("Start a drill to see your readiness")
    ).toBeVisible()
  })

  test("planned cert shows Notify me and its 6 domains", async ({ page }) => {
    await page.goto("/certs/kcsa")
    await expect(
      page.getByRole("heading", { level: 1, name: "Kubernetes and Cloud Native Security Associate" })
    ).toBeVisible()
    await expect(page.getByRole("link", { name: "Notify me" })).toHaveAttribute("href", /^mailto:/)
    await expect(page.getByRole("region", { name: "Study path" }).getByRole("heading", { level: 3, name: /^Domain \d+:/ })).toHaveCount(6)
    // No practice sets for a planned cert.
    await expect(page.getByRole("region", { name: "Mock exams" })).toHaveCount(0)
  })

  test("unknown slug returns 404", async ({ page }) => {
    const response = await page.goto("/certs/nope")
    expect(response?.status()).toBe(404)
  })

  test("unknown slug renders the not-found page", async ({ page }) => {
    await page.goto("/certs/nope")
    await expect(page.getByText("This page could not be found.")).toBeVisible()
    await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible()
  })

  test("/certs redirects to /certifications", async ({ page }) => {
    const response = await page.goto("/certs")
    await expect(page).toHaveURL(/\/certifications$/)
    expect(response?.status()).toBe(200)
    const redirect = response?.request().redirectedFrom()
    expect(redirect?.url()).toMatch(/\/certs$/)
  })
})
