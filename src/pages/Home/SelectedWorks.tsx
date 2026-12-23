import { useRef, type FocusEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { projects } from '../../data/projects'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const works = projects.filter((project) => project.featured)
const pad = (n: number) => String(n).padStart(2, '0')

const SWISS = {
  fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
}

const SMOOTH =
  'duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

const DESKTOP =
  '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'

// Animasi huruf bergulir
const Roll = ({ text }: { text: string }) => (
  <>
    <span className="sr-only">{text}</span>

    <span aria-hidden="true">
      {text.split(' ').map((word, w, words) => {
        const start = words.slice(0, w).join(' ').length

        return (
          <span key={w}>
            <span className="inline-block whitespace-nowrap">
              {word.split('').map((char, c) => (
                <span
                  key={c}
                  className="-mx-[0.08em] inline-block overflow-hidden px-[0.08em] align-bottom"
                >
                  <span
                    style={{
                      transitionDelay: `${(start + c) * 20}ms`,
                    }}
                    className={`relative block transition-[translate,transform] group-hover:-translate-y-full group-focus-visible:-translate-y-full ${SMOOTH}`}
                  >
                    {char}

                    <span className="absolute left-[0.08em] top-full text-[var(--color-primary)]">
                      {char}
                    </span>
                  </span>
                </span>
              ))}
            </span>{' '}
          </span>
        )
      })}
    </span>
  </>
)

function SelectedWorks() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const galleryRef = useRef<ScrollTrigger | null>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(sectionRef)
      const mm = gsap.matchMedia()

      const scrub = (trigger: Element) => ({
        trigger,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        q('[data-drift]').forEach((el) => {
          const from = Number(
            (el as HTMLElement).dataset.drift,
          )

          gsap.fromTo(
            el,
            { xPercent: from },
            {
              xPercent: -from,
              ease: 'none',
              scrollTrigger: scrub(el),
            },
          )
        })
      })

      // Desktop: horizontal scrolling
      mm.add(DESKTOP, () => {
        const pin = q('[data-pin]')[0] as HTMLElement
        const track = q('[data-track]')[0] as HTMLElement

        const distance = () =>
          track.scrollWidth - pin.clientWidth

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })

        galleryRef.current = slide.scrollTrigger ?? null

        gsap.fromTo(
          q('[data-progress]'),
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: pin,
              start: 'top top',
              end: () => `+=${distance()}`,
              scrub: 1,
            },
          },
        )

        // Parallax
        q('[data-panel]').forEach((panel) => {
          const layer = (
            name: string,
            from: gsap.TweenVars,
            to: gsap.TweenVars,
          ) =>
            gsap.fromTo(
              panel.querySelector(name),
              from,
              {
                ...to,
                ease: 'none',
                scrollTrigger: {
                  trigger: panel,
                  containerAnimation: slide,
                  start: 'left right',
                  end: 'right left',
                  scrub: true,
                },
              },
            )

          layer('[data-photo]', { xPercent: -8 }, { xPercent: 8 })
          layer('[data-number]', { x: 220 }, { x: -220 })
          layer('[data-copy]', { x: 90 }, { x: -90 })
        })

        return () => {
          galleryRef.current = null
        }
      })

      // Mobile dan tablet
      mm.add(
        '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        () => {
          q('[data-panel]').forEach((panel) => {
            gsap.fromTo(
              panel.querySelector('[data-photo]'),
              { yPercent: -8 },
              {
                yPercent: 8,
                ease: 'none',
                scrollTrigger: scrub(panel),
              },
            )

            gsap.from(
              panel.querySelector('[data-copy]'),
              {
                y: 48,
                autoAlpha: 0,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: panel,
                  start: 'top 70%',
                  once: true,
                },
              },
            )
          })
        },
      )
    },
    { scope: sectionRef },
  )

  // Navigasi keyboard
  const reveal = (e: FocusEvent<HTMLAnchorElement>) => {
    const st = galleryRef.current
    const panel = e.currentTarget.closest<HTMLElement>(
      '[data-panel]',
    )
    const track = panel?.parentElement

    if (
      !st ||
      !panel ||
      !track ||
      !e.currentTarget.matches(':focus-visible')
    ) {
      return
    }

    const distance = track.scrollWidth - window.innerWidth
    const progress = Math.min(1, panel.offsetLeft / distance)

    window.scrollTo({
      top: st.start + progress * (st.end - st.start),
    })
  }

  if (!works.length) return null

  return (
    <section
      id="selected-work"
      ref={sectionRef}
      className="overflow-clip bg-white"
      style={{ ...SWISS, color: '#111' }}
    >
      <header className="px-4 py-24 md:px-10">
        <div className="h-4 bg-[#111]" />

        <p className="pt-3 text-sm font-bold">
          {pad(works.length)} selected projects
        </p>

        <h2
          className="mt-12 text-[15vw] font-bold leading-[0.95] tracking-[-0.065em]"
          style={{
            fontFamily: 'inherit',
            color: 'inherit',
          }}
        >
          <span data-drift="-6" className="block">
            <span className="group inline-block cursor-default">
              <Roll text="Selected" />
            </span>
          </span>

          <span data-drift="6" className="block text-right">
            <span className="group inline-block cursor-default">
              <Roll text="Work." />
            </span>
          </span>
        </h2>
      </header>

      <div
        data-pin
        className="relative motion-safe:lg:h-svh motion-safe:lg:overflow-clip"
      >
        <ol
          data-track
          className="flex flex-col motion-safe:lg:h-full motion-safe:lg:w-max motion-safe:lg:flex-row"
        >
          {works.map((work, i) => (
            <li
              key={work.id}
              data-panel
              className="relative border-t border-[#111] motion-safe:lg:h-full motion-safe:lg:w-[78vw] motion-safe:lg:border-l motion-safe:lg:border-t-0"
            >
              <Link
                to={`/work/${work.slug}`}
                onFocus={reveal}
                className="group grid h-full gap-6 px-4 py-10 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[var(--color-primary)] md:px-10 lg:grid-cols-12 lg:pb-12 lg:pt-24"
              >
                {/* Project Image */}
                <span className="relative block aspect-[4/3] overflow-hidden bg-[#111] lg:col-span-8 lg:aspect-auto lg:min-h-0">
                  <span
                    data-photo
                    className="absolute -inset-[10%] block"
                  >
                    <img
                      src={work.image}
                      alt={`${work.title} project`}
                      onLoad={() => ScrollTrigger.refresh()}
                      onError={(event) => {
                        console.error(
                          `Gambar project ${work.title} gagal dimuat:`,
                          work.image,
                        )
                        event.currentTarget.style.display = 'none'
                      }}
                      className={`h-full w-full object-cover transition-[filter,scale,transform] group-hover:scale-110 lg:grayscale lg:group-hover:grayscale-0 lg:group-focus-visible:grayscale-0 ${SMOOTH}`}
                    />
                  </span>

                  {/* Top border */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-0 bg-[var(--color-primary)] transition-[height] group-hover:h-4 group-focus-visible:h-4 ${SMOOTH}`}
                  />

                  {/* Bottom border */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-0 bg-[var(--color-primary)] transition-[height] group-hover:h-4 group-focus-visible:h-4 ${SMOOTH}`}
                  />
                </span>

                {/* Project Information */}
                <span className="relative flex flex-col justify-between gap-8 lg:col-span-4">
                  <span
                    data-number
                    aria-hidden="true"
                    className="block text-8xl font-bold leading-[0.85] tracking-[-0.08em] lg:text-[min(16vw,30vh)]"
                  >
                    <span
                      className={`block transition-[color,translate,transform] group-hover:-translate-y-3 group-hover:text-[var(--color-primary)] ${SMOOTH}`}
                    >
                      {pad(i + 1)}
                    </span>
                  </span>

                  <span
                    data-copy
                    className="flex flex-col gap-4"
                  >
                    <span
                      role="heading"
                      aria-level={3}
                      className="text-4xl font-bold leading-[1.05] tracking-[-0.045em] lg:text-5xl"
                    >
                      <Roll text={work.title} />
                    </span>

                    <span className="line-clamp-3 text-base leading-6">
                      {work.description}
                    </span>

                    <span className="relative flex justify-between gap-4 pt-3 text-sm font-bold">
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-px bg-[#111]"
                      />

                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[var(--color-primary)] transition-[scale,transform] group-hover:scale-x-100 ${SMOOTH}`}
                      />

                      <span>{work.category}</span>
                      <span>{work.year}</span>
                    </span>

                    <span className="flex items-center gap-2 text-lg font-bold">
                      View case

                      <ArrowUpRight
                        className={`transition-[rotate,translate,transform] group-hover:translate-x-3 group-hover:rotate-45 ${SMOOTH}`}
                      />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        {/* Progress bar */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 hidden h-2 motion-safe:lg:block"
        >
          <div
            data-progress
            className="h-full origin-left bg-[var(--color-primary)]"
          />
        </div>
      </div>

      {/* All Projects */}
      <Link
        to="/work"
        className="group relative block overflow-hidden border-t-4 border-[#111] py-16 md:py-24"
        style={{ color: '#111' }}
      >
        <span
          aria-hidden="true"
          className={`absolute inset-0 origin-bottom scale-y-0 bg-[#111] transition-[scale,transform] group-hover:scale-y-100 group-focus-visible:scale-y-100 ${SMOOTH}`}
        />

        <span
          data-drift="-12"
          className={`relative flex w-max items-center gap-8 whitespace-nowrap px-4 text-6xl font-bold tracking-[-0.06em] transition-colors group-hover:text-white group-focus-visible:text-white md:px-10 md:text-9xl ${SMOOTH}`}
        >
          All projects ({projects.length})

          <ArrowUpRight
            className={`h-16 w-16 transition-[rotate,transform] group-hover:rotate-45 md:h-28 md:w-28 ${SMOOTH}`}
          />

          <span aria-hidden="true">
            All projects ({projects.length})
          </span>
        </span>
      </Link>
    </section>
  )
}

export default SelectedWorks
