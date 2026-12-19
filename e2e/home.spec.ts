import { expect, test } from "@playwright/test"

test.describe("home page", () => {
  test("shows the hero, example readiness panel, vendor logos and footer", async ({ page }) => {
    const response = await page.goto("/")
    expect(response?.status()).toBe(200)

    await expect(
      page.getByRole("heading", { level: 1, name: "Know you're ready before exam day." })
    ).toBeVisible()

    // The readiness panel is illustrative, so it must be labelled "example".
    const readiness = page.getByRole("region", { name: /Your readiness/ })
    await expect(readiness).toBeVisible()
    await expect(readiness.getByText("example", { exact: true })).toBeVisible()

    // Vendor strip: one logo per vendor, each with alt text.
    const vendors = page.getByRole("region", { name: "Vendors" })
    const logos = vendors.getByRole("img")
    await expect(logos).toHaveCount(5)
    for (const alt of [
      "AWS logo",
      "Microsoft Azure logo",
      "Google Cloud logo",
      "CNCF and Kubernetes logo",
      "HashiCorp logo",
    ]) {
      await expect(vendors.getByRole("img", { name: alt })).toBeVisible()
    }

    await expect(page.getByRole("contentinfo").getByText(
        "ExamOps is not affiliated with or endorsed by any certification vendor. All trademarks belong to their owners."
      )).toBeVisible()
  })

  test("Browse certifications goes to the catalog", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("main").getByRole("link", { name: "Browse certifications" }).click()
    await expect(page).toHaveURL(/\/certifications$/)
    await expect(page.getByRole("heading", { level: 1, name: "Find your certification" })).toBeVisible()
  })
})
