import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const origin = process.env.PIXELWAVE_URL || 'http://127.0.0.1:4173'
const sizes = [
  [1440, 900],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 740],
]
const browser = await chromium.launch()
const page = await browser.newPage({ reducedMotion: 'reduce' })
const paths = new Set(['/'])
const targets = new Set()
const failures = new Set()
const headingBreaks = new Set()
page.setDefaultTimeout(6000)
page.on('pageerror', (e) => failures.add(`${page.url()}: ${e.message}`))
page.on('console', (m) => {
  if (['error', 'warning'].includes(m.type())) failures.add(`${page.url()}: ${m.text().slice(0, 175)}`)
})
page.on('response', (r) => {
  if (r.status() >= 400) failures.add(`${r.status()} ${r.url()}`)
})

try {
  // Grow the route set from the rendered links, including each dynamic detail page.
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    const titles = new Set()
    for (const path of paths) {
      await page.goto(origin + path)
      await page.waitForSelector('main h1')
      const info = await page.evaluate(
        async (decode) => {
          await document.fonts.ready
          const images = [...document.images]
          if (decode) {
            for (const img of images) img.loading = 'eager'
            await Promise.allSettled(images.map((img) => img.decode()))
          }
          const links = [...document.links]
            .filter((a) => a.origin === location.origin)
            .map((a) => a.pathname + a.search + a.hash)
          const split = []
          const clipped = []
          const titles = [...document.querySelectorAll('main h1, main h2, main h3, main .btn')]
          for (const node of titles) {
            if (node.classList.contains('sr-only') || !node.offsetWidth) continue
            if (node.scrollWidth > node.clientWidth + 3 && node.clientWidth)
              clipped.push(node.textContent.slice(0, 42))
            for (const child of node.childNodes) {
              if (child.nodeType !== 3) continue
              for (const word of child.textContent.matchAll(/[A-Za-z]{5,}/g)) {
                const range = document.createRange()
                range.setStart(child, word.index)
                range.setEnd(child, word.index + word[0].length)
                if (range.getClientRects().length > 1) split.push(word[0])
              }
            }
          }
          return {
            links,
            split,
            clipped,
            title: document.title,
            width: document.documentElement.scrollWidth,
            headings: document.querySelectorAll('main h1').length,
            missing: images
              .filter((img) => !img.hasAttribute('alt') || (decode && !img.naturalWidth))
              .map((img) => img.src),
            fallback: !!document.querySelector('.art-fallback'),
            credit: document
              .querySelector('footer')
              ?.textContent.includes('Designed by PixelCoderStudio at Megamart.'),
            meta:
              ['title', 'type', 'url', 'image', 'image:alt', 'site_name', 'description'].every(
                (key) => document.querySelector(`meta[property="og:${key}"]`)?.content,
              ) && document.querySelector('meta[name="description"]')?.content &&
              document.querySelector('meta[name="twitter:title"]')?.content === document.title &&
              new URL(document.querySelector('link[rel="canonical"]').href).pathname === location.pathname,
          }
        },
        width === 1440 || width === 390,
      )
      const prefix = `${width} ${path}`
      if (info.width > width) failures.add(`${prefix}: overflow at ${info.width}`)
      if (info.headings !== 1 || info.title.includes('Page not found') || !info.title.includes('PixelWave'))
        failures.add(`${prefix}: wrong page ${info.title}`)
      if (!info.meta || !info.credit || titles.has(info.title)) failures.add(`${prefix}: metadata or credit`)
      titles.add(info.title)
      if (info.fallback || info.missing.length) failures.add(`${prefix}: broken images ${info.missing}`)
      if (info.clipped.length) failures.add(`${prefix}: clipped ${info.clipped.join(', ')}`)
      if (info.split.length) headingBreaks.add(`${prefix} ${info.split.join(', ')}`)
      for (const href of info.links) {
        const url = new URL(href, origin)
        paths.add(url.pathname)
        targets.add(href)
      }
    }
    await page.goto(`${origin}/missing-page`)
    await page.locator('.lost').waitFor()
    assert.match(await page.title(), /Page not found/)
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    console.log(`${width}px: ${paths.size} routes and 404`)
  }
  for (const href of targets) {
    if (!href.includes('#')) continue
    await page.goto(origin + href)
    const hash = new URL(href, origin).hash
    if (!(await page.locator(hash).count())) failures.add(`Missing anchor ${href}`)
  }
  if (headingBreaks.size) console.log('Inspect word breaks:', [...headingBreaks])
  console.log('Internal link destinations:', targets.size)
  assert.deepEqual([...failures], [])
} finally {
  await browser.close()
}
