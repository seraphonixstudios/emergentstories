// Lightweight onboarding steps for Stage 5 onboarding tour
export const ONBOARDING_STEPS = [
  {
    id: 'typography',
    title: 'Typography Preview',
    text: 'Open Settings to preview and customize your heading and body fonts. Your choices update throughout the app.',
    targetSelector: '.typography-preview',
  },
  {
    id: 'starter-preview',
    title: 'Starter Pair Preview',
    text: 'See theStarter Pair Preview panel in Settings and try a quick glance at pairing options.',
    targetSelector: '[data-testid="starter-pair-preview"]',
  },
  {
    id: 'starter-pairs',
    title: 'Starter Pairings',
    text: 'Use a starter pairing to place an archetype and a trope on your canvas with a single action.',
    targetSelector: '[data-testid^="starter-pair-"]',
  },
  {
    id: 'notes',
    title: 'Notes',
    text: 'Add brief notes to archetypes and tropes to guide scene planning.',
    targetSelector: '.archetype-notes, .trope-notes',
  },
  {
    id: 'finish',
    title: 'All set',
    text: 'You can revisit this tour anytime from Settings. Happy worldbuilding!',
    targetSelector: null,
  }
]
