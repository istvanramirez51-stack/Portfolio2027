import { useRef, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SiGsap, SiReact, SiTailwindcss, SiTypescript, SiVite } from 'react-icons/si'
import raja2 from '/src/assets/images/raja2.jpg'
import { projects } from '../../data/projects'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const LINES = [
  { text: 'Hello,', align: 'self-start', color: '', swap: 'text-[var(--color-primary)]' },
  { text: "I'm", align: 'self-end', color: '', swap: 'text-[var(--color-primary)]' },
  { text: 'Immanuel.', align: 'self-center', color: 'text-[var(--color-primary)]', swap: 'text-[var(--color-foreground)]' },
]

// hiasan di pojok latar belakang
const CORNERS = [
  { text: 'Front', position: 'right-4 top-4 md:right-8 md:top-6', dir: -1 },
  { text: 'End', position: 'bottom-4 left-4 md:bottom-6 md:left-8', dir: 1 },
]

// logo di marquee
const LOGOS = [
  { name: 'React', Icon: SiReact },
  { name: 'TypeScript', Icon: SiTypescript },
  { name: 'Tailwind CSS', Icon: SiTailwindcss },
  { name: 'Vite', Icon: SiVite },
  { name: 'GSAP', Icon: SiGsap },
]

const ease = 'ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none'

// 1 = masuk dari kiri, -1 = masuk dari kanan
const dir = (el: Element) => Number((el as HTMLElement).dataset.dir)

// huruf bergulir; group = nama grup hover pemiliknya
const Roll = ({ text, swap = '' }: { text: string; swap?: string }) => (
  <>
    {text.split('').map((letter, i) => (
      <span key={i} className="group/letter pointer-events-auto -my-[0.1em] inline-block h-[1.1em] align-top leading-[1.1] [clip-path:inset(0_-0.1em)]">
        <span
          className={`relative block whitespace-pre transition-[translate,transform] duration-500 group-hover/letter:-translate-y-full ${ease}`}
        >
          {letter}
          <span className={`absolute left-0 top-full ${swap}`}>{letter}</span>
        </span>
      </span>
    ))}
  </>
)

// jendela warna pada foto mengikuti kursor
const lens = (e: PointerEvent<HTMLElement>) => {
  const image = e.currentTarget.querySelector<HTMLElement>('[data-image]')
  if (!image) return
  const r = image.getBoundingClientRect()
  image.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`)
  image.style.setProperty('--y', `${((e.clientY - r.top) / r.height) * 100}%`)
}

function Hero() {
  const heroRef = useRef<HTMLElement | null>(null)
  const marqueeRef = useRef<gsap.core.Tween | null>(null)

  // proyek dengan tahun paling baru
  const latest = [...projects].sort((a, b) => Number(b.year) - Number(a.year))[0]

  useGSAP(
    () => {
      const root = heroRef.current
      if (!root) return
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // lewat transisi halaman, Hero harus sudah tersusun saat tirai terangkat
        if (!document.documentElement.dataset.transition) {
          // 1. Saat dibuka: baris masuk dari kiri dan kanan
          gsap.from(q('[data-track]'), {
            x: (_, el) => `${-100 * dir(el)}vw`,
            duration: 4,
            delay: 0.5,
            ease: 'expo.out',
          })
          // elemen baru: garis, info atas, dan baris bawah
          gsap.from(q('[data-rule]'), {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 1.6,
            delay: 0.6,
            stagger: 0.12,
            ease: 'expo.inOut',
          })
          gsap.from(q('[data-fade]'), {
            y: 24,
            autoAlpha: 0,
            duration: 1.2,
            delay: 1.2,
            stagger: 0.08,
            ease: 'expo.out',
          })
        }

        marqueeRef.current = gsap.to(q('[data-marquee]'), { xPercent: -50, duration: 40, ease: 'none', repeat: -1 })

        // 2. Foto langsung tampil, hanya diperbesar pelan
        gsap.to(q('[data-zoom]'), { scale: 1.1, duration: 6, delay: 0.25 })

        // 3. Saat scroll: teks melesat ke samping, foto naik dan berputar
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.5,
          },
        })
        tl.to(
          q('[data-scroll]'),
          { x: (_, el) => `${130 * dir(el)}vw`, skewX: (_, el) => 50 * dir(el) },
          0,
        )
        tl.to(q('[data-portrait-scroll]'), { yPercent: -50, rotation: 15 }, 0)

        return () => {
          marqueeRef.current = null
        }
      })

      // 4. Mengikuti mouse, khusus desktop
      mm.add(
        '(min-width: 992px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const smooth = { duration: 1.2, ease: 'power3.out' }
          const lines = q('[data-mouse]').map((el) => ({
            dir: dir(el),
            x: gsap.quickTo(el, 'xPercent', smooth),
            skew: gsap.quickTo(el, 'skewX', smooth),
          }))
          const imgX = gsap.quickTo(q('[data-image]')[0], 'xPercent', smooth)
          const imgY = gsap.quickTo(q('[data-image]')[0], 'yPercent', smooth)
          gsap.set(q('[data-image]'), { scale: 1.25 }) // ruang gerak foto

          const move = (e: globalThis.PointerEvent) => {
            const box = root.getBoundingClientRect()
            const px = (e.clientX - box.left) / box.width - 0.5 // -0.5 s/d 0.5
            const py = (e.clientY - box.top) / box.height - 0.5
            lines.forEach((line) => {
              line.x(px * 100 * line.dir)
              line.skew(px * 40 * line.dir)
            })
            imgX(px * 16)
            imgY(py * 16)
          }

          root.addEventListener('pointermove', move)
          return () => root.removeEventListener('pointermove', move)
        },
      )
    },
    { scope: heroRef },
  )

  const slow = (on: boolean) => {
    if (marqueeRef.current) gsap.to(marqueeRef.current, { timeScale: on ? 0.15 : 1, duration: 0.6, overwrite: true })
  }

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[var(--color-background)] text-[var(--color-foreground)]"
    >
      {/* info atas: style, approach, mindset */}
      <div className="container-shell relative z-20 pt-4">

        <div className="grid grid-cols-3 gap-4 py-3 text-xs font-bold uppercase tracking-wider">
          <span data-fade>Lazy</span>
          <span data-fade className="text-center">Minimalism</span>
          <span data-fade className="text-right">Creative</span>
        </div>
      </div>

      {/* area foto dan judul; hiasan pojok ada di lapisan paling belakang */}
      <div className="relative">
        {CORNERS.map((item) => (
          <span
            key={item.text}
            aria-hidden="true"
            className={`pointer-events-none absolute z-0 select-none font-display text-[clamp(4rem,13vw,11rem)] font-bold italic leading-none tracking-[-0.05em] text-[var(--color-primary)] opacity-50 ${item.position}`}
          >
            <span data-track data-dir={item.dir} className="block">
              <span data-scroll data-dir={item.dir} className="block">
                <span data-mouse data-dir={item.dir} className="block pr-[0.12em]">
                  {item.text}
                </span>
              </span>
            </span>
          </span>
        ))}

        <div className="container-shell relative z-10">
          <div className="grid min-h-[80vh] place-items-center py-10">
            {/* FOTO di tengah, di belakang teks */}
            <div data-portrait-scroll className="w-[70%] max-w-[380px] [grid-area:1/1]">
              <div>
                <div onPointerMove={lens} className="group relative aspect-[4/5] overflow-hidden bg-[var(--color-blue-light)]">
                  <div data-zoom className="h-full w-full">
                    <div data-image className="relative h-full w-full">
                      <img
                        src={raja2}
                        alt="Immanuel portrait"
                        className="h-full w-full object-cover [@media(pointer:fine)]:grayscale"
                      />
                      {/* salinan berwarna, hanya terlihat di kotak sekitar kursor */}
                      <img
                        src={raja2}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 [clip-path:inset(calc(var(--y,50%)-16%)_calc(100%-var(--x,50%)-20%)_calc(100%-var(--y,50%)-16%)_calc(var(--x,50%)-20%))] group-hover:opacity-100"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-[calc(var(--x,50%)-20%)] top-[calc(var(--y,50%)-16%)] h-[32%] w-[40%] border border-white opacity-0 group-hover:opacity-100"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* JUDUL BESAR menimpa foto */}
            <h1
              aria-label="Hello, I'm Immanuel."
              className="pointer-events-none relative z-10 flex w-full flex-col font-display text-[clamp(4rem,14vw,12rem)] font-semibold leading-[0.9] tracking-[-0.07em] [grid-area:1/1]"
            >
              {LINES.map((line, i) => (
                <span
                  key={line.text}
                  aria-hidden="true"
                  data-track
                  data-dir={i % 2 === 0 ? 1 : -1}
                  className={`block ${line.align}`}
                >
                  <span data-scroll data-dir={i % 2 === 0 ? 1 : -1} className="block">
                    <span data-mouse data-dir={i % 2 === 0 ? 1 : -1} className={`block pr-[0.08em] ${line.color}`}>
                      <Roll text={line.text} swap={line.swap} />
                    </span>
                  </span>
                </span>
              ))}
            </h1>
          </div>
        </div>
      </div>

      {/* marquee: melambat saat disentuh, nama logo muncul */}
      <div
        onPointerEnter={() => slow(true)}
        onPointerLeave={() => slow(false)}
      >
        <p className="sr-only">{LOGOS.map((logo) => logo.name).join(', ')}</p>
        <div data-marquee aria-hidden="true" className="flex w-max">
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0">
              {[...LOGOS, ...LOGOS, ...LOGOS].map(({ name, Icon }, i) => (
                <span key={i} className="group relative flex w-32 shrink-0 justify-center overflow-hidden py-5 md:w-40">
                  <span
                    className={`absolute inset-0 origin-bottom scale-y-0 bg-[var(--color-primary)] transition-[scale,transform] duration-300 group-hover:scale-y-100 ${ease}`}
                  />
                  <span className="relative flex h-8 w-full items-center justify-center text-[var(--color-muted)] group-hover:text-white">
                    <Icon className={`h-7 w-7 transition-[translate,transform] duration-300 group-hover:-translate-y-16 md:h-8 md:w-8 ${ease}`} />
                    <span className={`absolute translate-y-16 text-sm font-bold transition-[translate,transform] duration-300 group-hover:translate-y-0 ${ease}`}>
                      {name}
                    </span>
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* baris bawah: deskripsi, tombol, proyek terbaru */}
      <div className="container-shell relative z-10">
        <div className="grid grid-cols-1 items-center gap-8 py-8 lg:grid-cols-12">
          <p data-fade className="max-w-md text-base leading-7 text-[var(--color-muted)] lg:col-span-4">
            A creative developer crafting thoughtful digital experiences through
            design, code, and curiosity.
          </p>

          <div data-fade className="flex flex-wrap items-center gap-5 lg:col-span-4">
            <Link
              to="/work"
              className="group relative inline-flex overflow-hidden bg-[var(--color-primary)] px-6 py-4 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-primary)]"
            >
              {/* lapisan gelap menyapu dari bawah */}
              <span
                aria-hidden="true"
                className={`absolute inset-0 origin-bottom scale-y-0 bg-[var(--color-blue-dark)] transition-[scale,transform] duration-500 group-hover:scale-y-100 group-focus-visible:scale-y-100 ${ease}`}
              />
              {/* warna teks dipasang langsung supaya tidak tertimpa CSS global */}
              <span className="relative flex items-center gap-4" style={{ color: '#fff' }}>
                Explore my work
                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className={`transition-[rotate,transform] duration-300 group-hover:rotate-45 ${ease}`}
                />
              </span>
            </Link>
            <a href="#contact" className="group relative py-2 text-xs font-bold">
              Let's talk
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[var(--color-primary)] transition-[scale,transform] duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100"
              />
            </a>
            <a href="#studio-intro" aria-label="Scroll to explore" className="group relative block h-11 w-11 overflow-hidden border border-current">
              <ArrowDown size={16} aria-hidden="true" className={`absolute left-3.5 top-3.5 transition-[translate,transform] duration-500 group-hover:translate-y-11 ${ease}`} />
              <ArrowDown size={16} aria-hidden="true" className={`absolute left-3.5 top-3.5 -translate-y-11 transition-[translate,transform] duration-500 group-hover:translate-y-0 ${ease}`} />
            </a>
          </div>

          {latest && (
            <div data-fade className="lg:col-span-4">
              <Link to={`/work/${latest.slug}`} className="group flex items-stretch gap-4 border border-current p-2">
                <span className="block h-20 w-28 shrink-0 overflow-hidden">
                  <img
                    src={latest.image}
                    alt=""
                    className={`h-full w-full object-cover transition-[scale,transform] duration-700 group-hover:scale-125 ${ease}`}
                  />
                </span>
                <span className="flex min-w-0 flex-1 flex-col justify-between py-1">
                  <span className="text-xs font-bold tabular-nums">Latest work, {latest.year}</span>
                  <span className="truncate font-display text-xl font-bold tracking-[-0.04em] group-hover:underline">
                    {latest.title}
                  </span>
                </span>
                <ArrowUpRight
                  size={20}
                  aria-hidden="true"
                  className={`shrink-0 transition-[rotate,transform] duration-500 group-hover:rotate-45 ${ease}`}
                />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Hero