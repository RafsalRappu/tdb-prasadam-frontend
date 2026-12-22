import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { OfflineBanner } from '../components/OfflineBanner'
import { cartCount } from '../features/cart/cartSlice'
import { useAppSelector } from './hooks'

// the page you are on is bold with a gold line under it
const linkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border-b-[3px] px-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base ${
    isActive ? 'border-gold-500 font-bold text-white' : 'border-transparent font-medium text-brand-100 hover:text-white'
  }`

export function AppLayout() {
  const count = useAppSelector((state) => cartCount(state.cart.lines))
  const mainRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const shownPath = useRef(pathname)

  // A page change does not reload the page, so move the focus to the new heading.
  // Not on first load, so the first Tab still reaches "Skip to content".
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
      <header className="border-b-[6px] border-gold-500 bg-brand-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 pt-3 sm:py-2">
          <p className="py-1 text-lg font-extrabold tracking-tight sm:text-xl">TDB Prasadam Pre-order</p>
          <nav aria-label="Main" className="flex flex-wrap items-center gap-x-5">
            <NavLink to="/" end className={linkClass}>
              Prasadam
            </NavLink>
            <NavLink to="/cart" className={linkClass}>
              Cart
              {count > 0 && (
                <>
                  {' '}
                  <span className="rounded-full bg-gold-500 px-2 py-0.5 text-xs font-bold text-brand-950">{count}</span>{' '}
                  {/* read out as "Cart 3 items" */}
                  <span className="sr-only">{count === 1 ? 'item' : 'items'}</span>
                </>
              )}
            </NavLink>
            <NavLink to="/orders" className={linkClass}>
              Order list
            </NavLink>
          </nav>
        </div>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 pb-28 outline-none sm:py-10 lg:pb-10">
        <Outlet />
      </main>
    </div>
  )
}
