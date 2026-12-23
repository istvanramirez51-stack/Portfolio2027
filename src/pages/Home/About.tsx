import { useRef, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import freelanceGif from '../../assets/images/freelance.gif'
import gamingGif from '../../assets/images/gaming.gif'
import catGif from '../../assets/images/cat.gif'
import gowGif from '../../assets/images/gow.gif'
import ironmanGif from '../../assets/images/ironman.gif'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// ===== GANTI DENGAN DATA KAMU =====
const SINCE = '2023'

// taruh file di folder public/about/
const MEDIA = {
  freelance: freelanceGif,
  hero: ironmanGif,
  dog: catGif,
  gaming: gamingGif,
  movies: gowGif,
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// kata yang memunculkan gambar atau video saat di-hover
function MediaWord({ children, src }: { children: ReactNode; src: string }) {
  const ref = useRef<HTMLButtonElement | null>(null)
  const [failed, setFailed] = useState(false)
  const isVideo = /\.(mp4|webm)$/i.test(src)

  const toggle = (show: boolean) => {
    const el = ref.current
    if (!el) return
    const options = {
      duration: reducedMotion() ? 0 : show ? 1 : 0.8,
      ease: 'expo.out',
      overwrite: 'auto' as const,
    }
    const video = el.querySelector('video')

    if (video) {
      if (show) video.play().catch(() => {})
      else video.pause()
    }

    gsap.set(el, { zIndex: show ? 20 : 1 })

    // geser media supaya tidak terpotong di tepi layar
    const picture = el.querySelector<HTMLElement>('[data-picture]')
    if (show && picture) {
      const box = el.getBoundingClientRect()
      const center = box.left + box.width / 2
      const half = picture.offsetWidth / 2
      const shift =
        Math.max(0, 16 + half - center) -
        Math.max(0, center + half - (document.documentElement.clientWidth - 16))
      gsap.set(picture, { x: shift })
    }
    gsap.to(el.querySelector('[data-picture]'), { ...options, autoAlpha: show ? 1 : 0 })
    gsap.to(el.querySelector('[data-cover]'), { ...options, scaleY: show ? 0 : 1 })
    gsap.to(el.querySelector('[data-label]'), {
      ...options,
      filter: show ? 'blur(6px)' : 'blur(0px)',
    })
  }

  // media mengikuti mouse dan sedikit miring
  const follow = (event: PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion() || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5

    gsap.to(event.currentTarget.querySelector('[data-mover]'), {
      xPercent: x * 100,
      yPercent: y * -20,
      rotation: x * 20,
      duration: 0.9,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }

  return (
    <button
      ref={ref}
      type="button"
      onPointerEnter={() => toggle(true)}
      onPointerLeave={() => toggle(false)}
      onPointerMove={follow}
      onFocus={() => toggle(true)}
      onBlur={() => toggle(false)}
      className="relative inline-block cursor-pointer"
    >
      {/* style langsung, supaya tidak tertimpa CSS global */}
      <span data-label className="inline-block" style={{ fontWeight: 700 }}>
        {children}
      </span>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 block w-[min(18rem,60vw)] -translate-x-1/2 -translate-y-1/2"
      >
        <span data-mover className="block">
          <span
            data-picture
            className="invisible relative block aspect-[4/3] overflow-hidden bg-[var(--color-blue-light)] opacity-0"
          >
            {failed ? (
              <span className="flex h-full items-center justify-center p-4 text-center font-mono text-xs">
                {src}
              </span>
            ) : isVideo ? (
              <video
                src={src}
                muted
                loop
                playsInline
                preload="metadata"
                onError={() => setFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={src}
                alt=""
                onError={() => setFailed(true)}
                className="h-full w-full object-cover"
              />
            )}
            <span data-cover className="absolute inset-0 block origin-top bg-white" />
          </span>
        </span>
      </span>
    </button>
  )
}

function About() {
  const sectionRef = useRef<HTMLElement | null>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(sectionRef)

        // tiap blok teks naik sambil miring
        q('[data-skew]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: '1em', skewY: 3, autoAlpha: 0 },
            {
              y: 0,
              skewY: 0,
              autoAlpha: 1,
              duration: 1.25,
              delay: 0.2,
              ease: 'expo.out',
              scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            },
          )
        })
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-clip border-t border-[var(--color-border)] bg-white py-28 md:py-40"
    >
      <div className="container-shell">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Judul menempel di kiri */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <h2
                data-skew
                className="max-w-xs font-display text-4xl font-normal leading-[1.05] tracking-[-0.04em] md:text-6xl"
              >
                A little about me.
              </h2>
              <span className="mt-8 block h-px w-16 bg-[var(--color-primary)]" />
            </div>
          </div>

          {/* Cerita di kanan */}
          <div className="font-display font-normal lg:col-span-8">
            <p data-skew className="text-3xl leading-[1.5] tracking-[-0.025em] md:text-5xl md:leading-[1.4]">
              I’m a student and a{' '}
            <MediaWord src={MEDIA.freelance}>freelance designer</MediaWord>,
            creating since {SINCE}. These days, I’m also a{' '}
            <MediaWord src={MEDIA.hero}>huge MCU fan</MediaWord>,
            inspired by its stories, characters, and visual universe.
              {/* <a
                href={AGENCY.url}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-8"
              >
                {AGENCY.name}
              </a> */}
              .
            </p>

            <div className="mt-16 grid gap-10 border-t border-[var(--color-border)] pt-10 text-lg leading-8 md:mt-24 md:grid-cols-2 md:text-xl md:leading-9">
              <p data-skew>
                Whatever the project, I want thoughtful design and good websites to help
                people reach their goals in business and life.
              </p>

              <p data-skew className="md:mt-20">
                Away from the screen, I am a <MediaWord src={MEDIA.dog}>Cat lover</MediaWord>,
                a <MediaWord src={MEDIA.gaming}>i like Gaming to</MediaWord>, and a{' '}
                <MediaWord src={MEDIA.movies}>movie fan</MediaWord>. I am grateful that my job
                lets me make the world a little more beautiful.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About