import { advice, avg, CLOTHES, full, pic, sz, words, type Shoe } from './data'
import { Card, type Me } from './ui'
export type Look = { q: string; brand: string[]; mat: string[]; high: string[]; fit: string[]; max: number; saved: boolean; sort: string }
export const CLEAR: Look = { q: '', brand: [], mat: [], high: [], fit: [], max: 185, saved: false, sort: 'Most loved' }
const SORT: Record<string, (a: Shoe, b: Shoe) => number> = { 'Most loved': (a, b) => love(b) - love(a), 'Best rated': (a, b) => avg(b.reviews) - avg(a.reviews), 'Lowest price': (a, b) => a.price - b.price, 'Highest price': (a, b) => b.price - a.price }
const love = (s: Shoe) => s.reviews.reduce((a, r) => a + r.likes, 0)
/** Every shoe in the store, with filters that count what is left. */
export function Shop({ all, f, setF, go, me, saved, save }: { all: Shoe[]; f: Look; setF: (l: Look) => void; go: (id: string) => void; me: Me; saved: string[]; save: (id: string) => void }) {
  const of: Record<'brand' | 'mat' | 'high' | 'fit', (s: Shoe) => string> = { brand: s => s.brand, mat: s => s.mat, high: s => s.high ? 'High' : 'Low', fit: s => words(advice(s.reviews, me.width).step) }
  type K = keyof typeof of
  const ok = (s: Shoe, skip?: K) => (Object.keys(of) as K[]).every(k => k === skip || !f[k].length || f[k].includes(of[k](s))) && s.price <= f.max && (!f.saved || saved.includes(s.id)) && `${full(s)} ${s.brand} ${s.kind}`.toLowerCase().includes(f.q.trim().toLowerCase())
  const list = all.filter(s => ok(s)).sort(SORT[f.sort]), on = f.brand.length + f.mat.length + f.high.length + f.fit.length + Number(f.max < 185) + Number(f.saved)
  const group = (k: K, title: string) => <fieldset><legend>{title}</legend>{[...new Set(all.map(of[k]))].sort((a, b) => a.localeCompare(b)).map(v => { const n = all.filter(s => ok(s, k) && of[k](s) === v).length; return <label key={v} className={n ? '' : 'nil'}><input type="checkbox" checked={f[k].includes(v)} onChange={() => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v] })} />{v}<small>{n}</small></label> })}</fieldset>
  return <section className="shop" id="shoes"><header><h2>All the shoes</h2><input type="search" value={f.q} onChange={e => setF({ ...f, q: e.target.value })} placeholder="Search shoes" aria-label="Search shoes" /><label className="sort">Sort by<select value={f.sort} onChange={e => setF({ ...f, sort: e.target.value })}>{Object.keys(SORT).map(x => <option key={x}>{x}</option>)}</select></label></header>
    <div className="shelf"><details className="filters" open={innerWidth > 860}><summary>Filters{on ? ` (${on})` : ''}</summary><div>
      {group('brand', 'Brand')}{group('high', 'Height')}{group('mat', 'Material')}{group('fit', `Fit on ${me.width} feet`)}
      <fieldset><legend>Price up to ${f.max}</legend><input type="range" min={80} max={185} step={5} value={f.max} onChange={e => setF({ ...f, max: +e.target.value })} aria-label="Highest price" /></fieldset>
      <label><input type="checkbox" checked={f.saved} onChange={() => setF({ ...f, saved: !f.saved })} />Only my saved pairs<small>{saved.length}</small></label></div></details>
      <div><p className="count" role="status">{list.length} {list.length === 1 ? 'pair' : 'pairs'}{on || f.q ? <button onClick={() => setF({ ...CLEAR, sort: f.sort })}>Clear filters</button> : null}</p>
        <div className="grid">{list.map(s => <Card key={s.id} {...{ s, go, me }} saved={saved.includes(s.id)} save={() => save(s.id)} />)}</div>
        {!list.length && <p className="none">No pair matches all of that. Take one filter off, or clear them.</p>}</div></div></section>
}
export const Clothes = ({ go }: { go: (id: string) => void }) => <section className="shop" id="clothes"><header><h2>Wear them with</h2></header><div className="grid four">{CLOTHES.map(c => <a className="card" key={c.id} href={'#' + c.id} onClick={e => { e.preventDefault(); go(c.id) }}><div className="im"><img src={pic(c.photo, 700, 780)} alt={c.name} loading="lazy" /></div><b>{c.name}</b><i>Heavy cotton fleece</i><p>${c.price}</p></a>)}</div></section>
/** Your size in every pair, worked out from people with feet like yours. */
export const Chart = ({ all, me, go }: { all: Shoe[]; me: Me; go: (id: string) => void }) => <ul className="chart">{all.map(s => { const a = advice(s.reviews, me.width); return <li key={s.id}><button onClick={() => go(s.id)}><img src={s.way ? `/pairs/${s.way}.webp` : pic(s.pics[0], 160, 120)} alt="" loading="lazy" className={s.way ? 'cut' : ''} /><span>{full(s)}<small>{words(a.step)}</small></span><b>{sz(me.size + a.step)}</b></button></li> })}</ul>
