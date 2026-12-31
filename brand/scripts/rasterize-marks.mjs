#!/usr/bin/env node
/**
 * Rasterizes the brand icons into the PNGs the packager and the dev build need.
 *
 * Why Chromium rather than an image library: the mark is drawn with a gradient,
 * a clipped gloss layer, and a stroked outline, and a browser is the renderer
 * whose output actually matches what ships in the app. Playwright is already a
 * dev dependency for the e2e suite, so this adds nothing to the tree.
 *
 * Windows and Linux take the 1024px PNG; electron-builder derives .ico from it.
 * macOS gets a real .icns on Apple's icon grid, because the packager hands that
 * exact file to the nested helper apps as well as to the main app.
 *
 * Usage: node brand/scripts/rasterize-marks.mjs
 */

import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..', '..')
const SIZE = 1024
// icon-dev is what `pnpm dev` actually shows: app-icon.ts resolves the `classic`
// icon to icon-dev.png whenever is.dev, so leaving it out ships an unbranded dock.
const MARKS = ['icon', 'icon-dev']

// macOS draws app icons on a 1024 canvas whose artwork fills 824px; the mark's
// circle is 900px wide, so at full size it would sit larger than its Dock neighbours.
const MAC_SCALE = 824 / 900
// [icns type, pixel size]. Types carrying PNG data that macOS 13.4+ reads.
const ICNS_ENTRIES = [
  ['ic11', 32],
  ['ic12', 64],
  ['ic07', 128],
  ['ic13', 256],
  ['ic08', 256],
  ['ic14', 512],
  ['ic09', 512],
  ['ic10', 1024]
]

/** An .icns file is a header plus length-prefixed images, so no Mac tool is needed. */
function icnsFrom(pngBySize) {
  const chunks = ICNS_ENTRIES.map(([type, size]) => {
    const png = pngBySize.get(size)
    const head = Buffer.alloc(8)
    head.write(type, 0, 'ascii')
    head.writeUInt32BE(png.length + 8, 4)
    return Buffer.concat([head, png])
  })
  const body = Buffer.concat(chunks)
  const header = Buffer.alloc(8)
  header.write('icns', 0, 'ascii')
  header.writeUInt32BE(body.length + 8, 4)
  return Buffer.concat([header, body])
}

// Why the explicit channel: headless defaults to the separate chrome-headless-shell
// download, which `playwright install chromium` does not always place. The full
// build is the one the e2e suite already relies on.
const browser = await chromium.launch({ channel: 'chromium' })
try {
  const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } })
  const render = async (svg, size, scale = 1) => {
    await page.setContent(
      `<style>html,body{margin:0;padding:0;background:transparent}div{width:${size}px;height:${size}px}svg{display:block;width:${size}px;height:${size}px;transform:scale(${scale})}</style><div>${svg}</div>`
    )
    return page.locator('div').screenshot({ omitBackground: true })
  }
  const write = (file, data) => {
    const out = path.join(ROOT, 'brand', 'assets', 'generated', file)
    writeFileSync(out, data)
    console.log(`wrote ${path.relative(ROOT, out)} (${(data.length / 1024).toFixed(1)} KB)`)
  }
  for (const name of MARKS) {
    const svg = readFileSync(path.join(ROOT, 'brand', 'assets', `${name}.svg`), 'utf8')
    write(`${name}.png`, await render(svg, SIZE))
    write(`${name}-mac.png`, await render(svg, SIZE, MAC_SCALE))
    if (name === 'icon') {
      const pngBySize = new Map()
      for (const size of new Set(ICNS_ENTRIES.map(([, pixels]) => pixels))) {
        pngBySize.set(size, await render(svg, size, MAC_SCALE))
      }
      write('icon.icns', icnsFrom(pngBySize))
    }
  }
  console.log('Next: pnpm run brand:assets')
} finally {
  await browser.close()
}
