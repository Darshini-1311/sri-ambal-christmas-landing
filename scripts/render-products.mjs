// Renders the procedural 3D models to transparent PNGs (public/renders/*.png).
// Usage: npm run build && npm run renders
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'

const PORT = 4179
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 2500))
mkdirSync('public/renders', { recursive: true })

const shots = [
  ['hero', 1000, 800], ['cake-box', 1000, 800], ['christmas', 1000, 800], ['bases', 1000, 800],
  ['round-gold', 1000, 800], ['round-white', 1000, 800], ['square-gold', 1000, 800], ['square-white', 1000, 800],
]
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
for (const [name, w, h] of shots) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  page.on('console', (m) => m.type() === 'error' && console.log('  [console]', m.text().slice(0, 200)))
  await page.goto(`http://localhost:${PORT}/?render=${name}&quality=high`)
  await page.waitForSelector('body[data-ready="1"]', { state: 'attached', timeout: 60000 })
  await page.waitForTimeout(400)
  await page.screenshot({ path: `public/renders/${name}.png`, omitBackground: true })
  console.log('rendered', name)
  await page.close()
}
await browser.close()
server.kill()
