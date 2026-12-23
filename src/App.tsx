
import { useCallback, useState } from 'react'

import OpeningIntro from './components/sections/OpeningIntro'

function App() {
  const [introComplete, setIntroComplete] = useState(false)

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true)
  }, [])

  return (
    <>
      <OpeningIntro onComplete={handleIntroComplete} />

      <main
        className={`min-h-screen bg-[#F7F7F5] text-[#111111] transition-opacity duration-700 ${
          introComplete ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-6">
          <div className="text-center">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-[#002FA7]">
              Creative Development Studio
            </p>

            <h1 className="text-5xl font-bold tracking-tight md:text-7xl">
              Immanuel<span className="text-[#002FA7]">.</span>
            </h1>

            <p className="mt-6 text-sm text-neutral-500">
              Digital experiences through design and technology.
            </p>
          </div>
        </div>
      </main>
    </>
  )
}

export default App
