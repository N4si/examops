import { expect, test } from "@playwright/test"

// CLF-C02 practice set seeded in the local Docker database (65 questions).
const SET_ID = process.env.E2E_PRACTICE_SET_ID ?? "d7a3e786-dd85-461f-acee-c0fbf268971f"

test.describe("practice player, signed out", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.clearCookies()
    await page.goto(`/practice/${SET_ID}`)
    await page.getByRole("button", { name: "Start practice" }).click()
    await expect(page.getByText("Question 1 of 65")).toBeVisible()
  })

  test("keyboard answers and moves, but checking needs sign-in", async ({ page }) => {
    // Single-answer questions are a radiogroup; multi-answer ones use checkboxes.
    const options = page.locator('[role="radiogroup"] [role="radio"], [role="group"] [role="checkbox"]')
    const first = options.first()
    await expect(first).toHaveAttribute("aria-checked", "false")

    await page.keyboard.press("1")
    await expect(first).toHaveAttribute("aria-checked", "true")

    await expect(page.getByText("Sign in to check your answers and see explanations.")).toBeVisible()
    const signIn = page.getByRole("link", { name: "Sign in", exact: true })
    await expect(signIn).toHaveCount(1)
    const href = await signIn.getAttribute("href")
    expect(href).not.toBeNull()
    expect(href!.startsWith("/login?callbackUrl=")).toBe(true)
    expect(decodeURIComponent(href!.slice("/login?callbackUrl=".length))).toBe(`/practice/${SET_ID}`)

    await expect(page.getByRole("button", { name: "Check answer" })).toHaveCount(0)

    await page.keyboard.press("ArrowRight")
    await expect(page.getByText("Question 2 of 65")).toBeVisible()
  })

  test("F toggles the flag", async ({ page }) => {
    const flag = page.getByRole("banner").getByRole("button", { name: /^Flag(ged)?$/ })
    await expect(flag).toHaveAttribute("aria-pressed", "false")
    await page.keyboard.press("f")
    await expect(flag).toHaveAttribute("aria-pressed", "true")
    await expect(flag).toHaveText("Flagged")
    await page.keyboard.press("F")
    await expect(flag).toHaveAttribute("aria-pressed", "false")
  })

  test("arrow keys inside the answer radiogroup move between options, not questions", async ({ page }) => {
    const radios = page.locator('[role="radiogroup"] [role="radio"]')
    test.skip((await radios.count()) === 0, "first question is multi-select")
    await radios.first().focus()
    await page.keyboard.press("ArrowDown")
    await expect(radios.nth(1)).toHaveAttribute("aria-checked", "true")
    await expect(radios.nth(1)).toBeFocused()
    await expect(page.getByText("Question 1 of 65")).toBeVisible()
    await page.keyboard.press("ArrowUp")
    await expect(radios.first()).toHaveAttribute("aria-checked", "true")
  })

  test("ArrowLeft on the first question stays on question 1", async ({ page }) => {
    await page.keyboard.press("ArrowLeft")
    await expect(page.getByText("Question 1 of 65")).toBeVisible()
  })
})
