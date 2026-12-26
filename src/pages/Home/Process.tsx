import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

import discoverImage from '../../assets/images/process/cari.webp'
import defineImage from '../../assets/images/process/plan.webp'
import designImage from '../../assets/images/process/desain.webp'
import developImage from '../../assets/images/process/dev.webp'
import deliverImage from '../../assets/images/process/cair.webp'

gsap.registerPlugin(useGSAP, ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const processSteps = [
  { number: '01', title: 'Discover', detail: 'Research & Strategy', image: discoverImage,
    description: 'I learn your goals, audience, challenges, and the opportunities behind your project.' },
  { number: '02', title: 'Define', detail: 'Planning & Direction', image: defineImage,
    description: 'I turn those insights into a clear direction, with scope, priorities, and a solid foundation.' },
  { number: '03', title: 'Design', detail: 'Visual & Experience', image: designImage,
    description: 'I shape the visual language and experience through concepts, systems, and interactions.' },
  { number: '04', title: 'Develop', detail: 'Engineering & Motion', image: developImage,
    description: 'I bring the design to life with careful code, responsive layouts, and purposeful motion.' },
  { number: '05', title: 'Deliver', detail: 'Testing & Launch', image: deliverImage,
    description: 'I refine, test, and prepare everything for launch so each detail works as intended.' },
]

const last = processSteps.length - 1
const ease = 'ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none'

const Roll = ({ text }: { text: string }) => (
  <>
    {text.split('').map((letter, i) => (
      <span key={i} className="inline-block h-[1.15em] leading-[1.15] [clip-path:inset(0_-0.15em)]">
        <span
          className={`relative block whitespace-pre transition-[translate,transform] duration-500 group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full ${ease}`}
          style={{ transitionDelay: `${i * 25}ms` }}
        >
          {letter}
          <span className="absolute left-0 top-full">{letter}</span>
        </span>
      </span>
    ))}
  </>
)

function Process() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const triggerRef = useRef<ScrollTrigger | null>(null)
  const [active, setActive] = useState(0)

  // Animasi masuk dan scroll (HP dan desktop)
  useGSAP(
    () => {
      const q = gsap.utils.selector(sectionRef)
      const stage = q('[data-stage]')[0] as HTMLElement

      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({
            defaults: { duration: 1.2, ease: 'expo.out' },
            scrollTrigger: { trigger: stage, start: 'top 70%', once: true },
          })
          .from(q('[data-rule]'), { scaleX: 0, transformOrigin: 'left center', ease: 'expo.inOut' }, 0)
          .from(q('[data-line]'), { yPercent: 110, stagger: 0.1 }, 0.35)
          .from(q('[data-fade]'), { y: 20, autoAlpha: 0, stagger: 0.08 }, 0.55)
          .from(
            q('[data-column]'),
            { clipPath: 'inset(100% 0% 0% 0%)', stagger: 0.09, ease: 'expo.inOut', clearProps: 'clipPath' },
            0.4,
          )

        triggerRef.current = ScrollTrigger.create({
          trigger: stage,
          pin: true,
          start: 'top top',
          end: () => `+=${window.innerHeight * 0.7 * last}`,
          snap: {
            snapTo: 1 / last,
            duration: { min: 0.25, max: 0.6 },
            delay: 0.1,
            ease: 'power2.inOut',
          },
          invalidateOnRefresh: true,
          onUpdate: (self) => setActive(Math.round(self.progress * last)),
        })

        return () => {
          triggerRef.current = null
        }
      })
    },
    { scope: sectionRef },
  )

  // Animasi ketika langkah aktif berubah
  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const panel = sectionRef.current?.querySelectorAll<HTMLElement>('[data-panel]')[active]
        if (!panel) return
        const q = gsap.utils.selector(panel)

        gsap
          .timeline({ defaults: { duration: 1, ease: 'expo.out' } })
          .from(q('[data-title]'), { yPercent: 110 }, 0.15)
          .from(q('[data-word]'), { y: 16, autoAlpha: 0, stagger: 0.018, duration: 0.7 }, 0.25)
          .fromTo(
            q('[data-photo]'),
            { clipPath: 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', ease: 'expo.inOut', duration: 1.1 },
            0.1,
          )
      })
    },
    { scope: sectionRef, dependencies: [active], revertOnUpdate: true },
  )

  const jump = (index: number) => {
    const next = gsap.utils.clamp(0, last, index)
    const trigger = triggerRef.current

    if (trigger) {
      window.scrollTo({
        top: trigger.start + (trigger.end - trigger.start) * (next / last),
        behavior: 'smooth',
      })
      return
    }

    setActive(next)
  }

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative overflow-clip border-t border-[#111] bg-white text-[#111]"
    >
      <div
        data-stage
        className="container-shell flex flex-col gap-8 bg-white py-20 max-lg:motion-safe:h-svh max-lg:motion-safe:gap-4 max-lg:motion-safe:pb-4 lg:h-svh lg:min-h-[42rem] lg:pb-8 lg:pt-24"
      >
        <header>
          <span data-rule className="block h-px bg-current" />

          <div className="flex flex-col justify-between gap-6 pt-4 max-lg:motion-safe:gap-3 md:flex-row md:items-end">
            <div>
              <p data-fade className="text-sm font-bold text-[var(--color-primary)]">
                05 / How I Work
              </p>
              <h2 className="mt-3 overflow-hidden pb-[0.1em] font-display text-4xl font-bold leading-[1.05] tracking-[-0.055em] max-md:motion-safe:mt-1 max-md:motion-safe:text-3xl md:text-6xl">
                <span data-line className="block">
                  Five steps, one flow.
                </span>
              </h2>
            </div>

            <div data-fade className="flex items-center gap-4">
              <p className="text-sm font-bold tabular-nums" aria-live="polite">
                {processSteps[active].number} / {processSteps[last].number}
              </p>

              {[
                { label: 'Previous step', icon: ArrowLeft, target: active - 1, disabled: active === 0 },
                { label: 'Next step', icon: ArrowRight, target: active + 1, disabled: active === last },
              ].map(({ label, icon: Icon, target, disabled }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  disabled={disabled}
                  onClick={() => jump(target)}
                  className="group relative grid h-12 w-12 cursor-pointer place-items-center overflow-hidden border border-current transition-[opacity] duration-300 disabled:cursor-default disabled:opacity-25"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 origin-bottom scale-y-0 bg-[var(--color-primary)] transition-[scale,transform] duration-300 group-enabled:group-hover:scale-y-100 ${ease}`}
                  />
                  <Icon
                    size={18}
                    aria-hidden="true"
                    className="relative transition-[color] duration-300 group-enabled:group-hover:text-white"
                  />
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Process Steps */}
        <ol className="flex flex-col border-b border-current max-lg:motion-safe:min-h-0 max-lg:motion-safe:flex-1 lg:min-h-0 lg:flex-1 lg:flex-row lg:border-r">
          {processSteps.map((step, i) => {
            const open = active === i

            return (
              <li
                data-column
                key={step.number}
                className={`relative min-w-0 border-t border-current lg:basis-0 lg:border-l lg:transition-[flex-grow] lg:duration-700 ${ease} ${
                  open
                    ? 'max-lg:motion-safe:flex max-lg:motion-safe:min-h-0 max-lg:motion-safe:flex-1 max-lg:motion-safe:flex-col lg:grow-[7]'
                    : 'max-lg:motion-safe:shrink-0 lg:grow'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0 z-10 h-[3px] bg-[var(--color-primary)] transition-[width] duration-700 ${ease} ${
                    i <= active ? 'w-full' : 'w-0'
                  }`}
                />

                <button
                  type="button"
                  aria-expanded={open}
                  aria-label={`${step.number} ${step.title}`}
                  onClick={() => jump(i)}
                  className={`group group/roll relative flex w-full cursor-pointer items-baseline gap-4 overflow-hidden py-4 text-left max-lg:motion-safe:shrink-0 max-lg:motion-safe:py-2 lg:absolute lg:inset-0 lg:flex-col lg:items-start lg:justify-between lg:p-4 ${ease}`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 origin-bottom scale-y-0 bg-[var(--color-primary)] transition-[scale,transform] duration-500 group-hover:scale-y-100 group-focus-visible:scale-y-100 ${ease}`}
                  />
                  <span
                    aria-hidden="true"
                    className="relative text-sm font-bold tabular-nums transition-[color] duration-500 group-hover:text-white group-focus-visible:text-white"
                  >
                    <Roll text={step.number} />
                  </span>
                  <span
                    aria-hidden="true"
                    className="relative font-display text-3xl font-bold tracking-[-0.04em] transition-[color] duration-500 group-hover:text-white group-focus-visible:text-white max-lg:motion-safe:text-2xl lg:rotate-180 lg:[writing-mode:vertical-rl] xl:text-5xl"
                  >
                    <Roll text={step.title} />
                  </span>
                </button>

                <div
                  data-panel
                  className={`grid transition-[grid-template-rows,visibility,opacity] duration-500 lg:absolute lg:inset-0 lg:block lg:overflow-hidden lg:bg-white ${ease} ${
                    open
                      ? 'visible grid-rows-[1fr] opacity-100 max-lg:motion-safe:min-h-0 max-lg:motion-safe:flex-1'
                      : 'invisible grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="min-h-0 overflow-hidden max-lg:motion-safe:h-full lg:h-full">
                    <div className="flex flex-col gap-5 pb-8 max-lg:motion-safe:h-full max-lg:motion-safe:gap-2 max-lg:motion-safe:pb-3 lg:h-full lg:w-[min(52vw,56rem)] lg:p-6">
                      <p className="text-sm font-bold">
                        <span className="hidden tabular-nums lg:mr-4 lg:inline">{step.number}</span>
                        {step.detail}
                      </p>

                      <h3 className="overflow-hidden pb-[0.12em] font-display text-6xl font-bold leading-none tracking-[-0.065em] max-lg:motion-safe:hidden xl:text-8xl">
                        <span data-title className="group/roll inline-block">
                          <Roll text={step.title} />
                        </span>
                      </h3>

                      <p className="max-w-md text-base leading-7 max-lg:motion-safe:text-sm max-lg:motion-safe:leading-6 md:text-lg md:leading-8">
                        {step.description.split(' ').map((word, w) => (
                          <span key={w}>
                            <span
                              data-word
                              className="inline-block transition-[background-color,color] duration-300 hover:bg-[var(--color-primary)] hover:text-white"
                            >
                              {word}
                            </span>{' '}
                          </span>
                        ))}
                      </p>

                      {/* Image - tampil utuh tanpa zoom atau crop */}
                      <div
                        data-photo
                        className="relative aspect-[4/3] w-full overflow-hidden bg-white max-lg:motion-safe:aspect-auto max-lg:motion-safe:min-h-0 max-lg:motion-safe:flex-1 lg:aspect-auto lg:min-h-0 lg:flex-1"
                      >
                        <img
                          src={step.image}
                          alt={`${step.title} process`}
                          className="absolute inset-0 h-full w-full object-contain"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

export default Process