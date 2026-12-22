// White plaster version of each shoe, for the reveal: node tools/white.mjs
import sharp from 'sharp'
for (const k of ['ember', 'tide', 'grape', 'moss', 'static']) {
  const src = sharp(`public/pairs/${k}.webp`), { data: a, info } = await src.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true }), { width: w, height: h } = info
  const g = await src.clone().flatten({ background: '#808080' }).greyscale().raw().toBuffer({ resolveWithObject: true }), b = await sharp(g.data, { raw: g.info }).blur(26).raw().toBuffer({ resolveWithObject: true }), o = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) { const d = g.data[i * g.info.channels] - b.data[i * b.info.channels], v = Math.max(70, Math.min(252, 214 + d * 1.05 - (i / w / h) * 14)); o[i * 4] = v; o[i * 4 + 1] = v; o[i * 4 + 2] = v - 2; o[i * 4 + 3] = a[i * 4 + 3] }
  await sharp(o, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 86 }).toFile(`public/pairs/${k}-w.webp`)
}
