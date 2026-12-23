import Hero from './Hero'
import StudioIntro from './StudioIntro'
import SelectedWorks from './SelectedWorks'
import Capabilities from './Capabilities'
import StudioPhilosophy from './StudioPhilosophy'
import Process from './Process'
import About from './About'
import ContactCTA from './ContactCTA'

function Home() {
  return (
    <>
      <Hero />
      <StudioIntro />
      <SelectedWorks />
      <Capabilities />
      <StudioPhilosophy />
      <Process />
      <About />
      <ContactCTA />
    </>
  )
}

export default Home