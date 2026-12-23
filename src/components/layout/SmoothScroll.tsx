import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import {
  setLenisInstance,
  lenisInstance,
} from '../../utils/lenis'

gsap.registerPlugin(ScrollTrigger)

function SmoothScroll() {
  const location = useLocation()
  const hasMounted = useRef(false)

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (reduceMotion) return

    const lenis = new Lenis({
      autoRaf: false,
      smoothWheel: true,
      lerp: 0.075,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
      anchors: true,
    })

    setLenisInstance(lenis)

    const raf = (time: number) => {
      lenis.raf(time * 1000)
    }

    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      lenis.off('scroll', ScrollTrigger.update)
      gsap.ticker.remove(raf)
      gsap.ticker.lagSmoothing(500, 33) // kembalikan ke bawaan GSAP
      lenis.destroy()
      setLenisInstance(null)
    }
  }, [])

  useEffect(() => {
    const isInitialLoad = !hasMounted.current
    hasMounted.current = true

    // Always start from Hero on the first page load.
    if (isInitialLoad && window.location.hash) {
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search,
      )
    }

    const hash = isInitialLoad ? '' : window.location.hash

    const frame = requestAnimationFrame(() => {
      // Hitung ulang posisi trigger sebelum scroll ke tujuan
      ScrollTrigger.refresh()

      if (hash) {
        const target = document.querySelector<HTMLElement>(hash)

        if (target) {
          if (lenisInstance) {
            lenisInstance.scrollTo(target, {
              offset: -96,
              duration: 1.2,
            })
          } else {
            // reduced motion: lompat langsung tanpa animasi
            target.scrollIntoView()
          }
        }
      } else if (lenisInstance) {
        lenisInstance.scrollTo(0, { immediate: true })
      } else {
        window.scrollTo(0, 0)
      }
    })

    return () => cancelAnimationFrame(frame)
  }, [location.pathname, location.hash])

  return null
}

export default SmoothScroll