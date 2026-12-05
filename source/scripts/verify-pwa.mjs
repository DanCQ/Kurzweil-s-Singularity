import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

const context = await browser.newContext()
const page = await context.newPage()
const pageErrors = []
page.on('pageerror', (error) => pageErrors.push(String(error)))
await page.goto('http://127.0.0.1:43123/', { waitUntil: 'networkidle' })
await page.waitForSelector('#chess-1998')

const manifest = await page.evaluate(async () => {
  const link = document.querySelector('link[rel="manifest"]')
  const response = await fetch(link.href)
  return { ok: response.ok, body: await response.json(), theme: document.querySelector('meta[name="theme-color"]')?.content }
})

await page.locator('#chess-1998 button').click()
const expanded = await page.locator('#chess-1998').innerText()
await page.keyboard.press('Tab')
await page.locator('#search').fill('Waymo')
await page.waitForTimeout(100)
const filtered = await page.locator('.result-count').innerText()

const sw = await page.evaluate(async () => {
  const reg = await navigator.serviceWorker.ready
  return { active: Boolean(reg.active), scope: reg.scope, script: reg.active?.scriptURL ?? '' }
})

await context.setOffline(true)
const offlineResponse = await page.reload({ waitUntil: 'domcontentloaded' })
await page.waitForSelector('#timeline', { timeout: 8000 })
const offlineText = await page.locator('body').innerText()
const offlineStatus = offlineResponse ? offlineResponse.status() : null

await browser.close()

const report = {
  pageErrors,
  manifestDisplay: manifest.body.display,
  manifestName: manifest.body.name,
  iconCount: manifest.body.icons.length,
  theme: manifest.theme,
  expandedHasDeepBlue: expanded.includes('Deep Blue'),
  filtered,
  sw,
  offlineStatus,
  offlineBanner: offlineText.includes('You are offline'),
  offlineChess: offlineText.includes('world chess champion'),
  offlineSingularity: offlineText.includes('2045'),
}
console.log(JSON.stringify(report, null, 2))

const ok =
  pageErrors.length === 0 &&
  manifest.body.display === 'standalone' &&
  manifest.body.icons.length >= 4 &&
  report.expandedHasDeepBlue &&
  /[1-9]\d? of 66/.test(filtered) &&
  !filtered.startsWith('Showing 66') &&
  sw.active &&
  report.offlineBanner &&
  report.offlineChess
if (!ok) process.exit(1)
