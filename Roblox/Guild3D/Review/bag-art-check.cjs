// Run after build.mjs and pack.cjs. Exercise the offline copy in a fresh Edge context.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')
const inventory = require('./inventory.json')

const additions = [6, 7, 8, 9, 10, 11, 18, 20, 21, 22, 23, 25, 26, 27, 28, 29, 48]
const art = '4 ракурса', card = 'Карточка 2D', original = 'Исходный лист'

// Use the very same embedded WebP sheets that were checked in Library.html.
async function contactSheet(rows) {
  const canvas = document.createElement('canvas')
  const w = 288, h = 336, gap = 16, margin = 32, top = 128
  canvas.width = margin * 2 + w * 6 + gap * 5
  canvas.height = top + h * 3 + gap * 2 + margin
  const ctx = canvas.getContext('2d')
  const ink = '#142f2b', gold = '#f2ce90', paper = '#f5f5f0', green = '#146450'
  function box(x, y, width, height, color, radius = 0) {
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, radius)
    ctx.fillStyle = color
    ctx.fill()
  }
  function label(text, x, y, font, color, align = 'left') {
    ctx.font = font
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillText(text, x, y)
  }
  const caption = '600 21px "Segoe UI", sans-serif'
  const number = 'bold 19px "Segoe UI", sans-serif'
  box(0, 0, canvas.width, canvas.height, paper)
  box(0, 0, canvas.width, 100, ink)
  label('Находки из мешков', margin, 48, '44px Georgia, serif', '#fff8e6')
  label('ГИЛЬДИЯ ТРОФЕЕВ    /    17 ЛИСТОВ    /    68 РАКУРСОВ', canvas.width - margin, 51, caption, gold, 'right')
  ctx.imageSmoothingQuality = 'high'
  for (const [i, row] of rows.entries()) {
    const img = new Image()
    img.src = 'data:image/webp;base64,' + window.db.imgs[row.pics[0].id]
    await img.decode()
    const x = margin + (i % 6) * (w + gap), y = top + Math.floor(i / 6) * (h + gap)
    const fresh = row.num === 23 || row.num === 48
    box(x, y, w, h, 'white', 12)
    const s = Math.min(w / img.width, w / img.height)
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, 12)
    ctx.clip()
    ctx.drawImage(img, x + (w - s * img.width) / 2, y + (w - s * img.height) / 2, s * img.width, s * img.height)
    ctx.restore()
    box(x + 10, y + w + 8, 44, 32, fresh ? gold : green, 7)
    label(String(row.num).padStart(2, '0'), x + 32, y + w + 24, number, fresh ? ink : 'white', 'center')
    label(row.title, x + 65, y + w + 23, caption, ink)
  }
  const x = margin + 5 * (w + gap), y = top + 2 * (h + gap)
  box(x, y, w, h, ink, 12)
  label('Четыре вида', x + 22, y + 42, '30px Georgia, serif', '#fff8e6')
  label('Сверху — лицо и оборот', x + 22, y + 89, '19px "Segoe UI"', '#edf3eb')
  label('Снизу — два профиля', x + 22, y + 120, '19px "Segoe UI"', '#edf3eb')
  box(x + 22, y + 158, w - 44, 1, '#59746b')
  for (const [offset, count, text, color] of [[196, '15', 'Из архива', green], [255, '2', 'Новые листы', gold]]) {
    box(x + 22, y + offset, 44, 32, color, 7)
    label(count, x + 44, y + offset + 16, number, color === gold ? ink : 'white', 'center')
    label(text, x + 81, y + offset + 15, caption, 'white')
  }
  return canvas.toDataURL('image/jpeg', 0.95).split(',')[1]
}

async function check() {
  const { items } = await import('../src/catalog.mjs')
  const byID = inventory.filter(row => /^item\d+$/.test(row.id)).sort((a, b) => a.num - b.num)
  assert.equal(byID.length, 84)
  for (const [n, row] of byID.entries()) {
    assert.equal(row.num, n)
    assert.equal(row.id, 'item' + n)
    assert.equal(row.title, items[n].name)
    assert.equal(row.sheet, true, row.id)
    assert.equal(row.pics[0].label, art, row.id)
    assert.ok(row.pics.some(p => p.label === card), row.id)
    if (n === 23 || n === 48) {
      const expected = [art, card, original]
      if (n === 48) expected.push('4 вида модели')
      assert.deepEqual(row.pics.map(p => p.label).sort(), expected.sort(), row.id)
    }
  }
  const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 1540, height: 1010 } })
    const errors = []
    page.setDefaultTimeout(45000)
    page.on('pageerror', e => errors.push(e.message.slice(0, 240)))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)) })
    await page.goto(pathToFileURL(path.join(__dirname, 'Library.html')).href + '#item6', { timeout: 120000 })
    await page.waitForSelector('#choices button.sel')
    const packed = await page.evaluate(async () => {
      const rows = window.db.catalog.filter(row => /^item\d+$/.test(row.id)).sort((a, b) => a.num - b.num)
      for (const row of rows) {
        for (const pic of row.pics) {
          const img = new Image()
          img.src = 'data:image/webp;base64,' + window.db.imgs[pic.id]
          try { await img.decode() } catch { throw Error(row.id + ' · ' + pic.label + ' не открывается') }
        }
      }
      return rows
    })
    assert.deepEqual(packed, byID, 'Library.html и inventory.json расходятся')
    const buttons = page.locator('#choices button')
    for (const n of additions) {
      const row = byID[n]
      if (n !== 6) {
        if (row.cat !== await page.inputValue('#category')) await page.selectOption('#category', row.cat)
        await page.locator('#list [data-id="' + row.id + '"]').click()
      }
      assert.equal(new URL(page.url()).hash, '#' + row.id)
      assert.equal(await page.innerText('h1'), row.title)
      assert.deepEqual(await buttons.allTextContents(), row.pics.map(p => p.label))
      const verify = async pic => {
        assert.equal(await page.innerText('#choices button.sel'), pic.label, row.id)
        assert.equal(await page.innerText('#art .badge'), pic.label, row.id)
        const ok = await page.locator('#picture').evaluate(async (img, id) => {
          await img.decode()
          return !img.hidden && img.naturalWidth > 0 && img.src === 'data:image/webp;base64,' + window.db.imgs[id]
        }, pic.id)
        assert.ok(ok, row.id + ' · ' + pic.label)
      }
      await verify(row.pics[0])
      for (let i = 1; i <= row.pics.length; i++) {
        const j = i % row.pics.length
        await buttons.nth(j).click()
        await verify(row.pics[j])
      }
      if (row.kind === 'GLB') await page.waitForSelector('canvas[data-ready="' + row.id + '"]')
    }
    const jpeg = await page.evaluate(contactSheet, additions.map(n => byID[n]))
    assert.deepEqual(errors, [])
    fs.writeFileSync(path.join(__dirname, '../Collection/Мешки.jpg'), Buffer.from(jpeg, 'base64'))
    console.log('PASS · 84 предмета · 17 карточек с переключением видов · Collection/Мешки.jpg')
  } finally {
    await browser.close()
  }
}

check().catch(error => { console.error(String(error.stack || error).slice(0, 1200)); process.exitCode = 1 })
