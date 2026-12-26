import { useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { FaCss3Alt, FaHtml5 } from 'react-icons/fa6'
import {
  SiFlutter, SiGit, SiJavascript, SiLaravel, SiMysql,
  SiNextdotjs, SiPhp, SiReact, SiSupabase, SiVuedotjs,
} from 'react-icons/si'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// name, kind, icon, warna, warna teks, deskripsi, dipakai untuk, terkait
const data = {
  Frontend: [
    ['React', 'UI library', SiReact, '#61DAFB', '#111', 'Interfaces built from reusable components with predictable state, so a project stays easy to grow.', ['Components', 'State', 'SPA'], ['JavaScript', 'Next.js']],
    ['JavaScript', 'Language', SiJavascript, '#F7DF1E', '#111', 'The logic behind the interface: events, data, and small interactions that make a page feel alive.', ['Events', 'Data', 'Interaction'], ['React', 'Vue', 'HTML']],
    ['HTML', 'Markup', FaHtml5, '#E34F26', '#111', 'Semantic markup so content stays clear for people, search engines, and screen readers.', ['Structure', 'SEO', 'Accessibility'], ['CSS', 'JavaScript']],
    ['CSS', 'Styling', FaCss3Alt, '#1572B6', '#fff', 'Layout and typography that stay consistent from a small phone to a wide screen.', ['Layout', 'Typography', 'Responsive'], ['HTML']],
    ['Next.js', 'React framework', SiNextdotjs, '#000', '#fff', 'Routing, server rendering, and fast pages that are ready for production.', ['Routing', 'SSR', 'Performance'], ['React', 'Supabase']],
    ['Vue', 'Framework', SiVuedotjs, '#4FC08D', '#111', 'Clear templates and reactivity, great for adding rich interfaces step by step.', ['Templates', 'Reactivity'], ['JavaScript', 'Laravel']],
  ],
  Backend: [
    ['Laravel', 'PHP framework', SiLaravel, '#FF2D20', '#111', 'Routing, authentication, and database work with a clean, organized structure.', ['Routing', 'Auth', 'Database'], ['PHP', 'MySQL', 'Vue']],
    ['PHP', 'Language', SiPhp, '#777BB4', '#111', 'Server side scripting for forms, sessions, and dynamic pages that talk to a database.', ['Forms', 'Sessions', 'Dynamic pages'], ['Laravel', 'MySQL']],
  ],
  Database: [
    ['MySQL', 'Relational database', SiMysql, '#4479A1', '#fff', 'Tables, relations, and queries that keep information tidy and reliable.', ['Tables', 'Relations', 'Queries'], ['PHP', 'Laravel']],
    ['Supabase', 'Backend platform', SiSupabase, '#3FCF8E', '#111', 'A Postgres based backend with authentication and storage, for shipping ideas quickly.', ['Postgres', 'Auth', 'Storage'], ['Next.js', 'React']],
  ],
  Mobile: [
    ['Flutter', 'UI toolkit', SiFlutter, '#02569B', '#fff', 'One codebase for mobile apps that look and feel consistent on Android and iOS.', ['Android', 'iOS'], ['Supabase', 'Git']],
  ],
  Tools: [
    ['Git', 'Version control', SiGit, '#F05032', '#111', 'Tracking changes, working in branches, and collaborating without losing work.', ['History', 'Branches', 'Teamwork'], []],
  ],
} as const

const groups = Object.entries(data)
const total = groups.reduce((n, [, items]) => n + items.length, 0)

// huruf dipisah agar bisa dianimasikan GSAP
const Letters = ({ text }: { text: string }) => (
  <>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true" className="flex overflow-hidden leading-[1.15]">
      {[...text].map((c, i) => (
        <span key={i} data-char className="relative block whitespace-pre">
          {c}
          <span className="absolute left-0 top-full">{c}</span>
        </span>
      ))}
    </span>
  </>
)

const words = 'See it in my work'.split(' ')
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function WorkCta() {
  const ref = useRef<HTMLAnchorElement>(null)

  const { contextSafe } = useGSAP(
    () => {
      gsap.set('[data-blob]', { xPercent: -50, yPercent: -50, scale: 0 })
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        // huruf melompat naik saat terlihat
        gsap.from('[data-in]', {
          yPercent: 120, rotate: 20, stagger: 0.035, duration: 0.9, ease: 'back.out(1.7)',
          scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
        })
      })
    },
    { scope: ref },
  )

  const toggle = contextSafe((on: boolean, x?: number, y?: number) => {
    const el = ref.current!
    const box = el.getBoundingClientRect()
    const d = reduced() ? 0 : 1
    // lingkaran tumbuh dari posisi kursor (keyboard: dari tengah)
    gsap.set('[data-blob]', {
      left: x === undefined ? box.width / 2 : x - box.left,
      top: y === undefined ? box.height / 2 : y - box.top,
      width: box.width * 2.3,
      height: box.width * 2.3,
    })
    gsap.to('[data-blob]', { scale: on ? 1 : 0, duration: (on ? 1.25 : 1.05) * d, ease: on ? 'power3.out' : 'power2.inOut', overwrite: 'auto' })
    gsap.to(el, { color: on ? '#ffffff' : '#111111', duration: 0.65 * d, ease: 'power2.inOut', overwrite: 'auto' })
    gsap.to('[data-roll]', { yPercent: on ? -100 : 0, duration: 0.85 * d, stagger: 0.035 * d, ease: 'power3.inOut', overwrite: 'auto' })
    gsap.to('[data-arrow]', { rotate: on ? 45 : 0, scale: on ? 1.1 : 1, duration: 0.9 * d, ease: 'power3.inOut', overwrite: 'auto' })
    if (!on) gsap.to('[data-magnet]', { x: 0, y: 0, duration: 0.9 * d, ease: 'power3.out', overwrite: 'auto' })
  })

  // panah tertarik ke arah kursor
  const move = contextSafe((e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || reduced()) return
    const box = ref.current!.getBoundingClientRect()
    gsap.to('[data-magnet]', {
      x: (e.clientX - box.right + 80) * 0.11,
      y: (e.clientY - box.top - box.height / 2) * 0.24,
      duration: 0.75, ease: 'power2.out', overwrite: 'auto',
    })
  })

  return (
    <Link
      ref={ref}
      to="/work"
      aria-label="See it in my work"
      onPointerEnter={(e) => e.pointerType === 'mouse' && toggle(true, e.clientX, e.clientY)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && toggle(false, e.clientX, e.clientY)}
      onPointerMove={move}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && toggle(true)}
      onBlur={() => toggle(false)}
      className="relative flex items-center justify-between gap-4 overflow-hidden border-t-4 border-[#111] px-4 py-16 font-display text-4xl font-bold tracking-[-0.05em] text-[#111] md:px-8 md:py-24 md:text-7xl"
    >
      <span data-blob aria-hidden="true" className="pointer-events-none absolute left-0 top-0 rounded-full bg-[var(--color-primary)]" />
      <span aria-hidden="true" className="relative flex flex-wrap gap-x-[0.25em]">
        {words.map((word) => (
          <span key={word} className="flex overflow-hidden leading-[1.2]">
            {[...word].map((c, i) => (
              <span key={i} data-in className="block">
                <span data-roll className="relative block">
                  {c}
                  <span className="absolute left-0 top-full">{c}</span>
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
      <span data-magnet aria-hidden="true" className="relative block shrink-0">
        <span data-arrow className="block rounded-full border-4 border-current p-3 md:p-6">
          <ArrowUpRight className="h-8 w-8 md:h-16 md:w-16" />
        </span>
      </span>
    </Link>
  )
}

function Capabilities() {
  const ref = useRef<HTMLElement>(null)
  const [focus, setFocus] = useState<{ name: string; links: readonly string[] } | null>(null)

  const { contextSafe } = useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-title] > span', {
          yPercent: 110, rotate: 8, stagger: 0.05, duration: 1, ease: 'expo.out',
          scrollTrigger: { trigger: '[data-title]', start: 'top 85%', once: true },
        })
        gsap.utils.toArray<HTMLElement>('[data-row]').forEach((row) => {
          const q = gsap.utils.selector(row)
          gsap
            .timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } })
            .from(q('[data-line]'), { scaleX: 0, duration: 1, ease: 'expo.inOut' })
            .from(q('[data-word]'), { yPercent: 110, stagger: 0.015, duration: 0.6, ease: 'power3.out' }, 0.2)
            .from(q('[data-tag]'), { scale: 0, stagger: 0.07, duration: 0.5, ease: 'back.out(2)' }, 0.4)
        })
      })
    },
    { scope: ref },
  )

  // warna masuk dari sisi datangnya kursor, huruf bergulir, ikon berputar
  const hover = contextSafe((row: HTMLElement, on: boolean, y?: number) => {
    const q = gsap.utils.selector(row)
    const box = row.getBoundingClientRect()
    const top = y !== undefined && y < box.top + box.height / 2
    const d = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.55
    const opts = { duration: d, ease: 'power3.out', overwrite: 'auto' as const }
    gsap.to(q('[data-fill]'), {
      ...opts,
      startAt: on ? { transformOrigin: top ? 'top' : 'bottom' } : { transformOrigin: top ? 'top' : 'bottom' },
      scaleY: on ? 1 : 0,
    })
    gsap.to(q('[data-body]'), { ...opts, color: on ? row.dataset.ink! : '#111111' })
    gsap.to(q('[data-char]'), { ...opts, yPercent: on ? -100 : 0, stagger: d ? 0.025 : 0 })
    gsap.to(q('[data-icon]'), { ...opts, rotate: on ? 360 : 0, scale: on ? 1.25 : 1 })
  })

  return (
    <section id="capabilities" ref={ref} className="overflow-clip bg-white text-[#111]">
      <header className="px-4 pb-10 pt-20 md:px-8">
        <h2 data-title aria-label="Tech skills" className="flex flex-wrap overflow-hidden font-display text-[min(14vw,12rem)] font-bold leading-[1.15] tracking-[-0.05em]">
          {[...'Tech skills'].map((c, i) => (
            <span key={i} aria-hidden="true" className="inline-block whitespace-pre">{c}</span>
          ))}
        </h2>
        <p className="mt-4 max-w-[60ch] text-lg leading-8">
          {total} technologies across {groups.length} areas. Hover or tap one to see which others it connects with.
        </p>
        <nav aria-label="Skill categories" className="mt-6 flex flex-wrap gap-2">
          {groups.map(([group, items]) => (
            <a key={group} href={`#skill-${group}`} className="border-2 border-[#111] px-4 py-2 font-bold hover:bg-[#111] hover:text-white">
              {group} ({items.length})
            </a>
          ))}
        </nav>
      </header>

      {groups.map(([group, items]) => (
        <div key={group} id={`skill-${group}`} className="border-t-4 border-[#111] lg:grid lg:grid-cols-[18rem_1fr]">
          <h3 className="self-start px-4 py-6 font-display text-4xl font-bold md:px-8 lg:sticky lg:top-0">{group}</h3>
          <ul>
            {items.map(([name, kind, Icon, color, ink, text, uses, links]) => {
              const dim = focus !== null && focus.name !== name && !focus.links.includes(name)
              const enter = (el: HTMLElement, y?: number) => {
                setFocus({ name, links })
                hover(el, true, y)
              }
              const leave = (el: HTMLElement, y?: number) => {
                setFocus(null)
                hover(el, false, y)
              }
              return (
                <li
                  key={name}
                  data-row
                  data-ink={ink}
                  tabIndex={0}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && enter(e.currentTarget, e.clientY)}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && leave(e.currentTarget, e.clientY)}
                  onFocus={(e) => enter(e.currentTarget)}
                  onBlur={(e) => leave(e.currentTarget)}
                  className="relative overflow-hidden focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#111]"
                >
                  <span data-line aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left bg-[#111]" />
                  <span data-fill aria-hidden="true" className="absolute inset-0" style={{ background: color, transform: 'scaleY(0)' }} />
                  <div data-body className={`relative grid gap-4 px-4 py-8 transition-opacity duration-300 md:grid-cols-[1fr_1.2fr] md:px-8 ${dim ? 'opacity-25' : ''}`}>
                    <div>
                      <div className="flex items-center gap-4">
                        <span data-icon className="block shrink-0">
                          <Icon aria-hidden="true" className="h-10 w-10" />
                        </span>
                        <h4 className="font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl" style={{ color: 'inherit' }}>
                          <Letters text={name} />
                        </h4>
                      </div>
                      <p className="mt-2 font-bold">{kind}</p>
                    </div>
                    <div>
                      <p className="max-w-[55ch] leading-7">
                        {text.split(' ').map((w, i) => (
                          <span key={i}>
                            <span className="inline-block overflow-hidden align-bottom">
                              <span data-word className="inline-block">{w}</span>
                            </span>{' '}
                          </span>
                        ))}
                      </p>
                      <ul aria-label="Used for" className="mt-4 flex flex-wrap gap-2">
                        {uses.map((u) => (
                          <li key={u} data-tag className="border-2 border-current px-3 py-1 text-sm font-bold">{u}</li>
                        ))}
                      </ul>
                      {links.length > 0 && <p className="mt-4 text-sm">Works with {links.join(', ')}</p>}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ))}

      <WorkCta />
    </section>
  )
}

export default Capabilities