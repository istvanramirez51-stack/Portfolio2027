
import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

type HeroStackProps = {
  isReady: boolean
}

function HeroStack({ isReady }: HeroStackProps) {
  const heroRef = useRef<HTMLElement | null>(null)

  useGSAP(
    () => {
      if (!isReady) return

      const root = heroRef.current
      if (!root) return

      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (reduceMotion) {
    gsap.set(
        '.hero-top, .hero-label, .hero-title, .hero-description, .hero-card, .hero-bottom',
        {
        clearProps: 'all',
        },
    )
    return
    }

      const timeline = gsap.timeline({
        defaults: {
          ease: 'power4.out',
        },
      })

      timeline
        .fromTo(
          '.hero-top',
          { y: -20, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8 },
        )
        .fromTo(
          '.hero-label',
          { y: 25, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7 },
          '-=0.4',
        )
        .fromTo(
          '.hero-title',
          { y: 70, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.1 },
          '-=0.35',
        )
        .fromTo(
          '.hero-description',
          { y: 30, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8 },
          '-=0.55',
        )
        .fromTo(
            '.hero-card',
            { y: 80, autoAlpha: 0 },
            {
                y: 0,
                autoAlpha: 1,
                duration: 1,
                stagger: 0.15,
            },
            '-=0.7',
            )
        .fromTo(
          '.hero-bottom',
          { y: 20, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7 },
          '-=0.5',
        )

      return () => timeline.kill()
    },
    {
      scope: heroRef,
      dependencies: [isReady],
      revertOnUpdate: true,
    },
  )

  return (
    <section
      ref={heroRef}
      id="home"
      className={`hero-stack relative min-h-[90svh] overflow-hidden bg-white ${
        isReady ? 'is-ready' : ''
        }`}
    >
      <div className="container-shell flex min-h-[90svh] flex-col justify-between py-10 md:py-16">
        <div className="hero-top flex items-center justify-between">
          <span className="eyebrow text-[var(--color-primary)]">
            Independent Creative Studio
          </span>

          <span className="eyebrow text-[#5273bd]">
            Zürich / Switzerland
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-14 py-16 lg:grid-cols-12 lg:gap-8">
          <div className="relative z-10 lg:col-span-7">
            <p className="hero-label eyebrow mb-8 text-[var(--color-primary)]">
              Design / Technology / Creativity
            </p>

            <h1 className="hero-title max-w-4xl font-display text-6xl leading-[0.9] font-semibold tracking-[-0.07em] md:text-7xl lg:text-[clamp(5rem,8vw,8.5rem)]">
              We build
              <br />
              <span className="text-[#5273bd]">digital</span>
              <br />
              experiences.
            </h1>

            <div className="hero-description mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-sm text-sm leading-7 text-[#5273bd] md:text-base">
                An independent creative development studio
                shaping meaningful digital experiences through
                design, technology, and craftsmanship.
              </p>

              <Link
                to="/work"
                className="group inline-flex w-fit items-center gap-3 text-sm font-medium transition-colors hover:text-[var(--color-primary)]"
              >
                Explore our work
                <ArrowUpRight
                  size={18}
                  className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>

          <div className="hero-visual relative mx-auto flex aspect-[4/5] w-full max-w-md items-center justify-center lg:col-span-5">
            <div className="hero-card hero-card-back">
              <span>02 / DESIGN</span>
              <div className="hero-card-shape" />
              <span>VISUAL SYSTEMS</span>
            </div>

            <div className="hero-card hero-card-middle">
              <span>03 / DIGITAL</span>

              <div className="hero-card-middle-content">
                <span>IDEAS</span>
                <span>INTO</span>
                <span>REALITY.</span>
              </div>

              <span>CREATIVE DEVELOPMENT</span>
            </div>

            <div className="hero-card hero-card-front">
              <span>01 / STUDIO</span>

              <div className="hero-card-front-content">
                <span>ZÜRICH</span>
                <span>COBALT.</span>
              </div>

              <div className="hero-card-footer">
                <span>DESIGN × TECHNOLOGY</span>
                <ArrowUpRight size={20} />
              </div>
            </div>

            <span className="hero-visual-index">
              SELECTED DIRECTION / 001
            </span>
          </div>
        </div>

        <div className="hero-bottom flex flex-col justify-between gap-4 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:items-center">
          <span className="eyebrow text-[#5273bd]">
            Thoughtful Digital Experiences
          </span>

          <span className="eyebrow text-[#5273bd]">
            Scroll to Explore ↓
          </span>
        </div>
      </div>
    </section>
  )
}

export default HeroStack
