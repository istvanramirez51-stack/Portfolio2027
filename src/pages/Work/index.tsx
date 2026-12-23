import { useMemo, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { projects } from '../../data/projects'
import ProjectCard from '../../components/ui/ProjectCard'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const categories = [
  'All',
  'Digital Experience',
  'Branding',
  'Development',
  'Web Design',
]

const pad = (n: number) => String(n).padStart(2, '0')

const filterBy = (category: string) =>
  category === 'All'
    ? projects
    : projects.filter((project) => project.tags.includes(category))

const ease = 'ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none'
const motionOk = '(prefers-reduced-motion: no-preference)'

function Work() {
  const [activeCategory, setActiveCategory] = useState('All')
  const pageRef = useRef<HTMLDivElement | null>(null)

  const filteredProjects = useMemo(
    () => filterBy(activeCategory),
    [activeCategory],
  )

  // animasi masuk halaman: garis, judul, lalu menu
  useGSAP(
    () => {
      window.scrollTo(0, 0)

      gsap.matchMedia().add(motionOk, () => {
        gsap
          // jeda singkat supaya tidak tertutup tirai PageTransition
          .timeline({ delay: 0.45, defaults: { ease: 'expo.out', duration: 1.2 } })
          .from('[data-rule]', { scaleX: 0, transformOrigin: 'left center', ease: 'expo.inOut' }, 0)
          .from('[data-line]', { yPercent: 110, stagger: 0.1 }, 0.25)
          .from('[data-intro]', { y: 24, autoAlpha: 0, stagger: 0.08 }, 0.5)
          .from('[data-filter]', { y: 16, autoAlpha: 0, stagger: 0.05, duration: 0.8 }, 0.6)
      })
    },
    { scope: pageRef },
  )

  // tiap baris proyek muncul saat digulir, diulang setiap filter berganti
  useGSAP(
    () => {
      gsap.matchMedia().add(motionOk, () => {
        gsap.from('[data-count]', { yPercent: 100, duration: 0.9, ease: 'expo.out' })

        gsap.utils.toArray<HTMLElement>('[data-row]').forEach((row) => {
          const q = gsap.utils.selector(row)

          gsap
            .timeline({
              defaults: { duration: 1.3, ease: 'expo.out' },
              scrollTrigger: { trigger: row, start: 'top 88%', once: true },
            })
            .from(q('[data-row-rule]'), { scaleX: 0, transformOrigin: 'left center', ease: 'expo.inOut' }, 0)
            .from(q('[data-row-meta] > *'), { y: 24, autoAlpha: 0, stagger: 0.07 }, 0.35)
            .fromTo(
              q('[data-row-card]'),
              { clipPath: 'inset(100% 0% 0% 0%)', y: 64 },
              { clipPath: 'inset(0% 0% 0% 0%)', y: 0, clearProps: 'clipPath,transform' },
              0.2,
            )
        })

        ScrollTrigger.refresh()
      })
    },
    { scope: pageRef, dependencies: [activeCategory], revertOnUpdate: true },
  )

  return (
    <div ref={pageRef} className="min-h-screen">

      {/* Header */}
      <header className="container-shell pb-16 pt-24 md:pb-28 md:pt-36">
        <span data-rule className="block h-2 bg-current" />

        <div className="mt-3 flex justify-between gap-4 text-sm font-bold">
          <p data-intro>Selected Work</p>
          <p data-intro className="tabular-nums">{pad(projects.length)} Projects</p>
        </div>

        <h1 className="mt-12 font-display text-[clamp(3.5rem,13vw,12rem)] font-bold leading-[0.9] tracking-[-0.065em] md:mt-20">
          <span className="block overflow-hidden pb-[0.08em]">
            <span data-line className="block">Work that</span>
          </span>
          <span className="block overflow-hidden pb-[0.12em] text-right text-[var(--color-primary)]">
            <span data-line className="block">moves things.</span>
          </span>
        </h1>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12">
          <p data-intro className="text-lg leading-8 lg:col-span-6 lg:col-start-5 md:text-2xl md:leading-10">
            A collection of digital experiences, identities,
            and platforms shaped by strategy, design, and technology.
          </p>
        </div>
      </header>

      {/* Arsip: kolom kiri menempel, proyek bergulir di kanan */}
      <section className="container-shell pb-24 md:pb-36">
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 lg:grid-cols-12">

          <aside className="self-start lg:sticky lg:top-24 lg:col-span-3">
            <span data-rule className="block h-1 bg-current" />

            <p
              aria-live="polite"
              className="hidden overflow-hidden py-4 font-display text-[9rem] font-bold leading-none tracking-[-0.07em] tabular-nums lg:block"
            >
              <span data-count className="block">{pad(filteredProjects.length)}</span>
            </p>

            <div role="group" aria-label="Filter projects by category" className="flex flex-col">
              {categories.map((category) => {
                const isActive = activeCategory === category

                return (
                  <button
                    data-filter
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    aria-pressed={isActive}
                    className="group relative flex cursor-pointer items-center justify-between gap-4 border-b border-current py-3 text-left text-sm font-bold"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 bg-[var(--color-primary)] transition-[width] duration-500 ${ease} ${
                        isActive ? 'w-full' : 'w-0 group-hover:w-2'
                      }`}
                    />
                    <span
                      className={`relative transition-[translate,color] duration-500 ${ease} ${
                        isActive ? 'translate-x-3 text-white' : 'group-hover:translate-x-4'
                      }`}
                    >
                      {category}
                    </span>
                    <span
                      className={`relative tabular-nums transition-[translate,color] duration-500 ${ease} ${
                        isActive ? '-translate-x-3 text-white' : ''
                      }`}
                    >
                      {pad(filterBy(category).length)}
                    </span>
                  </button>
                )
              })}
            </div>
          </aside>

          <div className="min-w-0 lg:col-span-9">
            {filteredProjects.length > 0 ? (
              <ol className="flex flex-col gap-16 md:gap-28">
                {filteredProjects.map((project, index) => (
                  <li key={project.id} data-row className="group/row">
                    <span data-row-rule className="block h-1 bg-current" />

                    <div className="grid grid-cols-1 gap-6 pt-4 md:grid-cols-9">
                      <div data-row-meta className="flex items-start justify-between gap-4 md:col-span-2 md:flex-col md:justify-start">
                        <p
                          className={`font-display text-6xl font-bold leading-none tracking-[-0.06em] tabular-nums transition-[color] duration-500 group-hover/row:text-[var(--color-primary)] ${ease}`}
                        >
                          {pad(index + 1)}
                        </p>
                        <ul className="text-right text-sm font-bold leading-6 md:text-left">
                          {project.tags.map((tag) => (
                            <li key={tag}>{tag}</li>
                          ))}
                        </ul>
                      </div>

                      <div data-row-card className="min-w-0 md:col-span-7">
                        <ProjectCard project={project} index={index} />
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="border-y-4 border-current py-20">
                <p className="font-display text-4xl font-bold tracking-[-0.05em]">
                  No projects found.
                </p>
                <p className="mt-3 text-sm">Try selecting another category.</p>
              </div>
            )}
          </div>
        </div>

        {/* Penutup */}
        <Link
          to="/#contact"
          className="group relative mt-28 block overflow-hidden border-t-8 border-current"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-0 origin-left scale-x-0 bg-[var(--color-primary)] transition-[scale,transform] duration-700 group-hover:scale-x-100 group-focus-visible:scale-x-100 ${ease}`}
          />
          <span
            className={`relative flex items-end justify-between gap-6 py-10 transition-[color,padding] duration-500 group-hover:px-4 group-hover:text-white group-focus-visible:px-4 group-focus-visible:text-white md:py-20 ${ease}`}
          >
            <span className="font-display text-5xl font-bold leading-[0.95] tracking-[-0.06em] md:text-8xl">
              Have a project
              <br />
              in mind?
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className={`h-12 w-12 shrink-0 transition-[rotate,transform] duration-500 group-hover:rotate-45 md:h-24 md:w-24 ${ease}`}
            />
          </span>
        </Link>
      </section>
    </div>
  )
}

export default Work