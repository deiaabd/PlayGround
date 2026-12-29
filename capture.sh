#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
CAPTURE_URL="${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL.}"
CAPTURE_DIR="${CAPTURE_DIR:?Set CAPTURE_DIR to an output directory.}"

/usr/bin/time -p node - "$PROJECT_DIR" "$CAPTURE_URL" "$CAPTURE_DIR" <<'NODE'
const fs = require('node:fs')
const path = require('node:path')
const project = path.resolve(process.argv[2])
const url = process.argv[3]
const output = path.resolve(process.argv[4])
const runtime = path.join(process.env.HOME, '.local/share/omgithub-playwright')
const { chromium } = require(path.join(runtime, 'node_modules/playwright'))

function fail(message, code = 1) {
  const error = new Error(message)
  error.exitCode = code
  throw error
}
function isInside(parent, child) {
  const relative = path.relative(parent, child)
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))
}
if (isInside(project, output)) fail('CAPTURE_DIR must be outside the project source directory.')
let parsed
try { parsed = new URL(url) } catch { fail(`Invalid CAPTURE_URL: ${url}`) }
if (!['http:', 'https:'].includes(parsed.protocol)) fail('CAPTURE_URL must use HTTP or HTTPS.')
fs.mkdirSync(output, { recursive: true })
if (process.platform === 'linux' && !process.env.DISPLAY) {
  const displayFile = path.join(runtime, 'display')
  if (fs.existsSync(displayFile)) process.env.DISPLAY = `:${fs.readFileSync(displayFile, 'utf8').trim()}`
}
let config = {}
const configPath = path.join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json')
if (fs.existsSync(configPath)) config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
const launchOptions = { ...(config.browser?.launchOptions || {}), timeout: 30000 }
let browser
let exitCode = 0
;(async () => {
  try {
    try { browser = await chromium.launch(launchOptions) }
    catch (error) { fail(`Browser launch failed: ${error.message}`, 75) }

    for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
      let page
      try {
        page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
        page.setDefaultTimeout(20000)
        const pageErrors = []
        const badResponses = []
        page.on('pageerror', error => pageErrors.push(error.message))
        page.on('response', response => {
          if (response.status() >= 400 && new URL(response.url()).origin === parsed.origin) {
            badResponses.push(`HTTP ${response.status()} ${response.url()}`)
          }
        })
        let response
        try { response = await page.goto(url, { waitUntil: 'load', timeout: 45000 }) }
        catch (error) { fail(`Navigation/browser infrastructure failed for ${url}: ${error.message}`, 75) }
        if (!response) fail(`No document response from ${url}.`, 75)
        if (!response.ok()) fail(`Preview returned HTTP ${response.status()} at ${url}.`, [408, 425, 429, 500, 502, 503, 504].includes(response.status()) ? 75 : 1)

        const selector = process.env.CAPTURE_READY_SELECTOR || 'main'
        try {
          const ready = page.locator(selector).first()
          await ready.waitFor({ state: 'visible', timeout: 20000 })
          await page.waitForFunction(sel => {
            const el = document.querySelector(sel)
            return !!el && (el.innerText || el.textContent || '').trim().length >= 20
          }, selector, { timeout: 20000 })
          await page.waitForFunction(() => document.fonts.status === 'loaded', { timeout: 15000 })
        } catch (error) {
          fail(`The page did not render meaningful content (${selector}): ${error.message}`)
        }
        if (pageErrors.length) fail(`Page JavaScript error(s): ${pageErrors.join('; ')}`)
        if (badResponses.length) fail(`Failed same-origin resource(s): ${badResponses.join('; ')}`)
        await page.screenshot({ path: path.join(output, `final-${name}.png`), fullPage: false, timeout: 30000 })
        console.log(`Captured ${name} (${width}x${height}) from ${url}`)
      } catch (error) {
        if (error.exitCode) throw error
        if (error.name === 'TimeoutError' || !browser?.isConnected()) fail(`Browser capture infrastructure failed: ${error.message}`, 75)
        throw error
      } finally {
        await page?.close().catch(() => {})
      }
    }
  } catch (error) {
    console.error(error.stack || error.message || error)
    exitCode = error.exitCode || 1
  } finally {
    await browser?.close().catch(error => {
      console.error(`Could not close capture browser: ${error.message}`)
      exitCode ||= 75
    })
  }
  process.exitCode = exitCode
})().catch(error => {
  console.error(error.stack || error)
  process.exitCode = error.exitCode || 1
})
NODE
