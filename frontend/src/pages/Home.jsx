import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Calculator,
  Crown,
  Flame,
  GitCompare,
  Globe2,
  HelpCircle,
  MapPin,
  Newspaper,
  Play,
  Radio,
  Star,
  Trophy,
  Users,
} from 'lucide-react'
import { LEGENDS, MATCHES, RECORDS } from '../data/legends'
import { api, normalizeApiMatch } from '../lib/api'
import { rankLegends } from '../utils/goat'
import { fadeUp, stagger } from '../animations/variants'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import LegendCard from '../components/legends/LegendCard'
import Seo from '../components/ui/Seo'
import Avatar from '../components/ui/Avatar'
import TiltCard from '../components/effects/TiltCard'

/**
 * Home — "Floodlit Legends" redesign.
 * Research basis (2026 award-site + sports-product patterns):
 * typography as the hero, one accent colour on a near-black canvas,
 * live score above the fold, asymmetric reactive bento for features,
 * archival/editorial index for rankings, scroll as narrative.
 */

const BASE = import.meta.env.BASE_URL || '/'

// Real match photographs (Wikimedia Commons, CC licences — credited on the page)
const PLAYER_PHOTOS = {
  'sachin-tendulkar': `${BASE}photos/sachin-avatar.jpg`,
  'virat-kohli': `${BASE}photos/kohli-avatar.jpg`,
  'jacques-kallis': `${BASE}photos/kallis-avatar.jpg`,
  'ricky-ponting': `${BASE}photos/ponting-avatar.jpg`,
  'kumar-sangakkara': `${BASE}photos/sangakkara-avatar.jpg`,
  'brian-lara': `${BASE}photos/lara-avatar.jpg`,
}
const photoOf = (legend) => PLAYER_PHOTOS[legend.id] || legend.image

const HEADLINE_TICKER = [
  '340 players · 20 countries · every era',
  'India — T20 World Champions 2024',
  'Compare head-to-head with transparent GOAT scoring',
  'Pick your dream XI and share it',
]

const buildTicker = (matches) => [
  ...matches.filter((m) => m.result).map((m) => `${m.teamA} beat ${m.teamB} — ${m.result}`),
  ...HEADLINE_TICKER,
]

const ERA_NAMES = [
  'BRADMAN',
  'SACHIN',
  'WARNE',
  'KOHLI',
  'LARA',
  'DHONI',
  'MURALITHARAN',
  'PERRY',
  'BUMRAH',
  'KALLIS',
]

/* ---------------------------------- atoms --------------------------------- */

function Eyebrow({ children }) {
  return (
    <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.32em] text-[#7EC8F2]">
      <span className="h-px w-10 bg-gradient-to-r from-[#539AC1] to-transparent" aria-hidden="true" />
      {children}
    </p>
  )
}

function SectionHead({ eyebrow, title, description, action }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-80px' }}
      variants={stagger}
      className="mb-10 flex flex-col gap-5 md:mb-14 md:flex-row md:items-end md:justify-between"
    >
      <div className="max-w-2xl">
        <motion.div variants={fadeUp}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </motion.div>
        <motion.h2
          variants={fadeUp}
          className="mt-4 font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-[var(--text-primary)] md:text-5xl"
        >
          {title}
        </motion.h2>
        {description && (
          <motion.p variants={fadeUp} className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
            {description}
          </motion.p>
        )}
      </div>
      {action && <motion.div variants={fadeUp} className="shrink-0">{action}</motion.div>}
    </motion.div>
  )
}

function Shell({ children, className = '' }) {
  return (
    <div className={`mx-auto max-w-[var(--container)] px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
  )
}

function ScoreBar({ score, delay = 0 }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden="true">
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-[#235D94] via-[#539AC1] to-amber-300"
        initial={{ width: 0 }}
        whileInView={{ width: `${Math.max(4, Math.min(100, score))}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  )
}

/* ------------------------------- live cards ------------------------------- */

function statusOf(m, index) {
  const status = String(m.status || '').toLowerCase()
  if (status === 'live' || status === 'in progress') return 'live'
  if (status === 'scheduled' || status === 'upcoming' || status === 'pending') return 'upcoming'
  if (status === 'completed' || status === 'finished' || status === 'result') return 'completed'
  return index === 0 ? 'live' : 'completed'
}

function TeamRow({ team, score, winner }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span
        className={`truncate font-display text-base font-bold ${
          winner ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
        }`}
      >
        {team}
        {winner && <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-amber-300 align-middle" />}
      </span>
      <span className="shrink-0 font-mono text-lg font-bold tabular-nums text-[var(--text-primary)]">
        {score || '—'}
      </span>
    </div>
  )
}

function LiveMatchCard({ m, index }) {
  const state = statusOf(m, index)
  const isLive = state === 'live'
  return (
    <Card
      className={`group flex h-full flex-col p-6 ${
        isLive ? 'gradient-border !bg-[#0D1B2A] shadow-[var(--shadow-glow)]' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <Badge tone={isLive ? 'gold' : state === 'upcoming' ? 'brand' : 'muted'}>
          {isLive && <span className="live-dot h-1.5 w-1.5 rounded-full bg-amber-300" />}
          {isLive ? 'LIVE NOW' : state === 'upcoming' ? 'UPCOMING' : 'COMPLETED'}
        </Badge>
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--text-muted)]">
          {m.format}
        </span>
      </div>

      <p className="mt-5 line-clamp-1 text-xs font-medium text-[var(--text-muted)]">{m.title}</p>
      <div className="mt-3 space-y-2.5">
        <TeamRow team={m.teamA} score={m.scoreA} winner={Boolean(m.result?.includes(m.teamA))} />
        <div className="h-px bg-gradient-to-r from-transparent via-[var(--border-strong)] to-transparent" />
        <TeamRow team={m.teamB} score={m.scoreB} winner={Boolean(m.result?.includes(m.teamB))} />
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
        <MapPin className="h-3.5 w-3.5 shrink-0" /> {m.venue}
      </p>
      {m.result && <p className="mt-2 text-sm font-semibold text-amber-200">{m.result}</p>}

      <Button
        as={Link}
        to="/matches"
        variant={isLive ? 'primary' : 'secondary'}
        size="sm"
        className="mt-6 w-full"
      >
        {isLive ? 'Join the match centre' : 'View details'} <ArrowRight className="h-4 w-4" />
      </Button>
    </Card>
  )
}

/* --------------------------------- bento ---------------------------------- */

function BentoTile({ to, icon: Icon, title, text, className = '', children }) {
  return (
    <motion.div variants={fadeUp} className={className}>
      <Link
        to={to}
        className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-2xl)] border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#539AC1]/60 hover:bg-[#0D1B2A] hover:shadow-[var(--shadow-glow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#539AC1]"
      >
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#235D94]/0 blur-3xl transition-all duration-500 group-hover:bg-[#235D94]/40"
          aria-hidden="true"
        />
        <div className="relative flex items-start justify-between">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#235D94]/20 text-[#7EC8F2] ring-1 ring-inset ring-[#539AC1]/30">
            <Icon className="h-5 w-5" />
          </span>
          <ArrowUpRight className="h-5 w-5 text-[var(--text-muted)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-300" />
        </div>
        <h3 className="relative mt-5 font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
          {title}
        </h3>
        <p className="relative mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{text}</p>
        {children}
      </Link>
    </motion.div>
  )
}

const STEPS = [
  { step: '01', title: 'Explore the archive', text: '340+ real players from 20 nations — Bradman to Bumrah, every era in one place.' },
  { step: '02', title: 'Compare & rank', text: 'Head-to-heads with a GOAT model that shows its working, not just its answer.' },
  { step: '03', title: 'Relive the moments', text: 'World Cups, historic matches, records and a timeline from 1877 to today.' },
  { step: '04', title: 'Build & share', text: 'Pick your dream XI, save your favourites and defend your rankings.' },
]

/* ---------------------------------- page ---------------------------------- */

export default function Home() {
  const ranked = rankLegends(LEGENDS)
  const top = ranked.slice(0, 6)
  const spotlight = ranked[0]
  const challenger = ranked[1]
  const featuredMatches = MATCHES.slice(0, 3)
  const [tickerItems, setTickerItems] = useState(() => buildTicker(MATCHES))
  const [liveMatches, setLiveMatches] = useState(featuredMatches)
  const [source, setSource] = useState('local')
  const [newsItems, setNewsItems] = useState([])


  useEffect(() => {
    let mounted = true
    api.getMatches().then(({ source: src, matches }) => {
      if (!mounted) return
      if (src === 'api') {
        const normalized = matches.map(normalizeApiMatch).filter(Boolean)
        if (normalized.length) {
          setLiveMatches(normalized)
          setSource('api')
          const items = buildTicker(normalized)
          if (items.length > HEADLINE_TICKER.length) setTickerItems(items)
        }
      }
    })
    api
      .getNews()
      .then((news) => mounted && setNewsItems(Array.isArray(news) ? news : []))
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [])

  const records = RECORDS.batting.slice(0, 3)
  const heroMatch = liveMatches[0]
  const heroState = heroMatch ? statusOf(heroMatch, 0) : 'completed'

  return (
    <div className="bg-[#020507] text-[#D9EAF6] [--bg-elevated:#0A1420] [--bg-glass:rgba(165,199,224,0.05)] [--bg-glass-strong:rgba(165,199,224,0.1)] [--border-subtle:rgba(83,154,193,0.18)] [--border-strong:rgba(165,199,224,0.32)] [--border-brand:rgba(83,154,193,0.55)] [--text-primary:#D9EAF6] [--text-secondary:#A5C7E0] [--text-muted:#9DB8CC]">
      <Seo path="/" />

      {/* Live ticker */}
      <div className="marquee-mask overflow-hidden border-b border-[var(--border-subtle)] bg-[#033051]/40 py-2.5">
        <div className="flex w-max animate-marquee">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <span
              key={i}
              className="flex shrink-0 items-center gap-2.5 whitespace-nowrap pr-10 text-xs font-medium tracking-wide text-[var(--text-secondary)]"
            >
              <span className="live-dot h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* ============================== HERO — match day ============================== */}
      <section className="relative isolate overflow-hidden bg-black text-white">
        {/* Real photograph: Eden Gardens under lights, IPL night, packed stands */}
        <motion.img
          src={`${BASE}photos/eden-gardens-night.jpg`}
          alt="A packed Eden Gardens crowd under floodlights during an IPL night match in Kolkata"
          className="absolute inset-0 h-full w-full object-cover object-[center_38%]"
          initial={{ scale: 1.09 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.6, ease: [0.16, 1, 0.3, 1] }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/5" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#020507] via-transparent to-black/35" aria-hidden="true" />
        <p className="absolute right-5 top-5 z-10 hidden font-mono text-[10px] uppercase tracking-[0.18em] text-white/55 lg:block">
          Eden Gardens, Kolkata · Photo: Indraprakashinfo · CC BY-SA 4.0
        </p>

        <Shell className="relative flex min-h-[calc(100svh-6.5rem)] flex-col justify-end pt-16">
          <div className="grid items-end gap-12 lg:grid-cols-[1fr_370px]">
            <motion.div initial="hidden" animate="show" variants={stagger}>
              <motion.p
                variants={fadeUp}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-black/55 px-4 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-white backdrop-blur-md"
              >
                <span className="live-dot h-2 w-2 rounded-full bg-red-500" />
                Match day · Eden Gardens, Kolkata
              </motion.p>
              <motion.h1
                variants={fadeUp}
                className="mt-6 font-display text-[clamp(3.1rem,8.5vw,7rem)] font-extrabold leading-[0.94] tracking-tight [text-shadow:0_4px_40px_rgba(0,0,0,0.55)]"
              >
                Legends are made
                <span className="block italic text-amber-300">under lights.</span>
              </motion.h1>
              <motion.p
                variants={fadeUp}
                className="mt-6 max-w-xl text-base leading-relaxed text-white/85 md:text-lg"
              >
                Not in a studio. In front of a roaring crowd, floodlights burning, a whole
                country holding its breath. That is where the greats became legends — this
                is where their stories, records and rivalries live on.
              </motion.p>
              <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  to="/legends"
                  className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-7 py-3.5 font-display text-base font-bold text-black shadow-[0_10px_40px_rgba(251,191,36,0.35)] transition hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                >
                  Meet the legends <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/live"
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 py-3.5 font-display text-base font-bold text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Play className="h-4 w-4" /> Match centre
                </Link>
              </motion.div>
              <motion.p
                variants={fadeUp}
                className="mt-6 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-white/65"
              >
                340+ players · 20 countries · 149 years of cricket
              </motion.p>
            </motion.div>

            {/* Match-day polaroid — real action, not a render */}
            <motion.figure
              initial={{ opacity: 0, y: 44, rotate: 5 }}
              animate={{ opacity: 1, y: 0, rotate: 2 }}
              transition={{ delay: 0.5, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="hidden bg-white p-2.5 pb-3 shadow-[0_30px_80px_rgba(0,0,0,0.6)] lg:block"
            >
              <img
                src={`${BASE}photos/kohli-crease.jpg`}
                alt="Virat Kohli running between the wickets for India against New Zealand"
                className="aspect-[4/3] w-full object-cover"
                loading="eager"
              />
              <figcaption className="flex items-center justify-between px-1 pt-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-700">
                <span>Kohli, between wickets</span>
                <span className="text-neutral-400">IND v NZ</span>
              </figcaption>
            </motion.figure>
          </div>

          {/* Broadcast scorebug */}
          {heroMatch && (
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8"
            >
              <Link
                to="/matches"
                className="group flex flex-col overflow-hidden rounded-t-2xl border border-b-0 border-white/20 bg-black/60 backdrop-blur-xl transition hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:flex-row sm:items-stretch"
                aria-label={`${heroMatch.teamA} versus ${heroMatch.teamB}, ${heroMatch.result || heroState}`}
              >
                <span className="flex items-center gap-2 bg-red-600 px-5 py-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-white">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-white" />
                  {heroState === 'live' ? 'Live' : 'Classic'}
                </span>
                <span className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 py-3.5 font-display text-lg font-bold">
                  <span>
                    {heroMatch.teamA}{' '}
                    <span className="font-mono tabular-nums text-amber-300">{heroMatch.scoreA || '—'}</span>
                  </span>
                  <span className="text-sm font-semibold text-white/50">v</span>
                  <span>
                    {heroMatch.teamB}{' '}
                    <span className="font-mono tabular-nums text-amber-300">{heroMatch.scoreB || '—'}</span>
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 items-center truncate px-5 pb-3.5 text-sm text-white/75 sm:py-3.5">
                  {heroMatch.result}
                  {heroMatch.venue ? ` · ${heroMatch.venue}` : ''}
                </span>
                <span className="hidden items-center gap-1.5 px-5 py-3.5 text-sm font-bold text-amber-300 transition-all group-hover:gap-2.5 md:inline-flex">
                  Match centre <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </motion.div>
          )}
        </Shell>
      </section>
      {/* Era names marquee */}
      <div className="overflow-hidden border-y border-[var(--border-subtle)] bg-[#0A1420]/60 py-5" aria-hidden="true">
        <div className="flex w-max animate-marquee">
          {[...ERA_NAMES, ...ERA_NAMES].map((name, i) => (
            <span
              key={i}
              className={`flex shrink-0 items-center gap-8 pr-8 font-display text-3xl font-extrabold uppercase tracking-tight md:text-4xl ${
                i % 2 === 0 ? 'text-white/[0.13]' : 'text-transparent [-webkit-text-stroke:1px_rgba(126,200,242,0.35)]'
              }`}
            >
              {name}
              <Star className="h-4 w-4 shrink-0 fill-amber-300/60 text-amber-300/60" />
            </span>
          ))}
        </div>
      </div>

      {/* ============================ THE GROUNDS ============================ */}
      <section className="py-16 md:py-20">
        <Shell>
          <SectionHead
            eyebrow="The grounds"
            title="Stadiums that raised legends"
            description="Every legend has a home crowd. These are the cauldrons, rooftops and mountain bowls where cricket turned into folklore."
          />
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
            className="grid gap-5 md:grid-cols-3"
          >
            {[
              {
                img: 'photos/dharamshala.jpg',
                alt: 'HPCA Stadium in Dharamshala with snow-capped Himalayan peaks behind the pavilion',
                place: 'Dharamshala, India',
                line: 'Cricket in the shadow of the Himalayas',
                to: '/countries',
              },
              {
                img: 'photos/eden-gardens-day.jpg',
                alt: 'Eden Gardens in Kolkata during a daytime match, floodlight towers over packed stands',
                place: 'Eden Gardens, Kolkata',
                line: 'The original cauldron — 66,000 voices',
                to: '/matches',
              },
              {
                img: 'photos/mcg-night.jpg',
                alt: 'The Melbourne Cricket Ground glowing under floodlights at night, seen from above',
                place: 'MCG, Melbourne',
                line: 'A hundred thousand seats, one roar',
                to: '/world-cups',
              },
            ].map((g) => (
              <motion.div key={g.place} variants={fadeUp}>
                <Link
                  to={g.to}
                  className="group relative block h-80 overflow-hidden rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <img
                    src={`${BASE}${g.img}`}
                    alt={g.alt}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" aria-hidden="true" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-amber-300">
                      {g.place}
                    </p>
                    <p className="mt-2 font-display text-2xl font-bold leading-tight">{g.line}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 transition-all group-hover:gap-2.5">
                      Explore <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </Shell>
      </section>

      {/* ============================== BENTO ============================== */}
      <section className="py-16 md:py-20">
        <Shell>
          <SectionHead
            eyebrow="The pavilion"
            title={
              <>
                Everything a fan needs.
                <span className="text-brand-gradient block">Nothing they don’t.</span>
              </>
            }
            description="Seven tools, one obsession. Rank the greats, settle the debate, build the XI — every number on this page can be checked."
          />

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <BentoTile
              to="/goat"
              icon={Calculator}
              title="GOAT Calculator"
              text="A transparent, weighted excellence model — runs, average, wickets, longevity, peak and impact, broken down in the open."
              className="sm:col-span-2 lg:row-span-2"
            >
              <div className="relative mt-7 space-y-4">
                {top.slice(0, 5).map((legend, i) => (
                  <div key={legend.id}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                      <span className="truncate font-semibold text-[var(--text-primary)]">
                        <span className="mr-2 font-mono text-xs text-[#539AC1]">0{i + 1}</span>
                        {legend.name}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-amber-200">{legend._goat}</span>
                    </div>
                    <ScoreBar score={legend._goat} delay={i * 0.08} />
                  </div>
                ))}
              </div>
            </BentoTile>

            <BentoTile
              to="/live"
              icon={Radio}
              title="Live Match Centre"
              text="Streaming scores and results from the live API, with a curated archive when the feed rests."
              className="sm:col-span-2"
            >
              {heroMatch && (
                <p className="relative mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[var(--border-subtle)] bg-black/25 px-4 py-3 font-mono text-sm font-bold tabular-nums text-[var(--text-primary)]">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-amber-300" />
                  {heroMatch.teamA} {heroMatch.scoreA || '—'}
                  <span className="font-sans text-xs font-semibold text-[var(--text-muted)]">vs</span>
                  {heroMatch.teamB} {heroMatch.scoreB || '—'}
                </p>
              )}
            </BentoTile>

            <BentoTile
              to="/compare"
              icon={GitCompare}
              title="Head-to-Head"
              text="Any two legends, side by side — metrics, charts and one verdict."
            >
              <div className="relative mt-6 flex items-center gap-3">
                <Avatar name={spotlight.name} src={photoOf(spotlight)} size="sm" />
                <span className="font-display text-sm font-extrabold italic text-amber-300">VS</span>
                <Avatar name={challenger.name} src={photoOf(challenger)} size="sm" />
              </div>
            </BentoTile>

            <BentoTile
              to="/dream-team"
              icon={Users}
              title="Dream XI Builder"
              text="Pick your eleven across eras, save it and share the lineup."
            >
              <div className="relative mt-6 flex gap-1.5" aria-hidden="true">
                {Array.from({ length: 11 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2.5 w-2.5 rounded-full ${i === 0 ? 'bg-amber-300' : 'bg-[#539AC1]/50'}`}
                  />
                ))}
              </div>
            </BentoTile>

            <BentoTile
              to="/quiz"
              icon={HelpCircle}
              title="The Quiz"
              text="Era-spanning trivia that gets harder the longer you survive."
            >
              <p className="relative mt-6 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--text-muted)]">
                10 questions · Every era · Best score saved
              </p>
            </BentoTile>
            <BentoTile
              to="/world-cups"
              icon={Globe2}
              title="World Cup History"
              text="Every ODI and T20 World Cup — finals, venues, heroes."
            >
              <p className="relative mt-6 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--text-muted)]">
                13 ODI editions · 9 T20 editions
              </p>
            </BentoTile>
            <BentoTile
              to="/rankings"
              icon={BarChart3}
              title="ICC Rankings"
              text="Top-five batting, bowling and all-rounder tables, all formats."
              className="sm:col-span-2 lg:col-span-2"
            >
              <div className="relative mt-6 flex gap-2" aria-hidden="true">
                {['TEST', 'ODI', 'T20'].map((f) => (
                  <span key={f} className="rounded-full border border-[#539AC1]/40 bg-[#235D94]/15 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-[#7EC8F2]">
                    {f}
                  </span>
                ))}
              </div>
            </BentoTile>
          </motion.div>
        </Shell>
      </section>

      {/* ============================ HOW IT WORKS ============================ */}
      <section className="border-y border-[var(--border-subtle)] bg-[#0A1420]/60 py-20 md:py-24">
        <Shell>
          <SectionHead
            eyebrow="Four innings"
            title="From first ball to hall of fame"
            description="No manuals, no sign-up wall. If you can watch cricket, you already know how to use this."
          />
          <motion.ol
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
            className="grid gap-px overflow-hidden rounded-[var(--radius-2xl)] border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-2 lg:grid-cols-4"
          >
            {STEPS.map((s) => (
              <motion.li key={s.step} variants={fadeUp} className="group bg-[#0A1420] p-7 transition-colors hover:bg-[#0D1B2A]">
                <span className="font-display text-5xl font-extrabold tracking-tight text-transparent transition-all [-webkit-text-stroke:1.5px_rgba(83,154,193,0.55)] group-hover:[-webkit-text-stroke:1.5px_rgba(252,211,77,0.8)]">
                  {s.step}
                </span>
                <h3 className="mt-5 font-display text-lg font-bold text-[var(--text-primary)]">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{s.text}</p>
              </motion.li>
            ))}
          </motion.ol>
        </Shell>
      </section>

      {/* ============================== MATCHES ============================== */}
      <section id="matches" className="py-16 md:py-20">
        <Shell>
          <SectionHead
            eyebrow={source === 'api' ? 'Live today' : 'From the archive'}
            title={source === 'api' ? 'Live cricket, right now' : 'Matches that made history'}
            description={
              source === 'api'
                ? 'Streaming from the live API — drop into the action or check what is scheduled next.'
                : 'From Eden Gardens to Lord’s — the encounters every fan should know by heart.'
            }
            action={
              <Button as={Link} to="/matches" variant="secondary">
                All matches <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />
          <div className="mb-6">
            <Badge tone={source === 'api' ? 'brand' : 'muted'}>
              <span className={`h-1.5 w-1.5 rounded-full ${source === 'api' ? 'live-dot bg-amber-300' : 'bg-[var(--text-muted)]'}`} />
              {source === 'api' ? 'Live API data' : 'Offline archive'}
            </Badge>
          </div>
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
            className="grid gap-5 md:grid-cols-3"
          >
            {liveMatches.slice(0, 3).map((m, i) => (
              <motion.div key={m.id || i} variants={fadeUp} className="h-full">
                <LiveMatchCard m={m} index={i} />
              </motion.div>
            ))}
          </motion.div>
        </Shell>
      </section>

      {/* ============================ GOAT INDEX ============================ */}
      <section className="border-y border-[var(--border-subtle)] bg-[#0A1420]/60 py-16 md:py-20">
        <Shell>
          <SectionHead
            eyebrow="Hall of Fame"
            title="The GOAT index"
            description="Ranked by a model you can audit — every weight published, every score explainable. Disagree? That is the point."
            action={
              <Button as={Link} to="/hall-of-fame" variant="secondary">
                Full rankings <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />

          <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
            {/* #1 feature */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              <TiltCard maxTilt={5} className="h-full">
                <div className="gradient-border relative flex h-full flex-col overflow-hidden rounded-[1.75rem] p-8">
                  <span
                    className="pointer-events-none absolute -right-3 -top-8 select-none font-display text-[10rem] font-extrabold leading-none text-white/[0.04]"
                    aria-hidden="true"
                  >
                    1
                  </span>
                  <img
                    src={`${BASE}photos/sachin-walk.jpg`}
                    alt="Sachin Tendulkar walking out to bat in Test whites"
                    className="relative mb-6 h-80 w-full rounded-2xl object-cover object-top"
                    loading="lazy"
                  />
                  <Badge tone="gold" className="relative self-start">
                    <Crown className="h-3.5 w-3.5" /> Hall of Fame #1
                  </Badge>
                  <div className="relative mt-8">
                    <div>
                      <h3 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
                        {spotlight.name}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--text-muted)]">
                        {spotlight.country} · {spotlight.role} · {spotlight.era}
                      </p>
                      <p className="mt-3 font-display text-5xl font-extrabold tabular-nums text-[#7EC8F2]">
                        {spotlight._goat}
                        <span className="ml-2 align-middle font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--text-muted)]">
                          GOAT score
                        </span>
                      </p>
                    </div>
                  </div>
                  {spotlight.bio && (
                    <p className="relative mt-6 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {spotlight.bio}
                    </p>
                  )}
                  <Button as={Link} to={`/legends/${spotlight.id}`} className="relative mt-8 w-full" size="lg">
                    Read the full story <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </TiltCard>
            </motion.div>

            {/* Editorial ranked rows #2–#6 */}
            <motion.ol
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              variants={stagger}
              className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[1.75rem] border border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-xl"
            >
              {ranked.slice(1, 6).map((legend, i) => (
                <motion.li key={legend.id} variants={fadeUp}>
                  <Link
                    to={`/legends/${legend.id}`}
                    className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[#0D1B2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#539AC1] sm:gap-5 sm:px-7 sm:py-5"
                  >
                    <span className="w-10 shrink-0 font-display text-2xl font-extrabold tabular-nums text-transparent [-webkit-text-stroke:1.2px_rgba(126,200,242,0.65)]">
                      {String(i + 2).padStart(2, '0')}
                    </span>
                    <Avatar name={legend.name} src={photoOf(legend)} size="md" className="shrink-0 transition-transform duration-300 group-hover:scale-105" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-lg font-bold text-[var(--text-primary)] transition-colors group-hover:text-[#7EC8F2]">
                        {legend.name}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[var(--text-muted)]">
                        {legend.country} · {legend.role} · {legend.era}
                      </span>
                      <span className="mt-2.5 block max-w-xs">
                        <ScoreBar score={legend._goat} delay={i * 0.07} />
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-display text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                        {legend._goat}
                      </span>
                      <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                        GOAT
                      </span>
                    </span>
                    <ArrowUpRight className="hidden h-5 w-5 shrink-0 text-[var(--text-muted)] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-300 sm:block" />
                  </Link>
                </motion.li>
              ))}
            </motion.ol>
          </div>
        </Shell>
      </section>

      {/* =========================== FEATURED LEGENDS =========================== */}
      <section className="py-16 md:py-20">
        <Shell>
          <SectionHead
            eyebrow="Featured icons"
            title="Legends of the game"
            description="The players who bent eras around themselves — profiles, stats and the innings that defined them."
            action={
              <Button as={Link} to="/legends" variant="secondary">
                View all legends <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {top.map((legend, i) => (
              <TiltCard key={legend.id} maxTilt={6} className="h-full">
                <LegendCard legend={{ ...legend, goatScore: legend._goat, image: photoOf(legend) }} index={i} />
              </TiltCard>
            ))}
          </motion.div>
        </Shell>
      </section>

      {/* ================================ RECORDS ================================ */}
      <section className="border-y border-[var(--border-subtle)] bg-[#0A1420]/60 py-16 md:py-20">
        <Shell>
          <SectionHead
            eyebrow="From the records"
            title="Numbers that refuse to fall"
            description="Records are the language of cricket. These still stand tallest — some for over a century."
            action={
              <Button as={Link} to="/records" variant="secondary">
                All records <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
            className="grid gap-5 md:grid-cols-3"
          >
            {records.map((r) => (
              <motion.div key={r.label} variants={fadeUp}>
                <Card className="group relative h-full overflow-hidden p-7">
                  <Trophy
                    className="absolute -right-4 -top-4 h-24 w-24 text-[#539AC1]/10 transition-all duration-500 group-hover:rotate-6 group-hover:text-amber-300/15"
                    aria-hidden="true"
                  />
                  <p className="relative font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[var(--text-muted)]">
                    {r.label}
                  </p>
                  <p className="relative mt-4 font-display text-5xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)] md:text-6xl">
                    {r.value}
                  </p>
                  <p className="relative mt-3 flex items-center gap-2 text-sm font-semibold text-[#7EC8F2]">
                    <Flame className="h-4 w-4 text-amber-300" />
                    {r.player} · {r.country}
                  </p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </Shell>
      </section>

      {/* ================================ NEWSROOM ================================ */}
      {newsItems.length > 0 && (
        <section className="py-16 md:py-20">
          <Shell>
            <SectionHead
              eyebrow="Newsroom"
              title="Latest headlines"
              description="Fresh stories from the Cricket Legends Hub news desk."
              action={
                <Button as={Link} to="/news" variant="secondary">
                  All news <ArrowRight className="h-4 w-4" />
                </Button>
              }
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {newsItems.slice(0, 4).map((n) => (
                <Link
                  key={n._id}
                  to="/news"
                  className="group flex flex-col rounded-[var(--radius-2xl)] border border-[var(--border-subtle)] bg-[var(--bg-glass)] p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#539AC1]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#539AC1]"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#235D94]/20 text-[#A5C7E0]">
                      <Newspaper className="h-4 w-4" />
                    </span>
                    <Badge tone="muted">{n.category}</Badge>
                  </div>
                  <h3 className="mt-4 line-clamp-2 font-display text-base font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[#7EC8F2]">
                    {n.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {n.excerpt}
                  </p>
                  <p className="mt-5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                    {new Date(n.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </Link>
              ))}
            </div>
          </Shell>
        </section>
      )}

      {/* ================================= CTA ================================= */}
      <section className="px-4 pb-24 pt-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="gradient-border relative mx-auto max-w-[var(--container)] overflow-hidden rounded-[2rem] px-6 py-16 text-center md:py-24"
        >
          <img
            src={`${BASE}photos/mcg-night.jpg`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" aria-hidden="true" />
          <div className="relative">
            <Eyebrow>
              <span className="mx-auto">Your innings starts now</span>
            </Eyebrow>
            <h2 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-[var(--text-primary)] md:text-6xl">
              Ready to argue about <span className="text-brand-gradient">greatness</span>?
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
              Explore the legends, run the numbers, pick your XI — then come back and defend
              your GOAT like it matters. Because it does.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Button as={Link} to="/legends" size="lg">
                Start exploring <ArrowRight className="h-4 w-4" />
              </Button>
              <Button as={Link} to="/quiz" variant="gold" size="lg">
                Take the quiz
              </Button>
            </div>
            <p className="mx-auto mt-10 max-w-2xl text-[11px] leading-relaxed text-white/45">
              Real match photography via Wikimedia Commons — Eden Gardens: Indraprakashinfo
              (CC BY-SA 4.0) &amp; Partha Bhaumik (CC BY-SA 2.0) · Kohli: lensbug.chandru
              (CC BY 2.0) · Tendulkar: Pulkit Sinha (CC BY-SA 2.0) · Dharamshala:
              TheSereneRebel (CC BY-SA 4.0) · MCG: David Chau (CC BY 2.0) · Kallis:
              Kolkata Knight Riders (CC BY 3.0) · Sangakkara: Amal316 (CC BY-SA 4.0) ·
              Lara: Ukexpat (CC BY-SA 3.0) · Ponting: YellowMonkey/Blnguyen (CC BY-SA 4.0).
            </p>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
