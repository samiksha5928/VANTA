import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  Heart,
  UserRound,
  X,
  Check,
  Trash2,
  Download,
  Maximize2,
  Minimize2,
  RotateCcw,
  Plus,
  Minus,
  Search,
  Box,
  Orbit,
  Play,
  Pause,
  ChevronRight,
  Menu,
  Move3D,
} from 'lucide-react'
import gsap from 'gsap'
import { viewer, download } from './viewer'
import { items, groups, searchModels } from './catalog.js'
import { useLocal, money, pic, reduced } from './store'
import '@fontsource-variable/inter'
import './style.css'

function Icon({ label, children, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} {...props}>
      {children}
    </button>
  )
}
function Model({ id, settings, onFallback, control }) {
  const canvas = useRef()
  useEffect(() => {
    const instance = viewer(canvas.current, id, settings)
    control.current = instance
    onFallback(!instance)
    return () => instance?.dispose()
  }, [id])
  return (
    <canvas
      key={id}
      tabIndex={0}
      aria-label={items[id][0] + ' interactive 3D view'}
      ref={canvas}
    />
  )
}
function Drawer({ title, close, children }) {
  const ref = useRef()
  useEffect(() => {
    const d = ref.current
    d.showModal()
    if (!reduced) gsap.from(d, { x: 80, opacity: 0, duration: 0.28 })
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <div className="between">
          <h2>{title}</h2>
          <Icon label="Close" onClick={close} className="circle">
            <X />
          </Icon>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function App() {
  const [id, setId] = useState(0),
    [color, paint] = useState(items[0][3]),
    [auto, orbit] = useState(false),
    [active, run] = useState(false),
    [zoom, scale] = useState(1),
    [full, expand] = useState(false),
    [fallback, staticView] = useState(false)
  const [cart, setCart] = useLocal('cart', []),
    [saved, save] = useLocal('hearts', []),
    [orders, order] = useLocal('orders', []),
    [user, login] = useLocal('user', '')
  const [justLoggedIn, setJustLoggedIn] = useState(false)
  const [panel, open] = useState(''),
    [menu, toggle] = useState(false),
    [query, search] = useState(''),
    [type, filter] = useState('All'),
    [notice, say] = useState(''),
    [busy, setBusy] = useState(false)
  useEffect(() => {
    if (panel !== 'account' && panel !== 'checkout') setJustLoggedIn(false)
  }, [panel])
  const [name, category, price, accent, desc, action] = items[id]
  const settings = useRef(),
    control = useRef(),
    timer = useRef()
  settings.current = { color, active, auto, zoom, reduced }
  const total = cart.reduce((sum, line) => sum + items[line.id][2], 0)
  const contains = cart.some((i) => i.id === id && i.color === color)
  const titles = {
    saved: 'Wishlist',
    cart: 'Your cart',
    login: 'Log in',
    account: 'Profile',
    library: 'My library',
    checkout: 'Checkout',
    success: 'Order complete',
    continue: 'Log in to continue',
    details: name,
  }
  const [sort, setSort] = useState('featured')
  const found = searchModels(query, type, sort)
  function toast(text) {
    clearTimeout(timer.current)
    say(text)
    timer.current = setTimeout(() => say(''), 2600)
  }
  function show(i, shade = items[i][3]) {
    setId(i)
    paint(shade)
    scale(1)
    run(false)
    orbit(false)
    control.current?.reset()
    open('')
    toggle(false)
    if (!full)
      window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
  }
  function heart(i) {
    const had = saved.includes(i)
    save(had ? saved.filter((x) => x !== i) : [...saved, i])
    if (!panel) toast(had ? 'Removed from wishlist' : 'Saved to wishlist')
  }
  function add() {
    if (!contains) setCart([...cart, { id, color }])
    open('cart')
  }
  function complete() {
    if (!cart.length || !user) return
    order([{ number: Date.now(), lines: cart, buyer: user }, ...orders])
    setCart([])
    open('success')
  }
  async function getFile(line) {
    if (busy) return
    setBusy(true)
    try {
      await download(
        line,
        items[line.id][0].replaceAll(' ', '-') + '-' + line.color.slice(1),
      )
    } catch {
      window.alert(
        'Export failed. Refresh the page and try the download again.',
      )
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    const escape = (e) => {
      if (e.key === 'Escape' && !panel) {
        expand(false)
        toggle(false)
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [panel])
  useEffect(() => {
    if (reduced) return
    gsap.fromTo(
      '.copy > *',
      { opacity: 0, y: 15 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.042,
        duration: 0.44,
        ease: 'power2.out',
        overwrite: true,
      },
    )
  }, [id, full])
  const heartButton = (i) => (
    <Icon
      label={
        saved.includes(i)
          ? 'Remove ' + items[i][0] + ' from wishlist'
          : 'Save ' + items[i][0]
      }
      className={'circle ' + (saved.includes(i) ? 'liked' : '')}
      onClick={() => heart(i)}
    >
      <Heart fill={saved.includes(i) ? 'currentColor' : 'none'} />
    </Icon>
  )
  const nav = (
    <>
      <a href="#showroom" onClick={() => toggle(false)}>
        Showroom
      </a>
      <a href="#collection" onClick={() => toggle(false)}>
        Collection
      </a>
      <button
        onClick={() => {
          open('library')
          toggle(false)
        }}
      >
        My library
      </button>
    </>
  )
  const bag = (
    <button className="primary" onClick={add}>
      <ShoppingBag size={18} />
      {contains ? 'View cart' : 'Add to cart'}
    </button>
  )
  const lines = (list, mode) =>
    list.map((line, j) => (
      <div className="line" key={j}>
        <button onClick={() => show(line.id, line.color)}>
          <img src={pic(line.id)} alt={items[line.id][0]} />
        </button>
        <div className="grow">
          <strong>{items[line.id][0]}</strong>
          <small>
            <i style={{ background: line.color }} />
            {mode === 'file' ? 'GLB' : money(items[line.id][2])}
          </small>
        </div>
        {mode === 'file' ? (
          <Icon
            disabled={busy}
            className="circle"
            label="Download GLB"
            onClick={() => getFile(line)}
          >
            <Download />
          </Icon>
        ) : mode === 'cart' ? (
          <Icon
            label="Remove item"
            onClick={() => setCart(cart.filter((_, k) => j !== k))}
          >
            <Trash2 />
          </Icon>
        ) : mode === 'saved' ? (
          heartButton(line.id)
        ) : null}
      </div>
    ))
  return (
    <main id="showroom" style={{ '--accent': accent }}>
      <header>
        <div className="wrap between">
          <a className="logo" href="#showroom">
            <svg width="40" height="32" viewBox="0 0 40 32" fill="currentColor">
              <path d="M0 2h10l8 15L28 2h11L19 31h-5z" />
              <path d="M14 2h10l-5.4 8z" />
            </svg>
            VANTA
          </a>
          <nav className={menu ? 'open' : ''}>{nav}</nav>
          <div className="flex items-center gap-5">
            <Icon
              label="Wishlist"
              className="badge"
              onClick={() => open('saved')}
            >
              <Heart />
              {saved.length > 0 && <b>{saved.length}</b>}
            </Icon>
            <Icon
              label="Shopping cart"
              className="badge"
              onClick={() => open('cart')}
            >
              <ShoppingBag />
              {cart.length > 0 && <b>{cart.length}</b>}
            </Icon>
            <button
              className="login"
              aria-label={user ? 'Profile' : 'Log in'}
              onClick={() => open(user ? 'account' : 'login')}
            >
              <UserRound size={17} />
              <span>{user || 'Log in'}</span>
            </button>
            <Icon label="Menu" className="menu" onClick={() => toggle(!menu)}>
              {menu ? <X /> : <Menu />}
            </Icon>
          </div>
        </div>
      </header>
      <section className={'hero ' + (full ? 'full' : '')}>
        <div className="wrap heroGrid">
          <div className="copy" aria-live="polite">
            <div className="eyebrow">
              <span /> {category} <i /> 3D model
            </div>
            <h1>
              {name.split(' ')[0]} <em>{name.split(' ')[1]}</em>
            </h1>
            <p>{desc}</p>
            <div className="price">
              {money(price)}{' '}
              <button onClick={() => open('details')}>
                Model details <ChevronRight size={16} />
              </button>
            </div>
            <div className="flex items-center gap-3">
              {bag}
              {heartButton(id)}
            </div>
          </div>
          <div className="viewport">
            <div className="floor" />
            <Model
              id={id}
              settings={settings}
              onFallback={staticView}
              control={control}
            />
            {fallback && <img className="fallback" src={pic(id)} alt={name} />}
            <div className="viewButtons">
              <Icon
                className="circle"
                label={full ? 'Exit full view' : 'Full view'}
                onClick={() => expand(!full)}
              >
                {full ? <Minimize2 /> : <Maximize2 />}
              </Icon>
              {!fallback && (
                <>
                  <Icon
                    className="circle"
                    label="Zoom in"
                    onClick={() => scale(Math.min(1.8, zoom + 0.15))}
                  >
                    <Plus />
                  </Icon>
                  <Icon
                    className="circle"
                    label="Zoom out"
                    onClick={() => scale(Math.max(0.55, zoom - 0.15))}
                  >
                    <Minus />
                  </Icon>
                  <Icon
                    className="circle"
                    label="Reset camera"
                    onClick={() => {
                      scale(1)
                      orbit(false)
                      control.current?.reset()
                    }}
                  >
                    <RotateCcw />
                  </Icon>
                </>
              )}
            </div>
          </div>
          <div className="slider flex items-center gap-3">
            <Icon
              className="circle"
              label="Previous model"
              onClick={() => show((id + items.length - 1) % items.length)}
            >
              <ArrowLeft />
            </Icon>
            <Icon
              className="circle"
              label="Next model"
              onClick={() => show((id + 1) % items.length)}
            >
              <ArrowRight />
            </Icon>
            <strong>{String(id + 1).padStart(2, '0')}</strong>
            <div className="progress">
              <b style={{ width: ((id + 1) * 100) / items.length + '%' }} />
            </div>
            <span>{items.length}</span>
          </div>
          <div className="tools">
            {fallback ? (
              <p>Static preview · Enable WebGL 2 for live controls</p>
            ) : (
              <>
                <div className="colors">
                  {[accent, '#f9f9f7', '#e33239', '#326bff', '#353640'].map(
                    (c) => (
                      <button
                        key={c}
                        aria-label={'Colour ' + c}
                        className={color === c ? 'chosen' : ''}
                        style={{ background: c }}
                        onClick={() => paint(c)}
                      />
                    ),
                  )}
                </div>
                <button
                  className={'motion ' + (active ? 'on' : '')}
                  aria-pressed={active}
                  onClick={() => run(!active)}
                >
                  {active ? <Pause /> : <Play />}
                  {active ? 'Stop' : action}
                </button>
                <Icon
                  label="Auto rotate"
                  aria-pressed={auto}
                  className={'circle ' + (auto ? 'on' : '')}
                  onClick={() => orbit(!auto)}
                >
                  <Orbit />
                </Icon>
                <span className="hint">
                  <Move3D />
                  Drag to rotate
                </span>
              </>
            )}
          </div>
        </div>
      </section>
      <section id="collection" className="wrap">
        <div className="between catalogHead">
          <h2>
            Collection <sup>{found.length}</sup>
          </h2>
          <div className="search">
            <Search />
            <input
              placeholder="Search models"
              aria-label="Search models"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {query && (
              <Icon label="Clear search" onClick={() => search('')}>
                <X />
              </Icon>
            )}
          </div>
        </div>
        <div className="filters">
          {['All', ...Object.keys(groups)].map((t) => (
            <button
              key={t}
              aria-pressed={type === t}
              className={t === type ? 'selected' : ''}
              onClick={() => filter(t)}
            >
              {t}
            </button>
          ))}
          <select
            aria-label="Sort models"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="featured">Featured</option>
            <option value="low">Price ↑</option>
            <option value="high">Price ↓</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {found.map((i) => (
            <article key={i} style={{ '--tone': items[i][3] }}>
              <button
                className="product"
                aria-label={'View ' + items[i][0]}
                onClick={() => show(i)}
              >
                <span className="tag">GLB</span>
                <img src={pic(i)} alt="" />
                <small>{items[i][1]}</small>
                <div className="between">
                  <strong>{items[i][0]}</strong>
                  {money(items[i][2])}
                </div>
              </button>
              {heartButton(i)}
            </article>
          ))}
        </div>
        {!found.length && (
          <button
            className="empty"
            onClick={() => {
              filter('All')
              search('')
            }}
          >
            No matches. Show all models →
          </button>
        )}
      </section>
      <footer className="wrap between">
        <span className="signature">
          <svg aria-hidden="true" viewBox="0 0 40 32" fill="currentColor">
            <path d="M0 2h10l8 15L28 2h11L19 31h-5zM14 2h10l-5.4 8z" />
          </svg>
          © 2026 VANTA
        </span>
        <a href="#showroom">Back to showroom ↑</a>
      </footer>
      {notice && !panel && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      {panel && (
        <Drawer title={titles[panel]} close={() => open('')}>
          {justLoggedIn && user && ['account', 'checkout'].includes(panel) && (
            <div role="status" className="login-success">
              <Check aria-hidden="true" />
              <div>
                <strong>Login successful</strong>
                <span>Welcome, {user}!</span>
              </div>
            </div>
          )}
          {panel === 'details' && (
            <>
              <img alt={name} src={pic(id)} />
              <p>{desc}</p>
              <p>
                Static 3D mesh · GLB format · Selected paint colour included.
                The interactive showroom animations run on this site only.
              </p>
              {bag}
            </>
          )}
          {panel === 'saved' &&
            (saved.length ? (
              lines(
                saved.map((i) => ({ id: i, color: items[i][3] })),
                'saved',
              )
            ) : (
              <p>Use the heart on a model to save it here.</p>
            ))}
          {['cart', 'checkout'].includes(panel) &&
            (cart.length ? (
              <>
                {lines(cart, panel)}
                <div className="between total">
                  Total <b>{money(total)}</b>
                </div>
                <p>
                  Digital GLB models. Demo checkout, no payment or shipping.
                </p>
                {panel === 'cart' ? (
                  <button
                    className="primary"
                    onClick={() => open(user ? 'checkout' : 'continue')}
                  >
                    Checkout <ArrowRight />
                  </button>
                ) : (
                  <>
                    {!justLoggedIn && <p>Demo profile · {user}</p>}
                    <button className="primary" onClick={complete}>
                      Place demo order <Check />
                    </button>
                  </>
                )}
              </>
            ) : (
              <p>
                Your cart is empty. Choose a model and a colour to get started.
              </p>
            ))}
          {['login', 'continue'].includes(panel) && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const n = e.currentTarget.elements.nickname.value.trim()
                if (n) {
                  login(n)
                  setJustLoggedIn(true)
                  open(panel === 'continue' ? 'checkout' : 'account')
                }
              }}
            >
              <p>
                Create a demo profile on this browser. Your library and wishlist
                stay on this device and are shared by local profiles.
              </p>
              <label>
                Display name
                <input
                  required
                  name="nickname"
                  maxLength={24}
                  pattern=".*\S.*"
                  placeholder="Your name"
                  autoComplete="off"
                />
              </label>
              <button className="primary">
                Continue <ArrowRight />
              </button>
            </form>
          )}
          {panel === 'account' && (
            <>
              {!justLoggedIn && <p>Signed in locally as {user}.</p>}
              <button className="primary" onClick={() => open('library')}>
                <Box />
                My library
              </button>
              <button
                className="logout"
                onClick={() => {
                  login('')
                  open('')
                }}
              >
                Log out
              </button>
            </>
          )}
          {['success', 'library'].includes(panel) && (
            <>
              {panel === 'success' && (
                <p>
                  Your models are ready. You can download them again from My
                  library.
                </p>
              )}
              {!orders.length && (
                <p>Complete a demo checkout to add downloadable models here.</p>
              )}
              {busy && <p role="status">Preparing GLB…</p>}
              {(panel === 'success' ? orders.slice(0, 1) : orders).map((o) => (
                <section key={o.number}>
                  <p>
                    {new Date(o.number).toLocaleDateString()} · {o.buyer}
                  </p>
                  {lines(o.lines, 'file')}
                </section>
              ))}
            </>
          )}
        </Drawer>
      )}
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
