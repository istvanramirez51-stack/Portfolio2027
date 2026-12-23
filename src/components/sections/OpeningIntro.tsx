import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

type OpeningIntroProps = {
  onComplete: () => void
}

const NAME = 'IMMANUEL.'
// setiap slide: teks, warna, dan bentuk mask (dari -> ke)
const SLIDES = [
  { lines: ['Design'], bg: '#111111', ink: '#ffffff', at: 0, // tampil sejak frame pertama
    from: 'circle(150% at 50% 50%)', to: 'circle(150% at 50% 50%)' },
  { lines: ['Animate'], bg: '#ffffff', ink: '#111111', at: 1.2, // sapuan diagonal
    from: 'polygon(0% 0%, 0% 0%, -40% 100%, -40% 100%)', to: 'polygon(0% 0%, 140% 0%, 100% 100%, -40% 100%)' },
  { lines: ['Create'], bg: 'var(--color-primary)', ink: '#ffffff', at: 2.3, // naik dari bawah
    from: 'inset(100% 0% 0% 0%)', to: 'inset(0% 0% 0% 0%)' },
  { lines: ['Welcome', 'To My', 'Portfolio'], bg: '#111111', ink: '#ffffff', at: 3.4, // membuka dari tengah
    from: 'inset(0% 50% 0% 50%)', to: 'inset(0% 0% 0% 0%)' },
]

const Letters = () => (
  <>
    {NAME.split('').map((letter, i) => (
      <span key={i} className="block overflow-hidden pr-[0.04em]">
        <span data-letter={i} className="block" style={{ transform: 'translateY(115%)' }}>
          {letter}
        </span>
      </span>
    ))}
  </>
)

// isi layar intro
const Scene = () => (
  <div className="flex h-full flex-col justify-between px-5 pb-[calc(env(safe-area-inset-bottom,0px)+6rem)] pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] md:px-10">
    <div className="relative z-10 flex items-start justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.14em]">
      <span className="bg-black px-2 py-1">Immanuel — Portfolio</span>
      <span data-count className="bg-black px-2 py-1 tabular-nums">000</span>
    </div>

    {/* 4 teks: tiap slide menutup slide sebelumnya lewat mask */}
    {SLIDES.map((slide, i) => (
      <div
        key={slide.lines[0]}
        data-slide={i}
        className="absolute inset-0 flex items-center justify-center"
        style={{ background: slide.bg, color: slide.ink, clipPath: slide.from }}
      >
        <div
          data-text={i}
          className={`text-center font-display font-bold leading-[1.1] tracking-[-0.05em] ${
            slide.lines.length > 1
              ? 'text-[15vw] landscape:text-[min(9vw,20svh)]'
              : 'italic text-[19vw] landscape:text-[min(14vw,30svh)]'
          }`}
        >
          {slide.lines.map((line) => (
            <span key={line} className="block px-3">
              {line}
            </span>
          ))}
        </div>
      </div>
    ))}

    {/* nama: tegak di HP (portrait), mendatar di layar lebar */}
    <div
      data-name
      className="absolute inset-0 flex items-center justify-center bg-[var(--color-primary)]"
      style={{ clipPath: 'inset(0% 0% 100% 0%)' }}
    >
      <div className="relative whitespace-nowrap font-display text-[min(17vw,40svh)] font-bold leading-none tracking-[-0.05em] portrait:-rotate-90 portrait:text-[min(15svh,36vw)]">
        <div className="flex" style={{ color: 'rgba(255,255,255,0.22)' }}>
          <Letters />
        </div>
        {/* lapisan putih, dibuka mask mengikuti hitungan */}
        <div data-fill className="absolute inset-0 flex" style={{ clipPath: 'inset(0% 100% 0% 0%)' }}>
          <Letters />
        </div>
      </div>
    </div>

    <span className="relative z-10 self-start bg-black px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em]">Front End Developer</span>
  </div>
)

function OpeningIntro({ onComplete }: OpeningIntroProps) {
  const [isVisible, setIsVisible] = useState(true)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)

  // simpan di ref supaya intro tidak mengulang saat parent render ulang
  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  // kunci scroll selama intro tampil
  useEffect(() => {
    if (!isVisible) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [isVisible])

  useGSAP(
    () => {
      const q = gsap.utils.selector(rootRef)
      const finish = () => {
        setIsVisible(false)
        onCompleteRef.current()
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(q('[data-letter]'), { y: 0, yPercent: 0 })
        gsap.set(q('[data-fill], [data-name]'), { clipPath: 'none' })
        timelineRef.current = gsap
          .timeline({ onComplete: finish })
          .to(rootRef.current, { autoAlpha: 0, duration: 0.4 }, 0.8)
        return
      }

      const counter = { value: 0 }
      const numbers = q('[data-count]')
      let last = -1

      const tl = gsap.timeline({ paused: true, onComplete: finish })
      timelineRef.current = tl

      // transisi mask antar 4 teks, isi teks ikut mengecil pelan
      SLIDES.forEach((slide, i) => {
        tl.fromTo(
          q(`[data-slide="${i}"]`),
          { clipPath: slide.from },
          { clipPath: slide.to, duration: 0.75, ease: 'expo.inOut', immediateRender: false },
          slide.at,
        )
        tl.fromTo(
          q(`[data-text="${i}"]`),
          { scale: 1.35 },
          { scale: 1, duration: 1.3, ease: 'power3.out' },
          slide.at,
        )
      })

      // transisi terakhir: mask turun membuka layar nama
      tl.to(q('[data-name]'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut' }, 4.9)

      // nama: huruf naik, lalu mask putih menyapu
      tl.fromTo(
        q('[data-letter]'),
        { y: 0, yPercent: 115 },
        {
          yPercent: 0,
          duration: 0.9,
          ease: 'expo.out',
          // indeks dipakai agar semua salinan bergerak bersamaan
          stagger: (_: number, el: HTMLElement) => Number(el.dataset.letter) * 0.045,
        },
        5.2,
      )
      tl.to(q('[data-fill]'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' }, 5.6)

      // hitungan berjalan sepanjang intro
      tl.to(
        counter,
        {
          value: 100,
          duration: 6.4,
          ease: 'power1.inOut',
          onUpdate: () => {
            const value = Math.round(counter.value)
            if (value === last) return
            last = value
            numbers.forEach((el) => {
              el.textContent = String(value).padStart(3, '0')
            })
          },
        },
        0,
      )

      // keluar: layar membuka dari garis tengah ke atas dan bawah
      const gap = { h: 0 }
      tl.to(q('[data-skip]'), { autoAlpha: 0, duration: 0.2 }, 'exit')
      tl.fromTo(q('[data-seam]'), { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'expo.inOut' }, 'exit')
      tl.set(q('[data-seam]'), { autoAlpha: 0 }, 'exit+=0.4')
      tl.to(
        gap,
        {
          h: 101,
          duration: 0.9,
          ease: 'expo.inOut',
          onUpdate: () => {
            const top = 50 - gap.h / 2
            const bottom = 50 + gap.h / 2
            rootRef.current!.style.clipPath = `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 0% ${top}%, 0% ${bottom}%, 100% ${bottom}%, 100% ${top}%, 0% ${top}%)`
          },
        },
        'exit+=0.35',
      )

      let cancelled = false
      const fonts = Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 800)),
      ])
      fonts.then(() => {
        // dua frame: pastikan layar pertama sudah tampil
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (!cancelled) tl.play()
          }),
        )
      })

      return () => {
        cancelled = true
      }
    },
    { scope: rootRef },
  )

  const handleSkip = () => {
    const tl = timelineRef.current
    if (!tl) return
    if (tl.labels.exit !== undefined && tl.time() < tl.labels.exit) tl.seek('exit').play()
  }

  if (!isVisible) return null

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[9999] touch-none overflow-hidden overscroll-none"
      style={{ color: '#fff' }}
    >
      <span className="sr-only" role="status">
        Welcome to Immanuel's portfolio
      </span>

      {/* cukup satu salinan layar supaya ringan di HP */}
      <div aria-hidden="true" className="absolute inset-0 bg-[var(--color-primary)]">
        <Scene />
      </div>

      {/* garis potong sebelum layar terbelah */}
      <div data-seam aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-white" style={{ transform: 'scaleX(0)' }} />

      <button
        data-skip
        type="button"
        onClick={handleSkip}
        className="absolute bottom-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] right-5 z-10 bg-black min-h-12 touch-manipulation cursor-pointer border border-white/50 px-6 font-mono text-[11px] uppercase tracking-[0.14em] transition-[background-color,scale,transform] duration-300 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white active:scale-95 md:right-10"
      >
        Skip intro ↗
      </button>
    </div>
  )
}

export default OpeningIntro