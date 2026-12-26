import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowUpRight, Minus, Plus } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { projects } from '../../data/projects'
import NotFound from '../NotFound'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const pad = (n: number) => String(n).padStart(2, '0')
const ease = 'ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none'

// efek hover tiap kata: naik sedikit dan diberi blok warna
const wordHover =
  'inline-block transition-[translate,background-color,color] duration-300 hover:-translate-y-1 hover:bg-[var(--color-primary)] hover:text-white motion-reduce:transition-none'

const split = (text: string, render: (word: string, i: number) => ReactNode) =>
  text.split(' ').map((word, i) => (
    <span key={i}>
      {render(word, i)}{' '}
    </span>
  ))

// menyala kata demi kata mengikuti scroll
const words = (text: string) =>
  split(text, (word) => (
    <span data-word className="inline-block">
      <span className={wordHover}>{word}</span>
    </span>
  ))

// muncul naik kata demi kata
const rise = (text: string) =>
  split(text, (word) => (
    <span data-up className="inline-block">
      <span className={wordHover}>{word}</span>
    </span>
  ))

// huruf bergulir saat induk ber-class group/roll disentuh
const Roll = ({ text, stagger = 20 }: { text: string; stagger?: number }) => (
  <>
    {text.split('').map((letter, i) => (
      <span key={i} className="inline-block h-[1.15em] align-top leading-[1.15] [clip-path:inset(0_-0.15em)]">
        <span
          className={`relative block whitespace-pre transition-[translate,transform] duration-500 group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full ${ease}`}
          style={{ transitionDelay: `${i * stagger}ms` }}
        >
          {letter}
          <span className="absolute left-0 top-full text-[var(--color-primary)] group-[.next]/roll:text-white">{letter}</span>
        </span>
      </span>
    ))}
  </>
)

// label pendek dengan huruf bergulir saat disentuh
// inverse: dipakai di latar biru, huruf penggantinya putih
const HoverText = ({ text, inverse }: { text: string; inverse?: boolean }) => (
  <span className={`group/roll inline-block ${inverse ? 'next' : ''}`}>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">
      <Roll text={text} />
    </span>
  </span>
)

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// teks diburamkan, baru terbaca setelah diklik
const Censor = ({ text }: { text: string }) => {
  const [open, setOpen] = useState(false)
  const labelRef = useRef<HTMLSpanElement>(null)

  // "Spoiler!" muncul dengan efek membal
  useGSAP(
    () => {
      if (!open || calm()) return
      gsap.fromTo(
        labelRef.current,
        { scale: 0, rotate: 18 },
        { scale: 1, rotate: -3, duration: 0.7, ease: 'back.out(2.5)' },
      )
    },
    { dependencies: [open] },
  )

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={open ? undefined : 'Click to reveal hidden text'}
      className={`block text-left ${open ? 'cursor-text select-text' : 'group/censor cursor-pointer select-none'}`}
    >
      {/* tulisan tangan, butuh font Caveat di index.html */}
      <span
        ref={labelRef}
        aria-hidden="true"
        className="mb-3 inline-block -rotate-3 font-['Caveat',cursive] text-3xl font-bold leading-none tracking-normal text-[var(--color-primary)] transition-[color] duration-300 group-hover:text-white"
      >
        <span className={`inline-block ${open ? '' : 'motion-safe:animate-bounce'}`}>
          {open ? 'HIHUUUUU' : 'kiw kiw!'}
        </span>
      </span>
      <span className="block" aria-hidden={!open}>
        {split(text, (word, i) => (
          <span
            className={`inline-block transition-[filter] duration-500 ${ease} ${
              open ? 'blur-none' : 'blur-[0.22em] group-hover/censor:blur-[0.16em]'
            }`}
            style={{ transitionDelay: open ? `${i * 35}ms` : '0ms' }}
          >
            <span className={open ? wordHover : 'inline-block'}>{word}</span>
          </span>
        ))}
      </span>
    </button>
  )
}

// posisi kursor disimpan di CSS variable, tanpa render ulang
const track = (e: PointerEvent<HTMLElement>) => {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--x', `${e.clientX - r.left}px`)
  el.style.setProperty('--y', `${e.clientY - r.top}px`)
}

// panah tertarik ke arah kursor
const magnet = (e: PointerEvent<HTMLElement>, on: boolean) => {
  if (calm() || e.pointerType !== 'mouse') return
  const target = e.currentTarget.querySelector<HTMLElement>('[data-magnet]')
  if (!target) return
  const r = target.getBoundingClientRect()
  const x = gsap.getProperty(target, 'x') as number
  const y = gsap.getProperty(target, 'y') as number
  gsap.to(target, {
    x: on ? gsap.utils.clamp(-48, 48, (e.clientX - (r.left - x + r.width / 2)) * 0.2) : 0,
    y: on ? gsap.utils.clamp(-48, 48, (e.clientY - (r.top - y + r.height / 2)) * 0.2) : 0,
    duration: 0.8,
    ease: 'expo.out',
    overwrite: true,
  })
}

function Project() {
  const { slug } = useParams()
  const pageRef = useRef<HTMLDivElement | null>(null)
  const lenisRef = useRef<Lenis | null>(null)

  const currentIndex = projects.findIndex((item) => item.slug === slug)
  const project = projects[currentIndex]

  const [zoomed, setZoomed] = useState(false)
  const [active, setActive] = useState(0)

  // pindah proyek selalu mulai dari atas
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    setZoomed(false)
    setActive(0)
  }, [slug])

  useGSAP(
    () => {
      if (!pageRef.current) return
      const mm = gsap.matchMedia()
      const all = gsap.utils.selector(pageRef)

      // garis progres baca
      gsap.fromTo(
        all('[data-progress]'),
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } },
      )

      // bab aktif + garis progres tiap bab di indeks
      const fills = all('[data-fill]')
      all('[data-chapter]').forEach((chapter, i) => {
        ScrollTrigger.create({
          trigger: chapter,
          start: 'top 50%',
          end: 'bottom 50%',
          onToggle: (self) => self.isActive && setActive(i),
        })

        gsap.fromTo(
          fills[i],
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: chapter, start: 'top 50%', end: 'bottom 50%', scrub: true } },
        )
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(pageRef)

        // smooth scroll, disinkronkan dengan ScrollTrigger
        const lenis = new Lenis({ lerp: 0.1 })
        const raf = (time: number) => lenis.raf(time * 1000)
        lenisRef.current = lenis
        lenis.on('scroll', ScrollTrigger.update)
        gsap.ticker.add(raf)
        gsap.ticker.lagSmoothing(0)

        // animasi masuk: garis grid, judul, lalu isi.
        // kalau datang lewat PageTransition, tunggu sampai layar mulai terbuka
        const delay = document.documentElement.dataset.transition === 'true' ? 1 : 0.1

        const readyAt = gsap.ticker.time + delay
        const wait = () => Math.max(0, readyAt - gsap.ticker.time)

        gsap
          .timeline({ delay, defaults: { ease: 'expo.out', duration: 1.2 } })
          .from(q('[data-rule]'), { scaleX: 0, transformOrigin: 'left center', stagger: 0.07, ease: 'expo.inOut' }, 0)
          .from(q('[data-title-word]'), { yPercent: 110, stagger: 0.08 }, 0.25)
          .from(q('[data-fade]'), { y: 24, autoAlpha: 0, stagger: 0.06, duration: 1 }, 0.4)

        // garis grid ditarik saat masuk layar
        q('[data-line]').forEach((line) => {
          gsap.from(line, {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 1.4,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: line, start: 'top 90%', once: true },
          })
        })

        // fade in naik, berurutan untuk elemen yang muncul bersamaan
        gsap.set(q('[data-reveal]'), { y: 32, autoAlpha: 0 })
        ScrollTrigger.batch(q('[data-reveal]'), {
          start: 'top 90%',
          once: true,
          onEnter: (items) =>
            gsap.to(items, { y: 0, autoAlpha: 1, duration: 1, delay: wait(), stagger: 0.08, ease: 'expo.out', overwrite: true }),
        })

        // paragraf muncul kata demi kata
        q('[data-rise]').forEach((block) => {
          const items = block.querySelectorAll('[data-up]')
          gsap.set(items, { yPercent: 60, autoAlpha: 0 })
          ScrollTrigger.create({
            trigger: block,
            start: 'top 90%',
            once: true,
            onEnter: () =>
              gsap.to(items, { yPercent: 0, autoAlpha: 1, duration: 0.9, delay: wait(), stagger: 0.025, ease: 'expo.out' }),
          })
        })

        // foto melebar sampai penuh saat digulir
        gsap.fromTo(
          q('[data-frame]'),
          { clipPath: 'inset(0% 6% 0% 6%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: { trigger: q('[data-frame]')[0], start: 'top 90%', end: 'top 20%', scrub: true },
          },
        )

        // foto bergeser pelan di dalam bingkai
        gsap.fromTo(
          q('[data-parallax]'),
          { yPercent: -6, scale: 1.14 },
          {
            yPercent: 6,
            scale: 1.14,
            ease: 'none',
            scrollTrigger: { trigger: q('[data-frame]')[0], start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )

        // teks cerita menyala mengikuti scroll, sudah penuh sebelum lewat tengah layar
        q('[data-story]').forEach((story) => {
          gsap.fromTo(
            gsap.utils.selector(story)('[data-word]'),
            { opacity: 0.2 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.1,
              scrollTrigger: { trigger: story, start: 'top 85%', end: 'bottom 55%', scrub: true },
            },
          )
        })

        return () => {
          gsap.ticker.remove(raf)
          gsap.ticker.lagSmoothing(500, 33)
          lenis.destroy()
          lenisRef.current = null
        }
      })
    },
    { scope: pageRef, dependencies: [slug], revertOnUpdate: true },
  )

  if (!project) {
    return <NotFound />
  }

  const goTo = (i: number) => {
    const el = pageRef.current?.querySelectorAll<HTMLElement>('[data-chapter]')[i]
    if (!el) return
    if (lenisRef.current) lenisRef.current.scrollTo(el)
    else el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })
  }

  const nextProject = projects[(currentIndex + 1) % projects.length]
  const number = pad(currentIndex + 1)

  const meta = [
    { label: 'Client', value: project.client || 'Independent Project' },
    { label: 'Year', value: String(project.year) },
    { label: 'Role', value: project.role || 'Front-End Development' },
    { label: 'Services', value: (project.services || project.tags).join(', ') },
  ]

  const chapters = [
    { label: 'The Challenge', text: project.challenge || project.description },
    { label: 'The Solution', text: project.solution || project.description },
    { label: 'The Outcome', text: project.outcome || project.description },
  ]

  const story =
    'max-w-[30ch] font-display text-2xl leading-[1.45] tracking-[-0.02em] md:text-4xl md:leading-[1.4] lg:col-span-8 lg:col-start-5'

  return (
    // key membuat elemen baru tiap ganti proyek, jadi animasi mulai dari awal
    <div ref={pageRef} key={project.slug} className="min-h-screen overflow-clip bg-white text-[#111]">
      <span
        data-progress
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-[var(--color-primary)]"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Kepala halaman: grid 12 kolom */}
      <header className="container-shell pb-16 pt-10 md:pb-24 md:pt-16">
        <span data-rule className="block h-px bg-current" />
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 pt-3 text-sm font-bold md:grid-cols-12">
          <div className="col-span-2 md:col-span-3">
            <Link data-fade to="/work" aria-label="Back to Work" className="group group/roll inline-flex items-center gap-3">
              <ArrowLeft
                size={16}
                aria-hidden="true"
                className={`transition-[translate,transform] duration-300 group-hover:-translate-x-2 ${ease}`}
              />
              <span aria-hidden="true">
                <Roll text="Back to Work" />
              </span>
            </Link>
          </div>
          <span data-fade className="md:col-span-6 md:col-start-4">
            <HoverText text={project.category} />
          </span>
          <span data-fade className="text-right tabular-nums md:col-span-3">
            <HoverText text={`${number} / ${pad(projects.length)}`} />
          </span>
        </div>

        <h1
          aria-label={project.title}
          className="pb-12 pt-16 font-display text-[clamp(3.5rem,12vw,11rem)] font-bold leading-[0.9] tracking-[-0.065em] md:pb-20 md:pt-28"
        >
          <span aria-hidden="true">
            {project.title.split(' ').map((word, w) => (
              <span key={w} className="mr-[0.22em] inline-block overflow-hidden pb-[0.05em] pr-[0.06em] align-top">
                <span data-title-word className="inline-block">
                  {word.split('').map((letter, i) => (
                    <span key={i} className="group/roll inline-block">
                      <Roll text={letter} />
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        </h1>

        {/* Ringkasan: label di kiri, paragraf rata kiri di kolom ke-4 */}
        <span data-rule className="block h-px bg-current" />
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 pb-16 pt-4 lg:grid-cols-12 md:pb-24">
          <span data-reveal className="text-sm font-bold lg:col-span-3">
            <HoverText text="Overview" />
          </span>
          <p data-rise className="max-w-[32ch] text-2xl leading-[1.4] tracking-[-0.02em] md:text-4xl md:leading-[1.3] lg:col-span-9">
            {rise(project.description)}
          </p>
        </div>

        {/* Spesifikasi: empat kolom sejajar */}
        <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {meta.map((item) => (
            <div key={item.label}>
              <span data-rule className="block h-px bg-current" />
              <div data-reveal className="h-full">
                <div className="group relative h-full pb-8 pt-3 text-sm">
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 origin-top scale-y-0 bg-[var(--color-primary)] transition-[scale,transform] duration-500 group-hover:scale-y-100 ${ease}`}
                  />
                  <dt className={`relative transition-[translate,color] duration-500 group-hover:translate-x-3 group-hover:text-white ${ease}`}>
                    {item.label}
                  </dt>
                  <dd className={`relative mt-6 text-lg font-bold leading-snug tabular-nums transition-[translate,color] duration-500 group-hover:translate-x-3 group-hover:text-white ${ease}`}>
                    {item.label === 'Client' ? <Censor text={item.value} /> : split(item.value, (word) => <HoverText text={word} inverse />)}
                  </dd>
                </div>
              </div>
            </div>
          ))}
        </dl>
      </header>

      {/* Foto utama */}
      <div
        data-frame
        className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-blue-light)] md:aspect-[16/9]"
      >
        <button
          type="button"
          aria-label={zoomed ? 'Zoom out image' : 'Zoom in image'}
          aria-pressed={zoomed}
          onClick={() => setZoomed((value) => !value)}
          onPointerMove={track}
          onPointerDown={track}
          className={`group relative block h-full w-full overflow-hidden ${zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
        >
          <span data-parallax className="block h-full w-full">
            <img
              src={project.image}
              alt={`${project.title} project`}
              className={`h-full w-full origin-[var(--x,50%)_var(--y,50%)] object-cover transition-[scale,transform] duration-700 ${ease} ${
                zoomed ? 'scale-[2]' : 'scale-100'
              }`}
            />
          </span>
          <span className="absolute bottom-4 right-[8%] flex items-center gap-2 bg-white px-3 py-2 text-xs font-bold">
            {zoomed ? <Minus size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
            {zoomed ? 'Zoom out' : 'Zoom in'}
          </span>
        </button>
      </div>

      {/* Keterangan foto */}
      <div className="container-shell pt-4">
        <p data-reveal className="flex justify-between gap-4 text-sm font-bold">
          <HoverText text="Fig. 01" />
          <HoverText text={project.title} />
        </p>
      </div>

      {/* Cerita proyek: indeks bab menempel di atas */}
      <div className="pt-20 md:pt-28">
        <nav
          aria-label="Project chapters"
          className="sticky top-[var(--nav-offset,5rem)] z-20 bg-white before:absolute before:inset-x-0 before:bottom-full before:h-[var(--nav-offset,5rem)] before:bg-white"
        >
          <div className="container-shell grid grid-cols-3 gap-x-4 md:gap-x-8">
            {chapters.map((chapter, i) => (
              <button
                key={chapter.label}
                type="button"
                aria-current={active === i ? 'step' : undefined}
                onClick={() => goTo(i)}
                className="group relative flex cursor-pointer flex-col gap-1 py-4 text-left text-xs font-bold md:flex-row md:gap-4 md:text-sm"
              >
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-current" />
                <span data-fill aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left bg-[var(--color-primary)]" style={{ transform: 'scaleX(0)' }} />
                <span className={`tabular-nums ${active === i ? 'text-[var(--color-primary)]' : ''}`}>{pad(i + 1)}</span>
                <span className={`transition-[translate,transform] duration-300 group-hover:translate-x-2 ${ease}`}>
                  {chapter.label}
                </span>
              </button>
            ))}
          </div>
        </nav>

        <div className="container-shell pb-16 pt-12 md:pb-28 md:pt-20">
          {chapters.map((chapter, i) => (
            <section key={chapter.label} data-chapter className="scroll-mt-40 pb-20 last:pb-0 md:pb-36">
              <span data-line className="block h-px bg-current" />
              <div className="grid grid-cols-1 gap-x-8 gap-y-8 pt-4 lg:grid-cols-12">
                <div className="group/roll flex items-baseline justify-between gap-4 self-start lg:sticky lg:top-48 lg:col-span-3 lg:flex-col lg:justify-start">
                  <span
                    data-reveal
                    aria-hidden="true"
                    className="order-2 font-display text-6xl font-bold leading-none tracking-[-0.06em] tabular-nums md:text-9xl lg:order-1"
                  >
                    <Roll text={pad(i + 1)} stagger={60} />
                  </span>
                  <h2 data-reveal aria-label={chapter.label} className="order-1 text-sm font-bold lg:order-2">
                    <span aria-hidden="true">
                      <Roll text={chapter.label} />
                    </span>
                  </h2>
                </div>
                {/* bab pertama terbuka, dua berikutnya disensor */}
                {i === 0 ? (
                  <p data-story className={story}>
                    {words(chapter.text)}
                  </p>
                ) : (
                  <div data-reveal className={story}>
                    <Censor text={chapter.text} />
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Proyek berikutnya */}
      <Link
        to={`/work/${nextProject.slug}`}
        aria-label={`Next project: ${nextProject.title}`}
        onPointerMove={(e) => magnet(e, true)}
        onPointerLeave={(e) => magnet(e, false)}
        className="next group group/roll relative block overflow-hidden border-t border-current"
      >
        <span
          aria-hidden="true"
          className={`absolute inset-0 origin-bottom scale-y-0 bg-[var(--color-primary)] transition-[scale,transform] duration-700 group-hover:scale-y-100 group-focus-visible:scale-y-100 ${ease}`}
        />

        <span
          className={`container-shell relative grid grid-cols-1 gap-8 py-12 transition-[color] duration-500 group-hover:text-white group-focus-visible:text-white md:py-20 lg:grid-cols-12 ${ease}`}
        >
          <span className="flex flex-col justify-between gap-8 lg:col-span-7">
            <span data-reveal className="text-sm font-bold">
              <Roll text="Next Project," /> <Roll text={nextProject.category} />
            </span>
            <span className="flex items-end justify-between gap-6">
              <span data-reveal className="font-display text-5xl font-bold leading-[0.95] tracking-[-0.06em] md:text-8xl">
                {nextProject.title.split(' ').map((word, i) => (
                  <span key={i} className="mr-[0.22em] inline-block">
                    <Roll text={word} />
                  </span>
                ))}
              </span>
              <span data-magnet className="shrink-0">
                <ArrowUpRight
                  size={48}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className={`transition-[rotate,transform] duration-500 group-hover:rotate-45 ${ease}`}
                />
              </span>
            </span>
          </span>

          <span className="block aspect-[4/3] overflow-hidden lg:col-span-4 lg:col-start-9">
            <img
              src={nextProject.image}
              alt=""
              className={`h-full w-full object-cover transition-[scale,transform] duration-700 group-hover:scale-110 ${ease}`}
            />
          </span>
        </span>
      </Link>
    </div>
  )
}

export default Project