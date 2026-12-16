import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Heart, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { NAV_LINKS } from '../../config/site'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { cn } from '../../utils/cn'
import { initials } from '../../utils/format'

// Broadcast masthead: LED score strip on top, solid black bar below.
// Simple, solid, real — like the top of a live match broadcast.
const primaryLinks = NAV_LINKS.filter((l) =>
  ['/', '/legends', '/players', '/matches', '/squads', '/goat'].includes(l.to)
)

function CricketBall({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#B91C1C" />
      <circle cx="20" cy="20" r="18" fill="none" stroke="#7F1D1D" strokeWidth="1.5" />
      <path
        d="M11 5.5c5 4.5 5 24.5 0 29"
        fill="none"
        stroke="#FDE68A"
        strokeWidth="1.8"
        strokeDasharray="3 2.4"
        strokeLinecap="round"
      />
      <path
        d="M29 5.5c-5 4.5-5 24.5 0 29"
        fill="none"
        stroke="#FDE68A"
        strokeWidth="1.8"
        strokeDasharray="3 2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { setCommandOpen, favorites, readingMode, setReadingMode } = useApp()
  const { user, logout } = useAuth()
  const { resolved, cycleTheme } = useTheme()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="sticky top-0 z-[var(--z-header)] bg-[#05080B] text-white">
      {/* LED score strip */}
      <div
        className={cn(
          'overflow-hidden bg-[#B91C1C] transition-all duration-300',
          scrolled ? 'max-h-0' : 'max-h-10'
        )}
      >
        <div className="mx-auto flex h-8 max-w-[var(--container)] items-center justify-between gap-4 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white sm:px-6 lg:px-8">
          <span className="truncate">Est. 1877 · 149 years of cricket</span>
          <span className="hidden shrink-0 md:block">
            Classic · IND 277/4 v SL 274/6 · Wankhede 2011
          </span>
          <span className="hidden shrink-0 sm:block">340+ players · 20 countries</span>
        </div>
      </div>

      {/* Main bar */}
      <div
        className={cn(
          'border-b border-white/10 transition-shadow duration-300',
          scrolled && 'shadow-[0_10px_40px_rgba(0,0,0,0.55)]'
        )}
      >
        <div className="mx-auto flex h-[68px] max-w-[var(--container)] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label="Cricket Legends Hub — home"
          >
            <CricketBall className="h-9 w-9 transition-transform duration-300 group-hover:rotate-[20deg]" />
            <span className="flex flex-col leading-none">
              <span className="font-display text-[17px] font-extrabold uppercase tracking-wide">
                Cricket Legends
              </span>
              <span className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.55em] text-amber-400">
                Hub
              </span>
            </span>
          </Link>

          {/* Primary nav */}
          <nav className="hidden items-stretch self-stretch lg:flex" aria-label="Primary">
            {primaryLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className="relative flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300"
              >
                {({ isActive }) => (
                  <span
                    className={cn(
                      'flex h-full items-center px-4 font-display text-[13px] font-bold uppercase tracking-[0.14em] transition-colors',
                      isActive ? 'text-amber-300' : 'text-white/70 hover:text-white'
                    )}
                  >
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-3 bottom-0 h-[3px] bg-amber-400"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open search"
              className="flex h-10 items-center gap-2 border border-white/15 px-3 text-white/80 transition hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Search className="h-4 w-4" />
              <span className="hidden text-xs font-semibold xl:block">Search</span>
              <kbd className="hidden bg-white/10 px-1.5 py-0.5 font-mono text-[10px] xl:block">⌘K</kbd>
            </button>
            <Link
              to="/favorites"
              className="relative flex h-10 w-10 items-center justify-center border border-white/15 text-white/80 transition hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              aria-label={`Favorites (${favorites.length})`}
            >
              <Heart className="h-4 w-4" />
              {favorites.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center bg-amber-400 px-1 text-[10px] font-bold text-black">
                  {favorites.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              aria-label={readingMode ? 'Exit reading mode' : 'Enter reading mode'}
              aria-pressed={readingMode}
              onClick={() => setReadingMode((v) => !v)}
              className="hidden h-10 w-10 items-center justify-center border border-white/15 text-white/80 transition hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:flex"
            >
              <BookOpen className={cn('h-4 w-4', readingMode && 'text-amber-300')} />
            </button>
            <button
              type="button"
              aria-label="Toggle theme"
              onClick={cycleTheme}
              className="flex h-10 w-10 items-center justify-center border border-white/15 text-white/80 transition hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              {resolved === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/live"
              className="hidden h-10 items-center gap-2 bg-[#DC2626] px-4 font-display text-[13px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#B91C1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 md:inline-flex"
            >
              <span className="live-dot h-2 w-2 rounded-full bg-white" />
              Live
            </Link>
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label={`Account menu for ${user.name}`}
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex h-10 items-center gap-2 border border-white/15 px-1.5 transition hover:border-amber-400/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-black">
                    {initials(user.name)}
                  </span>
                  <span className="hidden max-w-[7rem] truncate text-xs font-semibold text-white/85 sm:block">
                    {user.name}
                  </span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full z-[var(--z-modal)] mt-2 w-60 border border-white/15 bg-[#0A0F14] shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
                    <div className="border-b border-white/10 px-4 py-3">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-white/55">{user.email}</p>
                      {user.role === 'admin' && (
                        <span className="mt-1.5 inline-block bg-amber-400/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          Admin
                        </span>
                      )}
                    </div>
                    <div className="p-1.5">
                      <Link
                        to="/favorites"
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2 text-sm text-white/80 transition hover:bg-white/5 hover:text-white"
                      >
                        My favorites
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          logout()
                        }}
                        className="block w-full px-3 py-2 text-left text-sm text-red-300 transition hover:bg-red-500/10"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden h-10 items-center border border-amber-400/70 px-4 font-display text-[13px] font-bold uppercase tracking-[0.14em] text-amber-300 transition hover:bg-amber-400 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:inline-flex"
              >
                Login
              </Link>
            )}
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center border border-white/15 text-white transition hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 lg:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="border-b border-white/10 bg-[#05080B] lg:hidden" aria-label="Mobile">
          <ul className="mx-auto max-w-[var(--container)] px-4 py-3 sm:px-6">
            {NAV_LINKS.map((link, i) => (
              <li key={link.to} className="border-b border-white/5 last:border-b-0">
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-baseline gap-4 py-3 font-display text-lg font-bold uppercase tracking-wide',
                      isActive ? 'text-amber-300' : 'text-white/85'
                    )
                  }
                >
                  <span className="font-mono text-[10px] font-bold tracking-widest text-amber-400/80">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li className="flex gap-2 py-4">
              <Link
                to="/live"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 bg-[#DC2626] font-display text-sm font-bold uppercase tracking-[0.14em] text-white"
              >
                <span className="live-dot h-2 w-2 rounded-full bg-white" /> Live
              </Link>
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    logout()
                  }}
                  className="inline-flex h-11 flex-1 items-center justify-center border border-white/20 font-display text-sm font-bold uppercase tracking-[0.14em] text-red-300"
                >
                  Sign out
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-11 flex-1 items-center justify-center border border-amber-400/70 font-display text-sm font-bold uppercase tracking-[0.14em] text-amber-300"
                >
                  Login
                </Link>
              )}
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
