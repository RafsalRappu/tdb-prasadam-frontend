import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { OfflineBanner } from '../components/OfflineBanner'
import { cartCount } from '../features/cart/cartSlice'
import { useAppSelector } from './hooks'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
    isActive ? 'bg-white/20 text-white' : 'text-brand-100 hover:bg-white/10'
  }`

export function AppLayout() {
  const count = useAppSelector((state) => cartCount(state.cart.lines))
  const mainRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const shownPath = useRef(pathname)

  // A page change does not reload the page, so nothing tells a screen reader that it happened and the
  // keyboard focus would stay on the link that was used. Move it to the heading of the new page.
  // (Not when the app opens: then the first Tab must reach the "Skip to content" link.)
  useEffect(() => {
    if (shownPath.current === pathname) return
    shownPath.current = pathname
    const heading = mainRef.current?.querySelector('h1')
    if (heading) {
      heading.tabIndex = -1
      heading.classList.add('outline-none')
      heading.focus()
    } else {
      mainRef.current?.focus()
    }
  }, [pathname])

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-20 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <OfflineBanner />
      <header className="bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 text-white">
        <div className="mx-auto max-w-6xl px-4 pb-5 pt-4 sm:pb-8">
          <nav aria-label="Main" className="-mx-3 flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={linkClass}>
              Prasadam
            </NavLink>
            <NavLink to="/cart" className={linkClass}>
              Cart
              {count > 0 && (
                <>
                  {' '}
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-brand-900">{count}</span>{' '}
                  {/* the name read out is "Cart 3 items", it starts with what is shown */}
                  <span className="sr-only">{count === 1 ? 'item' : 'items'}</span>
                </>
              )}
            </NavLink>
            <NavLink to="/orders" className={linkClass}>
              Order list
            </NavLink>
          </nav>
          <p className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">TDB Prasadam Pre-order</p>
          <p className="mt-1.5 max-w-xl text-brand-100">
            Choose a temple, pay in advance and collect your prasadam at the counter on the day you pick.
          </p>
        </div>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 pb-28 outline-none sm:py-8">
        <Outlet />
      </main>
    </div>
  )
}
