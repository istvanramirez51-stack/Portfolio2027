import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, ArrowUpRight, Minus, Plus } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { projects } from '../../data/projects'
import NotFound from '../NotFound'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const pad = (n: number) => String(n).padStart(2, '0')
const ease = 'ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none'

// pecah kalimat supaya bisa menyala kata demi kata
const words = (text: string) =>
  text.split(' ').map((word, i) => (
    <span key={i}>
      <span
        data-word
        className="inline-block transition-[translate,background-color,color] duration-300 hover:-translate-y-1 hover:bg-[var(--color-primary)] hover:text-white motion-reduce:transition-none"
      >
        {word}
      </span>{' '}
    </span>
  ))

// judul naik per kata dari balik masker
const masked = (text: string, mark: string) =>
  text.split(' ').map((word, i) => (
    <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-[0.12em] pr-[0.06em] align-top">
      <span {...{ [mark]: true }} className="inline-block">
        {word}
      </span>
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

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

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

const Crosshair = () => (
  <>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-[var(--x)] w-px bg-white opacity-0 mix-blend-difference group-hover:opacity-100"
    />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-[var(--y)] h-px bg-white opacity-0 mix-blend-difference group-hover:opacity-100"
    />
  </>
)

function Project() {
  const { slug } = useParams()
  const pageRef = useRef<HTMLDivElement | null>(null)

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

      // bab yang sedang dibaca
      all('[data-chapter]').forEach((chapter, i) => {
        ScrollTrigger.create({
          trigger: chapter,
          start: 'top 50%',
          end: 'bottom 50%',
          onToggle: (self) => self.isActive && setActive(i),
        })
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(pageRef)

        // animasi masuk: tirai, lalu garis grid, judul, dan isi
        gsap
          .timeline({ defaults: { ease: 'expo.out', duration: 1.2 } })
          .from(q('[data-cover-word]'), { yPercent: 110, duration: 0.8, stagger: 0.07 }, 0.05)
          .to(q('[data-cover-word]'), { yPercent: -110, duration: 0.5, stagger: 0.04, ease: 'power3.in' }, 1)
          .to(q('[data-cover-meta]'), { autoAlpha: 0, duration: 0.3 }, 1.15)
          .to(q('[data-column]'), { yPercent: -101, duration: 1, stagger: 0.05, ease: 'expo.inOut' }, 1.3)
          .set(q('[data-cover]'), { display: 'none' })
          .from(q('[data-rule]'), { scaleX: 0, transformOrigin: 'left center', stagger: 0.07, ease: 'expo.inOut' }, 1.75)
          .from(q('[data-title-word]'), { yPercent: 110, stagger: 0.08 }, 2)
          .from(q('[data-fade]'), { y: 24, autoAlpha: 0, stagger: 0.06, duration: 1 }, 2.15)

        // foto melebar sampai penuh saat digulir
        gsap.fromTo(
          q('[data-frame]'),
          { clipPath: 'inset(0% 6% 0% 6%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: { trigger: q('[data-frame]')[0], start: 'top 90%', end: 'top 20%', scrub: 0.6 },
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
            scrollTrigger: { trigger: q('[data-frame]')[0], start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          },
        )

        q('[data-chapter]').forEach((chapter) => {
          const c = gsap.utils.selector(chapter)

          gsap.from(c('[data-chapter-rule]'), {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 1.4,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: chapter, start: 'top 85%', once: true },
          })

          // teks cerita menyala mengikuti scroll
          gsap.fromTo(
            c('[data-word]'),
            { opacity: 0.15 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.1,
              scrollTrigger: { trigger: chapter, start: 'top 75%', end: 'bottom 60%', scrub: 0.4 },
            },
          )
        })
      })
    },
    { scope: pageRef, dependencies: [slug], revertOnUpdate: true },
  )

  if (!project) {
    return <NotFound />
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

  return (
    // key membuat elemen baru tiap ganti proyek, jadi animasi mulai dari awal
    <div ref={pageRef} key={project.slug} className="min-h-screen overflow-clip bg-white text-[#111]">
      <span
        data-progress
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-[var(--color-primary)]"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Tirai animasi masuk */}
      <div data-cover aria-hidden="true" className="fixed inset-0 z-[100] motion-reduce:hidden">
        <div className="absolute inset-0 grid grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => (
            <span data-column key={i} className="-mr-px block bg-[var(--color-primary)]" />
          ))}
        </div>

        <div className="container-shell relative flex h-full flex-col justify-end gap-4 pb-12 text-white">
          <div data-cover-meta className="flex justify-between gap-4 border-t border-current pt-3 text-sm font-bold">
            <span className="tabular-nums">Project {number}</span>
            <span className="tabular-nums">{project.year}</span>
          </div>
          <p className="font-display text-6xl font-bold leading-[0.95] tracking-[-0.055em] md:text-9xl">
            {masked(project.title, 'data-cover-word')}
          </p>
        </div>
      </div>

      {/* Kepala halaman */}
      <header className="container-shell pb-16 pt-10 md:pb-24 md:pt-16">
        <Link data-fade to="/work" aria-label="Back to Work" className="group group/roll inline-flex items-center gap-3 text-sm font-bold">
          <ArrowLeft
            size={16}
            aria-hidden="true"
            className={`transition-[translate,transform] duration-300 group-hover:-translate-x-2 ${ease}`}
          />
          <span aria-hidden="true">
            <Roll text="Back to Work" />
          </span>
        </Link>

        <span data-rule className="mt-8 block h-px bg-current" />
        <div className="flex justify-between gap-4 pt-3 text-sm font-bold">
          <span data-fade className="tabular-nums">
            {number} / {pad(projects.length)}
          </span>
          <span data-fade>{project.category}</span>
        </div>

        <h1
          aria-label={project.title}
          className="py-12 font-display text-[clamp(3.5rem,11vw,10rem)] font-bold leading-[0.92] tracking-[-0.065em] md:py-20"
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

        {/* Lembar spesifikasi di kiri, ringkasan di kanan */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 lg:grid-cols-12">
          <dl className="order-2 lg:order-1 lg:col-span-5">
            {meta.map((item) => (
              <div key={item.label}>
                <span data-rule className="block h-px bg-current" />
                <div data-fade>
                  <div className="group relative grid grid-cols-3 gap-4 py-3 text-sm">
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 origin-left scale-x-0 bg-[var(--color-primary)] transition-[scale,transform] duration-500 group-hover:scale-x-100 ${ease}`}
                    />
                    <dt className={`relative transition-[translate,color] duration-500 group-hover:translate-x-3 group-hover:text-white ${ease}`}>
                      {item.label}
                    </dt>
                    <dd className={`relative col-span-2 font-bold tabular-nums transition-[translate,color] duration-500 group-hover:translate-x-3 group-hover:text-white ${ease}`}>
                      {item.value}
                    </dd>
                  </div>
                </div>
              </div>
            ))}
          </dl>

          <p
            data-fade
            className="order-1 text-xl leading-8 tracking-[-0.01em] md:text-3xl md:leading-[1.4] lg:order-2 lg:col-span-6 lg:col-start-7"
          >
            {project.description}
          </p>
        </div>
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
          <Crosshair />
          <span className="absolute bottom-4 right-[8%] flex items-center gap-2 bg-white px-3 py-2 text-xs font-bold">
            {zoomed ? <Minus size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
            {zoomed ? 'Zoom out' : 'Zoom in'}
          </span>
        </button>
      </div>

      {/* Cerita proyek: indeks bab menempel di kiri */}
      <div className="container-shell grid grid-cols-1 gap-x-8 py-16 md:py-28 lg:grid-cols-12">
        <nav aria-label="Project chapters" className="hidden self-start lg:sticky lg:top-28 lg:col-span-3 lg:block">
          {chapters.map((chapter, i) => (
            <button
              key={chapter.label}
              type="button"
              aria-current={active === i}
              onClick={() =>
                pageRef.current
                  ?.querySelectorAll('[data-chapter]')
                  [i]?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })
              }
              className="group relative flex w-full cursor-pointer gap-4 border-t border-current py-4 text-left text-sm font-bold"
            >
              <span
                aria-hidden="true"
                className={`absolute -top-px left-0 h-[3px] bg-[var(--color-primary)] transition-[width] duration-500 ${ease} ${
                  active === i ? 'w-full' : 'w-0 group-hover:w-8'
                }`}
              />
              <span className="tabular-nums">{pad(i + 1)}</span>
              <span className={`transition-[translate,transform] duration-300 group-hover:translate-x-2 ${ease}`}>
                {chapter.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="lg:col-span-9">
          {chapters.map((chapter, i) => (
            <section key={chapter.label} data-chapter className="scroll-mt-28 pb-20 last:pb-0 md:pb-32">
              <span data-chapter-rule className="block h-px bg-current" />
              <div className="group/roll flex items-baseline justify-between gap-4 pt-4">
                <h2 aria-label={chapter.label} className="text-sm font-bold">
                  <span aria-hidden="true">
                    <Roll text={chapter.label} />
                  </span>
                </h2>
                <span
                  aria-hidden="true"
                  className="font-display text-5xl font-bold tracking-[-0.06em] tabular-nums md:text-8xl"
                >
                  <Roll text={pad(i + 1)} stagger={60} />
                </span>
              </div>
              <p className="mt-8 font-display text-3xl leading-[1.35] tracking-[-0.03em] md:text-5xl md:leading-[1.25]">
                {words(chapter.text)}
              </p>
            </section>
          ))}
        </div>
      </div>

      {/* Proyek berikutnya */}
      <Link
        to={`/work/${nextProject.slug}`}
        aria-label={`Next project: ${nextProject.title}`}
        onPointerMove={(e) => {
          track(e)
          magnet(e, true)
        }}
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
            <span className="text-sm font-bold">Next Project, {nextProject.category}</span>
            <span className="flex items-end justify-between gap-6">
              <span className="font-display text-5xl font-bold leading-[0.95] tracking-[-0.06em] md:text-8xl">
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
        <Crosshair />
      </Link>
    </div>
  )
}

export default Project