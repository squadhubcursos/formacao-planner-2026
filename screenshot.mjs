import puppeteer from 'puppeteer'
import { existsSync, mkdirSync, readdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const screenshotDir = join(__dirname, 'temporary screenshots')

if (!existsSync(screenshotDir)) mkdirSync(screenshotDir)

const url = process.argv[2] || 'http://localhost:3000'
const label = process.argv[3] || ''

const existing = readdirSync(screenshotDir).filter(f => f.endsWith('.png'))
const nums = existing.map(f => parseInt(f.match(/screenshot-(\d+)/)?.[1] || '0')).filter(Boolean)
const next = nums.length ? Math.max(...nums) + 1 : 1
const filename = label ? `screenshot-${next}-${label}.png` : `screenshot-${next}.png`
const outputPath = join(screenshotDir, filename)

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 })
await new Promise(r => setTimeout(r, 1500))
await page.screenshot({ path: outputPath, fullPage: true })
await browser.close()

console.log(`Screenshot saved: ${outputPath}`)
