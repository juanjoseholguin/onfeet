// Cuts the shoes out of their flat colour background: node tools/cut.mjs <folder with raw*.png>
import sharp from 'sharp'; import fs from 'node:fs'
const dir = process.argv[2] + '/', N = { volt: 1, ember: 3, tide: 2, bloom: 4, null: 5, moss: 6, ghost: 7, static: 11, grape: 9, sand: 10 }
for (const k in N) {
  const { data: d, info } = await sharp(`${dir}raw${N[k]}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true }), n = info.width * info.height, o = Buffer.alloc(n * 4), green = d[1] > 180
  for (let i = 0; i < n; i++) {
    const R = d[i * 3], G = d[i * 3 + 1], B = d[i * 3 + 2], key = green ? G - Math.max(R, B) : Math.min(R, B) - G, t = Math.max(0, key - (green ? 6 : 14)) / 225, a = Math.min(1, Math.max(0, (1 - t - .08) / .88)), K = green ? [0, 255, 0] : [255, 0, 255]
    ;[R, G, B].forEach((v, c) => { o[i * 4 + c] = Math.max(0, Math.min(255, a > .02 ? (v - (1 - a) * K[c]) / a : 0)) })
    if (green) o[i * 4 + 1] = Math.min(o[i * 4 + 1], Math.max(o[i * 4], o[i * 4 + 2]) + 4); else if (key > 0) { const m = o[i * 4 + 1] + 14; o[i * 4] = Math.min(o[i * 4], Math.max(m, o[i * 4] - key)); o[i * 4 + 2] = Math.min(o[i * 4 + 2], Math.max(m, o[i * 4 + 2] - key)) }
    o[i * 4 + 3] = a * 255
  }
  const cut = await sharp(o, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer(), t = await sharp(cut).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true }); console.log(k, t.info.width, t.info.height)
  const im = await sharp(t.data).resize({ width: 1400, kernel: 'lanczos3' }).sharpen({ sigma: .8 }).png().toBuffer()
  await sharp(im).webp({ quality: 88, alphaQuality: 92 }).toFile(`public/pairs/_${k}.webp`)
  await sharp(im).rotate(-16, { background: '#0000' }).trim().resize({ width: 900 }).webp({ quality: 84 }).toFile(`public/pairs/_${k}-2.webp`)
}
for (const f of fs.readdirSync('public/pairs').filter(f => f[0] === '_')) fs.renameSync('public/pairs/' + f, 'public/pairs/' + f.slice(1))
