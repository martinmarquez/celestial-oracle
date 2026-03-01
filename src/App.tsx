import { useState } from 'react'
import { Navigation } from './components/shared/Navigation'
import { AstrologyPage } from './pages/AstrologyPage'
import { TarotPage } from './pages/TarotPage'

type Page = 'astrology' | 'tarot'

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('astrology')

  return (
    <div className="min-h-screen bg-mystic-navy">
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="max-w-5xl mx-auto px-4 py-8">
        {currentPage === 'astrology' ? <AstrologyPage /> : <TarotPage />}
      </main>
    </div>
  )
}

export default App
