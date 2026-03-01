type Page = 'astrology' | 'tarot'

interface Props {
  currentPage: Page
  onNavigate: (page: Page) => void
}

export function Navigation({ currentPage, onNavigate }: Props) {
  return (
    <nav className="flex items-center justify-between px-6 md:px-8 py-4 border-b border-mystic-gold/20 bg-mystic-deep-blue">
      <h1 className="font-cinzel text-xl md:text-2xl font-bold text-mystic-gold tracking-widest">
        ✦ Celestial Oracle ✦
      </h1>
      <div className="flex gap-2">
        {(['astrology', 'tarot'] as const).map(page => (
          <button
            key={page}
            onClick={() => onNavigate(page)}
            className={`font-cinzel px-4 md:px-6 py-2 rounded-lg tracking-wider text-xs md:text-sm uppercase transition-all ${
              currentPage === page
                ? 'bg-mystic-gold text-mystic-navy font-semibold'
                : 'text-mystic-silver hover:text-mystic-gold border border-mystic-gold/30 hover:border-mystic-gold'
            }`}
          >
            {page === 'astrology' ? '★ Birth Chart' : '✦ Tarot'}
          </button>
        ))}
      </div>
    </nav>
  )
}
