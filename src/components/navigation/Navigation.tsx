import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

const ease = 'ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none'
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// huruf bergulir bergantian saat induk ber-class group di-hover
const Roll = ({ text }: { text: string }) => (
  <span aria-hidden="true" className="inline-flex">
    {text.split('').map((letter, i) => (
      <span key={i} className="inline-block h-[1.4em] leading-[1.4] [clip-path:inset(0_-0.15em)]">
        <span
          className={`relative block whitespace-pre transition-[translate,transform] duration-500 group-hover:-translate-y-full group-focus-visible:-translate-y-full ${ease}`}
          style={{ transitionDelay: `${i * 20}ms` }}
        >
          {letter}
          <span className="absolute left-0 top-full text-[var(--color-primary)]">{letter}</span>
        </span>
      </span>
    ))}
  </span>
)

function Navigation() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [hidden, setHidden] = useState(false)

  const headerRef = useRef<HTMLElement | null>(null)
  const navRef = useRef<HTMLElement | null>(null)
  const indicatorRef = useRef<HTMLSpanElement | null>(null)
  const progressRef = useRef<HTMLSpanElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const menuTimeline = useRef<gsap.core.Timeline | null>(null)

  const isWork = location.pathname.startsWith('/work')
  const isContact = location.pathname === '/' && location.hash === '#contact'
  const isHome = location.pathname === '/' && !isContact

  const links = [
    { label: 'Home', to: '/', active: isHome },
    { label: 'Work', to: '/work', active: isWork },
  ]

  // animasi masuk + susun timeline menu HP
  useGSAP(
    () => {
      const q = gsap.utils.selector(headerRef)
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { duration: 1.1, ease: 'expo.out' } })
          .from(q('[data-base]'), { scaleX: 0, transformOrigin: 'left center', ease: 'expo.inOut' }, 0)
          .from(q('[data-intro]'), { yPercent: -120, autoAlpha: 0, stagger: 0.07 }, 0.3)
      })

      menuTimeline.current = gsap
        .timeline({ paused: true, defaults: { ease: 'expo.out' } })
        .set(menuRef.current, { visibility: 'visible' })
        .fromTo(
          q('[data-column]'),
          { yPercent: -101 },
          { yPercent: 0, duration: 0.7, stagger: 0.05, ease: 'expo.inOut' },
          0,
        )
        .fromTo(
          q('[data-menu-rule]'),
          { scaleX: 0 },
          { scaleX: 1, transformOrigin: 'left center', duration: 0.8, stagger: 0.07, ease: 'expo.inOut' },
          0.35,
        )
        .fromTo(q('[data-menu-text]'), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.07 }, 0.55)
        .fromTo(q('[data-menu-foot]'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.8)
    },
    { scope: headerRef },
  )

  // buka: putar maju. tutup: putar balik lebih cepat
  useEffect(() => {
    const timeline = menuTimeline.current
    if (!timeline) return

    if (calm()) {
      timeline.progress(menuOpen ? 1 : 0).pause()
    } else if (menuOpen) {
      timeline.timeScale(1).play()
    } else {
      timeline.timeScale(1.6).reverse()
    }
  }, [menuOpen])

  useEffect(() => {
    setMenuOpen(false)
    setHidden(false)
  }, [location.pathname, location.hash])

  // sembunyi saat scroll ke bawah, muncul saat scroll ke atas
  useEffect(() => {
    let last = window.scrollY

    const onScroll = () => {
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight

      gsap.to(progressRef.current, {
        scaleX: max > 0 ? gsap.utils.clamp(0, 1, y / max) : 0,
        duration: calm() ? 0 : 0.4,
        ease: 'power2.out',
        overwrite: true,
      })

      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 120)
        last = y
      }
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [location.pathname])

  useEffect(() => {
    gsap.to(headerRef.current, {
      yPercent: hidden && !menuOpen ? -100 : 0,
      duration: calm() ? 0 : 0.7,
      ease: 'expo.out',
      overwrite: 'auto',
    })
  }, [hidden, menuOpen])

  // garis penunjuk meluncur ke link yang disentuh
  const point = (target: HTMLElement | null | undefined, instant = false) => {
    gsap.to(indicatorRef.current, {
      x: target?.offsetLeft ?? 0,
      width: target?.offsetWidth ?? 0,
      duration: instant || calm() ? 0 : 0.7,
      ease: 'expo.out',
      overwrite: true,
    })
  }

  const activeLink = () => navRef.current?.querySelector<HTMLElement>('[aria-current="page"]')

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return

    point(activeLink())
    // ukuran berubah saat font selesai dimuat atau layar diubah
    const observer = new ResizeObserver(() => point(activeLink(), true))
    nav.querySelectorAll('a').forEach((link) => observer.observe(link))
    return () => observer.disconnect()
  }, [location.pathname, location.hash])

  // menu HP: kunci scroll, tutup dengan Escape atau saat layar melebar
  useEffect(() => {
    if (!menuOpen) return

    const previous = document.body.style.overflow
    const desktop = window.matchMedia('(min-width: 768px)')
    const close = () => setMenuOpen(false)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    desktop.addEventListener('change', close)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', close)
    }
  }, [menuOpen])

  return (
    <header ref={headerRef} onFocus={() => setHidden(false)} className="sticky top-0 z-50 bg-white text-[#111]">
      <div className="container-shell flex h-20 items-center justify-between">
        {/* Brand */}
        <div data-intro>
          <Link
            to="/"
            aria-label="Immanuel homepage"
            onClick={() => setMenuOpen(false)}
            className="group flex items-center gap-1.5 font-display text-2xl font-bold tracking-[-0.06em]"
          >
            <Roll text="IMMANUEL" />
            <span
              aria-hidden="true"
              className={`inline-block h-2.5 w-2.5 bg-[var(--color-primary)] transition-[rotate,scale,transform] duration-500 group-hover:rotate-90 group-hover:scale-150 ${ease}`}
            />
          </Link>
        </div>

        {/* Menu desktop */}
        <nav ref={navRef} onPointerLeave={() => point(activeLink())} className="relative hidden h-full items-stretch gap-10 md:flex">
          {links.map((link, i) => (
            <Link
              key={link.label}
              to={link.to}
              aria-label={link.label}
              aria-current={link.active ? 'page' : undefined}
              onPointerEnter={(e) => point(e.currentTarget)}
              onFocus={(e) => point(e.currentTarget)}
              onBlur={() => point(activeLink())}
              className="group flex items-center text-sm font-bold"
            >
              <span data-intro className="flex items-center gap-2">
                <span aria-hidden="true" className="text-[10px] tabular-nums">
                  0{i + 1}
                </span>
                <Roll text={link.label} />
              </span>
            </Link>
          ))}
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[3px] w-0 bg-[var(--color-primary)]"
          />
        </nav>

        {/* Tombol kontak desktop */}
        <div data-intro className="hidden md:block">
          <Link
            to="/#contact"
            aria-label="Let's Talk"
            className="group relative flex overflow-hidden border border-current"
          >
            <span
              aria-hidden="true"
              className={`absolute inset-0 origin-bottom scale-y-0 bg-[var(--color-primary)] transition-[scale,transform] duration-500 group-hover:scale-y-100 group-focus-visible:scale-y-100 ${ease}`}
            />
            <span className="relative flex items-center gap-3 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.08em] transition-[color] duration-300 group-hover:text-white group-focus-visible:text-white">
              Let's Talk
              {/* panah keluar ke kanan atas, panah baru masuk dari kiri bawah */}
              <span aria-hidden="true" className="relative block h-3.5 w-3.5 overflow-hidden">
                <ArrowUpRight
                  size={14}
                  className={`absolute transition-[translate,transform] duration-500 group-hover:-translate-y-full group-hover:translate-x-full ${ease}`}
                />
                <ArrowUpRight
                  size={14}
                  className={`absolute -translate-x-full translate-y-full transition-[translate,transform] duration-500 group-hover:translate-x-0 group-hover:translate-y-0 ${ease}`}
                />
              </span>
            </span>
          </Link>
        </div>

        {/* Tombol menu HP */}
        <button
          data-intro
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="relative h-11 w-11 cursor-pointer border border-current md:hidden"
        >
          {[0, 1].map((line) => (
            <span
              key={line}
              aria-hidden="true"
              className={`absolute left-3 right-3 h-px bg-current transition-[top,rotate,transform] duration-500 ${ease} ${
                menuOpen
                  ? `top-1/2 ${line === 0 ? 'rotate-45' : '-rotate-45'}`
                  : line === 0 ? 'top-[40%]' : 'top-[60%]'
              }`}
            />
          ))}
        </button>
      </div>

      {/* Garis dasar dan progres scroll */}
      <span data-base aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-current" />
      <span
        ref={progressRef}
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-px w-full origin-left bg-[var(--color-primary)]"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Menu HP selayar penuh */}
      <div
        ref={menuRef}
        id="mobile-navigation"
        className="invisible absolute left-0 top-full h-[calc(100dvh-5rem)] w-full overflow-hidden md:hidden"
      >
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-4">
          {[0, 1, 2, 3].map((n) => (
            <span data-column key={n} className="-mr-px block bg-[var(--color-primary)]" />
          ))}
        </div>

        <nav className="container-shell relative flex h-full flex-col justify-between gap-10 overflow-y-auto py-10">
          <div className="flex flex-col">
            {[...links, { label: 'Contact', to: '/#contact', active: isContact }].map((link, i) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                aria-current={link.active ? 'page' : undefined}
                className="group block"
              >
                <span className="block overflow-hidden py-4">
                  <span data-menu-text className="block">
                    <span
                      className={`flex items-center justify-between font-display text-6xl tracking-[-0.06em] text-white transition-[translate,transform] duration-300 group-active:translate-x-3 ${
                        link.active ? 'font-bold' : 'font-normal'
                      }`}
                    >
                      <span className="flex items-baseline gap-4">
                        <span aria-hidden="true" className="text-xs font-bold tabular-nums">
                          0{i + 1}
                        </span>
                        {link.label}
                      </span>
                      <ArrowUpRight size={28} strokeWidth={1.25} aria-hidden="true" />
                    </span>
                  </span>
                </span>
                <span data-menu-rule className="block h-px bg-white/40" />
              </Link>
            ))}
          </div>

          <p data-menu-foot className="text-xs font-bold text-white">
            Immanuel — Front End Developer
          </p>
        </nav>
      </div>
    </header>
  )
}

export default Navigation