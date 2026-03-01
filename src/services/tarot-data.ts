import type { TarotCard, SpreadDefinition, SpreadType } from '../types/tarot'

// ─── Major Arcana ────────────────────────────────────────────────────────────

const MAJOR_ARCANA: TarotCard[] = [
  {
    id: 0, name: 'The Fool', arcana: 'major', suit: 'none', number: 0,
    symbol: '🌀', element: 'air',
    keywords: ['beginnings', 'innocence', 'spontaneity', 'free spirit'],
    uprightMeaning: 'New beginnings, optimism, trust in life, freedom, and limitless potential.',
    reversedMeaning: 'Recklessness, naivety, foolishness, risk-taking without thought.',
    description: 'A youth stands at the edge of a cliff, carefree and unafraid, ready to take the leap into the unknown.',
  },
  {
    id: 1, name: 'The Magician', arcana: 'major', suit: 'none', number: 1,
    symbol: '⚡', element: 'air',
    keywords: ['willpower', 'desire', 'creation', 'manifestation'],
    uprightMeaning: 'Manifestation, resourcefulness, power, inspired action.',
    reversedMeaning: 'Manipulation, poor planning, untapped talents.',
    description: 'A robed figure stands before a table bearing the four elemental tools, one hand raised to the heavens.',
  },
  {
    id: 2, name: 'The High Priestess', arcana: 'major', suit: 'none', number: 2,
    symbol: '🌙', element: 'water',
    keywords: ['intuition', 'sacred knowledge', 'divine feminine', 'subconscious'],
    uprightMeaning: 'Intuition, mystery, higher powers, subconscious mind.',
    reversedMeaning: 'Secrets, disconnected from intuition, withdrawal and silence.',
    description: 'A serene woman sits between two pillars, a crescent moon at her feet, holding a scroll of hidden knowledge.',
  },
  {
    id: 3, name: 'The Empress', arcana: 'major', suit: 'none', number: 3,
    symbol: '🌿', element: 'earth',
    keywords: ['femininity', 'beauty', 'nature', 'nurturing', 'abundance'],
    uprightMeaning: 'Femininity, beauty, nature, abundance, fertility.',
    reversedMeaning: 'Creative block, dependence on others, smothering.',
    description: 'A crowned woman rests among lush vegetation, embodying nature, creativity, and maternal abundance.',
  },
  {
    id: 4, name: 'The Emperor', arcana: 'major', suit: 'none', number: 4,
    symbol: '👑', element: 'fire',
    keywords: ['authority', 'establishment', 'structure', 'father figure'],
    uprightMeaning: 'Authority, establishment, structure, fatherly protection.',
    reversedMeaning: 'Domination, excessive control, rigidity, inflexibility.',
    description: 'A stern ruler sits on a stone throne adorned with rams, symbolizing power and earthly mastery.',
  },
  {
    id: 5, name: 'The Hierophant', arcana: 'major', suit: 'none', number: 5,
    symbol: '⛪', element: 'earth',
    keywords: ['tradition', 'conformity', 'morality', 'ethics', 'spiritual wisdom'],
    uprightMeaning: 'Spiritual wisdom, religious beliefs, conformity, tradition, institutions.',
    reversedMeaning: 'Personal beliefs, freedom, challenging the status quo.',
    description: 'A religious figure in ceremonial robes blesses two followers, serving as bridge between heaven and earth.',
  },
  {
    id: 6, name: 'The Lovers', arcana: 'major', suit: 'none', number: 6,
    symbol: '♥', element: 'air',
    keywords: ['love', 'harmony', 'relationships', 'values alignment', 'choices'],
    uprightMeaning: 'Love, harmony, relationships, values alignment, choices.',
    reversedMeaning: 'Self-love, disharmony, imbalance, misaligned values.',
    description: 'A man and woman stand before an angel, choosing between earthly and divine love.',
  },
  {
    id: 7, name: 'The Chariot', arcana: 'major', suit: 'none', number: 7,
    symbol: '🏆', element: 'water',
    keywords: ['control', 'willpower', 'victory', 'assertion', 'determination'],
    uprightMeaning: 'Control, willpower, victory, assertion, determination.',
    reversedMeaning: 'Lack of control and direction, aggression.',
    description: 'A warrior rides a chariot pulled by two sphinxes, mastering opposing forces through sheer will.',
  },
  {
    id: 8, name: 'Strength', arcana: 'major', suit: 'none', number: 8,
    symbol: '♾', element: 'fire',
    keywords: ['strength', 'courage', 'patience', 'control', 'compassion'],
    uprightMeaning: 'Strength, courage, patience, control, compassion.',
    reversedMeaning: 'Inner strength, self-doubt, low energy, raw emotion.',
    description: 'A woman gently closes the jaws of a lion, taming it with love and quiet confidence.',
  },
  {
    id: 9, name: 'The Hermit', arcana: 'major', suit: 'none', number: 9,
    symbol: '🔦', element: 'earth',
    keywords: ['soul-searching', 'introspection', 'being alone', 'inner guidance'],
    uprightMeaning: 'Soul-searching, introspection, being alone, inner guidance.',
    reversedMeaning: 'Isolation, loneliness, withdrawal.',
    description: 'An old sage stands alone on a mountain peak, his lantern illuminating the path for others.',
  },
  {
    id: 10, name: 'Wheel of Fortune', arcana: 'major', suit: 'none', number: 10,
    symbol: '☸', element: 'fire',
    keywords: ['good luck', 'karma', 'life cycles', 'destiny', 'turning point'],
    uprightMeaning: 'Good luck, karma, life cycles, destiny, a turning point.',
    reversedMeaning: 'Bad luck, resistance to change, breaking cycles.',
    description: 'A great wheel turns in the sky, bearing the symbols of fate as creatures rise and fall.',
  },
  {
    id: 11, name: 'Justice', arcana: 'major', suit: 'none', number: 11,
    symbol: '⚖', element: 'air',
    keywords: ['justice', 'fairness', 'truth', 'cause and effect', 'law'],
    uprightMeaning: 'Justice, fairness, truth, cause and effect, law.',
    reversedMeaning: 'Unfairness, lack of accountability, dishonesty.',
    description: 'A crowned figure sits between two pillars, holding scales and a sword — impartial arbiter of truth.',
  },
  {
    id: 12, name: 'The Hanged Man', arcana: 'major', suit: 'none', number: 12,
    symbol: '🙃', element: 'water',
    keywords: ['pause', 'surrender', 'letting go', 'new perspective'],
    uprightMeaning: 'Pause, surrender, letting go, new perspectives.',
    reversedMeaning: 'Delays, resistance, stalling, indecision.',
    description: 'A man hangs upside down from a living tree, serene in his suspension, gaining wisdom from surrender.',
  },
  {
    id: 13, name: 'Death', arcana: 'major', suit: 'none', number: 13,
    symbol: '🌑', element: 'water',
    keywords: ['endings', 'change', 'transformation', 'transition'],
    uprightMeaning: 'Endings, change, transformation, transition.',
    reversedMeaning: 'Resistance to change, personal transformation, inner purging.',
    description: 'A skeleton knight rides a pale horse past kings and paupers alike — transformation spares no one.',
  },
  {
    id: 14, name: 'Temperance', arcana: 'major', suit: 'none', number: 14,
    symbol: '✨', element: 'fire',
    keywords: ['balance', 'moderation', 'patience', 'purpose', 'meaning'],
    uprightMeaning: 'Balance, moderation, patience, purpose.',
    reversedMeaning: 'Imbalance, excess, self-healing, realignment.',
    description: 'An angel pours water between two cups, standing with one foot on land and one in water.',
  },
  {
    id: 15, name: 'The Devil', arcana: 'major', suit: 'none', number: 15,
    symbol: '🔗', element: 'earth',
    keywords: ['shadow self', 'attachment', 'addiction', 'restriction', 'sexuality'],
    uprightMeaning: 'Shadow self, attachment, addiction, restriction, sexuality.',
    reversedMeaning: 'Releasing limiting beliefs, exploring dark thoughts, detachment.',
    description: 'Two figures are chained to a horned creature\'s throne — yet the chains hang loose enough to remove.',
  },
  {
    id: 16, name: 'The Tower', arcana: 'major', suit: 'none', number: 16,
    symbol: '⚡', element: 'fire',
    keywords: ['sudden change', 'upheaval', 'chaos', 'revelation', 'awakening'],
    uprightMeaning: 'Sudden change, upheaval, chaos, revelation, awakening.',
    reversedMeaning: 'Personal transformation, fear of change, averting disaster.',
    description: 'Lightning strikes a tall tower, sending figures tumbling as the old structure crumbles to make way for truth.',
  },
  {
    id: 17, name: 'The Star', arcana: 'major', suit: 'none', number: 17,
    symbol: '⭐', element: 'air',
    keywords: ['hope', 'faith', 'purpose', 'renewal', 'spirituality'],
    uprightMeaning: 'Hope, faith, purpose, renewal, spirituality.',
    reversedMeaning: 'Lack of faith, despair, self-trust, disconnection.',
    description: 'A naked woman kneels by a pool under a bright star, pouring water onto land and sea in an act of healing.',
  },
  {
    id: 18, name: 'The Moon', arcana: 'major', suit: 'none', number: 18,
    symbol: '🌕', element: 'water',
    keywords: ['illusion', 'fear', 'the subconscious', 'confusion', 'complexity'],
    uprightMeaning: 'Illusion, fear, the subconscious, confusion, complexity.',
    reversedMeaning: 'Release of fear, repressed emotion, inner confusion.',
    description: 'A full moon illuminates a path between two towers; a crayfish emerges from water as a wolf and dog howl.',
  },
  {
    id: 19, name: 'The Sun', arcana: 'major', suit: 'none', number: 19,
    symbol: '☀', element: 'fire',
    keywords: ['positivity', 'fun', 'warmth', 'success', 'vitality'],
    uprightMeaning: 'Positivity, fun, warmth, success, vitality.',
    reversedMeaning: 'Inner child, feeling down, overly optimistic.',
    description: 'A joyful child rides a white horse beneath a radiant sun, surrounded by blooming sunflowers.',
  },
  {
    id: 20, name: 'Judgement', arcana: 'major', suit: 'none', number: 20,
    symbol: '📯', element: 'fire',
    keywords: ['judgement', 'rebirth', 'inner calling', 'absolution'],
    uprightMeaning: 'Judgement, rebirth, inner calling, absolution.',
    reversedMeaning: 'Self-doubt, refusal of self-examination, ignorance.',
    description: 'An angel blows a trumpet as figures rise from coffins below — the moment of reckoning and rebirth.',
  },
  {
    id: 21, name: 'The World', arcana: 'major', suit: 'none', number: 21,
    symbol: '🌍', element: 'earth',
    keywords: ['completion', 'integration', 'accomplishment', 'travel'],
    uprightMeaning: 'Completion, integration, accomplishment, travel.',
    reversedMeaning: 'Seeking personal closure, short-cuts, delays.',
    description: 'A dancing figure is encircled by a laurel wreath, the four elemental creatures surrounding her in triumph.',
  },
]

// ─── Minor Arcana Helper ─────────────────────────────────────────────────────

type SuitConfig = {
  suit: 'wands' | 'cups' | 'swords' | 'pentacles'
  element: 'fire' | 'water' | 'air' | 'earth'
  symbol: string
  theme: string
  idOffset: number
}

const SUITS: SuitConfig[] = [
  { suit: 'wands',     element: 'fire',  symbol: '🔥', theme: 'passion and ambition',   idOffset: 22 },
  { suit: 'cups',      element: 'water', symbol: '🌊', theme: 'emotion and intuition',  idOffset: 36 },
  { suit: 'swords',    element: 'air',   symbol: '⚔',  theme: 'intellect and conflict', idOffset: 50 },
  { suit: 'pentacles', element: 'earth', symbol: '🪙', theme: 'material and practical', idOffset: 64 },
]

type CardDef = { name: string; upright: string; reversed: string; keywords: string[] }

const RANK_DEFS: CardDef[] = [
  { name: 'Ace',   upright: 'New beginnings, raw potential, initial spark.',            reversed: 'Blocked potential, delay, hesitation.',           keywords: ['beginnings', 'potential', 'seed'] },
  { name: 'Two',   upright: 'Balance, partnership, duality, decision.',                 reversed: 'Indecision, imbalance, conflict.',                  keywords: ['duality', 'partnership', 'choice'] },
  { name: 'Three', upright: 'Growth, creativity, collaboration, initial success.',      reversed: 'Obstacles, delays, scattered energy.',              keywords: ['growth', 'collaboration', 'expansion'] },
  { name: 'Four',  upright: 'Stability, structure, consolidation, rest.',               reversed: 'Restlessness, disruption, withdrawal.',             keywords: ['stability', 'foundation', 'pause'] },
  { name: 'Five',  upright: 'Conflict, challenge, loss, tension.',                      reversed: 'Recovery, healing, resolution.',                    keywords: ['conflict', 'tension', 'change'] },
  { name: 'Six',   upright: 'Harmony, transition, moving forward, giving and taking.',  reversed: 'Stagnation, self-care, private matters.',           keywords: ['harmony', 'transition', 'generosity'] },
  { name: 'Seven', upright: 'Reflection, assessment, perseverance, strategy.',          reversed: 'Overwhelm, anxiety, grasping too tightly.',         keywords: ['assessment', 'perseverance', 'strategy'] },
  { name: 'Eight', upright: 'Action, speed, change, news, rapid movement.',             reversed: 'Delays, frustration, scattered energy.',            keywords: ['speed', 'action', 'movement'] },
  { name: 'Nine',  upright: 'Resilience, preparation, near-completion.',                reversed: 'Exhaustion, giving up, obstinacy.',                 keywords: ['resilience', 'endurance', 'near-completion'] },
  { name: 'Ten',   upright: 'Completion, culmination, burden, harvest.',                reversed: 'Avoidance, release of burden, inability to let go.', keywords: ['completion', 'fulfillment', 'harvest'] },
  { name: 'Page',  upright: 'Enthusiasm, new ideas, curiosity, messages.',              reversed: 'Immaturity, setbacks, hastiness.',                  keywords: ['curiosity', 'enthusiasm', 'messages'] },
  { name: 'Knight',upright: 'Action, passion, adventure, drive.',                       reversed: 'Aggression, impulsiveness, recklessness.',          keywords: ['action', 'drive', 'adventure'] },
  { name: 'Queen', upright: 'Nurturing, compassion, wisdom, authority.',                reversed: 'Insecurity, codependence, manipulation.',           keywords: ['nurturing', 'wisdom', 'compassion'] },
  { name: 'King',  upright: 'Mastery, leadership, authority, expertise.',               reversed: 'Authoritarianism, immaturity, exploitation.',      keywords: ['mastery', 'leadership', 'authority'] },
]

function buildMinorSuit(cfg: SuitConfig): TarotCard[] {
  return RANK_DEFS.map((rank, i) => ({
    id: cfg.idOffset + i,
    name: `${rank.name} of ${cfg.suit.charAt(0).toUpperCase() + cfg.suit.slice(1)}`,
    arcana: 'minor' as const,
    suit: cfg.suit,
    number: i + 1,
    symbol: cfg.symbol,
    element: cfg.element,
    keywords: rank.keywords,
    uprightMeaning: `${rank.upright} (${cfg.theme})`,
    reversedMeaning: rank.reversed,
    description: `The ${rank.name} of ${cfg.suit} channels ${cfg.theme} energy.`,
  }))
}

// ─── Full Deck ────────────────────────────────────────────────────────────────

export const FULL_DECK: TarotCard[] = [
  ...MAJOR_ARCANA,
  ...buildMinorSuit(SUITS[0]), // Wands
  ...buildMinorSuit(SUITS[1]), // Cups
  ...buildMinorSuit(SUITS[2]), // Swords
  ...buildMinorSuit(SUITS[3]), // Pentacles
]

// ─── Spread Definitions ───────────────────────────────────────────────────────

export const SPREAD_DEFINITIONS: Record<SpreadType, SpreadDefinition> = {
  'single': {
    type: 'single',
    label: 'Single Card',
    cardCount: 1,
    positions: ['The Message'],
    description: 'A single card for daily guidance or a focused question.',
  },
  'three-card': {
    type: 'three-card',
    label: 'Past · Present · Future',
    cardCount: 3,
    positions: ['Past', 'Present', 'Future'],
    description: 'Three cards revealing the flow of time around your question.',
  },
  'celtic-cross': {
    type: 'celtic-cross',
    label: 'Celtic Cross',
    cardCount: 10,
    positions: [
      'The Present',
      'The Challenge',
      'The Foundation',
      'The Recent Past',
      'The Crown',
      'The Near Future',
      'Your Feelings',
      'External Forces',
      'Hopes & Fears',
      'The Outcome',
    ],
    description: 'A comprehensive 10-card spread for deep insight.',
  },
}
