// Renders placeholder packshots: npm run packshots (needs Chrome; set CHROME_PATH if needed).
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const server = await createServer({ server: { port: 5299 }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(e))
await page.goto('http://localhost:5299/scripts/packshots/index.html')
await page.waitForFunction(() => window.__shots, null, { timeout: 600000 })
const shots = await page.evaluate(() => window.__shots)
mkdirSync('public/images/products', { recursive: true })
for (const [name, url] of Object.entries(shots)) {
  const png = `public/images/products/${name}.png`
  writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'))
  console.log('rendered', name)
}
await browser.close()
await server.close()
try {
  // Convert to compact WebP when Python + Pillow are available.
  execFileSync('python3', ['-c', `
import glob, os
from PIL import Image
for f in glob.glob('public/images/products/*.png'):
    Image.open(f).convert('RGB').save(f[:-4] + '.webp', 'WEBP', quality=84, method=6)
    os.remove(f)
`], { stdio: 'inherit' })
} catch {
  console.log('Pillow not found: kept PNG files')
}
