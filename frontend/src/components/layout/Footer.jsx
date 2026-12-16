import { Link } from 'react-router-dom'
import { ArrowRight, Github, Mail } from 'lucide-react'
import { NAV_LINKS, SITE } from '../../config/site'

const BASE = import.meta.env.BASE_URL || '/'

const COLUMNS = [
  {
    title: 'The Pavilion',
    links: ['/legends', '/players', '/hall-of-fame', '/goat', '/compare', '/dream-team'],
  },
  {
    title: 'Match Centre',
    links: ['/live', '/matches', '/squads', '/world-cups', '/rankings', '/news'],
  },
  {
    title: 'The Archive',
    links: ['/records', '/timeline', '/countries', '/quiz', '/favorites'],
  },
]

const byPath = Object.fromEntries(NAV_LINKS.map((l) => [l.to, l.label]))
byPath['/favorites'] = 'Favorites'

function CricketBall({ className = 'h-10 w-10' }) {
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

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto bg-[#04070A] text-white">
      {/* Closing band — the stadium at night, one last look */}
      <section className="relative overflow-hidden">
        <img
          src={`${BASE}photos/dharamshala.jpg`}
          alt="HPCA Stadium in Dharamshala with snow-capped Himalayan peaks behind the pavilion"
          className="absolute inset-0 h-full w-full object-cover object-center"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#04070A] via-transparent to-black/30" aria-hidden="true" />
        <div className="relative mx-auto max-w-[var(--container)] px-4 py-20 sm:px-6 md:py-24 lg:px-8">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-amber-300">
            HPCA Stadium, Dharamshala · In the shadow of the Himalayas
          </p>
          <h2 className="mt-4 max-w-2xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight md:text-6xl">
            Legends are made <span className="italic text-amber-300">under lights.</span>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
            Their stories, records and rivalries — kept the way the game deserves.
            Pick a legend and start where the roar began.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/legends"
              className="inline-flex items-center gap-2 bg-amber-400 px-6 py-3 font-display text-sm font-bold uppercase tracking-[0.12em] text-black transition hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              Meet the legends <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/live"
              className="inline-flex items-center gap-2 border border-white/40 bg-black/30 px-6 py-3 font-display text-sm font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition hover:bg-black/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span className="live-dot h-2 w-2 rounded-full bg-red-500" /> Match centre
            </Link>
          </div>
        </div>
      </section>

      {/* Scoreboard columns */}
      <div className="mx-auto max-w-[var(--container)] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <CricketBall />
              <span className="flex flex-col leading-none">
                <span className="font-display text-lg font-extrabold uppercase tracking-wide">
                  Cricket Legends
                </span>
                <span className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.55em] text-amber-400">
                  Hub
                </span>
              </span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              {SITE.description}
            </p>
            <p className="mt-5 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-white/45">
              340+ players · 20 countries · Since 1877
            </p>
            <div className="mt-6 flex gap-2">
              <a
                href={SITE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center border border-white/15 text-white/75 transition hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                aria-label="GitHub repository"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${SITE.author.email}`}
                className="flex h-10 w-10 items-center justify-center border border-white/15 text-white/75 transition hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                aria-label="Email author"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-amber-400">
                {col.title}
              </h3>
              <ul className="mt-5 space-y-2.5">
                {col.links.map((to) => (
                  <li key={to}>
                    <Link
                      to={to}
                      className="text-sm font-medium text-white/70 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                    >
                      {byPath[to] || to}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Project row */}
        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/10 pt-7 text-sm">
          <Link to="/about" className="font-semibold text-white/80 transition hover:text-amber-300">
            About the project
          </Link>
          <a
            href={SITE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white/80 transition hover:text-amber-300"
          >
            Source code
          </a>
          <span className="text-white/50">{SITE.author.email}</span>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE.name}. Built by {SITE.author.name}.
          </p>
          <p>Real match photography via Wikimedia Commons, CC licences.</p>
        </div>
      </div>

      {/* Giant wordmark, clipped at the boundary rope */}
      <div className="overflow-hidden" aria-hidden="true">
        <p className="-mb-[0.23em] select-none text-center font-display text-[17.5vw] font-extrabold uppercase leading-none tracking-tight text-white/[0.05]">
          Legends
        </p>
      </div>
    </footer>
  )
}
