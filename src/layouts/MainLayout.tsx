import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navigation from '../components/navigation/Navigation'
import Footer from '../components/layout/Footer'
import PageTransition from '../components/layout/PageTransition'
import SmoothScroll from '../components/layout/SmoothScroll'
import OpeningIntro from '../components/sections/OpeningIntro'

function MainLayout() {
  const [introComplete, setIntroComplete] = useState(false)

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true)
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <SmoothScroll />

      <OpeningIntro onComplete={handleIntroComplete} />

      <PageTransition />

      <Navigation />

      <main className="flex-1">
        <Outlet context={{ introComplete }} />
      </main>

      <Footer />
    </div>
  )
}

export default MainLayout