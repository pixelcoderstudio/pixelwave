import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const origin = process.env.PIXELWAVE_URL || 'http://127.0.0.1:4173'
const browser = await chromium.launch()
const failures = []
const size = Number(process.env.WIDTH || '1440')
const tests = {}

function helpers(page) {
  const el = (selector) => page.locator(selector)
  const button = (name) => page.getByRole('button', { name, exact: true })
  return {
    page,
    el,
    button,
    click: async (name) => button(name).click(),
    fill: async (field, value) => el(`[name="${field}"]`).first().fill(value),
    path: async (route) => {
      await page.waitForURL(origin + route)
      // History updates before React commits the destination and replaces its controls.
      await page.waitForFunction(() => {
        const url = document.querySelector('meta[property="og:url"]').content
        return new URL(url, location.origin).pathname === location.pathname
      })
    },
    goto: async (route) => {
      await page.goto(origin + route)
      await el('main h1').waitFor()
    },
    count: async (selector, number) => assert.equal(await el(selector).count(), number, selector),
    saved: async (key) =>
      page.evaluate((k) => JSON.parse(localStorage.getItem('pixelwave:v1:' + k)) || [], key),
    check: async (selector, text) =>
      assert.ok(
        (await el(selector).first().innerText()).toLowerCase().includes(text.toLowerCase()),
        `Expected ${text} in ${selector}`,
      ),
  }
}

tests.branding = async ({ page, goto, el }) => {
  // Load from a nested URL to catch icons accidentally linked relative to a case study.
  await goto('/work/phase-shift')
  const session = await page.context().newCDPSession(page)
  const manifest = await session.send('Page.getAppManifest')
  assert.deepEqual(manifest.errors, [])
  assert.equal(JSON.parse(manifest.data).short_name, 'PixelWave')
  const icons = await page.evaluate(async () => {
    const { icons } = await (await fetch(document.querySelector('link[rel=manifest]').href)).json()
    const links = document.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon],link[rel=mask-icon]')
    const sources = [...icons.map(({ src }) => src), ...Array.from(links, (link) => link.href)]
    return Promise.all(sources.map(async (src) => {
      const icon = new Image()
      icon.src = src
      await icon.decode()
      return [new URL(icon.src).pathname, [icon.naturalWidth, icon.naturalHeight]]
    }))
  })
  const sizes = Object.fromEntries(icons)
  assert.ok(sizes['/favicon.svg'] && sizes['/favicon.ico'] && sizes['/mark.svg'])
  assert.deepEqual(sizes['/favicon-16x16.png'], [16, 16])
  assert.deepEqual(sizes['/favicon-32x32.png'], [32, 32])
  assert.deepEqual(sizes['/apple-touch-icon.png'], [180, 180])
  assert.deepEqual(sizes['/icons/icon-192.png'], [192, 192])
  assert.deepEqual(sizes['/icons/icon-512.png'], [512, 512])
  assert.deepEqual(sizes['/icons/maskable-512.png'], [512, 512])
  await goto('/')
  const preview = await el('meta[property="og:image"]').getAttribute('content')
  assert.equal(await el('meta[name="twitter:image"]').getAttribute('content'), preview)
  const size = await page.evaluate(async (path) => {
    const image = new Image()
    image.src = path
    await image.decode()
    return [image.naturalWidth, image.naturalHeight]
  }, new URL(preview).pathname)
  assert.deepEqual(size, [1200, 630])
}

tests.navigation = async ({ page, goto, path, el, button, click }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await goto('/')
  for (const group of ['Studio', 'Services', 'Experiments']) {
    const b = button(`${group} menu`)
    await b.focus()
    await page.keyboard.press('Enter')
    assert.equal(await b.getAttribute('aria-expanded'), 'true')
    await page.keyboard.press('Tab')
    assert.ok(await page.evaluate(() => document.activeElement.closest('.dropdown') !== null))
    await page.keyboard.press('Escape')
    assert.equal(await b.getAttribute('aria-expanded'), 'false')
    await el(`#drop-${group}`).waitFor({ state: 'hidden' })
    await b.hover()
    const menu = el(`#drop-${group}`)
    await menu.waitFor({ state: 'visible' })
    const links = await menu.locator('a').evaluateAll((items) => items.map((a) => a.pathname))
    for (const dest of links) {
      await page.mouse.move(1, 1)
      await b.hover()
      await menu.locator(`a[href="${dest}"]`).click()
      await path(dest)
      await menu.waitFor({ state: 'hidden' })
      assert.equal(await b.getAttribute('aria-expanded'), 'false')
    }
  }
  for (const dest of ['/work', '/journal', '/services', '/about', '/contact', '/experiments', '/']) {
    await el(`.nav-name[href="${dest}"]`).click()
    await path(dest)
    await el(`.nav-name[href="${dest}"][aria-current="page"]`).waitFor()
  }
  await el('.nav-project').click()
  await path('/start-a-project')
  await el('.site-header .wordmark').click()
  await path('/')
  await el('.scroll-hint').click()
  await path('/#studio')
  await el('.site-header.scrolled').waitFor()
  await click('Back to top')
  await page.waitForFunction(() => window.scrollY === 0)
}

tests.keyboard = async ({ page, goto, path, el, button }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await goto('/')
  await page.keyboard.press('Tab')
  await el('.skip-link:focus').waitFor()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await el('.hero-content a:focus').waitFor()
  await button('Experiments menu').focus()
  await page.keyboard.press('ArrowDown')
  await el('#drop-Experiments a:first-child:focus').waitFor()
  await page.keyboard.press('ArrowUp')
  await el('#drop-Experiments a:last-child:focus').waitFor()
  await page.keyboard.press('Enter')
  await path('/playground')
}

tests.mobile = async ({ page, goto, el, path, click }) => {
  for (const width of [1024, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 844 })
    await goto('/')
    await click('Open menu')
    await click('Close menu')
    await click('Open menu')
    await page.keyboard.press('Escape')
    await el('.drawer').waitFor({ state: 'hidden' })
    for (const [name, dest] of [
      ['Services', '/services/art-direction'],
      ['Experiments', '/playground'],
      ['Studio', '/careers'],
    ]) {
      await click('Open menu')
      await click(`${name} menu`)
      await el(`.drawer-children a[href="${dest}"]`).click()
      await path(dest)
      await el('.drawer').waitFor({ state: 'hidden' })
    }
    await click('Open menu')
    await el('.drawer .btn').click()
    await path('/start-a-project')
  }
}

tests.home = async ({ page, goto, path, el, click, saved }) => {
  await goto('/')
  for (const expected of ['flux', 'rush', 'shift']) {
    await click('Next artwork')
    assert.equal(await el('.hero-art img').getAttribute('src'), `/art/${expected}.webp`)
  }
  await click('Previous artwork')
  await el('.hero-art .scene-2').waitFor()
  for (let i = 0; i < 8; i++) {
    const quote = await el('blockquote').innerText()
    await click('Next testimonial')
    assert.notEqual(quote, await el('blockquote').innerText())
  }
  await click('Previous testimonial')
  await el('footer input[type=email]').fill('bad')
  await click('Subscribe to newsletter')
  assert.equal((await saved('subscriptions')).length, 0)
  await el('footer input[type=email]').fill('tester@example.com')
  await click('Subscribe to newsletter')
  await el('footer .newsletter-success').waitFor()
  await page.reload()
  assert.equal((await saved('subscriptions')).length, 1)
  await el('.closing [href="/contact"]').click()
  await path('/contact')
  await goto('/')
  await el('.hero-content [href="/work"]').click()
  await path('/work')
}

tests.work = async ({ page, goto, el, count, path, button, click }) => {
  await goto('/work')
  await count('.project-link', 15)
  await click('Featured')
  await count('.project-link', 6)
  await click('Featured')
  await el('.work-filters input').fill('vektor')
  await count('.project-link', 1)
  await click('Clear search')
  await count('.project-link', 15)
  const selects = el('.work-filters select')
  for (const index of [0, 1]) {
    const select = selects.nth(index)
    for (let j = 1; j < (await select.locator('option').count()); j++) {
      await select.selectOption({ index: j })
      assert.ok((await el('.project-link').count()) > 0)
    }
    await select.selectOption({ index: 0 })
  }
  await selects.nth(2).selectOption('Oldest first')
  const years = await el('.work-title .mono').allTextContents()
  assert.deepEqual(years, [...years].sort())
  await click('List view')
  await count('.work-list .project-link', 15)
  await click('Grid view')
  assert.equal(await button('Grid view').getAttribute('aria-pressed'), 'true')
  await el('.work-filters input').fill('gibberish!!!')
  await count('.project-link', 0)
  await click('Clear filters')
  const first = el('.project-link').first()
  await first.hover()
  if (size > 740)
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.work-alt')).opacity === '1')
  await first.click()
  await path('/work/phase-shift')
  await el('.case-nav a').last().click()
  await path('/work/soft-signal')
  await el('.case-nav a').first().click()
  await path('/work/phase-shift')
  await el('.case-nav .text-link').click()
  await path('/work')
}

tests.stories = async ({ goto, el, count, click, path }) => {
  await goto('/client-stories')
  await count('.stories-index article', 8)
  await click('Next testimonial')
  await click('Previous testimonial')
  for (const service of [
    'Visual Identity',
    'Digital Experiences',
    'Motion & Animation',
    'Creative Development',
    'Art Direction',
  ]) {
    await el('main select').selectOption(service)
    assert.deepEqual([...new Set(await el('.stories-index h3').allTextContents())], [service])
  }
  await el('.stories-index a').first().click()
  await path('/work/serein')
}

tests.experiments = async ({ page, el, goto, count, click, path }) => {
  await goto('/experiments')
  for (const [name, n] of [
    ['Typography', 1],
    ['Motion', 2],
    ['Digital Art', 1],
    ['Interaction', 2],
    ['Visual Studies', 2],
    ['All', 8],
  ]) {
    await click(name)
    await count('.experiment-link', n)
  }
  await el('.experiment-link').first().click()
  await path('/experiments/chromatic-drift')
  for (let i = 0; i < 8; i++) {
    const slider = el('.study-controls input')
    await slider.fill('35')
    assert.equal(await slider.inputValue(), '35')
    await click('Play study')
    await page.waitForFunction(() => document.querySelector('.study-controls input').value !== '35')
    await click('Pause study')
    await click('Reset study')
    assert.equal(await slider.inputValue(), '50')
    const next = await el('.profile-next').getAttribute('href')
    await el('.profile-next').click()
    await path(next)
  }
  await path('/experiments/chromatic-drift')
  await el('.experiment-detail .text-link').click()
  await path('/playground')
}

tests.journal = async ({ goto, el, page, count, click, path }) => {
  await goto('/journal')
  await count('.article-link', 11)
  await count('.feature-story', 1)
  const search = el('.article-filters input')
  await search.fill('the future of visual identity')
  await count('.article-link', 1)
  await count('.feature-story', 0)
  await click('Clear search')
  const selects = el('.article-filters select')
  await selects.first().selectOption('Development')
  await count('.article-link', 2)
  await selects.first().selectOption('All categories')
  await selects.last().selectOption('Oldest first')
  await count('.article-link', 12)
  const dates = await el('.article-link time').evaluateAll((items) => items.map((t) => t.dateTime))
  assert.deepEqual(dates, [...dates].sort())
  await selects.last().selectOption('Title A-Z')
  const names = await el('.article-link h3').allTextContents()
  assert.deepEqual(
    names,
    [...names].sort((a, b) => a.localeCompare(b)),
  )
  await search.fill('no matcheszzzzz')
  await click('Clear filters')
  await el('.feature-story .text-link').click()
  await path('/journal/future-of-visual-identity')
  await el('.article-body nav a').last().click()
  await path('/journal/future-of-visual-identity#chapter-4')
  await click('Share link')
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    origin + '/journal/future-of-visual-identity',
  )
  await count('.article-link', 3)
  await el('.article-byline .author').click()
  await path('/team/aya-ito')
}

tests.faq = async ({ goto, el, count, click }) => {
  await goto('/faq')
  await count('.accordion', 9)
  const controls = el('.answer button')
  for (let i = 0; i < (await controls.count()); i++) {
    const b = controls.nth(i)
    await b.click()
    assert.equal(await b.getAttribute('aria-expanded'), 'true')
    await b.click()
  }
  await el('main input[type=search]').fill('budget')
  assert.ok((await controls.count()) > 0 && (await controls.count()) < 10)
  await click('Clear search')
  await count('.accordion', 9)
  await controls.first().press('Enter')
  await count('.show-answer', 1)
}

tests.contact = async ({ goto, fill, click, saved, el, count, check, page }) => {
  await goto('/contact')
  await click('Submit Inquiry')
  await count('.error', 5)
  await fill('name', 'Casey Bell')
  await fill('email', 'oops')
  await fill('subject', 'A sample question')
  await el('select[name=type]').selectOption('Collaboration')
  await fill('message', 'Interested in a demo.')
  await click('Submit Inquiry')
  await count('.error', 1)
  assert.equal((await saved('messages')).length, 0)
  await fill('email', 'casey@example.org')
  await click('Submit Inquiry')
  await check('.success-state', 'Message saved')
  await click('Write another message')
  await page.reload()
  assert.equal((await saved('messages'))[0].type, 'Collaboration')
}

tests.applications = async ({ goto, click, fill, count, saved, check, el, page }) => {
  await goto('/careers')
  await count('.job-link', 4)
  const paths = await el('.job-link').evaluateAll((items) => items.map((a) => a.pathname))
  for (const path of paths) {
    await goto(path)
    await el('a[href="#apply"]').click()
    await click('Submit Application')
    await count('.error', 4)
    await fill('name', 'Sam Doe')
    await fill('email', 'sam@example.org')
    await fill('portfolio', 'not a website')
    await fill('message', 'Sample note')
    await click('Submit Application')
    await count('.error', 1)
    await fill('portfolio', 'https://example.org/work')
    await click('Submit Application')
    await check('.success-state', 'Application saved')
  }
  await page.reload()
  assert.equal((await saved('applications')).length, 4)
}

tests.wizard = async ({ goto, el, page, fill, click, count, saved, check }) => {
  await goto('/services/motion-animation')
  await el('.service-hero .btn').click()
  await el('.planner-panel').waitFor()
  await count('input[name=service]:checked', 1)
  assert.equal(await el('input[name=service]:checked').inputValue(), 'Motion & Animation')
  await goto('/start-a-project')
  for (const choice of ['Digital Experiences', 'Website', '$5,000+', 'Flexible']) {
    await click('Continue')
    await count('.error', 1)
    await page.getByText(choice, { exact: true }).and(el('.choice span')).click()
    await click('Continue')
  }
  await click('Continue')
  await count('.error', 1)
  await fill('details', 'A shop for records.')
  await click('Continue')
  await click('Back')
  assert.equal(await el('textarea').inputValue(), 'A shop for records.')
  await click('Continue')
  await click('Continue')
  await count('.error', 3)
  await fill('name', 'Casey Bell')
  await fill('email', 'bad')
  await fill('company', 'Orbit')
  await fill('website', 'invalid')
  await click('Continue')
  await count('.error', 2)
  await fill('website', '')
  await fill('email', 'casey@example.org')
  await click('Continue')
  await check('.brief-list', 'Orbit')
  await click('Edit Timeline')
  await el('.choice').first().click()
  await click('Update review')
  await check('.brief-list', 'ASAP')
  await click('Submit Inquiry')
  await check('.success-state', 'Project inquiry saved')
  await page.reload()
  assert.equal((await saved('inquiries'))[0].timeline, 'ASAP')
  await click('Saved inquiries (1)')
  await el('summary').click()
  await check('.brief-list', 'A shop for records.')
  await click('Delete inquiry')
  await click('Cancel')
  await click('Delete inquiry')
  await click('Confirm delete')
  assert.equal((await saved('inquiries')).length, 0)
  await click('Back to planner')
  await count('.choice', 6)
}

tests.playground = async ({ goto, button, click, el, count, saved, page }) => {
  await goto('/playground')
  await click('Color')
  await count('.color-picker', 5)
  await el('input[type=color]').first().fill('#2266aa')
  await click('Copy #2266AA')
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '#2266AA')
  await click('Save palette')
  await click('Randomize')
  await click('Reset color')
  await click('Load palette 1')
  assert.equal(await el('input[type=color]').first().inputValue(), '#2266aa')
  await click('Typography')
  await el('textarea').fill('New Wave')
  await click('Align right')
  await el('main select').selectOption('Georgia')
  await el('input[type=range]').nth(0).fill('50')
  await el('input[type=range]').nth(1).fill('3')
  assert.equal(
    await el('.stage-frame .artboard-type').evaluate((e) => getComputedStyle(e).textAlign),
    'right',
  )
  await click('Reset typography')
  await el('textarea').fill('New Wave')
  await click('Gradient')
  await click('Add color')
  await count('input[type=color]', 3)
  await click('Remove last')
  await click('Randomize')
  await el('input[type=color]').first().fill('#556677')
  await el('input[type=range]').fill('270')
  await click('Copy CSS')
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /270deg, #556677/)
  await click('Shape')
  await click('Rings')
  await click('Reset shape')
  await click('Flower')
  await el('input[type=range]').nth(0).fill('95')
  await el('input[type=range]').nth(1).fill('207')
  await el('input[type=color]').fill('#121212')
  await click('View composition')
  await click('Solid')
  await el('.background-control').getByText('Gradient', { exact: true }).click()
  await el('.pigment-control button').nth(2).click()
  await el('.pigment-control button').nth(5).click()
  await el('input[type=range]').nth(0).fill('56')
  await el('input[type=range]').nth(1).fill('34')
  await el('.save-art input').fill('First study')
  await click('Save composition')
  await click('Reset composition')
  await page.reload()
  const [first] = await saved('compositions')
  assert.equal(first.design.type.text, 'New Wave')
  assert.equal(first.design.shape.rotation, 207)
  assert.equal(first.design.gradient.angle, 270)
  assert.equal(first.design.layout.y, 34)
  await click('Saved compositions (1)')
  await click('Open First study')
  assert.equal(await el('.stage-frame .artboard-type').innerText(), 'New Wave')
  await click('Saved compositions (1)')
  await click('Delete First study')
  await click('Back to editor')
  assert.equal((await saved('compositions')).length, 0)
  await click('Color')
  assert.equal((await saved('palettes')).length, 1)
  await click('Delete palette 1')
  assert.equal((await saved('palettes')).length, 0)
  assert.ok(await button('Save palette').isEnabled())
}

tests.reel = async ({ goto, click, el, path, page }) => {
  await goto('/')
  await click('Play studio showreel')
  await el('.reel-dialog[open] canvas').waitFor()
  await page.waitForFunction(() => document.querySelector('.reel-controls input').value > 0)
  await click('Enable soundtrack')
  await page.waitForFunction(
    () => document.querySelector('audio').currentTime > 0 && !document.querySelector('audio').paused,
  )
  await click('Pause showreel')
  const slider = el('.reel-controls input')
  await slider.fill('3')
  assert.equal(await el('.scene-link').getAttribute('href'), '/work/phase-shift')
  await click('Mute soundtrack')
  await page.keyboard.press('ArrowRight')
  assert.equal(await slider.inputValue(), '5')
  await slider.fill('30')
  await click('Replay showreel')
  await page.waitForFunction(() => Number(document.querySelector('.reel-controls input').value) < 4)
  await page.keyboard.press('Escape')
  await el('.reel-dialog').waitFor({ state: 'detached' })
  assert.equal(await el('.hero-art img').getAttribute('src'), '/art/shift.webp')
  await goto('/about')
  await click('Play studio showreel')
  await click('Pause showreel')
  for (const clock of [1, 3, 8, 11, 15, 19, 23, 28, 26]) await slider.fill(String(clock))
  await el('.scene-link').click()
  await path('/experiments')
  assert.equal(await el('dialog[open]').count(), 0)
}

tests.gallery = async ({ page, el, goto, path, click, saved, count }) => {
  await goto('/work')
  await el('.work-filters input').pressSequentially('Phase')
  await page.waitForURL('**/work?query=Phase')
  await page.reload()
  await count('.project-unit', 1)
  await el('.project-link').first().click()
  await path('/work/phase-shift')
  await click('Open project gallery')
  await click('Next gallery image')
  assert.equal(await el('.gallery-stage img').getAttribute('src'), '/art/phase.webp')
  await click('Zoom in')
  await el('.gallery-stage.enlarged').waitFor()
  await page.keyboard.press('z')
  await count('.gallery-stage.enlarged', 0)
  await page.keyboard.press('ArrowLeft')
  await click('Previous gallery image')
  assert.equal(await el('.gallery-stage img').getAttribute('src'), '/art/campaign-vektor.webp')
  await el('.gallery-dialog').getByRole('button', { name: 'Save Phase Shift to saved work' }).click()
  await click('Close project gallery')
  assert.equal((await saved('shortlist'))[0].slug, 'phase-shift')
  await click('Copy #8E62FF')
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '#8E62FF')
  await el('.case-palette a').click()
  await path('/playground?inspired=phase-shift')
  assert.equal(await el('.stage-frame .artboard-type').innerText(), 'VEKTOR')
  await goto('/work')
  await click('Saved (1)')
  await count('.project-unit', 1)
  await click('Remove Phase Shift from saved work')
  await count('.project-unit', 0)
  await click('Clear filters')
  await count('.project-unit', 15)
}

tests.references = async ({ page, el, goto, click, fill, path, count, check, saved }) => {
  await goto('/work')
  await click('Save Phase Shift to saved work')
  await click('Saved (1)')
  await el('.selection-note a').click()
  await path('/start-a-project')
  await count('.brief-intro-note figure', 1)
  await goto('/playground')
  await el('.save-art input').fill('Poster reference')
  await click('Save composition')
  await click('Saved compositions (1)')
  await el('.saved-grid .text-link').click()
  await path('/start-a-project')
  await count('.brief-intro-note figure', 2)
  for (let i = 0; i < 4; i++) {
    await el('.choice').first().click()
    await click('Continue')
  }
  await fill('details', 'New store artwork')
  await click('Visual references (2)')
  await click('Include Soft Signal')
  await click('Include Phase Shift')
  await click('Done')
  await click('Continue')
  await fill('name', 'Sample Artist')
  await fill('email', 'artist@example.org')
  await fill('company', 'Sample Studio')
  await click('Continue')
  await check('.brief-list', 'Soft Signal')
  await check('.brief-list', 'Poster reference')
  await click('Submit Inquiry')
  await page.reload()
  await click('Saved inquiries (1)')
  await el('summary').click()
  await count('.brief-list figure', 2)
  assert.equal((await saved('shortlist'))[0].slug, 'phase-shift')
  const [download] = await Promise.all([page.waitForEvent('download'), click('Download TXT')])
  const text = await readFile(await download.path(), 'utf8')
  assert.ok(
    text.includes('Soft Signal') && text.includes('Poster reference') && !text.includes('Phase Shift'),
  )
  await page.evaluate(() => {
    window.print = () => (window.printed = true)
  })
  await click('Print / Save PDF')
  await page.waitForFunction(() => window.printed)
  await count('.print-brief figure', 2)
  const pdf = await page.pdf({ format: 'A4', printBackground: true })
  assert.ok(pdf.byteLength > 20000)
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
  await el('.print-brief').waitFor({ state: 'detached' })
}

tests.editor = async ({ page, el, goto, click }) => {
  await goto('/playground')
  const frame = el('.stage-frame')
  const x = el('.range-control input').first()
  const originX = Number(await x.inputValue())
  await frame.scrollIntoViewIfNeeded()
  const box = await frame.boundingBox()
  await page.mouse.move(box.x + 0.7 * box.width, box.y + 0.48 * box.height)
  await page.mouse.down()
  await page.mouse.move(box.x + 0.52 * box.width, box.y + 0.42 * box.height, { steps: 10 })
  await page.mouse.up()
  const dragged = Number(await x.inputValue())
  assert.ok(dragged < originX - 10)
  await click('Undo')
  assert.equal(Number(await x.inputValue()), originX)
  await click('Redo')
  assert.equal(Number(await x.inputValue()), dragged)
  await frame.press('Shift+ArrowRight')
  assert.equal(Number(await x.inputValue()), dragged + 5)
  await page.keyboard.press('Control+z')
  assert.equal(Number(await x.inputValue()), dragged)
  for (const [name, w, h] of [
    ['portrait', 1600, 2000],
    ['square', 2000, 2000],
    ['landscape', 1984, 1600],
  ]) {
    await el('.stage-toolbar select').selectOption(name)
    const [file] = await Promise.all([page.waitForEvent('download'), click('Export PNG')])
    const bytes = await readFile(await file.path())
    assert.equal(bytes.toString('ascii', 1, 4), 'PNG')
    assert.equal(bytes.readUInt32BE(16), w)
    assert.equal(bytes.readUInt32BE(20), h)
  }
  await click('Apply Soft Signal preset')
  assert.equal(await el('.stage-frame .artboard-type').innerText(), 'onda')
  await click('Undo')
  assert.match(await el('.stage-frame .artboard-type').innerText(), /waves/)
}

tests.laboratory = async ({ page, el, goto, click }) => {
  await goto('/experiments/signal-loss')
  await el('.signal-control input').fill('Studio')
  await el('.study-image canvas[aria-label="Distorted type study: Studio"]').waitFor()
  await click('Reset study')
  assert.equal(await el('.signal-control input').inputValue(), 'SIGNAL')
  for (const slug of ['elastic-field', 'loop-028', 'particle-memory', 'magnetic-index']) {
    await goto(`/experiments/${slug}`)
    await el('.study-image canvas').waitFor()
    const slider = el('.study-controls input')
    await el('.study-image').click({ position: { x: 35, y: 96 } })
    assert.ok(Number(await slider.inputValue()) < 30)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), size)
  }
}

tests.storage = async ({ goto, page, click, el, count, saved }) => {
  await goto('/playground')
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Storage disabled', 'QuotaExceededError')
    }
  })
  await click('Save composition')
  await el('.storage-alert').waitFor()
  assert.equal((await saved('compositions')).length, 0)
  await click('Dismiss')
  await count('.storage-alert', 0)
}

tests.fallback = async ({ goto, page, count }) => {
  await page.route('**/art/shift*.webp', (route) =>
    route.fulfill({ status: 200, contentType: 'image/webp', body: 'invalid WebP' }),
  )
  await goto('/')
  await page.locator('.hero-art .art-fallback').waitFor()
  await count('.hero-art img', 0)
}

for (const [name, test] of Object.entries(tests)) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(name)) continue
  const context = await browser.newContext({
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
    viewport: { width: size, height: size < 740 ? 844 : 900 },
  })
  const page = await context.newPage()
  page.setDefaultTimeout(4000)
  page.on('pageerror', (err) => failures.push([name, err.message]))
  page.on('console', (msg) => {
    if (['error', 'warning'].includes(msg.type())) failures.push([name, msg.text().slice(0, 140)])
  })
  try {
    await test(helpers(page))
    console.log('Passed:', name)
  } catch (error) {
    console.error(
      'Failed:',
      name,
      page.url(),
      error.message.slice(0, 700),
      error.stack
        .split('\n')
        .filter((line) => line.includes('tests/'))
        .slice(0, 2),
    )
    failures.push([name, error.message.slice(0, 75)])
  } finally {
    await context.close()
  }
}
await browser.close()
assert.deepEqual(failures, [])
