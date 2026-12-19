// Dry-run tests for scripts/vercel-build.sh: when does `prisma migrate deploy` run?
import { strict as assert } from "node:assert"
import { spawnSync } from "node:child_process"
import { join } from "node:path"
import { describe, it } from "node:test"

const SCRIPT = join(__dirname, "..", "..", "scripts", "vercel-build.sh")

// Fake connection strings: no real hosts or credentials.
const PROD_ID = "ep-prod-1234"
const PROD_URL = `postgresql://u:p@${PROD_ID}.eu-central-1.aws.neon.tech/db?sslmode=require`
const PROD_POOLED_URL = `postgresql://u:p@${PROD_ID}-pooler.eu-central-1.aws.neon.tech/db?sslmode=require`
const PREVIEW_URL = "postgresql://u:p@ep-preview-5678.eu-central-1.aws.neon.tech/db?sslmode=require"

function dryRun(env: Record<string, string>) {
  const r = spawnSync("bash", [SCRIPT], {
    // Only what the test sets: nothing leaks in from the developer's shell.
    env: { PATH: process.env.PATH ?? "", VERCEL_BUILD_DRY_RUN: "1", ...env } as unknown as NodeJS.ProcessEnv,
    encoding: "utf8",
  })
  const output = `${r.stdout}${r.stderr}`
  const match = output.match(/dry run: (migrate|skip|error)/)
  return { status: r.status, action: match?.[1], output }
}

describe("vercel-build.sh migration decision", () => {
  it("production: migrates (unchanged)", () => {
    const r = dryRun({ VERCEL_ENV: "production", DATABASE_URL: PROD_URL })
    assert.equal(r.action, "migrate")
    assert.equal(r.status, 0)
  })

  it("production: fails without DATABASE_URL (unchanged)", () => {
    const r = dryRun({ VERCEL_ENV: "production" })
    assert.equal(r.action, "error")
    assert.equal(r.status, 1)
  })

  it("preview: migrates a non-production database", () => {
    const r = dryRun({ VERCEL_ENV: "preview", DATABASE_URL: PREVIEW_URL, PRODUCTION_DB_HOST: PROD_ID })
    assert.equal(r.action, "migrate")
  })

  it("preview: never migrates the production host, direct or pooled", () => {
    for (const url of [PROD_URL, PROD_POOLED_URL]) {
      const r = dryRun({ VERCEL_ENV: "preview", DATABASE_URL: url, PRODUCTION_DB_HOST: PROD_ID })
      assert.equal(r.action, "skip", url)
      assert.equal(r.status, 0)
    }
  })

  it("preview: skips (fails closed) when PRODUCTION_DB_HOST is not set", () => {
    const r = dryRun({ VERCEL_ENV: "preview", DATABASE_URL: PREVIEW_URL })
    assert.equal(r.action, "skip")
  })

  it("preview: skips without DATABASE_URL", () => {
    const r = dryRun({ VERCEL_ENV: "preview", PRODUCTION_DB_HOST: PROD_ID })
    assert.equal(r.action, "skip")
  })

  it("development or unset VERCEL_ENV: never migrates", () => {
    const envs: Record<string, string>[] = [{ VERCEL_ENV: "development" }, {}]
    for (const env of envs) {
      const r = dryRun({ ...env, DATABASE_URL: PREVIEW_URL, PRODUCTION_DB_HOST: PROD_ID })
      assert.equal(r.action, "skip")
    }
  })

  it("never prints the connection string", () => {
    for (const env of ["production", "preview", "development"]) {
      const r = dryRun({ VERCEL_ENV: env, DATABASE_URL: PREVIEW_URL, PRODUCTION_DB_HOST: PROD_ID })
      assert.ok(!r.output.includes(PREVIEW_URL), env)
      assert.ok(!r.output.includes("u:p@"), env)
    }
  })
})
