import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { FaGithub, FaInstagram} from 'react-icons/fa6'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// ganti dengan email kamu
const EMAIL = 'istvanramirez51@gmail.com'

// GANTI semua 'username' dan nomor WhatsApp dengan milikmu
const socials = [
  { name: 'GitHub', handle: '@immanuel', href: 'https://github.com/istvanramirez51-stack', icon: FaGithub },
  { name: 'Instagram', handle: '@immanuel_2k', href: 'https://www.instagram.com/immanuel_2k', icon: FaInstagram },
]

const ease = 'ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none'
const motionOk = () => window.matchMedia('(prefers-reduced-motion: no-preference)').matches

const repeat = (text: string) =>
  Array.from({ length: 2 }, (_, half) => (
    <span key={half} className="flex shrink-0">
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className="shrink-0 px-6">
          {`${text} —`.split('').map((letter, n) => (
            <span
              key={n}
              className="inline-block whitespace-pre transition-[color,-webkit-text-stroke-color,translate] duration-500 [-webkit-text-stroke:2px_transparent] hover:text-transparent hover:duration-0 hover:[-webkit-text-stroke-color:var(--stroke)] hover:-translate-y-2"
            >
              {letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  ))

// huruf bergulir saat induk ber-class group/roll disentuh
const Roll = ({ text }: { text: string }) => (
  <>
    {text.split('').map((letter, i) => (
      <span key={i} className="inline-block h-[1.2em] leading-[1.2] [clip-path:inset(0_-0.15em)]">
        <span
          className={`relative block whitespace-pre transition-[translate,transform] duration-500 group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full ${ease}`}
          style={{ transitionDelay: `${i * 20}ms` }}
        >
          {letter}
          <span className="absolute left-0 top-full">{letter}</span>
        </span>
      </span>
    ))}
  </>
)

// huruf acak lalu tersusun kembali
const Scramble = ({ text }: { text: string }) => (
  <span className="inline-grid">
    <span className="invisible col-start-1 row-start-1">{text}</span>
    <span data-scramble={text} className="col-start-1 row-start-1 whitespace-nowrap">
      {text}
    </span>
  </span>
)

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

const scramble = (root: HTMLElement) => {
  if (!motionOk()) return
  root.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => {
    const text = el.dataset.scramble ?? ''
    gsap.fromTo(
      el,
      { '--p': 0 },
      {
        '--p': 1,
        duration: 0.7,
        ease: 'none',
        overwrite: true,
        onUpdate() {
          const done = Math.floor(this.progress() * text.length)
          el.textContent = text
            .split('')
            .map((char, i) => (i < done || char === ' ' ? char : GLYPHS[gsap.utils.random(0, GLYPHS.length - 1, 1)]))
            .join('')
        },
        onComplete: () => {
          el.textContent = text
        },
      },
    )
  })
}

// huruf merenggang: tiap huruf bergeser sedikit lebih jauh
const Spread = ({ text }: { text: string }) => (
  <>
    {text.split('').map((letter, i) => (
      <span
        key={i}
        className={`inline-block whitespace-pre transition-[translate,transform] duration-500 group-hover/roll:translate-x-[calc(var(--i)*0.06em)] group-focus-visible/roll:translate-x-[calc(var(--i)*0.06em)] ${ease}`}
        style={{ '--i': i } as CSSProperties}
      >
        {letter}
      </span>
    ))}
  </>
)

// huruf naik turun bergantian dari garis dasar
const Shift = ({ text }: { text: string }) => (
  <>
    {text.split('').map((letter, i) => (
      <span
        key={i}
        className={`inline-block whitespace-pre transition-[translate,transform] duration-300 motion-reduce:transform-none ${ease} ${
          i % 2
            ? 'group-hover/roll:translate-y-[0.1em] group-focus-visible/roll:translate-y-[0.1em]'
            : 'group-hover/roll:-translate-y-[0.1em] group-focus-visible/roll:-translate-y-[0.1em]'
        }`}
        style={{ transitionDelay: `${i * 30}ms` }}
      >
        {letter}
      </span>
    ))}
  </>
)

// tiap sosial media punya gerak teks sendiri
const nameEffects: Record<string, (text: string) => ReactNode> = {
  GitHub: (text) => <Scramble text={text} />,
  LinkedIn: (text) => <Spread text={text} />,
  Instagram: (text) => <Roll text={text} />,
  WhatsApp: (text) => <Shift text={text} />,
}

// ikon tertarik ke arah kursor
const magnet = (event: PointerEvent<HTMLElement>, on: boolean) => {
  if (event.pointerType !== 'mouse' || !motionOk()) return
  const row = event.currentTarget
  const r = row.getBoundingClientRect()

  gsap.to(row.querySelector('[data-magnet]'), {
    x: on ? ((event.clientX - r.left) / r.width - 0.5) * 24 : 0,
    y: on ? ((event.clientY - r.top) / r.height - 0.5) * 24 : 0,
    duration: 0.8,
    ease: 'expo.out',
    overwrite: true,
  })
}

function ContactCTA() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const tickerRef = useRef<gsap.core.Tween | null>(null)
  const direction = useRef(1)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  useGSAP(
    () => {
      const q = gsap.utils.selector(sectionRef)
      const mm = gsap.matchMedia()

      gsap.set(q('[data-overlay]'), { yPercent: 105 })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // tulisan berjalan terus, arahnya mengikuti arah scroll
        // totalTime awal dibuat besar supaya bisa berjalan mundur tanpa berhenti
        const ticker = gsap.to(q('[data-loop="headline"]'), { xPercent: -50, duration: 28, ease: 'none', repeat: -1 })
        ticker.totalTime(28 * 100)
        tickerRef.current = ticker

        gsap.to(q('[data-loop="hello"]'), { xPercent: -50, duration: 24, ease: 'none', repeat: -1 })

        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            if (direction.current === self.direction) return
            direction.current = self.direction
            gsap.to(ticker, { timeScale: self.direction, duration: 0.6, overwrite: true })
          },
        })

        // garis tipis ditarik dari kiri
        q('[data-rule]').forEach((el) => {
          gsap.from(el, {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 1.4,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          })
        })

        // paragraf muncul kata demi kata
        gsap.from(q('[data-word]'), {
          yPercent: 110,
          duration: 1,
          stagger: 0.03,
          ease: 'expo.out',
          scrollTrigger: { trigger: q('[data-words]')[0], start: 'top 88%', once: true },
        })

        // email tersusun dari tengah
        gsap.from(q('[data-char]'), {
          yPercent: 120,
          autoAlpha: 0,
          duration: 0.9,
          stagger: { each: 0.025, from: 'center' },
          ease: 'expo.out',
          scrollTrigger: { trigger: q('[data-email]')[0], start: 'top 92%', once: true },
        })

        // teks naik sambil miring
        q('[data-skew]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: '1em', skewY: 3, autoAlpha: 0 },
            {
              y: 0,
              skewY: 0,
              autoAlpha: 1,
              duration: 1.25,
              ease: 'expo.out',
              scrollTrigger: { trigger: el, start: 'top 92%', once: true },
            },
          )
        })

        return () => {
          tickerRef.current = null
        }
      })
    },
    { scope: sectionRef },
  )

  // ticker dan tulisan email bergeser mengikuti mouse
  const follow = (event: PointerEvent<HTMLElement>) => {
    if (!motionOk() || event.pointerType !== 'mouse') return
    const q = gsap.utils.selector(sectionRef)
    const x = event.clientX / window.innerWidth - 0.5
    const box = event.currentTarget.getBoundingClientRect()
    const y = (event.clientY - box.top) / box.height - 0.5
    const options = { duration: 1.2, ease: 'power3.out', overwrite: 'auto' as const }

    gsap.to(q('[data-ticker]'), { ...options, xPercent: x * 20 })
    gsap.to(q('[data-email]'), { ...options, xPercent: x * 6, yPercent: y * 20 })
  }

  // lapisan putih masuk dari bawah, keluar ke atas
  const sweep = (show: boolean) => {
    const overlay = gsap.utils.selector(sectionRef)('[data-overlay]')
    const duration = motionOk() ? (show ? 1 : 0.75) : 0

    if (show) {
      gsap.fromTo(
        overlay,
        { yPercent: 105 },
        { yPercent: 0, duration, ease: 'expo.out', overwrite: true },
      )
    } else {
      gsap.to(overlay, { yPercent: -105, duration, ease: 'expo.out', overwrite: true })
    }
  }

  // ticker melambat saat disentuh
  const slow = (on: boolean) => {
    if (!tickerRef.current) return
    gsap.to(tickerRef.current, {
      timeScale: direction.current * (on ? 0.2 : 1),
      duration: 0.6,
      overwrite: true,
    })
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <section
      id="contact"
      ref={sectionRef}
      onPointerMove={follow}
      className="relative overflow-clip bg-[var(--color-primary)] text-white"
    >
      <div className="flex flex-col gap-16 py-24 md:gap-24 md:py-32">
        <div className="container-shell">
          <span data-rule className="block h-px bg-white/40" />
          <div data-skew className="grid grid-cols-1 gap-6 pt-4 lg:grid-cols-12">
            <p
              aria-label="06 / Start a Conversation"
              onPointerEnter={(e) => scramble(e.currentTarget)}
              className="w-fit self-start text-sm font-bold lg:col-span-4"
            >
              <span aria-hidden="true">
                <Scramble text="06 / Start a Conversation" />
              </span>
            </p>
            <p data-words className="max-w-xl text-2xl font-bold leading-snug tracking-[-0.03em] md:text-4xl lg:col-span-8">
              {"Have a project in mind or simply want to explore an idea? I'd love to hear what you're working on."
                .split(' ')
                .map((word, i) => (
                  <span key={i}>
                    <span className="inline-block overflow-hidden align-top">
                      <span
                        data-word
                        className="inline-block bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 hover:bg-[length:100%_2px]"
                      >
                        {word}
                      </span>
                    </span>{' '}
                  </span>
                ))}
            </p>
          </div>
        </div>

        {/* Ticker besar */}
        <h2
          onPointerEnter={() => slow(true)}
          onPointerLeave={() => slow(false)}
          className="overflow-hidden font-display text-[clamp(4rem,13vw,12rem)] font-semibold leading-[1.1] tracking-[-0.06em]"
        >
          <span className="sr-only">Have a good idea? Let's make it real.</span>
          <span aria-hidden="true" data-ticker className="block">
            <span data-loop="headline" className="flex w-max whitespace-nowrap [--stroke:#fff]">
              {repeat("Have a good idea? Let's make it real")}
            </span>
          </span>
        </h2>

        <div>
          {/* Tombol email selebar layar */}
          <a
            href={`mailto:${EMAIL}?subject=Project%20Inquiry`}
            onPointerEnter={() => sweep(true)}
            onPointerLeave={() => sweep(false)}
            onFocus={() => sweep(true)}
            onBlur={() => sweep(false)}
            aria-label={`Email ${EMAIL}`}
            className="relative block overflow-hidden border-y border-white/40 py-10 text-center md:py-16"
          >
            <span
              data-email
              className="block break-all px-6 font-display text-[clamp(1.75rem,6vw,6rem)] font-semibold tracking-[-0.045em]"
            >
              {EMAIL.split('').map((char, i) => (
                <span key={i} data-char className="inline-block">
                  {char}
                </span>
              ))}
            </span>

            <span
              aria-hidden="true"
              data-overlay
              className="absolute inset-0 flex items-center overflow-hidden bg-white text-[var(--color-primary)]"
            >
              <span data-loop="hello" className="flex w-max whitespace-nowrap [--stroke:var(--color-primary)] font-display text-[clamp(2.5rem,7vw,7rem)] font-semibold tracking-[-0.05em]">
                {repeat('Say hello')}
              </span>
            </span>
          </a>

          <div className="container-shell flex justify-end">
            <button
              type="button"
              onClick={copy}
              className="group group/roll relative flex cursor-pointer items-center gap-3 overflow-hidden border-x border-b border-white/40 text-sm font-bold"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-0 origin-left scale-x-0 bg-white transition-[scale,transform] duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100 ${ease}`}
              />
              <span className="relative flex items-center gap-3 px-5 py-3 transition-[color] duration-300 group-hover:text-[var(--color-primary)] group-focus-visible:text-[var(--color-primary)]">
              <span aria-live="polite">
                <Roll text={copied ? 'Email copied' : 'Copy email'} />
              </span>
              {copied ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
              </span>
            </button>
          </div>
        </div>

        {/* Daftar sosial media */}
        <div className="container-shell">
          <ul className="group/list">
            {socials.map(({ name, handle, href, icon: Icon }, i) => (
              <li key={name}>
                <span data-rule className="block h-px bg-white/40" />
                <div data-skew>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${name}: ${handle}`}
                    onPointerEnter={(e) => scramble(e.currentTarget)}
                    onFocus={(e) => scramble(e.currentTarget)}
                    onPointerMove={(e) => magnet(e, true)}
                    onPointerLeave={(e) => magnet(e, false)}
                    className="group group/roll relative block transition-[opacity] duration-500 hover:!opacity-100 focus-visible:!opacity-100 group-hover/list:opacity-50"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 origin-bottom scale-y-0 bg-white transition-[scale,transform] duration-500 group-hover:scale-y-100 group-focus-visible:scale-y-100 ${ease}`}
                    />
                    <span className={`relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-5 transition-[color] duration-500 group-hover:text-[var(--color-primary)] group-focus-visible:text-[var(--color-primary)] md:grid-cols-12 md:py-7 ${ease}`}>
                        <span className={`relative text-sm font-bold tabular-nums transition-[translate,transform] duration-500 group-hover:translate-x-3 md:col-span-1 ${ease}`}>
                        0{i + 1}
                      </span>
                      <span className="relative flex items-center gap-4 font-display text-3xl font-bold tracking-[-0.05em] md:col-span-7 md:text-6xl">
                        <span data-magnet className="inline-block shrink-0">
                          <Icon
                            aria-hidden="true"
                            className={`h-6 w-6 transition-[rotate,scale,transform] duration-500 group-hover:rotate-[360deg] group-hover:scale-125 md:h-10 md:w-10 ${ease}`}
                          />
                        </span>
                        <span>{nameEffects[name](name)}</span>
                      </span>
                      <span className="relative hidden overflow-hidden text-sm md:col-span-3 md:block">
                        <span className={`block transition-[translate,transform] duration-500 group-hover:-translate-y-full ${ease}`}>
                          {handle}
                        </span>
                        <span className={`absolute inset-x-0 top-full font-bold transition-[translate,transform] duration-500 group-hover:-translate-y-full ${ease}`}>
                          Open {name}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={28}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className={`relative mr-3 justify-self-end transition-[rotate,transform] duration-500 group-hover:rotate-45 md:col-span-1 ${ease}`}
                      />
                    </span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
          <span data-rule className="block h-px bg-white/40" />
        </div>

        <div className="container-shell">
          <div data-skew className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <span
              aria-label="Usually reply within 1–2 business days"
              onPointerEnter={(e) => scramble(e.currentTarget)}
              className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/80"
            >
              <span aria-hidden="true">
                <Scramble text="Usually reply within 1–2 business days" />
              </span>
            </span>

            <Link to="/work" className="group group/roll inline-flex w-fit items-center gap-2 text-sm">
              <span className="relative pb-2">
                <Roll text="Explore selected work" />
                <span className="absolute inset-x-0 bottom-0 h-px origin-bottom-left scale-x-0 bg-white transition-[scale,transform] duration-700 group-hover:scale-x-100 group-focus-visible:scale-x-100" />
              </span>
              <ArrowUpRight
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className={`transition-[translate,transform] duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 ${ease}`}
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContactCTA