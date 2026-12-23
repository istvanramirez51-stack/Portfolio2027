import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

// sesuaikan nama file dengan isi folder src/assets/images
import clarityMedia from '../../assets/images/carity.gif'
import craftMedia from '../../assets/images/craft.gif'
import progressMedia from '../../assets/images/progres.gif'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// ganti dengan data kamu
const EMAIL = 'istvanramirez51@gmail.com'
const LOCATION = 'Pematangsiantar / Indonesia'

const principles = [
  {
    title: 'Clarity',
    media: clarityMedia,
    description:
      'I start by understanding the problem. Every decision should have a reason, and every detail should serve a purpose.',
  },
  {
    title: 'Craft',
    media: craftMedia,
    description:
      'I care about the details, from layout and type to motion and code. Quality comes from intention and patience.',
  },
  {
    title: 'Progress',
    media: progressMedia,
    description:
      'I keep learning and testing new tools, so each project I ship is better than the one before it.',
  },
]

const SMOOTH = 'duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

// judul prinsip: geraknya menggambarkan arti katanya
function Title({ text, index, open }: { text: string; index: number; open: boolean }) {
  return (
    <span className="font-display text-5xl leading-[1.15] tracking-[-0.06em] md:text-8xl">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="flex">
        {text.split('').map((char, c) => {
          // Clarity: buram jadi tajam. Craft: huruf miring dirapikan. Progress: naik bertahap.
          const idle = [
            { filter: 'blur(5px)', opacity: 0.55 },
            { transform: `translateY(${c % 2 ? 8 : -8}%) rotate(${c % 2 ? 9 : -9}deg)` },
            { transform: `translateY(${18 - c * 4}%)` },
          ][index]
          const done = { filter: 'blur(0px)', opacity: 1, transform: 'none' }

          return (
            <span
              key={c}
              className={`inline-block pr-[0.02em] transition-[filter,opacity,transform] ${SMOOTH}`}
              style={{ ...(open ? done : idle), transitionDelay: `${c * 45}ms` }}
            >
              {char}
            </span>
          )
        })}
      </span>
    </span>
  )
}

// video atau GIF untuk tiap prinsip; video hanya diputar saat aktif
function Media({ src, label, open }: { src: string; label: string; open: boolean }) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [failed, setFailed] = useState(false)
  const isGif = src.toLowerCase().endsWith('.gif')

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // play() bisa ditolak browser; biarkan frame pertama yang tampil
    if (open && !reduce) video.play().catch(() => {})
    else video.pause()
  }, [open])

  const mediaClass = `h-full w-full object-cover transition-[scale,transform] duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
    open ? 'scale-100' : 'scale-125'
  }`

  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-white/10 transition-[clip-path] ${SMOOTH} ${
        open ? '[clip-path:inset(0%_round_16px)]' : '[clip-path:inset(14%_round_16px)]'
      }`}
    >
      {failed ? (
        <p className="flex h-full items-center justify-center p-6 text-center text-sm">
          Media {label} gagal dimuat
        </p>
      ) : isGif ? (
        <img src={src} alt={label} onError={() => setFailed(true)} className={mediaClass} />
      ) : (
        <video
          ref={videoRef}
          src={src}
          aria-label={label}
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setFailed(true)}
          className={mediaClass}
        />
      )}
    </div>
  )
}

function StudioPhilosophy() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(sectionRef)

        // "adding more" dicoret, lalu perhatian pindah ke "detail"
        gsap
          .timeline({
            scrollTrigger: { trigger: q('h2')[0], start: 'top 80%', end: 'top 30%', scrub: 1.6 },
          })
          .from(q('[data-strike]'), { scaleX: 0, ease: 'none' })
          .to(q('[data-first]'), { opacity: 0.4, ease: 'none' }, '<')
          .from(q('[data-word]'), { opacity: 0.12, y: 24, stagger: 0.2 }, 0.2)

        gsap.from(q('[data-row]'), {
          y: 48,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('ul')[0], start: 'top 85%', once: true },
        })
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      className="overflow-clip bg-[var(--color-primary)] py-24 md:py-32"
      style={{ color: '#fff' }}
    >
      <div className="container-shell">
        <p className="eyebrow">04 / My Philosophy</p>

        <h2 className="pt-10 font-display text-4xl leading-[1.25] tracking-[-0.05em] md:text-7xl" style={{ color: '#fff' }}>
          <span className="block font-normal">
            <span data-first className="relative inline-block">
              Not about adding more.
              <span data-strike aria-hidden="true" className="absolute inset-x-0 top-[55%] h-0.5 origin-left bg-white md:h-1" />
            </span>
          </span>
          <span className="block font-bold italic">
            {['Every', 'detail', 'matters.'].map((word) => (
              <span key={word}>
                <span data-word className="inline-block pr-[0.08em]">{word}</span>{' '}
              </span>
            ))}
          </span>
        </h2>
      </div>

      {/* tinggi baris tetap: tidak ada yang melompat saat kursor berpindah */}
      <div className="container-shell mt-16 grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="relative lg:col-span-7">
          {/* satu sorotan putih yang meluncur mengikuti baris aktif */}
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 rounded-2xl bg-white transition-[translate,transform] ${SMOOTH}`}
            style={{ height: `${100 / principles.length}%`, transform: `translateY(${active * 100}%)` }}
          />
          <ul className="relative">
            {principles.map((principle, i) => {
              const open = active === i

              return (
                <li key={principle.title} data-row>
                  <button
                    type="button"
                    aria-pressed={open}
                    onClick={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') setActive(i)
                    }}
                    className={`flex h-28 w-full cursor-pointer items-center justify-between gap-4 px-5 text-left transition-colors md:h-44 md:px-8 ${SMOOTH}`}
                    style={{ color: open ? 'var(--color-primary)' : '#fff' }}
                  >
                    <span className={`transition-[translate,transform] ${SMOOTH} ${open ? 'translate-x-3' : ''}`}>
                      <Title text={principle.title} index={i} open={open} />
                    </span>
                    <ArrowUpRight
                      strokeWidth={1}
                      className={`h-9 w-9 shrink-0 transition-[rotate,scale,opacity,transform] md:h-14 md:w-14 ${SMOOTH} ${
                        open ? 'rotate-45' : 'scale-75 opacity-50'
                      }`}
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {/* panggung: ketiga isi ditumpuk lalu saling memudar */}
        <div className="grid lg:col-span-5">
          {principles.map((principle, i) => {
            const open = active === i

            return (
              <div
                key={principle.title}
                aria-hidden={!open}
                className={`flex flex-col gap-8 transition-[opacity,translate,filter,visibility,transform] [grid-area:1/1] ${SMOOTH} ${
                  open ? 'visible opacity-100 blur-0 delay-100' : 'invisible translate-y-5 opacity-0 blur-sm'
                }`}
              >
                <Media src={principle.media} label={`Ilustrasi ${principle.title}`} open={open} />
                <p className="text-lg leading-8 md:text-xl md:leading-9">{principle.description}</p>
              </div>
            )
          })}
        </div>
      </div>

      <div className="container-shell mt-16">
        <a
          href={`mailto:${EMAIL}`}
          className="group flex items-center justify-between gap-6 font-display text-3xl font-bold italic tracking-[-0.05em] md:text-6xl"
          style={{ color: '#fff' }}
        >
          <span className="relative pb-3">
            Let's work together
            <span className={`absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-[0.15] bg-white transition-[scale,transform] group-hover:scale-x-100 group-focus-visible:scale-x-100 ${SMOOTH}`} />
          </span>
          <ArrowUpRight strokeWidth={1.25} className={`h-8 w-8 shrink-0 transition-[rotate,transform] group-hover:rotate-45 md:h-14 md:w-14 ${SMOOTH}`} />
        </a>
      </div>

      <div className="container-shell mt-8">
        <p className="eyebrow">{LOCATION}</p>
      </div>
    </section>
  )
}

export default StudioPhilosophy