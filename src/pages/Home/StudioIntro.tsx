import { useRef } from 'react'
import type { PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const NAME = 'Hello World!'

// kata di dalam **bintang** tampil tebal dan punya efek acak huruf
const STORY =
  'I’m a **Computer **Science** **student** with a strong interest in **front-end **development** and modern web technologies. I enjoy transforming ideas into functional, responsive, and **visually** appealing websites while focusing on creating intuitive and user-friendly **experiences**.'

const ROWS = [
  { title: 'Design', text: 'Grids, type, and space', more: 'Every element has a reason' },
  { title: 'Code', text: 'React and TypeScript', more: 'Clean and reusable components' },
  { title: 'Motion', text: 'GSAP interactions', more: 'Movement that guides the eye' },
  { title: 'Access', text: 'Keyboard and contrast', more: 'Websites for everyone' },
]

const CLOSING = 'Always learning.'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// huruf teracak lalu kembali ke kata asli
function Scramble({ word }: { word: string }) {
  const tween = useRef<gsap.core.Tween | null>(null)

  const run = (event: { currentTarget: HTMLElement }) => {
    const target = event.currentTarget.querySelector<HTMLElement>('[data-scramble]')!
    if (reducedMotion()) return

    const letters = 'abcdefghijklmnopqrstuvwxyz'
    const proxy = { shown: 0 }
    tween.current?.kill()
    tween.current = gsap.to(proxy, {
      shown: word.length,
      duration: 0.8,
      ease: 'none',
      onUpdate: () => {
        target.textContent = word
          .split('')
          .map((char, i) =>
            i < proxy.shown || !/[a-z]/i.test(char)
              ? char
              : letters[Math.floor(Math.random() * letters.length)],
          )
          .join('')
      },
      onComplete: () => {
        target.textContent = word
      },
    })
  }

  return (
    <span
      data-word
      tabIndex={0}
      onPointerEnter={run}
      onFocus={run}
      className="group relative inline-block cursor-default font-bold transition-colors duration-300 hover:text-[var(--color-primary)]"
    >
      <span className="sr-only">{word}</span>
      {/* teks asli menjaga lebar, supaya kalimat tidak bergeser */}
      <span aria-hidden="true" className="invisible">{word}</span>
      <span aria-hidden="true" data-scramble className="absolute left-0 top-0 whitespace-nowrap">
        {word}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1 origin-right scale-x-0 bg-[var(--color-primary)] transition-[scale,transform] duration-500 group-hover:origin-left group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
    </span>
  )
}

function StudioIntro() {
  const sectionRef = useRef<HTMLElement | null>(null)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const q = gsap.utils.selector(sectionRef)

      // lapisan hover disembunyikan di awal
      gsap.set(q('[data-overlay]'), { yPercent: 101 })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const once = (trigger: Element) => ({ trigger, start: 'top 85%', once: true })

        gsap.from(q('[data-letter]'), {
          yPercent: 110,
          duration: 1.4,
          stagger: 0.06,
          ease: 'expo.out',
          scrollTrigger: once(q('[data-name]')[0]),
        })

        // cerita menyala kata demi kata
        gsap.fromTo(
          q('[data-word]'),
          { opacity: 0.12 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: {
              trigger: q('[data-story]')[0],
              start: 'top 85%',
              end: 'bottom 55%',
              scrub: 0.5,
            },
          },
        )

        q('[data-row]').forEach((row) => {
          gsap.from(row, {
            x: -60,
            opacity: 0,
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: once(row),
          })
        })

        gsap.to(q('[data-marquee]'), { xPercent: -50, duration: 12, ease: 'none', repeat: -1 })
      })
    },
    { scope: sectionRef },
  )

  // huruf nama meninggi mengikuti jarak kursor
  const stretch = contextSafe((event: PointerEvent<HTMLElement>) => {
    if (reducedMotion()) return
    event.currentTarget.querySelectorAll<HTMLElement>('[data-char]').forEach((char) => {
      const box = char.getBoundingClientRect()
      const distance = Math.abs(event.clientX - (box.left + box.width / 2))
      const power = Math.max(0, 1 - distance / (box.width * 2.5))

      gsap.to(char, {
        scaleY: 1 + power * 0.45,
        color: power > 0.6 ? 'var(--color-primary)' : '#111111',
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    })
  })

  const relax = contextSafe((event: PointerEvent<HTMLElement>) => {
    gsap.to(event.currentTarget.querySelectorAll('[data-char]'), {
      scaleY: 1,
      color: '#111111',
      duration: 1,
      ease: 'elastic.out(1, 0.35)',
      overwrite: 'auto',
    })
  })

  // lapisan masuk dari arah kursor datang, dan keluar ke arah kursor pergi
  const slide = contextSafe((row: HTMLElement, show: boolean, clientY?: number) => {
    const box = row.getBoundingClientRect()
    const fromTop = clientY !== undefined && clientY < box.top + box.height / 2
    const edge = fromTop ? -101 : 101
    const overlay = row.querySelector('[data-overlay]')
    const options = {
      duration: reducedMotion() ? 0 : 0.7,
      ease: 'expo.out',
      overwrite: true,
    }

    if (show) gsap.fromTo(overlay, { yPercent: edge }, { ...options, yPercent: 0 })
    else gsap.to(overlay, { ...options, yPercent: edge })
  })

  // huruf penutup berhamburan lalu kembali
  const scatter = contextSafe((event: PointerEvent<HTMLElement>) => {
    if (reducedMotion()) return
    const target = event.currentTarget
    gsap.to(target, {
      x: gsap.utils.random(-30, 30),
      y: gsap.utils.random(-60, 60),
      rotation: gsap.utils.random(-45, 45),
      color: 'var(--color-primary)',
      duration: 0.3,
      ease: 'power2.out',
      overwrite: true,
      onComplete: () => {
        gsap.to(target, {
          x: 0,
          y: 0,
          rotation: 0,
          color: '#111111',
          duration: 1.2,
          delay: 0.3,
          ease: 'elastic.out(1, 0.4)',
        })
      },
    })
  })

  return (
    <section
      id="studio-intro"
      ref={sectionRef}
      className="relative overflow-clip bg-white py-24 text-[#111] md:py-32"
    >
      <div className="container-shell flex flex-col">
        <div className="flex justify-between gap-4 border-t-4 border-[var(--color-primary)] py-3 text-xs font-bold">
          <span>01 — About Me</span>
          <span>Front-End Developer</span>
        </div>

        {/* Nama raksasa */}
        <h2
          data-name
          aria-label="Immanuel"
          onPointerMove={stretch}
          onPointerLeave={relax}
          className="flex cursor-default select-none justify-between overflow-hidden border-b border-[#111] pt-[8vw] font-display text-[clamp(3rem,14.5vw,11.5rem)] font-bold leading-[0.85] lg:pt-20"
        >
          {NAME.split('').map((letter, i) => (
            <span key={i} data-letter aria-hidden="true" className="block">
              <span data-char className="block origin-bottom">
                {letter}
              </span>
            </span>
          ))}
        </h2>

        <div className="grid grid-cols-1 gap-6 py-16 md:py-24 lg:grid-cols-12">
          <span className="text-xs font-bold lg:col-span-3">Who I am</span>
          <p
            data-story
            className="font-display text-3xl leading-[1.35] tracking-[-0.035em] md:text-5xl md:leading-[1.3] lg:col-span-9"
          >
            {STORY.split(' ').map((token, i) => (
              <span key={i}>
                {token.startsWith('**') ? (
                  <Scramble word={token.replaceAll('*', '')} />
                ) : (
                  <span
                    data-word
                    className="inline-block transition-[translate,color,transform] duration-300 hover:-translate-y-2 hover:text-[var(--color-primary)]"
                  >
                    {token}
                  </span>
                )}{' '}
              </span>
            ))}
          </p>
        </div>

        {/* Daftar: lapisan biru dengan teks berjalan saat di-hover */}
        <ul className="border-b border-[#111]">
          {ROWS.map((row, i) => (
            <li data-row key={row.title}>
              <button
                type="button"
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') slide(e.currentTarget, true, e.clientY)
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') slide(e.currentTarget, false, e.clientY)
                }}
                onFocus={(e) => slide(e.currentTarget, true)}
                onBlur={(e) => slide(e.currentTarget, false)}
                className="relative grid w-full cursor-pointer grid-cols-[2rem_1fr] items-baseline gap-4 overflow-hidden border-t border-[#111] py-6 text-left md:grid-cols-12 md:py-8"
              >
                <span className="text-xs font-bold md:col-span-1">0{i + 1}</span>
                <span className="font-display text-5xl font-bold tracking-[-0.05em] md:col-span-7 md:text-8xl">
                  {row.title}
                </span>
                <span className="col-start-2 text-sm md:col-span-4 md:col-start-auto md:text-base">
                  {row.text}
                </span>

                <span
                  data-overlay
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center overflow-hidden bg-[var(--color-primary)]"
                  style={{ color: '#fff' }}
                >
                  <span data-marquee className="flex w-max whitespace-nowrap">
                    {[0, 1].map((half) => (
                      <span key={half} className="flex shrink-0">
                        {[0, 1].map((n) => (
                          <span
                            key={n}
                            className="flex items-center gap-8 pr-8 font-display text-4xl font-bold tracking-[-0.04em] md:text-7xl"
                          >
                            {row.title}
                            <span className="h-4 w-4 bg-white" />
                            <span className="font-normal">{row.more}</span>
                            <span className="h-4 w-4 rounded-full bg-white" />
                          </span>
                        ))}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="sr-only">{row.more}</span>
              </button>
            </li>
          ))}
        </ul>

        {/* Penutup: sentuh hurufnya */}
        <p
          aria-label={CLOSING}
          className="flex cursor-default select-none flex-wrap justify-center py-20 font-display text-[clamp(2.5rem,9vw,7rem)] font-bold leading-none tracking-[-0.05em] md:py-28"
        >
          {CLOSING.split(' ').map((word, i) => (
            <span key={i} aria-hidden="true" className="mx-[0.15em] flex">
              {word.split('').map((char, c) => (
                <span key={c} onPointerEnter={scatter} className="block">
                  {char}
                </span>
              ))}
            </span>
          ))}
        </p>

        <Link
          to="/#contact"
          className="group flex items-center justify-between gap-3 border-y-4 border-[var(--color-primary)] py-6 font-display text-2xl font-bold text-[var(--color-primary)] md:text-4xl"
        >
          Let's work together
          <ArrowUpRight
            size={36}
            className="transition-[rotate,transform] duration-500 group-hover:rotate-45"
          />
        </Link>
      </div>
    </section>
  )
}

export default StudioIntro