import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

const out = process.env.SHOT_DIR || '/tmp/ks-shots'
await mkdir(out, { recursive: true })

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const page = await desktop.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))
await page.goto('http://127.0.0.1:43123/', { waitUntil: 'networkidle' })
await page.waitForSelector('#timeline')
await page.waitForSelector('text=A computer beats the world chess champion')
await page.screenshot({ path: `${out}/desktop-view.png` })

await page.locator('#chess-1998 button').click()
await page.locator('#chess-1998').scrollIntoViewIfNeeded()
await page.screenshot({ path: `${out}/desktop-timeline.png` })

await page.locator('#self-driving-2019').scrollIntoViewIfNeeded()
await page.locator('#self-driving-2019 button').click()
await page.screenshot({ path: `${out}/desktop-driving.png` })

await page.getByRole('button', { name: 'The Singularity', exact: true }).click()
await page.waitForSelector('#era-singularity')
await page.locator('#singularity-2045').scrollIntoViewIfNeeded()
await page.screenshot({ path: `${out}/desktop-singularity.png` })

const swReady = await page.evaluate(async () => {
  const reg = await navigator.serviceWorker.ready
  return Boolean(reg.active)
})

await desktop.close()

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const phone = await mobile.newPage()
await phone.goto('http://127.0.0.1:43123/', { waitUntil: 'networkidle' })
await phone.waitForSelector('#timeline')
await phone.screenshot({ path: `${out}/mobile-view.png` })
await phone.locator('#wireless-net-2009').scrollIntoViewIfNeeded()
await phone.locator('#wireless-net-2009 button').click()
await phone.screenshot({ path: `${out}/mobile-timeline.png` })

const offline = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const off = await offline.newPage()
await off.goto('http://127.0.0.1:43123/', { waitUntil: 'networkidle' })
await off.waitForSelector('#timeline')
await off.evaluate(async () => {
  await navigator.serviceWorker.ready
})
await offline.setOffline(true)
await off.reload({ waitUntil: 'domcontentloaded' })
await off.waitForSelector('#timeline', { timeout: 8000 })
const offlineText = await off.locator('body').innerText()
await off.screenshot({ path: `${out}/mobile-offline.png` })
if (!offlineText.includes('world chess champion') || !offlineText.includes('You are offline')) {
  throw new Error('Offline reload did not show the cached timeline')
}

await browser.close()

const checks = {
  swReady,
  errors,
  offlineHasChess: offlineText.includes('world chess champion'),
  offlineBanner: offlineText.includes('You are offline'),
  offlineHasSingularity: offlineText.includes('The Singularity'),
}
console.log(JSON.stringify(checks, null, 2))
if (!swReady || errors.length || !checks.offlineHasChess || !checks.offlineBanner) {
  process.exit(1)
}
