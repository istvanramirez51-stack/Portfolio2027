import { useRef } from 'react'
import { ArrowUpRight, ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// ===== GANTI DENGAN DATA KAMU =====
const NAME = 'IMMANUEL.'
const PAGES = [
  { label: 'Home', to: '/' },
  { label: 'Work', to: '/work' },
  { label: 'Contact', to: '/#contact' },
]

// bagian pertama tebal, bagian kedua normal italic
const SLOGAN = [
  { text: 'Berangkat dari Niat,', style: 'font-bold' },
  { text: 'Tumbuh Menjadi Identitas.', style: 'font-normal italic' },
]

const EASE = 'duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none'

function Footer() {
  const footerRef = useRef<HTMLElement | null>(null)
  const currentYear = new Date().getFullYear()

  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(footerRef)
      const mm = gsap.matchMedia()

      // blok warna menu disembunyikan dulu
      gsap.set(q('[data-fill]'), { yPercent: 101 })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const enter = (trigger: Element) => ({ trigger, start: 'top 90%', once: true })

        // menu: garis digambar, lalu teks naik dari balik masker
        gsap
          .timeline({ scrollTrigger: enter(q('nav')[0]) })
          .from(q('[data-line]'), {
            scaleX: 0,
            duration: 1.1,
            stagger: 0.1,
            ease: 'expo.inOut',
          })
          .from(q('[data-rise]'), { yPercent: 120, duration: 1, stagger: 0.1, ease: 'expo.out' }, 0.45)

        // info: baris teks dan slogan
        gsap
          .timeline({ scrollTrigger: enter(q('[data-info]')[0]) })
          .from(q('[data-intro]'), {
            clipPath: 'inset(0 0 100% 0)',
            y: 24,
            duration: 1,
            ease: 'power3.out',
          })
          .from(
            q('[data-word]'),
            { yPercent: 110, rotate: 8, duration: 0.9, stagger: 0.09, ease: 'expo.out' },
            0.25,
          )
          .from(q('[data-underline]'), { scaleX: 0, duration: 0.8, ease: 'expo.inOut' }, 0.8)

        // IMMANUEL: huruf berdiri dari tengah ke pinggir
        gsap.from(q('[data-letter]'), {
          yPercent: 115,
          rotate: (i: number) => (i - (NAME.length - 1) / 2) * 7,
          scaleY: 1.5,
          transformOrigin: '50% 100%',
          duration: 1.4,
          stagger: { each: 0.06, from: 'center' },
          ease: 'expo.out',
          scrollTrigger: { trigger: q('[data-name]')[0], start: 'top 98%', once: true },
        })

        // IMMANUEL: gelombang mengikuti posisi kursor / jari
        const name = q('[data-name]')[0] as HTMLElement
        const letters = q('[data-wave]') as HTMLElement[]
        const movers = letters.map((el) => ({
          el,
          y: gsap.quickTo(el, 'yPercent', { duration: 0.5, ease: 'power3.out' }),
          skew: gsap.quickTo(el, 'skewX', { duration: 0.5, ease: 'power3.out' }),
        }))

        const wave = (e: globalThis.PointerEvent) => {
          const radius = name.offsetWidth * 0.22
          movers.forEach(({ el, y, skew }) => {
            const box = el.getBoundingClientRect()
            const distance = e.clientX - (box.left + box.width / 2)
            const power = Math.max(0, 1 - Math.abs(distance) / radius) ** 2
            y(-14 * power)
            skew((distance / radius) * 18 * power)
          })
        }
        const rest = () =>
          movers.forEach(({ y, skew }) => {
            y(0)
            skew(0)
          })

        name.addEventListener('pointermove', wave)
        name.addEventListener('pointerdown', wave)
        name.addEventListener('pointerleave', rest)
        name.addEventListener('pointercancel', rest)

        return () => {
          name.removeEventListener('pointermove', wave)
          name.removeEventListener('pointerdown', wave)
          name.removeEventListener('pointerleave', rest)
          name.removeEventListener('pointercancel', rest)
        }
      })

    },
    { scope: footerRef },
  )

  // blok warna masuk dan keluar sesuai arah kursor (atas / bawah)
  const slideFill = contextSafe((el: HTMLElement, show: boolean, clientY?: number) => {
    const box = el.getBoundingClientRect()
    const side = clientY !== undefined && clientY < box.top + box.height / 2 ? -101 : 101
    const fill = el.querySelector('[data-fill]')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const to = { yPercent: show ? 0 : side, duration: reduce ? 0 : 0.5, ease: 'power3.out', overwrite: true }

    if (show) gsap.fromTo(fill, { yPercent: side }, to)
    else gsap.to(fill, to)
  })

  const scrollToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <footer
      ref={footerRef}
      className="overflow-hidden bg-[var(--color-background)] text-[var(--color-foreground)]"
    >
      <div className="container-shell flex flex-col gap-16 pt-16 md:pt-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Menu besar */}
          <nav aria-label="Footer" className="lg:col-span-7">
            <ul className="group/list">
              {PAGES.map((page, i) => (
                <li
                  key={page.label}
                  className="relative transition-opacity duration-300 group-hover/list:opacity-35 hover:!opacity-100"
                >
                  <span data-line className="absolute inset-x-0 top-0 h-px origin-left bg-[var(--color-border)]" />
                  {i === PAGES.length - 1 && (
                    <span data-line className="absolute inset-x-0 bottom-0 h-px origin-left bg-[var(--color-border)]" />
                  )}
                  <Link
                    to={page.to}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') slideFill(e.currentTarget, true, e.clientY)
                    }}
                    onPointerLeave={(e) => slideFill(e.currentTarget, false, e.clientY)}
                    onFocus={(e) => {
                      if (e.currentTarget.matches(':focus-visible')) slideFill(e.currentTarget, true)
                    }}
                    onBlur={(e) => slideFill(e.currentTarget, false)}
                    className="group relative flex items-center justify-between gap-4 overflow-hidden px-3 py-4 transition-colors duration-300 hover:text-white focus-visible:text-white"
                  >
                    <span data-fill aria-hidden="true" className="absolute inset-0 bg-[var(--color-primary)]" />

                    <span className="relative flex items-baseline gap-5">
                      <span className="font-mono text-[10px]">0{i + 1}</span>
                      <span className="block overflow-hidden">
                        <span data-rise className="block">
                          {/* teks bergulir: salinan kedua naik menggantikan yang pertama */}
                          <span className="relative block overflow-hidden pr-[0.12em] font-display text-5xl font-semibold leading-[1.15] tracking-[-0.05em] md:text-7xl">
                            <span
                              className={`block transition-[translate,transform] group-hover:-translate-y-full group-focus-visible:-translate-y-full ${EASE}`}
                            >
                              {page.label}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`absolute inset-x-0 top-full block italic transition-[translate,transform] group-hover:-translate-y-full group-focus-visible:-translate-y-full ${EASE}`}
                            >
                              {page.label}
                            </span>
                          </span>
                        </span>
                      </span>
                    </span>

                    <span className="relative block h-8 w-8 shrink-0 overflow-hidden text-[var(--color-primary)] group-hover:text-white group-focus-visible:text-white">
                      <ArrowUpRight
                        size={32}
                        strokeWidth={1.25}
                        className={`transition-[translate,transform] group-hover:-translate-y-full group-hover:translate-x-full group-focus-visible:-translate-y-full group-focus-visible:translate-x-full ${EASE}`}
                      />
                      <ArrowUpRight
                        size={32}
                        strokeWidth={1.25}
                        className={`absolute inset-0 -translate-x-full translate-y-full transition-[translate,transform] group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 ${EASE}`}
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Info dan slogan */}
          <div data-info className="flex flex-col justify-between gap-10 lg:col-span-4 lg:col-start-9">
            <p data-intro className="max-w-xs text-base leading-8 text-[var(--color-muted)]">
              Front end developer crafting thoughtful digital experiences through design,
              code, and curiosity.
            </p>

            {/* Slogan: arahkan kursor, huruf bergulir berurutan */}
            <p className="group cursor-default text-3xl leading-[1.3] tracking-[-0.03em] md:text-4xl">
              <span className="sr-only">{SLOGAN.map((part) => part.text).join(' ')}</span>
              {SLOGAN.map((part, p) => (
                <span key={part.text} aria-hidden="true" className={`block ${part.style}`}>
                  {part.text.split(' ').map((word, w, words) => {
                    // urutan huruf, untuk jeda gelombang
                    const start = SLOGAN.slice(0, p).map((x) => x.text).join(' ').length + words.slice(0, w).join(' ').length
                    return (
                      <span key={w}>
                        <span className="inline-block overflow-hidden px-[0.1em] -mx-[0.1em] align-bottom">
                          <span data-word className="inline-block">
                            {word.split('').map((char, c) => (
                              <span key={c} className="-mx-[0.08em] inline-block overflow-hidden px-[0.08em] align-bottom">
                                <span
                                  style={{ transitionDelay: `${(start + c) * 14}ms` }}
                                  className={`relative block transition-[translate,transform] group-hover:-translate-y-full group-active:-translate-y-full ${EASE}`}
                                >
                                  {char}
                                  <span className="absolute left-[0.08em] top-full -ml-[0.08em] text-[var(--color-primary)]">
                                    {char}
                                  </span>
                                </span>
                              </span>
                            ))}
                          </span>
                        </span>{' '}
                      </span>
                    )
                  })}
                </span>
              ))}
              {/* garis bawah: memanjang saat hover */}
              <span data-underline aria-hidden="true" className="mt-3 block origin-left">
                <span
                  className={`block h-0.5 w-16 bg-[var(--color-primary)] transition-[width] group-hover:w-full group-active:w-full ${EASE}`}
                />
              </span>
            </p>
          </div>
        </div>

        {/* Nama raksasa selebar layar */}
        <div
          data-name
          className="flex touch-pan-y select-none justify-center overflow-hidden pb-2 pt-[0.18em] font-display text-[clamp(3.5rem,17vw,15rem)] font-bold italic leading-none tracking-[-0.07em] text-[var(--color-primary)]"
        >
          <span className="sr-only">{NAME}</span>
          {NAME.split('').map((letter, i) => (
            <span key={i} data-letter aria-hidden="true" className="block">
              <span data-wave className="block pr-[0.04em]">
                {letter}
              </span>
            </span>
          ))}
        </div>

        <div className="flex flex-col gap-5 border-t border-[var(--color-border)] py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--color-muted)]">
            © {currentYear} Immanuel. All rights reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex cursor-pointer items-center gap-3 self-start font-mono text-[10px] uppercase tracking-[0.1em] sm:self-auto"
          >
            Back to top
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[var(--color-primary)] text-[var(--color-primary)] transition-colors duration-300 group-hover:bg-[var(--color-primary)] group-hover:text-white group-focus-visible:bg-[var(--color-primary)] group-focus-visible:text-white group-active:scale-90">
              <ArrowUp
                size={15}
                className={`transition-[translate,transform] group-hover:-translate-y-10 group-focus-visible:-translate-y-10 ${EASE}`}
              />
              <ArrowUp
                size={15}
                className={`absolute translate-y-10 transition-[translate,transform] group-hover:translate-y-0 group-focus-visible:translate-y-0 ${EASE}`}
              />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}

export default Footer