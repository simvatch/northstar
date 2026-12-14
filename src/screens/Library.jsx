import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar'
import Frank from '../components/Frank'
import { Chips, Img, SearchField, useToast } from '../components/ui'
import { asset } from '../lib/assets'

const categories = [
  { id: 'all', label: 'All' },
  { id: 'recipes', label: '🥗 Recipes' },
  { id: 'activity', label: '🏃 Activity' },
  { id: 'articles', label: '📖 Articles' },
  { id: 'treatment', label: '💊 My treatment' },
  { id: 'mindset', label: '🧠 Mindset' },
]

const tools = [
  { id: 'body-scan', title: 'Body scan', meta: 'See your shape change, beyond the scale', badge: '2 min', cats: ['treatment'] },
  { id: 'connect', title: 'Connect apps', meta: 'Sync weight & steps automatically', cats: ['activity'] },
]

const guides = [
  { emoji: '🚀', title: 'Your starter kit', meta: '10 slides', cats: ['treatment'] },
  { emoji: '🥕', title: 'Popotte', meta: 'Ai recipe maker', cats: ['recipes'] },
  { emoji: '💪', title: 'Apa', meta: 'Physical activity app', cats: ['activity'] },
  { emoji: '💉', title: 'Injection guide', meta: 'Step by step', cats: ['treatment'] },
  { emoji: '🎧', title: 'Mindful eating', meta: 'Audio · 8 min', cats: ['mindset'] },
]

const recipes = [
  { title: 'Lemon chicken & quinoa bowl', tag: 'Gentle on the stomach', meta: '25 min · 34 g protein', image: 'recipe-1.webp' },
  { title: 'Veggie omelette in 10 min', tag: 'Small portion', meta: '10 min · 22 g protein', image: 'recipe-2.webp' },
  { title: 'Batch-cook lentil curry', tag: 'Budget-friendly', meta: '40 min · 4 servings', image: 'recipe-3.webp' },
]

const videos = [
  { title: 'Seated strength: 10-minute session', meta: 'Beginner · Seated', length: '10:24', image: 'video-1.webp' },
  { title: 'Brisk walking: how to start', meta: 'All levels · Outdoor', length: '06:12', image: 'video-2.webp' },
  { title: 'Low-impact cardio at home', meta: 'Intermediate · No jumping', length: '15:40', image: 'video-3.webp' },
]

const articles = [
  { tag: 'MY TREATMENT', cat: 'treatment', title: 'Understanding your GLP-1 treatment: what to expect', meta: 'Read · 6 min read', image: 'article-1.png', read: true },
  { tag: 'MINDSET', cat: 'mindset', title: 'Emotional eating: spotting your triggers', meta: '5 min read', image: 'article-2.webp' },
  { tag: 'NUTRITION', cat: 'nutrition', title: 'Protein at every meal: why it matters right now', meta: '4 min read', image: 'article-3.png' },
  { tag: 'SLEEP & STRESS', cat: 'mindset', title: 'How sleep affects your appetite', meta: '3 min read', image: 'article-4.png' },
]

const matches = (q, ...fields) => !q || fields.join(' ').toLowerCase().includes(q)

function SectionHead({ title, sub, onAll }) {
  return (
    <div className="section-head">
      <div>
        <h2 className="section-title">{title}</h2>
        {sub && <p className="section-sub">{sub}</p>}
      </div>
      <button type="button" className="see-all" onClick={onAll}>
        See all
      </button>
    </div>
  )
}

export default function Library() {
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const q = query.trim().toLowerCase()
  const all = () => toast('Full collection coming soon')
  const open = (title) => toast(`Opening “${title}”…`)

  const show = useMemo(() => {
    const t = tools.filter((x) => (cat === 'all' || x.cats.includes(cat)) && matches(q, x.title, x.meta))
    const g = guides.filter((x) => (cat === 'all' || x.cats.includes(cat)) && matches(q, x.title, x.meta))
    const r = recipes.filter((x) => (cat === 'all' || cat === 'recipes') && matches(q, x.title, x.tag, x.meta))
    const v = videos.filter((x) => (cat === 'all' || cat === 'activity') && matches(q, x.title, x.meta))
    const a = articles.filter((x) => (cat === 'all' || cat === 'articles' || x.cat === cat) && matches(q, x.title, x.tag))
    return { t, g, r, v, a, picked: cat === 'all' || cat === 'treatment' ? matches(q, 'Feeling sick in your first weeks of treatment? 7 tips that help') : false }
  }, [cat, q])

  const nothing = !show.picked && !show.t.length && !show.g.length && !show.r.length && !show.v.length && !show.a.length

  return (
    <main className="screen">
      <TopBar />
      <div className="screen-body library">
        <section className="section library-top">
          <div>
            <h1 className="page-title">Library</h1>
          </div>
          <SearchField value={query} onChange={setQuery} placeholder="Search recipes, articles, videos…" />
          <Chips options={categories} value={cat} onChange={setCat} />
        </section>

        {show.picked && (
          <button type="button" className="picked" style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%), url("${asset('picked.webp')}")` }} onClick={() => open('Feeling sick in your first weeks of treatment?')}>
            <span className="picked-tag">WEEK 5 · Staff pick for you</span>
            <span className="picked-title">Feeling sick in your first weeks of treatment? 7 tips that help</span>
            <span className="picked-meta">Article · 4 min · Reviewed by our medical team</span>
          </button>
        )}

        {(show.t.length > 0 || show.g.length > 0) && (
          <section className="section">
            <SectionHead title="Guides & tools" onAll={all} />
            <div className="guide-grid">
              {show.t.map((x) => (
                <button key={x.id} type="button" className={`tool tool-${x.id}`} onClick={() => open(x.title)}>
                  {x.id === 'body-scan' ? (
                    <span className="tool-top">
                      <span className="tool-icon">
                        <Img name="lib-body-scan.svg" size={24} />
                      </span>
                      <span className="tool-badge">{x.badge}</span>
                    </span>
                  ) : (
                    <span className="tool-apps">
                      <Img name="lib-app-1.png" size={40} />
                      <Img name="lib-app-2.png" size={40} />
                    </span>
                  )}
                  <span className="tool-texts">
                    <b>{x.title}</b>
                    <span>{x.meta}</span>
                  </span>
                </button>
              ))}
              {show.t.length > 0 && show.g.length > 0 && <Img name="lib-divider.svg" className="guide-divider" />}
              {show.g.map((x) => (
                <button key={x.title} type="button" className="guide" onClick={() => open(x.title)}>
                  <span className="guide-emoji">{x.emoji}</span>
                  <b>{x.title}</b>
                  <span>{x.meta}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {show.r.length > 0 && (
          <section className="section">
            <SectionHead title="Your Popotte recipes" sub="Created for your tastes and treatment by Popotte, our recipe assistant" onAll={all} />
            <div className="carousel">
              {show.r.map((x) => (
                <button key={x.title} type="button" className="recipe" onClick={() => open(x.title)}>
                  <Img name={x.image} className="recipe-img" />
                  <span className="recipe-text">
                    <span className="recipe-tag">{x.tag}</span>
                    <b>{x.title}</b>
                    <span className="recipe-meta">{x.meta}</span>
                  </span>
                </button>
              ))}
              {!q && (
                <div className="popotte">
                  <Img name="sparkle.svg" size={18} />
                  <b>Create a recipe with what’s in your fridge</b>
                  <button type="button" className="pill-btn pill-dark popotte-btn" onClick={() => toast('Popotte is warming up the kitchen…')}>
                    Ask Popotte
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {show.v.length > 0 && (
          <section className="section">
            <SectionHead title="Adapted physical activity" sub="Short sessions designed by our APA coaches, at your level" onAll={all} />
            <div className="carousel">
              {show.v.map((x) => (
                <button key={x.title} type="button" className="lib-video" onClick={() => open(x.title)}>
                  <span className="lib-video-thumb">
                    <Img name={x.image} />
                    <span className="lib-play">
                      <Img name="play-small.svg" size={14} />
                    </span>
                    <span className="lib-length">{x.length}</span>
                  </span>
                  <b>{x.title}</b>
                  <span className="recipe-meta">{x.meta}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {show.a.length > 0 && (
          <section className="section">
            <SectionHead title="Articles" sub="Written by our doctors, dietitians and psychologists" onAll={all} />
            {show.a.map((x) => (
              <button key={x.title} type="button" className="article card" onClick={() => open(x.title)}>
                <Img name={x.image} className="article-img" />
                <span className="article-text">
                  <span className="article-tag">{x.tag}</span>
                  <b>{x.title}</b>
                  <span className="article-meta">
                    {x.read && <Img name="read-icon.svg" size={14} />}
                    {x.meta}
                  </span>
                </span>
              </button>
            ))}
          </section>
        )}

        {nothing && <p className="empty">No results for “{query}”. Try another word or category.</p>}

        <p className="disclaimer">Content is for general information and does not replace advice from your clinician. Questions about your treatment? Message your care team.</p>
      </div>
      <Frank />
    </main>
  )
}
