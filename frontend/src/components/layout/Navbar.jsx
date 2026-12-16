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

// One floating Liquid Glass bar — Apple-style water glass: translucent,
// blurred, saturated, with a specular top edge. Glass lives only in this
// floating control layer, never on content.
const primaryLinks = NAV_LINKS.filter((l) =>
  ['/', '/legends', '/players', '/matches', '/squads', '/goat'].includes(l.to)
)

const glassButton =
  'flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md transition hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300'

function CricketBall({ className = 'h-8 w-8' }) {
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
    <header className="sticky top-0 z-[var(--z-header)] px-3 pt-3 text-white sm:px-4">
      <div
        className={cn(
          'relative mx-auto max-w-[var(--container)] rounded-full border backdrop-blur-2xl backdrop-saturate-150 transition-all duration-300',
          scrolled
            ? 'border-white/20 bg-[#0A0F14]/60 shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)]'
            : 'border-white/25 bg-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.30),inset_0_1px_0_rgba(255,255,255,0.28)]'
        )}
      >
        {/* Specular sheen along the top edge of the glass */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/[0.14] via-white/[0.03] to-transparent"
          aria-hidden="true"
        />
        <div className="relative flex h-14 items-center justify-between gap-3 px-3 sm:px-4">
          {/* Brand */}
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label="Cricket Legends Hub — home"
          >
            <CricketBall className="h-8 w-8 transition-transform duration-300 group-hover:rotate-[20deg]" />
            <span className="flex flex-col leading-none">
              <span className="font-display text-[15px] font-extrabold tracking-tight">
                Cricket Legends
              </span>
              <span className="mt-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.5em] text-amber-300">
                Hub
              </span>
            </span>
          </Link>

          {/* Primary nav — glass pills */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {primaryLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className="relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                {({ isActive }) => (
                  <span
                    className={cn(
                      'relative block whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors',
                      isActive
                        ? 'text-white'
                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-glass-pill"
                        className="absolute inset-0 rounded-full border border-white/25 bg-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative">{link.label}</span>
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
              className={glassButton}
            >
              <Search className="h-4 w-4" />
            </button>
            <Link
              to="/favorites"
              className={cn(glassButton, 'relative')}
              aria-label={`Favorites (${favorites.length})`}
            >
              <Heart className="h-4 w-4" />
              {favorites.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-black">
                  {favorites.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              aria-label={readingMode ? 'Exit reading mode' : 'Enter reading mode'}
              aria-pressed={readingMode}
              onClick={() => setReadingMode((v) => !v)}
              className={cn(glassButton, 'hidden sm:flex')}
            >
              <BookOpen className={cn('h-4 w-4', readingMode && 'text-amber-300')} />
            </button>
            <button
              type="button"
              aria-label="Toggle theme"
              onClick={cycleTheme}
              className={glassButton}
            >
              {resolved === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/live"
              className="hidden h-9 items-center gap-2 rounded-full border border-red-300/40 bg-red-500/75 px-4 text-[13px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-md transition hover:bg-red-500/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 md:inline-flex"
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
                  className="flex h-9 items-center gap-2 rounded-full border border-white/25 bg-white/10 py-1 pl-1 pr-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-black">
                    {initials(user.name)}
                  </span>
                  <span className="hidden max-w-[7rem] truncate text-xs font-semibold text-white/90 sm:block">
                    {user.name}
                  </span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full z-[var(--z-modal)] mt-3 w-60 overflow-hidden rounded-3xl border border-white/20 bg-[#0A0F14]/85 shadow-[0_20px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl backdrop-saturate-150">
                    <div className="border-b border-white/10 px-4 py-3">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-white/55">{user.email}</p>
                      {user.role === 'admin' && (
                        <span className="mt-1.5 inline-block rounded-full bg-amber-400/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          Admin
                        </span>
                      )}
                    </div>
                    <div className="p-1.5">
                      <Link
                        to="/favorites"
                        onClick={() => setMenuOpen(false)}
                        className="block rounded-2xl px-3 py-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
                      >
                        My favorites
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          logout()
                        }}
                        className="block w-full rounded-2xl px-3 py-2 text-left text-sm text-red-300 transition hover:bg-red-500/10"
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
                className="hidden h-9 items-center rounded-full border border-white/25 bg-white/10 px-4 text-[13px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:inline-flex"
              >
                Login
              </Link>
            )}
            <button
              type="button"
              className={cn(glassButton, 'lg:hidden')}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu — glass sheet */}
      {open && (
        <nav
          className="mx-auto mt-2 max-w-[var(--container)] overflow-hidden rounded-[2rem] border border-white/20 bg-[#0A0F14]/80 shadow-[0_20px_60px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl backdrop-saturate-150 lg:hidden"
          aria-label="Mobile"
        >
          <ul className="px-3 py-3">
            {NAV_LINKS.map((link, i) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-baseline gap-4 rounded-full px-4 py-2.5 font-display text-base font-bold',
                      isActive ? 'bg-white/[0.14] text-white' : 'text-white/80 hover:bg-white/10'
                    )
                  }
                >
                  <span className="font-mono text-[10px] font-bold tracking-widest text-amber-300/90">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li className="flex gap-2 px-1 pb-1 pt-3">
              <Link
                to="/live"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-red-300/40 bg-red-500/75 font-display text-sm font-bold text-white backdrop-blur-md"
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
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-white/25 bg-white/10 font-display text-sm font-bold text-red-300 backdrop-blur-md"
                >
                  Sign out
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-white/25 bg-white/10 font-display text-sm font-bold text-white backdrop-blur-md"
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
