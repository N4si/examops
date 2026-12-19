import { expect, test, type Page } from "@playwright/test"

const cards = (page: Page) => page.getByRole("main").locator("article")
const cardTitles = (page: Page) => cards(page).getByRole("heading", { level: 3 })
const summary = (page: Page) => page.getByText(/^\d+ certifications? · \d+ available now$/)
const search = (page: Page) => page.getByRole("searchbox", { name: "Search certifications" })

test.describe("certification catalog", () => {
  test("lists all 8 certifications by default", async ({ page }) => {
    await page.goto("/certifications")
    await expect(cards(page)).toHaveCount(8)
    await expect(summary(page)).toHaveText("8 certifications · 1 available now")
  })

  test("vendor chip filters and writes ?vendor to the URL", async ({ page }) => {
    await page.goto("/certifications")
    const chip = page.getByRole("button", { name: "CNCF and Kubernetes" })
    await expect(chip).toHaveAttribute("aria-pressed", "false")
    await chip.click()

    await expect(page).toHaveURL(/[?&]vendor=cncf(&|$)/)
    await expect(chip).toHaveAttribute("aria-pressed", "true")
    await expect(page.getByRole("button", { name: "All", exact: true })).toHaveAttribute("aria-pressed", "false")
    await expect(cardTitles(page)).toHaveText([
      "Kubernetes and Cloud Native Associate",
      "Kubernetes and Cloud Native Security Associate",
    ])
  })

  test("search is case-insensitive and writes ?q to the URL", async ({ page }) => {
    await page.goto("/certifications")
    await search(page).fill("clf-c02")

    await expect(page).toHaveURL(/[?&]q=clf-c02(&|$)/)
    await expect(cardTitles(page)).toHaveText(["AWS Certified Cloud Practitioner"])
    await expect(summary(page)).toHaveText("1 certification · 1 available now")
  })

  test("loading a URL with vendor and q applies both filters", async ({ page }) => {
    await page.goto("/certifications?vendor=aws&q=practitioner")
    await expect(search(page)).toHaveValue("practitioner")
    await expect(page.getByRole("button", { name: "AWS", exact: true })).toHaveAttribute("aria-pressed", "true")
    // Both AWS practitioner exams, available first; Solutions Architect is excluded by q.
    await expect(cardTitles(page)).toHaveText([
      "AWS Certified Cloud Practitioner",
      "AWS Certified AI Practitioner",
    ])
  })

  test("Available now only writes available=1 and shows one card", async ({ page }) => {
    await page.goto("/certifications")
    // The checkbox is controlled by the URL, so it only becomes checked after the
    // router round-trip; click() rather than check(), then assert the result.
    const availableOnly = page.getByRole("checkbox", { name: "Available now only" })
    await expect(availableOnly).not.toBeChecked()
    await availableOnly.click()

    await expect(page).toHaveURL(/[?&]available=1(&|$)/)
    await expect(availableOnly).toBeChecked()
    await expect(cards(page)).toHaveCount(1)
    await expect(cardTitles(page)).toHaveText(["AWS Certified Cloud Practitioner"])
  })

  test("an unknown vendor param is ignored", async ({ page }) => {
    await page.goto("/certifications?vendor=bogus")
    await expect(cards(page)).toHaveCount(8)
    await expect(page.getByRole("button", { name: "All", exact: true })).toHaveAttribute("aria-pressed", "true")
  })

  test("no matches shows the empty state and Clear filters restores all", async ({ page }) => {
    await page.goto("/certifications")
    await search(page).fill("zzzz-no-such-exam")

    await expect(page.getByText("No certifications match these filters.")).toBeVisible()
    await expect(cards(page)).toHaveCount(0)
    await expect(summary(page)).toHaveText("0 certifications · 0 available now")

    await page.getByRole("button", { name: "Clear filters" }).click()
    await expect(page).toHaveURL(/\/certifications$/)
    await expect(cards(page)).toHaveCount(8)
    await expect(search(page)).toHaveValue("")
  })

  test("a q param longer than 100 characters is truncated to 100", async ({ page }) => {
    await page.goto(`/certifications?q=${"a".repeat(150)}`)
    const value = await search(page).inputValue()
    expect(value).toHaveLength(100)
    expect(value).toBe("a".repeat(100))
    await expect(search(page)).toHaveAttribute("maxlength", "100")
  })
})
