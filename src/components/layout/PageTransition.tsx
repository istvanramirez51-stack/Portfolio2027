import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { projects } from '../../data/projects'

// huruf digambar sendiri (tinggi 200) supaya tajam dan tidak tergantung font
const O = 'M102 -2a102 102 0 1 1 0 204a102 102 0 1 1 0-204ZM102 42a58 58 0 1 0 0 116a58 58 0 1 0 0-116Z'

// huruf untuk kata per kategori: [path, lebar]
const letterShapes: Record<string, [string, number]> = {
  A: ['M70 0H130L200 200H153L141 162H59L47 200H0ZM71 124H129L100 36Z', 200],
  D: ['M0 0H80C142 0 184 40 184 100S142 200 80 200H0ZM44 40V160H80C116 160 138 136 138 100S116 40 80 40Z', 184],
  E: ['M0 0H150V40H44V80H136V120H44V160H150V200H0Z', 150],
  F: ['M0 0H150V40H44V84H136V124H44V200H0Z', 150],
  G: ['M190 62H140C132 48 119 42 103 42C71 42 50 66 50 100S71 158 104 158C128 158 144 146 148 126H100V88H196V100C196 162 158 202 102 202C42 202 2 160 2 100S42 -2 104 -2C146 -2 178 22 190 62Z', 196],
  I: ['M0 0H44V200H0Z', 44],
  L: ['M0 0H44V160H140V200H0Z', 140],
  N: ['M0 0H48L136 128V0H180V200H132L44 72V200H0Z', 180],
  O: [O, 204],
  P: ['M0 0H96C144 0 170 26 170 68S144 136 96 136H44V200H0ZM44 40V96H92C112 96 125 86 125 68S112 40 92 40Z', 170],
  R: ['M0 0H96C140 0 166 24 166 64C166 94 150 114 124 123L172 200H122L80 128H44V200H0ZM44 40V90H92C110 90 121 80 121 65S110 40 92 40Z', 172],
  S: ['M150 52H106C104 40 94 36 78 36C60 36 50 43 50 54C50 66 62 70 90 76C134 86 160 100 160 140C160 180 126 202 80 202C32 202 2 178 0 136H46C48 154 60 164 82 164C102 164 114 156 114 143C114 129 100 125 72 119C28 109 6 92 6 56C6 20 36 -2 80 -2C124 -2 148 18 150 52Z', 160],
}

const GAP = 18

// menyusun kata. huruf pertama harus punya batang kiri (P, L, F) sebagai pintu zoom
const buildWord = (text: string) => {
  let x = 0
  const glyphs = text.split('').map((letter) => {
    const [d, width] = letterShapes[letter]
    const glyph = { x, d }
    x += width + GAP
    return glyph
  })

  return { width: x - GAP, stem: { x: 22, y: 100 }, glyphs }
}

// stem: batang huruf yang jadi pintu, diperbesar sampai memenuhi layar
const words = {
  work: {
    width: 860,
    stem: { x: 686 + 22, y: 100 }, // batang huruf K
    glyphs: [
      { x: 0, d: 'M0 0H44L76 132L108 0H148L180 132L212 0H256L204 200H162L128 70L94 200H52Z' },
      { x: 274, d: O },
      { x: 496, d: 'M0 0H96C140 0 166 24 166 64C166 94 150 114 124 123L172 200H122L80 128H44V200H0ZM44 40V90H92C110 90 121 80 121 65S110 40 92 40Z' },
      { x: 686, d: 'M0 0H44V82L112 0H168L92 90L174 200H118L72 134L44 165V200H0Z' },
    ],
  },
  home: {
    width: 802,
    stem: { x: 22, y: 100 }, // batang kiri huruf H
    glyphs: [
      { x: 0, d: 'M0 0H44V78H126V0H170V200H126V122H44V200H0Z' },
      { x: 188, d: O },
      { x: 410, d: 'M0 0H52L112 108L172 0H224V200H180V80L130 170H94L44 80V200H0Z' },
      { x: 652, d: 'M0 0H150V40H44V80H136V120H44V160H150V200H0Z' },
    ],
  },
  pos: buildWord('POS'),
  landing: buildWord('LANDING'),
  presale: buildWord('PRESALE'),
  free: buildWord('FREE'),
}

const HEIGHT = 200
const STEM_WIDTH = 44
const STEM_HEIGHT = 200

type Transition = {
  mode: 'zoom' | 'curtain' // zoom: menembus batang huruf, curtain: tirai dari bawah
  word: keyof typeof words
  caption: 'work' | 'home' | 'detail'
}

// halaman detail proyek, contoh: /work/point-of-sale
const isDetail = (path: string) => /^\/work\/[^/]+/.test(path)

// cari proyek dari alamat halaman detail
const findProject = (path: string) => projects.find((item) => path.split('/')[2] === item.slug)

// kata pembuka sesuai kategori proyek, kalau tidak ada yang cocok pakai WORK
const categoryWord = (path: string): keyof typeof words => {
  const project = findProject(path)
  if (!project) return 'work'

  // category dicek dulu, baru tags
  for (const text of [project.category, project.tags.join(' ')]) {
    const value = String(text).toLowerCase()
    if (/pre[\s-]?sale/.test(value)) return 'presale'
    if (/\bfree\b/.test(value)) return 'free'
    if (/landing/.test(value)) return 'landing'
    if (/\bpos\b|point[\s-]of[\s-]sale/.test(value)) return 'pos'
  }

  return 'work'
}

// menentukan animasi berdasarkan halaman asal dan tujuan, null = tanpa animasi
const getTransition = (from: string, to: string): Transition | null => {
  if (from === to) return null

  const fromWork = from === '/work' || isDetail(from)

  if (isDetail(to) && (from === '/' || fromWork)) return { mode: 'zoom', word: categoryWord(to), caption: 'detail' }
  if (from === '/' && to === '/work') return { mode: 'zoom', word: 'work', caption: 'work' }
  if (fromWork && to === '/') return { mode: 'curtain', word: 'home', caption: 'home' }
  if (isDetail(from) && to === '/work') return { mode: 'curtain', word: 'work', caption: 'work' }

  return null
}

function PageTransition() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const busy = useRef(false)

  useEffect(() => {
    const play = (to: string, hash: string, transition: Transition) => {
      const curtain = transition.mode === 'curtain'
      const root = rootRef.current
      const canvas = root?.querySelector('canvas')
      const ctx = canvas?.getContext('2d')
      if (!root || !canvas || !ctx) return navigate(to)

      const q = gsap.utils.selector(root)
      const word = words[transition.word]
      const vw = window.innerWidth
      const vh = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(vw * dpr)
      canvas.height = Math.round(vh * dpr)

      const color = getComputedStyle(root).getPropertyValue('--color-primary').trim()
      const base = Math.min((vw * 0.9) / word.width, (vh * 0.6) / HEIGHT)
      const maxZoom = Math.max(vw / (base * STEM_WIDTH), vh / (base * STEM_HEIGHT)) * 1.15
      const startX = vw / 2 + (word.stem.x - word.width / 2) * base
      const shapes = word.glyphs.map((g) => ({ x: g.x, path: new Path2D(g.d) }))

      // nilai yang dianimasikan GSAP, canvas digambar ulang dari sini
      const state = { zoom: 0, hole: 0, ink: 1 }
      const letters = shapes.map(() => ({ y: curtain ? -220 : 220 }))

      const render = () => {
        // perbesaran eksponensial terasa konstan di mata, batang huruf digeser ke tengah
        const scale = base * Math.pow(maxZoom, state.zoom)
        const shift = Math.sin((Math.min(state.zoom * 1.6, 1) * Math.PI) / 2)
        const x = gsap.utils.interpolate(startX, vw / 2, shift)
        const place = (offset: number) => {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          ctx.translate(x, vh / 2)
          ctx.scale(scale, scale)
          ctx.translate(offset - word.stem.x, -word.stem.y)
        }

        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
        ctx.fillStyle = color
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        // lubang berbentuk huruf: halaman di belakang terlihat
        if (state.hole > 0) {
          ctx.globalCompositeOperation = 'destination-out'
          ctx.fillStyle = '#000'
          shapes.forEach((shape) => {
            place(shape.x)
            ctx.fill(shape.path, 'evenodd')
          })
          ctx.globalCompositeOperation = 'source-over'
        }

        // huruf putih, dipotong supaya muncul dari balik masker
        if (state.ink > 0) {
          ctx.globalAlpha = state.ink
          ctx.fillStyle = '#fff'
          shapes.forEach((shape, i) => {
            place(shape.x)
            ctx.save()
            ctx.beginPath()
            ctx.rect(-20, -6, 300, 212)
            ctx.clip()
            ctx.translate(0, letters[i].y)
            ctx.fill(shape.path, 'evenodd')
            ctx.restore()
          })
        }
      }

      busy.current = true
      // dibaca Hero untuk melewati intro
      document.documentElement.dataset.transition = 'true'
      const timeline = gsap.timeline({
        onUpdate: render,
        onComplete: () => {
          gsap.set(root, { visibility: 'hidden' })
          busy.current = false
          delete document.documentElement.dataset.transition
        },
      })
      timelineRef.current = timeline

      // keadaan awal, supaya sisa animasi sebelumnya tidak terbawa
      gsap.set(root, { yPercent: 0 })
      gsap.set(q('[data-label]'), { yPercent: 110 })
      gsap.set(q('[data-rule]'), { scaleX: 0, transformOrigin: 'left center' })
      render()

      if (transition.caption === 'detail') {
        const category = root.querySelector('[data-category]')
        const path = new URL(to, window.location.origin).pathname
        if (category) category.textContent = findProject(path)?.category ?? 'Selected Work'
      }

      const labels = q(`[data-caption="${transition.caption}"] [data-label]`)

      // ganti halaman di balik layar, tunggu halaman tujuan selesai dirender
      const swap = () => {
        navigate(to)
        window.scrollTo(0, 0)
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
            timeline.play()
          }),
        )
      }

      if (!curtain) {
        // ZOOM: layar memudar masuk, huruf naik, lalu zoom menembus batang huruf
        timeline
          .fromTo(root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'sine.inOut' })
          .to(letters, { y: 0, duration: 1, stagger: 0.07, ease: 'power4.out' }, 0.15)
          .to(q('[data-rule]'), { scaleX: 1, duration: 1, ease: 'power3.inOut' }, 0.15)
          .to(labels, { yPercent: 0, duration: 0.8, stagger: 0.08, ease: 'power4.out' }, 0.35)
          .addPause('-=0.2', swap)
          .set(state, { hole: 1 })
          .to(state, { ink: 0, duration: 0.6, ease: 'sine.inOut' })
          .to(labels, { yPercent: -110, duration: 0.5, stagger: 0.04, ease: 'power2.in' }, '<')
          .to(q('[data-rule]'), { scaleX: 0, transformOrigin: 'right center', duration: 0.6, ease: 'power2.inOut' }, '<')
          .to(state, { zoom: 1, duration: 1.5, ease: 'power3.inOut' }, '<0.2')
          .to(root, { autoAlpha: 0, duration: 0.25, ease: 'none' })
        return
      }

      // TIRAI: tirai naik dari bawah, huruf jatuh dari atas, lalu tirai terangkat.
      // yang digeser seluruh lapisan (CSS transform), jadi tidak perlu digambar ulang
      timeline
        .set(root, { visibility: 'visible', opacity: 1 })
        .fromTo(root, { yPercent: 100 }, { yPercent: 0, duration: 1, ease: 'power3.inOut' }, 0)
        .to(letters, { y: 0, duration: 1, stagger: { each: 0.07, from: 'end' }, ease: 'power4.out' }, 0.5)
        .to(q('[data-rule]'), { scaleX: 1, duration: 1, ease: 'power3.inOut' }, 0.5)
        .to(labels, { yPercent: 0, duration: 0.8, stagger: 0.08, ease: 'power4.out' }, 0.7)
        .addPause('-=0.2', swap)
        .set(state, { hole: 1 })
        .to(state, { ink: 0, duration: 0.6, ease: 'sine.inOut' })
        // tirai sudah mulai terangkat sebelum jendela selesai terbuka, tanpa jeda
        .to(root, { yPercent: -100, duration: 1.2, ease: 'power3.inOut' }, '<0.25')
    }

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

      const link = (event.target as Element).closest?.('a')
      if (!link || link.target === '_blank' || link.origin !== window.location.origin) return
      const transition = getTransition(pathname, link.pathname)
      if (!transition) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      // dicegat sebelum React Router sempat berpindah
      event.preventDefault()
      if (!busy.current) play(link.pathname + link.search + link.hash, link.hash, transition)
    }

    // capture: berjalan lebih dulu daripada onClick milik Link
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [pathname, navigate])

  useEffect(
    () => () => {
      timelineRef.current?.kill()
      delete document.documentElement.dataset.transition
    },
    [],
  )

  return (
    <div ref={rootRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 100, visibility: 'hidden', willChange: 'transform, opacity' }}>
      <canvas style={{ display: 'block', width: '100%', height: '100%' }} />

      <div className="container-shell absolute inset-x-0 bottom-0 pb-10 text-sm font-bold" style={{ color: '#fff' }}>
        <span data-rule className="block h-px bg-white" />
        {/* semua keterangan ditumpuk di sel grid yang sama */}
        <div className="pt-3">
          <div className="grid overflow-hidden">
            <div data-caption="work" className="flex justify-between gap-4" style={{ gridArea: '1 / 1' }}>
              <span data-label className="block">Selected Work</span>
              <span data-label className="block tabular-nums">
                {String(projects.length).padStart(2, '0')} Projects
              </span>
            </div>
            <div data-caption="home" className="flex justify-between gap-4" style={{ gridArea: '1 / 1' }}>
              <span data-label className="block">Back to Home</span>
              <span data-label className="block">Index</span>
            </div>
            <div data-caption="detail" className="flex justify-between gap-4" style={{ gridArea: '1 / 1' }}>
              <span data-label className="block">Case Study</span>
              <span data-label data-category className="block">Selected Work</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PageTransition