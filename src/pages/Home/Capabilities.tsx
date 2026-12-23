import { useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { FaCss3Alt, FaHtml5 } from 'react-icons/fa6'
import {
  SiFlutter,
  SiGit,
  SiJavascript,
  SiLaravel,
  SiMysql,
  SiNextdotjs,
  SiPhp,
  SiReact,
  SiSupabase,
  SiVuedotjs,
} from 'react-icons/si'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// ukuran sel bento: 1 kolom (HP), 6 kolom (tablet), 12 kolom (desktop)
const span = {
  hero: 'sm:col-span-6 sm:row-span-2 lg:col-span-6',
  wide: 'sm:col-span-6 lg:col-span-6',
  tall: 'sm:col-span-3 sm:row-span-2 lg:col-span-3',
  main: 'sm:col-span-3 sm:row-span-2 lg:col-span-6',
  unit: 'sm:col-span-3 lg:col-span-3',
}

// color = warna logo, ink = warna teks di atas warna itu
// urutan array menentukan susunan bento, jangan diacak
const skills = [
  { name: 'React', group: 'Frontend', size: 'hero', icon: SiReact, color: '#61DAFB', ink: '#111111',
    description: 'I build interfaces from reusable components with predictable state, so a project stays easy to grow.' },
  { name: 'JavaScript', group: 'Frontend', size: 'wide', icon: SiJavascript, color: '#F7DF1E', ink: '#111111',
    description: 'The logic behind the interface: events, data, and the small interactions that make a page feel alive.' },
  { name: 'HTML', group: 'Frontend', size: 'unit', icon: FaHtml5, color: '#E34F26', ink: '#111111',
    description: 'The skeleton of every page. I write semantic markup so content stays clear for people, search engines, and screen readers.' },
  { name: 'CSS', group: 'Frontend', size: 'unit', icon: FaCss3Alt, color: '#1572B6', ink: '#FFFFFF',
    description: 'Layout, typography, and responsive styling that keeps a design consistent from a small phone to a wide screen.' },
  { name: 'Next.js', group: 'Frontend', size: 'tall', icon: SiNextdotjs, color: '#000000', ink: '#FFFFFF',
    description: 'A React framework for routing, server rendering, and fast pages that are ready for production.' },
  { name: 'Laravel', group: 'Backend', size: 'main', icon: SiLaravel, color: '#FF2D20', ink: '#111111',
    description: 'My PHP framework for routing, authentication, and database work with a clean, organized structure.' },
  { name: 'Vue', group: 'Frontend', size: 'unit', icon: SiVuedotjs, color: '#4FC08D', ink: '#111111',
    description: 'A progressive framework with clear templates and reactivity, great for adding rich interfaces step by step.' },
  { name: 'PHP', group: 'Backend', size: 'unit', icon: SiPhp, color: '#777BB4', ink: '#111111',
    description: 'Server side scripting for forms, sessions, and dynamic pages that talk to a database.' },
  { name: 'MySQL', group: 'Database', size: 'unit', icon: SiMysql, color: '#4479A1', ink: '#FFFFFF',
    description: 'Relational data with tables, relations, and queries that keep information tidy and reliable.' },
  { name: 'Supabase', group: 'Database', size: 'unit', icon: SiSupabase, color: '#3FCF8E', ink: '#111111',
    description: 'A Postgres based backend with authentication and storage, ideal for shipping ideas quickly.' },
  { name: 'Flutter', group: 'Mobile', size: 'unit', icon: SiFlutter, color: '#02569B', ink: '#FFFFFF',
    description: 'One codebase for mobile apps that look and feel consistent on Android and iOS.' },
  { name: 'Git', group: 'Tools', size: 'unit', icon: SiGit, color: '#F05032', ink: '#111111',
    description: 'Version control for tracking changes, working in branches, and collaborating without losing work.' },
] as const

const total = skills.length
const groups = ['All', 'Frontend', 'Backend', 'Database', 'Mobile', 'Tools'] as const
type Group = (typeof groups)[number]

const pad = (n: number) => String(n).padStart(2, '0')
const count = (group: Group) =>
  group === 'All' ? total : skills.filter((s) => s.group === group).length

const SMOOTH = 'duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

// huruf bergulir berurutan saat "on"
const Roll = ({ text, on }: { text: string; on: boolean }) => (
  <>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true" className="flex flex-wrap">
      {text.split('').map((letter, i) => (
        <span key={i} className="inline-block h-[1.15em] leading-[1.15] [clip-path:inset(0_-0.15em)]">
          <span
            className={`relative block whitespace-pre transition-[translate,transform] ${SMOOTH} ${on ? '-translate-y-full' : ''}`}
            style={{ transitionDelay: `${i * 22}ms` }}
          >
            {letter}
            <span className="absolute left-0 top-full">{letter}</span>
          </span>
        </span>
      ))}
    </span>
  </>
)

function Capabilities() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [locked, setLocked] = useState<Group>('All')
  const [preview, setPreview] = useState<Group | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [cta, setCta] = useState(false)
  const shown = preview ?? locked
  const tab = groups.indexOf(shown)

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-word]', {
          yPercent: 110,
          duration: 1.3,
          stagger: 0.12,
          ease: 'expo.out',
          scrollTrigger: { trigger: '[data-title]', start: 'top 85%', once: true },
        })

        // tiap sel: tirai warna logo terangkat, lalu isinya naik
        gsap.utils.toArray<HTMLElement>('[data-tile]').forEach((tile, i) => {
          const find = gsap.utils.selector(tile)
          gsap
            .timeline({
              delay: (i % 4) * 0.08,
              scrollTrigger: { trigger: tile, start: 'top 90%', once: true },
            })
            .fromTo(find('[data-curtain]'), { scaleY: 1 }, { scaleY: 0, duration: 1.1, ease: 'expo.inOut' })
            .from(find('[data-in]'), { y: 40, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.55)

          // paralaks ikon
          gsap.fromTo(
            find('[data-float]'),
            { y: 24 },
            {
              y: -24,
              ease: 'none',
              scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
            },
          )
        })
      })
    },
    { scope: sectionRef },
  )

  return (
    <section id="capabilities" ref={sectionRef} className="overflow-clip bg-white text-[#111111]">
      <div className="px-4 pb-4 pt-20 md:px-8 md:pb-8">
        <h2
          data-title
          className="flex flex-wrap gap-x-[0.25em] font-display text-[min(14.5vw,14rem)] font-bold uppercase leading-[1.05] tracking-[-0.06em]"
        >
          {['Tech', 'Skills'].map((word) => (
            <span key={word} className="block overflow-hidden pr-[0.06em]">
              <span data-word className="block">
                <span
                  className={`inline-block cursor-default transition-[translate,transform,color] hover:-translate-y-2 hover:text-[var(--color-primary)] ${SMOOTH}`}
                >
                  {word}
                </span>
              </span>
            </span>
          ))}
        </h2>

        {/* Filter kategori: satu penanda meluncur antar tab */}
        <div
          role="group"
          aria-label="Filter by category"
          className="relative mt-4 grid grid-cols-3 border-t-4 border-[#111] md:grid-cols-6"
        >
          {/* HP: 3 kolom x 2 baris, desktop: 6 kolom */}
          <span
            aria-hidden="true"
            className={`absolute left-0 top-0 h-1/2 w-1/3 bg-[#111] transition-[translate,transform] [translate:calc(var(--col)*100%)_calc(var(--row)*100%)] md:h-full md:w-1/6 md:[translate:calc(var(--i)*100%)_0] ${SMOOTH}`}
            style={{ '--i': tab, '--col': tab % 3, '--row': Math.floor(tab / 3) } as CSSProperties}
          />
          {groups.map((group) => (
            <button
              key={group}
              type="button"
              aria-pressed={locked === group}
              onClick={() => setLocked(group)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setPreview(group)}
              onPointerLeave={() => setPreview(null)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setPreview(group)}
              onBlur={() => setPreview(null)}
              className={`relative flex cursor-pointer items-baseline justify-between gap-2 px-3 py-4 text-left text-sm font-bold transition-colors ${SMOOTH}`}
              style={{ color: shown === group ? '#fff' : '#111' }}
            >
              <span>{group}</span>
              <span className="tabular-nums">{pad(count(group))}</span>
            </button>
          ))}
        </div>

        {/* Bento: garis pemisah berasal dari latar hitam di balik gap */}
        <div className="mt-2 grid auto-rows-[minmax(14rem,auto)] grid-cols-1 gap-0.5 border-2 border-[#111] bg-[#111] sm:grid-cols-6 lg:grid-cols-12">
          {skills.map((skill, index) => {
            const Icon = skill.icon
            const large = skill.size === 'hero' || skill.size === 'main'
            const muted = shown !== 'All' && shown !== skill.group
            // menyala saat di-hover / diketuk, atau saat kategorinya dipilih
            const on = picked === skill.name || (shown !== 'All' && shown === skill.group)

            return (
              <article
                key={skill.name}
                data-tile
                tabIndex={0}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(skill.name)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && setPicked(null)}
                onClick={() => setPicked(skill.name)}
                onFocus={() => setPicked(skill.name)}
                onBlur={() => setPicked(null)}
                className={`relative flex overflow-hidden bg-white focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#111] ${span[skill.size]}`}
                style={{ color: on ? skill.ink : '#111111' }}
              >
                {/* warna menyebar dari arah ikon */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 transition-[clip-path] ${SMOOTH} ${
                    on ? '[clip-path:circle(150%_at_90%_10%)]' : '[clip-path:circle(0%_at_90%_10%)]'
                  }`}
                  style={{ background: skill.color }}
                />

                {/* ikon bayangan raksasa naik dari sudut kiri bawah */}
                <Icon
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-10 -left-8 h-52 w-52 transition-[translate,rotate,opacity,transform] ${SMOOTH} ${
                    on ? 'rotate-0 opacity-15' : 'translate-y-1/2 -rotate-45 opacity-0'
                  }`}
                />

                <div
                  className={`relative flex flex-1 flex-col gap-4 p-4 transition-[opacity,scale,transform] md:p-5 ${SMOOTH} ${
                    muted ? 'scale-95 opacity-20' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <p data-in className="flex gap-3 text-sm font-bold">
                      <span className="tabular-nums">{pad(index + 1)}</span>
                      <span>{skill.group}</span>
                    </p>
                    <span data-float className="block shrink-0">
                      <Icon
                        aria-hidden="true"
                        className={`transition-[rotate,scale,transform] ${SMOOTH} ${on ? 'rotate-[360deg] scale-110' : ''} ${
                          large ? 'h-24 w-24 md:h-44 md:w-44' : 'h-10 w-10'
                        }`}
                      />
                    </span>
                  </div>

                  <div data-in className="mt-auto flex flex-col gap-3">
                    <h3
                      className={`font-display font-bold tracking-[-0.05em] ${
                        large ? 'text-5xl md:text-7xl xl:text-8xl' : 'text-3xl md:text-4xl'
                      }`}
                      style={{ color: 'inherit' }}
                    >
                      <Roll text={skill.name} on={on} />
                    </h3>
                    <span className={`block h-1 bg-current transition-[width] ${SMOOTH} ${on ? 'w-full' : 'w-8'}`} />
                    <p
                      className={`max-w-[42ch] text-sm leading-6 transition-[translate,transform] ${SMOOTH} ${
                        on ? 'translate-x-2' : ''
                      } ${large ? 'md:text-lg md:leading-7' : ''}`}
                    >
                      {skill.description}
                    </p>
                  </div>
                </div>

                <span
                  data-curtain
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 origin-top"
                  style={{ background: skill.color, transform: 'scaleY(0)' }}
                />
              </article>
            )
          })}
        </div>
      </div>

      <Link
        to="/work"
        onPointerEnter={() => setCta(true)}
        onPointerLeave={() => setCta(false)}
        onFocus={() => setCta(true)}
        onBlur={() => setCta(false)}
        className="relative flex items-center justify-between gap-4 overflow-hidden border-t-4 border-[#111] px-4 py-16 font-display text-3xl font-bold tracking-[-0.05em] md:px-8 md:py-24 md:text-7xl"
        style={{ color: cta ? '#fff' : '#111' }}
      >
        {/* lima bilah naik bergantian */}
        {[0, 1, 2, 3, 4].map((n) => (
          <span
            key={n}
            aria-hidden="true"
            className={`absolute inset-y-0 w-[calc(20%+1px)] origin-bottom bg-[var(--color-primary)] transition-[scale,transform] ${SMOOTH} ${
              cta ? 'scale-y-100' : 'scale-y-0'
            }`}
            style={{ left: `${n * 20}%`, transitionDelay: `${n * 60}ms` }}
          />
        ))}
        <span className="relative">
          <Roll text="See it in my work" on={cta} />
        </span>
        <ArrowUpRight
          aria-hidden="true"
          className={`relative h-10 w-10 shrink-0 transition-[rotate,transform] md:h-20 md:w-20 ${SMOOTH} ${cta ? 'rotate-45' : ''}`}
        />
      </Link>
    </section>
  )
}

export default Capabilities