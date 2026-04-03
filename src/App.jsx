import './App.css'
import HeroSection from './components/HeroSection'
import BentoGrid from './components/BentoGrid'
import ProofSection from './components/ProofSection'
import JourneySection from './components/JourneySection'
import { KeynoteSection, FacesSection, TestimonialsSection, ClosingSection } from './components/HumanTouch'

function App() {
  return (
    <main className="min-h-screen bg-[#F8F9FB]">
      <HeroSection />
      <KeynoteSection />
      <BentoGrid />
      <FacesSection />
      <ProofSection />
      <TestimonialsSection />
      <JourneySection />
      <ClosingSection />
    </main>
  )
}

export default App
