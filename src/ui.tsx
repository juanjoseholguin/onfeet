import { useRef, useState } from 'react'
import { advice, avg, back, front, full, pic, sz, type Review, type Shoe, type Width } from './data'
export type Me = { size: number; width: Width; name: string }
export type Item = { id: string; size: string; qty: number }
export type Order = { no: string; at: number; items: Item[]; ship: number; total: number; name: string }
const STAR = 'M12 1.8l3.1 6.5 7.1 1-5.2 5 1.3 7.1L12 18l-6.3 3.4L7 14.3l-5.2-5 7.1-1z'
export function Stars({ n, size = 18, set }: { n: number; size?: number; set?: (n: number) => void }) {
  const [h, setH] = useState(0), s = h || n, half = (e: React.MouseEvent, i: number) => { const r = e.currentTarget.getBoundingClientRect(); return i - (e.clientX - r.left < r.width / 2 ? .5 : 0) }
  return <span className={'stars' + (set ? ' live' : '')} role={set ? 'slider' : 'img'} aria-label={set ? 'Your rating' : `${n.toFixed(1)} out of 5`} aria-valuenow={set && n} aria-valuemin={set && .5} aria-valuemax={set && 5} tabIndex={set && 0} onKeyDown={e => { if (set && e.key === 'ArrowRight') set(Math.min(5, n + .5)); if (set && e.key === 'ArrowLeft') set(Math.max(.5, n - .5)) }} onMouseLeave={() => setH(0)}>{[1, 2, 3, 4, 5].map(i => <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden onMouseMove={e => set && setH(half(e, i))} onClick={e => set?.(half(e, i))}><path d={STAR} className="b" /><path d={STAR} style={{ clipPath: `inset(0 ${100 - Math.max(0, Math.min(1, s - i + 1)) * 100}% 0 0)` }} /></svg>)}</span>
}
export function Row({ title, children }: { title: string; children: React.ReactNode }) {
  const r = useRef<HTMLDivElement>(null), mv = (d: number) => r.current?.scrollBy({ left: d * r.current.clientWidth * .7, behavior: 'smooth' })
  return <section className="row"><header><h2>{title}</h2><div><button aria-label="Back" onClick={() => mv(-1)}>←</button><button aria-label="Forward" onClick={() => mv(1)}>→</button></div></header><div className="track" ref={r}>{children}</div></section>
}
const TINT = ['#c6ff00', '#ff8fc0', '#8fb4ff', '#ffb04d', '#b79bff', '#6fe0a8']
export const Face = ({ who }: { who: string }) => <i className="av" aria-hidden style={{ background: TINT[[...who].reduce((a, c) => a + c.charCodeAt(0), 0) % 6], color: '#0d0f0c', fontStyle: 'normal' }}>{who[0].toUpperCase()}</i>
export function Post({ r, like, liked, say }: { r: Review; like: () => void; liked: boolean; say: (t: string) => void }) {
  const [t, setT] = useState('')
  return <article className={'post' + (r.mine ? ' mine' : '')}>{r.photo && <figure><img src={pic(r.photo, 900)} alt={`Worn by ${r.who}`} loading="lazy" /><em>Day {r.days}</em></figure>}<div><header><Face who={r.who} /><b>{r.who}</b><Stars n={r.stars} size={20} /></header><p>{r.text}</p><small>Usually {sz(r.usual)}, {r.width}. Bought {sz(r.usual + r.got)}.{!r.photo && ` Day ${r.days}.`}</small><button className={liked ? 'like on' : 'like'} aria-pressed={liked} onClick={like}><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden><path d="M12 21S3 15.500 3 8.800A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9 2.300C21 15.500 12 21 12 21z" /></svg>{r.likes + (liked ? 1 : 0)}</button>{r.replies.map(([w, x], i) => <p className="re" key={i}><b>{w}</b> {x}</p>)}<form onSubmit={e => { e.preventDefault(); if (t.trim()) { say(t.trim()); setT('') } }}><input value={t} onChange={e => setT(e.target.value)} placeholder="Reply" aria-label={`Reply to ${r.who}`} maxLength={240} /><button disabled={!t.trim()}>Send</button></form></div></article>
}

const HEART = 'M12 21S3 15.500 3 8.800A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9 2.300C21 15.500 12 21 12 21z'
export const Heart = ({ on, set, name }: { on: boolean; set: () => void; name: string }) => <button type="button" className={'heart' + (on ? ' on' : '')} aria-pressed={on} aria-label={`Save ${name}`} onClick={e => { e.preventDefault(); e.stopPropagation(); set() }}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d={HEART} /></svg></button>
/** Bars that depend on the text, so each box keeps its own label. */
export const Bars = ({ of }: { of: string }) => { let h = 7, x = 0; const b: [number, number][] = []; for (let i = 0; x < 118; i++) { h = (h * 31 + of.charCodeAt(i % of.length) + i) % 9973; const w = 1 + h % 3; b.push([x, w]); x += w + 1 + (h >> 3) % 3 } return <svg className="bars" viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden>{b.map(([a, w]) => <rect key={a} x={a} width={w} height="30" />)}</svg> }
export const Card = ({ s, go, me, saved, save }: { s: Shoe; go: (id: string) => void; me: Me; saved: boolean; save: () => void }) => <a className={'card' + (s.way ? ' own' : '')} href={'#' + s.id} onClick={e => { e.preventDefault(); go(s.id) }}>
  <div className="im"><img src={front(s)} alt={full(s)} loading="lazy" /><img src={back(s)} alt="" loading="lazy" className="two" /><span>Your size: {sz(me.size + advice(s.reviews, me.width).step)}</span><Heart on={saved} set={save} name={full(s)} /></div><b>{full(s)}</b><i>{s.kind}</i><p>${s.price}<Stars n={avg(s.reviews)} size={16} /></p></a>
export const shrink = (f: File) => new Promise<string>((ok, no) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { const k = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)) }; i.onerror = () => { URL.revokeObjectURL(u); no() }; i.src = u })
