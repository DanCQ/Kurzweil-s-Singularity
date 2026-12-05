import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const context = await browser.newContext()
const page = await context.newPage()
await page.goto('http://127.0.0.1:43123/', { waitUntil: 'networkidle' })
await page.waitForSelector('#timeline')
await page.evaluate(async () => {
  await navigator.serviceWorker.ready
})
const session = await context.newCDPSession(page)
let errors = null
let manifest = null
try {
  errors = await session.send('Page.getInstallabilityErrors')
} catch (error) {
  errors = { failed: String(error).split('\n')[0] }
}
try {
  manifest = await session.send('Page.getAppManifest')
} catch (error) {
  manifest = { failed: String(error).split('\n')[0] }
}
console.log(JSON.stringify({ errors, manifestUrl: manifest?.url, manifestErrors: manifest?.errors, parsed: manifest?.data ? JSON.parse(manifest.data).name : null }, null, 2))
await browser.close()
if (errors?.installabilityErrors?.length) process.exit(1)
