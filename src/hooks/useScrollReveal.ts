
import { useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function useScrollReveal<T extends HTMLElement>() {
  const containerRef = useRef<T | null>(null)

  useGSAP(
    () => {
      const root = containerRef.current
      if (!root) return

      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (reduceMotion) return

      // Individual editorial reveals
      const revealElements = gsap.utils.toArray<HTMLElement>(
        '[data-reveal]',
        root,
      )

      revealElements.forEach((element) => {
        gsap.fromTo(
          element,
          {
            autoAlpha: 0,
            y: 32,
            clipPath: 'inset(0 0 18% 0)',
          },
          {
            autoAlpha: 1,
            y: 0,
            clipPath: 'inset(0 0 0% 0)',
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })

      // Staggered group reveals
      const revealGroups = gsap.utils.toArray<HTMLElement>(
        '[data-reveal-stagger]',
        root,
      )

      revealGroups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>(
          '[data-reveal-item]',
        )

        if (!items.length) return

        gsap.fromTo(
          items,
          {
            autoAlpha: 0,
            y: 36,
            clipPath: 'inset(0 0 15% 0)',
          },
          {
            autoAlpha: 1,
            y: 0,
            clipPath: 'inset(0 0 0% 0)',
            duration: 0.9,
            stagger: 0.13,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: group,
              start: 'top 86%',
              once: true,
            },
          },
        )
      })
    },
    {
      scope: containerRef,
      dependencies: [],
    },
  )

  return containerRef
}
