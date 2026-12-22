// Draws the material textures once: node tools/textures.mjs
import sharp from 'sharp'
const N = 512, lit = (freq, oct, seed, scale, az, el, extra = '') => `<filter id="f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}" stitchTiles="stitch"/>${extra}<feDiffuseLighting surfaceScale="${scale}" lighting-color="#fff"><feDistantLight azimuth="${az}" elevation="${el}"/></feDiffuseLighting></filter>`
const svg = (defs, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}"><defs>${defs}</defs>${body}</svg>`), full = '<rect width="100%" height="100%" filter="url(#f)"/>'
const save = async (name, b, tint, q = 82) => sharp(await sharp(b).flatten({ background: '#fff' }).grayscale().normalise({ lower: 1, upper: 99 }).png().toBuffer()).linear(tint[0], tint[1]).webp({ quality: q }).toFile(`public/tex/${name}.webp`)
await save('board', svg(lit('.09 .42', 4, 3, .9, 60, 60), full), [.12, 216])
await save('paper', svg(lit('.5', 3, 8, .7, 45, 62), full), [.09, 230])
await save('steel', svg(lit('.0039 .8', 3, 5, 1.2, 90, 55), full), [.34, 160])
await save('leather', svg(lit('.075', 3, 21, 2.6, 225, 52), full), [.3, 178])
const w = 16, h = 12, v = []
for (let y = -h; y < N + h; y += h) for (let x = 0; x < N; x += w) v.push(`<path d="M${x + 1} ${y}l7 9v7l-7-9z" fill="url(#a)"/><path d="M${x + 15} ${y}l-7 9v7l7-9z" fill="url(#b)"/>`)
await save('knit', svg('<linearGradient id="a"><stop stop-color="#999"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#bbb"/></linearGradient><linearGradient id="b"><stop stop-color="#aaa"/><stop offset=".5" stop-color="#eee"/><stop offset="1" stop-color="#777"/></linearGradient>', `<rect width="100%" height="100%" fill="#555"/>${v.join('')}`), [.2, 212])
console.log('textures ready')
