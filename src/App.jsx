import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import BrandingLogo from '../branding/logo.svg'
import brandingPacks from '../branding/packs.json'
import { ARCHETYPES, TROPES } from './archetypes.js'
import { STARTER_PAIRS } from './pairs.js'
import StarterPackPanel from './components/StarterPackPanel.jsx'
import StarterPackDesigner from './components/StarterPackDesigner.jsx'
import { ONBOARDING_STEPS } from '../onboarding/tour.js'
import TipsPanel from './components/TipsPanel.jsx'
import ProgressBar from './components/ProgressBar.jsx'

// ═══════════════════════════════════════════════════════════════
// CONSTANTS & DATA
// ═══════════════════════════════════════════════════════════════

const DEDICATION = `For the woman who carries whole worlds inside her.

May this little book of tools be a lantern for your imagination,
a quiet companion for the stories waiting in your heart.
Within these pages, may you find courage to explore,
freedom to play,
and delight in every spark that rises when you create.

May you remember that your ideas are not small things —
they are constellations,
and you were born to bring them into the light.

This gift is a doorway.
Step through whenever you wish.
The world you build will be beautiful,
because it comes from you.`

const TEMPLATES = [
  { id: 'hero', name: "Hero's Journey", icon: '⚔️', description: 'The timeless adventure of transformation', stages: ['Ordinary World', 'Call to Adventure', 'Refusal', 'Meeting Mentor', 'Crossing Threshold', 'Tests/Allies/Enemies', 'Ordeal', 'Reward', 'Road Back', 'Resurrection', 'Return'] },
  { id: 'romance', name: 'Romance Arc', icon: '💕', description: 'Hearts entwined, obstacles to overcome', stages: ['Meet Cute', 'Attraction', 'First Date', 'Deepening', 'First Obstacle', 'Declaration', 'Dark Moment', 'Reconciliation', 'Commitment'] },
  { id: 'mystery', name: 'Mystery Structure', icon: '🔍', description: 'Secrets waiting to be uncovered', stages: ['The Crime', 'Initial Investigation', 'Red Herring', 'Major Clue', 'False Solution', 'Deeper Investigation', 'Revelation', 'Confrontation'] },
  { id: 'children', name: "Children's Tale", icon: '⭐', description: 'Wonder and wisdom for young hearts', stages: ['Ordinary World', 'Adventure Calls', 'Reluctant Hero', 'New World', 'Helpful Friend', 'Temptation', 'Transformation', 'Return'] },
  { id: 'mythic', name: 'Mythic Epic', icon: '🌟', description: 'Legends born from ancient dreams', stages: ['Age of Legend', 'Rise of Hero', 'Divine Mission', 'Trials', 'Descent', 'Revelation', 'Apotheosis', 'Legacy'] }
]

const COMPONENT_TYPES = {
  character: { name: 'Character Card', icon: '👤', color: '#00F5D4', defaultName: 'New Character' },
  setting: { name: 'Setting Block', icon: '🏰', color: '#7B2CBF', defaultName: 'New Setting' },
  chapter: { name: 'Chapter Scaffold', icon: '📖', color: '#F72585', defaultName: 'Chapter' },
  beat: { name: 'Emotional Beat', icon: '💫', color: '#00D4FF', defaultName: 'Beat' },
  twist: { name: 'Plot Twist', icon: '💎', color: '#C9A86C', defaultName: 'Plot Twist' },
  dialogue: { name: 'Dialogue Prompt', icon: '💬', color: '#E8C8A9', defaultName: 'Dialogue' },
  note: { name: 'Creative Note', icon: '📝', color: '#FFF9C4', defaultName: 'Note' }
}

const EMOTIONAL_BEATS = [
  { type: 'hope', icon: '🌅', label: 'Hope', color: '#00F5D4' },
  { type: 'fear', icon: '🌙', label: 'Fear', color: '#7B2CBF' },
  { type: 'joy', icon: '✨', label: 'Joy', color: '#F72585' },
  { type: 'sorrow', icon: '💧', label: 'Sorrow', color: '#4A4E69' },
  { type: 'surprise', icon: '🎭', label: 'Surprise', color: '#00D4FF' },
  { type: 'conflict', icon: '⚡', label: 'Conflict', color: '#FF416C' },
  { type: 'resolution', icon: '🕊️', label: 'Resolution', color: '#00F5A0' }
]

const MOOD_PALETTES = [
  { name: 'Dawn', colors: ['#FFECD2', '#FCB69F', '#FF9A8B', '#FF6B6B', '#FF8E53'] },
  { name: 'Dusk', colors: ['#667EEA', '#764BA2', '#6B8DD6', '#8E7CC3', '#5E5B8C'] },
  { name: 'Storm', colors: ['#434343', '#2C3E50', '#34495E', '#5D6D7E', '#1C2833'] },
  { name: 'Garden', colors: ['#A8EDEA', '#FED6E3', '#D299C2', '#FEF9D7', '#89F7FE'] },
  { name: 'Midnight', colors: ['#0F0C29', '#302B63', '#24243E', '#1A1A2E', '#16213E'] }
]

const THEMES = [
  'Love', 'Loss', 'Growth', 'Redemption', 'Betrayal', 'Discovery',
  'Courage', 'Sacrifice', 'Homecoming', 'Transformation', 'Identity', 'Memory'
]

const INSPIRATION_PROMPTS = [
  "What secret does your protagonist carry that no one else knows?",
  "What does your world smell like at dawn?",
  "What is the one thing your character wants more than anything?",
  "What would your character never do, no matter the cost?",
  "What ancient story echoes through your world?",
  "Who loves your character when no one else will?",
  "What choice will change everything?",
  "What does your antagonist truly fear?",
  "Where does your character feel safest?",
  "What dream keeps returning to your protagonist?"
]

const AI_QUICK_PROMPTS = [
  { label: 'Character', prompt: 'Give me a unique character idea with background, motivation, and flaw' },
  { label: 'World', prompt: 'Help me design an interesting world or setting with atmosphere and rules' },
  { label: 'Twist', prompt: 'Suggest an unexpected plot twist that would surprise readers' },
  { label: 'Dialogue', prompt: 'Write a meaningful dialogue exchange between two characters' },
  { label: 'Scene', prompt: 'Describe a vivid scene that sets the mood' },
  { label: 'Backstory', prompt: 'Create an interesting backstory for a character' }
]

// ═══════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

const generateAiResponse = (input, elements) => {
  const lowerInput = input.toLowerCase()
  const characters = elements.filter(e => e.type === 'character')
  const settings = elements.filter(e => e.type === 'setting')
  const chapters = elements.filter(e => e.type === 'chapter')
  
  // Character-related queries
  if (lowerInput.includes('character') || lowerInput.includes('who is') || lowerInput.includes('protagonist')) {
    if (characters.length > 0) {
      const char = characters[Math.floor(Math.random() * characters.length)]
      return `About ${char.name}: ${char.role === 'Protagonist' ? 'Your main character' : char.role} — ${char.description || 'So much potential here!'}. What aspect of their journey shall we explore?`
    }
    return `Let's create someone special! What's their essence? What drives them at their core? What hidden depth awaits discovery?`
  }
  
  // Setting/World queries
  if (lowerInput.includes('world') || lowerInput.includes('setting') || lowerInput.includes('place') || lowerInput.includes('where')) {
    if (settings.length > 0) {
      const setting = settings[Math.floor(Math.random() * settings.length)]
      return `${setting.name}: ${setting.description || 'A world full of possibility.'} What makes it unique? What secrets does it hold?`
    }
    return `Every great world has atmosphere! Consider: What does the air feel like? What sounds define this place? What memories linger in its walls?`
  }
  
  // Chapter/Plot queries  
  if (lowerInput.includes('chapter') || lowerInput.includes('plot') || lowerInput.includes('story')) {
    if (chapters.length > 0) {
      const chapter = chapters[Math.floor(Math.random() * chapters.length)]
      return `Building on "${chapter.name}": ${chapter.synopsis || 'A pivotal moment awaits.'} How should the tension build?`
    }
    return `The story structure is yours to shape! Consider: What emotional turn happens here? What changes forever?`
  }
  
  // Twist queries
  if (lowerInput.includes('twist') || lowerInput.includes('surprise') || lowerInput.includes('unexpected')) {
    return `🎭 Ideas: A trusted ally harbors secrets, the solution creates worse problems, or the villain's motivation is unexpectedly noble. What makes readers gasp?`
  }
  
  // Dialogue queries
  if (lowerInput.includes('dialogue') || lowerInput.includes('say') || lowerInput.includes('speak') || lowerInput.includes('conversation')) {
    return `💬 Let dialogue reveal character! Have them say one thing while meaning another, or finally speak an unspoken truth. Tension lives in subtext.`
  }
  
  // Help/Ideas queries
  if (lowerInput.includes('help') || lowerInput.includes('idea') || lowerInput.includes('suggest') || lowerInput.includes('what if')) {
    const ideas = [
      `What if your protagonist's greatest strength becomes their fatal flaw?`,
      `Introduce a character who challenges everything your hero believes.`,
      `Consider the memory that haunts them most — let it surface at the worst time.`,
      `Your setting could reflect your theme — every stone could whisper your message.`,
      `The antagonist should believe they're the hero of their own story.`
    ]
    return ideas[Math.floor(Math.random() * ideas.length)]
  }
  
  // Greetings
  if (lowerInput.includes('hello') || lowerInput.includes('hi') || lowerInput.includes('hey') || lowerInput.includes('start')) {
    return `Welcome, creator! ✨ I'm here to help your imagination soar. What shall we build together today?`
  }
  
  // Default inspiring responses
  const responses = [
    `💫 Beautiful question! Every great story begins with "what if." Follow that thread — you never know where it leads!`,
    `🌟 Your creative instincts are guiding you well. Trust them! What draws you most to this idea?`,
    `🎭 Remember: there are no wrong answers, only discoveries. Your story is waiting to be told!`,
    `✨ The best characters feel real — with desires, fears, and contradictions. Let's explore yours!`
  ]
  return responses[Math.floor(Math.random() * responses.length)]
}

// ═══════════════════════════════════════════════════════════════
// HOOKS
// ═══════════════════════════════════════════════════════════════

function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error)
    }
  }, [key, storedValue])

  return [storedValue, setValue]
}

function useHistory(initialValue, maxHistory = 50) {
  const [history, setHistory] = useState([JSON.stringify(initialValue)])
  const [historyIndex, setHistoryIndex] = useState(0)

  const push = useCallback((newState) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1)
      newHistory.push(JSON.stringify(newState))
      if (newHistory.length > maxHistory) newHistory.shift()
      return newHistory
    })
    setHistoryIndex(prev => Math.min(prev + 1, maxHistory - 1))
  }, [historyIndex, maxHistory])

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1)
      return JSON.parse(history[historyIndex - 1])
    }
    return null
  }, [history, historyIndex])

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1)
      return JSON.parse(history[historyIndex + 1])
    }
    return null
  }, [history, historyIndex])

  const canUndo = historyIndex > 0
  const canRedo = historyIndex < history.length - 1

  return { push, undo, redo, canUndo, canRedo, current: JSON.parse(history[historyIndex] || '[]') }
}

// ═══════════════════════════════════════════════════════════════
// MAIN APP COMPONENT
// ═══════════════════════════════════════════════════════════════

function App() {
  // State
  const [showWelcome, setShowWelcome] = useState(true)
  const [projectName, setProjectName] = useState('Untitled Story')
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [elements, setElements] = useState([])
  const [selectedElement, setSelectedElement] = useState(null)
  const [saveStatus, setSaveStatus] = useState('saved')
  const [inspirationOpen, setInspirationOpen] = useState(false)
  const [currentPrompt, setCurrentPrompt] = useState(0)
  const [zoom, setZoom] = useState(100)
  const [toast, setToast] = useState(null)
  const [brandingLogo, setBrandingLogo] = useState(brandingPacks[0]?.logo ?? BrandingLogo)
  const [brandingName, setBrandingName] = useState(brandingPacks[0]?.brandName ?? 'Seraphonix Studios')
  const [brandingPack, setBrandingPack] = useState(brandingPacks[0] ?? {})
  const [activeTab, setActiveTab] = useState('tools')
  // Starter pairs state for dynamic extension
  const [starterPairsState, setStarterPairsState] = useState(STARTER_PAIRS)
  const [aiMessages, setAiMessages] = useState([
    { role: 'assistant', content: 'Hello, dear creator! ✨ I\'m here to help bring your story to life. Ask me anything!' }
  ])
  const [aiInput, setAiInput] = useState('')
  const [aiTyping, setAiTyping] = useState(false)
  // Onboarding state
  const [showTour, setShowTour] = useState(false)
  const [tourIndex, setTourIndex] = useState(0)
  const [tourHighlight, setTourHighlight] = useState(null)
  // Typography preview state
  const FONT_OPTIONS = [
    { id: 'orbitron', label: 'Orbitron', value: "'Orbitron', sans-serif" },
    { id: 'garamond', label: 'Cormorant Garamond', value: "'Cormorant Garamond', serif" },
    { id: 'montserrat', label: 'Montserrat', value: "'Montserrat', sans-serif" },
    { id: 'inter', label: 'Inter', value: "'Inter', sans-serif" },
    { id: 'rajdhani', label: 'Rajdhani', value: "'Rajdhani', sans-serif" }
  ]
  const [typographyHeading, setTypographyHeading] = useState(FONT_OPTIONS[0].value)
  const [typographyBody, setTypographyBody] = useState(FONT_OPTIONS[2].value)
  const applyTypography = (heading, body) => {
    document.documentElement.style.setProperty('--font-heading', heading)
    document.documentElement.style.setProperty('--font-body', body)
    localStorage.setItem('storyWeaverTypography', JSON.stringify({ heading, body }))
  }
  // Initialize typography from storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('storyWeaverTypography')
      if (saved) {
        const data = JSON.parse(saved)
        if (data.heading) setTypographyHeading(data.heading)
        if (data.body) setTypographyBody(data.body)
        applyTypography(data.heading || typographyHeading, data.body || typographyBody)
      } else {
        applyTypography(typographyHeading, typographyBody)
      }
    } catch {
      // ignore
    }
  }, [])
  const [isDragging, setIsDragging] = useState(false)
  
  // Refs
  const canvasRef = useRef(null)

  const applyBrandPack = (pack) => {
    if (!pack) return
    const typography = pack.typography || {}
    const heading = typography.heading || 
      (pack.colors?.heading ? pack.colors.heading : "'Orbitron', sans-serif")
    const body = typography.body || 
      (pack.colors?.body ? pack.colors.body : "'Rajdhani', sans-serif")
    document.documentElement.style.setProperty('--font-heading', heading)
    document.documentElement.style.setProperty('--font-body', body)
    if (pack.logo) setBrandingLogo(pack.logo)
    if (pack.brandName) setBrandingName(pack.brandName)
    setBrandingPack(pack)
    localStorage.setItem('storyWeaverBrand', pack.id)
  }

  // Initialize onboarding on mount
  useEffect(() => {
    const done = localStorage.getItem('storyWeaverTourDone') === 'true'
    if (!done) {
      setShowTour(true)
      setTourIndex(0)
    }
  }, [])

  const nextTour = () => {
    const next = tourIndex + 1
    if (next >= ONBOARDING_STEPS.length) {
      setShowTour(false)
      localStorage.setItem('storyWeaverTourDone', 'true')
      return
    }
    setTourIndex(next)
    updateTourHighlight(next)
  }

  const prevTour = () => {
    const prev = Math.max(0, tourIndex - 1)
    setTourIndex(prev)
    updateTourHighlight(prev)
  }

  const finishTour = () => { setShowTour(false); localStorage.setItem('storyWeaverTourDone', 'true') }

  const updateTourHighlight = (idx) => {
    const step = ONBOARDING_STEPS[idx]
    if (step?.targetSelector) {
      const el = document.querySelector(step.targetSelector)
      if (el) {
        const r = el.getBoundingClientRect()
        setTourHighlight({ left: r.left, top: r.top, width: r.width, height: r.height })
        return
      }
    }
    setTourHighlight(null)
  }
  
  useEffect(() => {
    const saved = localStorage.getItem('storyWeaverBrand')
    const initial = brandingPacks.find(p => p.id === saved) || brandingPacks[0]
    if (initial) applyBrandPack(initial)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const dragItemRef = useRef(null)

  // Starter pair insertion
  const insertStarterPair = (pair) => {
    // place archetype and then trope
    const a = addElement('archetype', 120, 120, pair.archetypeId)
    if (a) {
      addElement('trope', 260, 160, pair.tropeId)
    }
  }

  const exportStarterPack = () => {
    const pack = {
      branding: brandingPack?.id,
      starterPairs: starterPairsState,
      typography: { heading: typographyHeading, body: typographyBody }
    }
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'starter-pack.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportAllStarterPacks = () => {
    const all = {
      branding: brandingPack?.id,
      typography: { heading: typographyHeading, body: typographyBody },
      packs: [
        { name: 'Current', pairs: starterPairsState }
      ]
    }
    const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'starter-packs-all.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleStarterPackImportAll = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (data?.packs?.length) {
        // merge the first pack into current
        const p = data.packs[0]
        if (Array.isArray(p?.pairs)) setStarterPairsState(prev => [...prev, ...p.pairs])
      }
      if (data?.branding) {
        const found = brandingPacks.find(b => b.id === data.branding)
        if (found) applyBrandPack(found)
      }
      if (data?.typography) {
        const h = data.typography.heading ?? typographyHeading
        const b = data.typography.body ?? typographyBody
        setTypographyHeading(h); setTypographyBody(b); applyTypography(h, b)
      }
      if (data?.name) setProjectName(data.name)
    } catch (e) {
      console.error('Import packs failed', e)
      showToast('Could not import starter packs', 'error')
    }
  }

  const handleStarterPackImport = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      // Import starter pairs
      if (Array.isArray(data?.starterPairs)) {
        const newPairs = data.starterPairs.filter(p => !starterPairsState.find(sp => sp.label === p.label))
        if (newPairs.length) {
          setStarterPairsState([...starterPairsState, ...newPairs])
        }
      }
      // Import branding if provided
      if (data?.branding) {
        const found = brandingPacks.find(p => p.id === data.branding) || brandingPacks.find(p => p.id === data.branding?.id)
        if (found) {
          applyBrandPack(found)
        }
      }
      // Import typography if provided
      if (data?.typography) {
        const h = data.typography.heading ?? typographyHeading
        const b = data.typography.body ?? typographyBody
        setTypographyHeading(h)
        setTypographyBody(b)
        applyTypography(h, b)
      }
      // Import simple name
      if (data?.name) setProjectName(data.name)
    } catch (e) {
      console.error('Import pack failed', e)
      showToast('Could not import starter pack', 'error')
    }
  }
  
  // History hook
  const { push: pushHistory, undo, redo, canUndo, canRedo } = useHistory([])

  // ═══════════════════════════════════════════════════════════════
  // TOAST NOTIFICATIONS
  // ═══════════════════════════════════════════════════════════════

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  // ═══════════════════════════════════════════════════════════════
  // PERSISTENCE
  // ═══════════════════════════════════════════════════════════════

  // Load saved project
  useEffect(() => {
    try {
      const saved = localStorage.getItem('storyWeaverProject')
      if (saved) {
        const data = JSON.parse(saved)
        setProjectName(data.projectName || 'Untitled Story')
        setElements(data.elements || [])
        setSelectedTemplate(data.template)
        setShowWelcome(false)
      }
    } catch (e) {
      console.error('Load error:', e)
      showToast('Could not load saved project', 'error')
    }
  }, [showToast])

  // Auto-save
  useEffect(() => {
    if (showWelcome) return
    
    setSaveStatus('saving')
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('storyWeaverProject', JSON.stringify({
          projectName,
          elements,
          template: selectedTemplate,
          savedAt: new Date().toISOString()
        }))
        setSaveStatus('saved')
      } catch (e) {
        console.error('Save error:', e)
        setSaveStatus('error')
        showToast('Could not save project', 'error')
      }
    }, 1000)
    
    return () => clearTimeout(timer)
  }, [projectName, elements, selectedTemplate, showWelcome, showToast])

  // ═══════════════════════════════════════════════════════════════
  // KEYBOARD SHORTCUTS
  // ═══════════════════════════════════════════════════════════════

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't handle if typing in input
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
      
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey

      if (cmdOrCtrl && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        const prev = undo()
        if (prev !== null) setElements(prev)
      } else if (cmdOrCtrl && e.key === 'z' && e.shiftKey) {
        e.preventDefault()
        const next = redo()
        if (next !== null) setElements(next)
      } else if (cmdOrCtrl && e.key === 'd') {
        e.preventDefault()
        duplicateSelected()
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedElement) {
          e.preventDefault()
          deleteElement(selectedElement)
        }
      } else if (e.key === 'Escape') {
        setSelectedElement(null)
        setInspirationOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedElement, undo, redo])

  // ═══════════════════════════════════════════════════════════════
  // ELEMENT OPERATIONS
  // ═══════════════════════════════════════════════════════════════

  const addElement = useCallback((type, x, y, subtype = null) => {
    let newElement
    if (type === 'archetype') {
      newElement = {
        id: generateId(),
        type: 'archetype',
        archetypeId: subtype,
        x,
        y,
        name: ARCHETYPES.find(a => a.id === subtype)?.name ?? 'Archetype',
        description: ARCHETYPES.find(a => a.id === subtype)?.description ?? '',
        notes: ''
      }
    } else if (type === 'trope') {
      newElement = {
        id: generateId(),
        type: 'trope',
        tropeId: subtype,
        x,
        y,
        name: TROPES.find(t => t.id === subtype)?.name ?? 'Trope',
        notes: ''
      }
    } else {
      const config = COMPONENT_TYPES[type]
      newElement = {
        id: generateId(),
        type,
        x,
        y,
        name: config?.defaultName ?? `${type}`,
        ...(type === 'character' && { role: 'Supporting', description: '' }),
        ...(type === 'setting' && { description: '', mood: 'Dawn' }),
        ...(type === 'chapter' && { synopsis: '', status: 'draft' }),
        ...(type === 'beat' && { beatType: subtype || 'hope' }),
        ...(type === 'dialogue' && { character: '', text: '' })
      }
    }
    
    setElements(prev => {
      const updated = [...prev, newElement]
      pushHistory(updated)
      return updated
    })
    setSelectedElement(newElement.id)
    return newElement
  }, [pushHistory])

  const updateElement = useCallback((id, updates) => {
    setElements(prev => {
      const updated = prev.map(el => el.id === id ? { ...el, ...updates } : el)
      pushHistory(updated)
      return updated
    })
  }, [pushHistory])

  const deleteElement = useCallback((id) => {
    setElements(prev => {
      const updated = prev.filter(el => el.id !== id)
      pushHistory(updated)
      return updated
    })
    if (selectedElement === id) setSelectedElement(null)
    showToast('Element deleted')
  }, [selectedElement, pushHistory, showToast])

  const duplicateSelected = useCallback(() => {
    if (!selectedElement) return
    const element = elements.find(e => e.id === selectedElement)
    if (!element) return
    
    const newElement = {
      ...element,
      id: generateId(),
      x: element.x + 40,
      y: element.y + 40,
      name: `${element.name} (copy)`
    }
    
    setElements(prev => {
      const updated = [...prev, newElement]
      pushHistory(updated)
      return updated
    })
    setSelectedElement(newElement.id)
    showToast('Element duplicated')
  }, [selectedElement, elements, pushHistory, showToast])

  // ═══════════════════════════════════════════════════════════════
  // DRAG & DROP
  // ═══════════════════════════════════════════════════════════════

  const handleDragStart = useCallback((type, subtype = null) => {
    dragItemRef.current = { type, subtype }
    setIsDragging(true)
  }, [])

  const handleDragEnd = useCallback(() => {
    dragItemRef.current = null
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    if (!dragItemRef.current) return
    
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    
    const scale = zoom / 100
    const x = (e.clientX - rect.left) / scale
    const y = (e.clientY - rect.top) / scale
    
    addElement(dragItemRef.current.type, x, y, dragItemRef.current.subtype)
    handleDragEnd()
  }, [zoom, addElement, handleDragEnd])

  const handleCanvasClick = useCallback((e) => {
    if (e.target === e.currentTarget || e.target.classList.contains('canvas-grid')) {
      setSelectedElement(null)
    }
  }, [])

  // ═══════════════════════════════════════════════════════════════
  // AI CHAT
  // ═══════════════════════════════════════════════════════════════

  const handleAiSubmit = useCallback((input) => {
    if (!input.trim() || aiTyping) return
    
    const userMessage = input.trim()
    setAiInput('')
    setAiMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setAiTyping(true)
    
    setTimeout(() => {
      const response = generateAiResponse(userMessage, elements)
      setAiMessages(prev => [...prev, { role: 'assistant', content: response }])
      setAiTyping(false)
    }, 600 + Math.random() * 800)
  }, [aiTyping, elements])

  const handleQuickPrompt = useCallback((prompt) => {
    setAiInput(prompt)
    handleAiSubmit(prompt)
  }, [handleAiSubmit])

  // ═══════════════════════════════════════════════════════════════
  // EXPORT
  // ═══════════════════════════════════════════════════════════════

  const exportProject = useCallback((format) => {
    try {
      if (format === 'json') {
        const data = JSON.stringify({ projectName, elements, template: selectedTemplate }, null, 2)
        const blob = new Blob([data], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${projectName.replace(/\s+/g, '_')}.json`
        a.click()
        URL.revokeObjectURL(url)
        showToast('Exported as JSON')
      } else if (format === 'text') {
        let text = `# ${projectName}\n\n`
        text += `## Template\n${TEMPLATES.find(t => t.id === selectedTemplate)?.name || 'None'}\n\n`
        
        const chars = elements.filter(e => e.type === 'character')
        if (chars.length) {
          text += `## Characters\n`
          chars.forEach(c => text += `\n### ${c.name} (${c.role})\n${c.description || ''}\n`)
        }
        
        const sets = elements.filter(e => e.type === 'setting')
        if (sets.length) {
          text += `\n## Settings\n`
          sets.forEach(s => text += `\n### ${s.name}\n${s.description || ''}\n`)
        }
        
        const chapters = elements.filter(e => e.type === 'chapter')
        if (chapters.length) {
          text += `\n## Chapters\n`
          chapters.forEach(c => text += `\n### ${c.name}\n${c.synopsis || ''}\n`)
        }
        
        const blob = new Blob([text], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${projectName.replace(/\s+/g, '_')}.txt`
        a.click()
        URL.revokeObjectURL(url)
        showToast('Exported as Text')
      }
    } catch (e) {
      console.error('Export error:', e)
      showToast('Export failed', 'error')
    }
  }, [projectName, elements, selectedTemplate, showToast])

  // ═══════════════════════════════════════════════════════════════
  // START CREATING
  // ═══════════════════════════════════════════════════════════════

  const startCreating = useCallback(() => {
    if (!projectName.trim()) setProjectName('Untitled Story')
    pushHistory([])
    setShowWelcome(false)
  }, [projectName, pushHistory])

  // ═════════════════════════════════════════════════════════=====
  // COMPUTED
  // ═══════════════════════════════════════════════════════════════

  const selectedEl = useMemo(() => 
    elements.find(e => e.id === selectedElement),
    [elements, selectedElement]
  )

  const stats = useMemo(() => ({
    total: elements.length,
    characters: elements.filter(e => e.type === 'character').length,
    settings: elements.filter(e => e.type === 'setting').length,
    chapters: elements.filter(e => e.type === 'chapter').length
  }), [elements])

  const template = TEMPLATES.find(t => t.id === selectedTemplate)

  // Accessibility & UX: High-contrast toggle
  const [contrast, setContrast] = useState(() => {
    try { return localStorage.getItem('storyweaver_contrast') === '1' } catch { return false }
  })
  useEffect(() => {
    if (contrast) document.documentElement.classList.add('high-contrast')
    else document.documentElement.classList.remove('high-contrast')
    try { localStorage.setItem('storyweaver_contrast', contrast ? '1' : '0') } catch {}
  }, [contrast])

  // ═══════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════

  return (
    <div className="app-container">
      {showTour && (
        <div className="tour-overlay" role="dialog" aria-label="Onboarding tour" style={{position:'fixed', inset:0, background:'rgba(0,0,0,.55)', zIndex:9999}}>
          <div className="tour-panel" style={{position:'absolute', left:'50%', top:'20%', transform:'translateX(-50%)', width:420, padding:16, background:'var(--color-surface)', border:'1px solid var(--color-border)', borderRadius:12}}>
            <div className="tour-header" style={{fontFamily:'var(--font-heading)', fontWeight:700}}>{ONBOARDING_STEPS[tourIndex]?.title ?? 'Welcome'}</div>
            <div className="tour-body" style={{marginTop:8}}>{ONBOARDING_STEPS[tourIndex]?.text}</div>
            <div className="tour-actions" style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:12}}>
              <button onClick={prevTour}>Back</button>
              <button onClick={nextTour}>Next</button>
              <button onClick={finishTour}>Finish</button>
            </div>
          </div>
        </div>
      )}
      {/* Welcome Modal */}
      {showWelcome && (
        <div className="modal-overlay">
          <div className="modal welcome-modal">
            <div className="modal-header">
              <div className="welcome-logo">✦</div>
              <h2>The Story Weaver</h2>
              <p>Where imagination finds its home</p>
            </div>
            
            <div className="modal-body">
              <div className="dedication">
                {DEDICATION.split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              
              <div className="name-input-group">
                <label>Name your story</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="My Story"
                  autoFocus
                />
              </div>
              
              <div className="property-group">
                <label className="property-label">Choose your path</label>
                <div className="template-grid">
                  {TEMPLATES.map(t => (
                    <div
                      key={t.id}
                      className={`template-card ${selectedTemplate === t.id ? 'selected' : ''}`}
                      onClick={() => setSelectedTemplate(selectedTemplate === t.id ? null : t.id)}
                    >
                      <div className="icon">{t.icon}</div>
                      <h4>{t.name}</h4>
                      <p>{t.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={startCreating}>
                Begin Your Journey ✨
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="header" role="banner">
        <div className="header-left brand-header">
          <img src={brandingLogo} alt="Brand Logo" className="brand-logo" />
          <span className="brand-name">{brandingName}</span>
          <div className="header-title">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
            The Story Weaver
          </div>
          <input
            type="text"
            className="project-name-input"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
          />
          {template && <span className="template-badge">{template.name}</span>}
        </div>
        
        <div className="header-actions">
          <div className="toolbar">
            <button className="toolbar-btn" onClick={() => { const p = undo(); if (p) setElements(p) }} disabled={!canUndo} title="Undo (Ctrl+Z)">↩</button>
            <button className="toolbar-btn" onClick={() => { const p = redo(); if (p) setElements(p) }} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">↪</button>
          </div>
          
          <button aria-label="Toggle high contrast" className="btn btn-ghost" onClick={() => setContrast(!contrast)}>
            A11y
          </button>
          
          <div className={`save-indicator ${saveStatus}`}>
            {saveStatus === 'saving' ? '●' : saveStatus === 'saved' ? '✓' : '!'} {saveStatus === 'saving' ? 'Saving' : saveStatus === 'saved' ? 'Saved' : 'Error'}
          </div>
            
          <button className="btn btn-ghost" onClick={() => exportProject('json')}>Export</button>
          <button className="btn btn-secondary" onClick={() => exportProject('text')}>Export Text</button>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="main-content">
        <ProgressBar progress={(() => {
          const total = ONBOARDING_STEPS?.length || 1
          if (!showTour) return 100
          const p = Math.round(((tourIndex + 1) / total) * 100)
          return p
        })()} />
        <TipsPanel />
        {/* Sidebar */}
        <aside className="sidebar" aria-label="Element library and starter packs">
          <div className="sidebar-tabs">
            <button className={`sidebar-tab ${activeTab === 'tools' ? 'active' : ''}`} onClick={() => setActiveTab('tools')}>✦ Tools</button>
            <button className={`sidebar-tab ${activeTab === 'ai' ? 'active' : ''}`} onClick={() => setActiveTab('ai')}>✨ AI</button>
            <button className={`sidebar-tab ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>⚙</button>
          </div>
          
          {/* Tools Tab */}
          {activeTab === 'tools' && (
            <div className="sidebar-content">
              <div className="component-category">
                <div className="category-title">Story Elements</div>
                <div className="component-list">
                  {Object.entries(COMPONENT_TYPES).filter(([k]) => k !== 'beat').map(([type, config]) => (
                    <div key={type} className="draggable-item" draggable onDragStart={() => handleDragStart(type)}>
                      <div className="icon" style={{ background: config.color }}>{config.icon}</div>
                      <span className="label">{config.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="component-category">
                <div className="category-title">Emotional Beats</div>
                <div className="beats-grid">
                  {EMOTIONAL_BEATS.map(beat => (
                    <div key={beat.type} className="beat-item" draggable onDragStart={() => handleDragStart('beat', beat.type)} style={{ background: beat.color }}>
                      <span>{beat.icon}</span>
                      <small>{beat.label}</small>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="component-category">
                <div className="category-title">Themes</div>
                <div className="theme-tags">
                  {THEMES.map(t => <span key={t} className="theme-tag">{t}</span>)}
                </div>
              </div>
              
              <div className="component-category">
                <div className="category-title">Mood Palettes</div>
                <div className="color-palette-group">
                  {MOOD_PALETTES.map(p => (
                    <div key={p.name} className="color-palette-option" title={p.name}>
                      {p.colors.map((c, i) => <div key={i} className="swatch" style={{ background: c }} />)}
                    </div>
                  ))}
                </div>
              </div>
      <div className="component-category">
        <div className="category-title">Starter Pairings</div>
        <div className="starter-grid">
          {starterPairsState.map(p => {
            const slug = p.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
            return (
              <div key={p.label} className="pair-card" data-testid={`starter-pair-${slug}`}>
                <div className="pair-header">
                  <span className="pair-archetype">{ARCHETYPES.find(a => a.id === p.archetypeId)?.name}</span>
                  <span className="pair-sep">+</span>
                  <span className="pair-trope">{TROPES.find(t => t.id === p.tropeId)?.name}</span>
                </div>
                <div className="pair-snippet">{p.snippet}</div>
                <button data-testid={`starter-use-${slug}`} aria-label={`Use Pair: ${p.label}`} className="btn btn-secondary" onClick={() => insertStarterPair(p)}>Use Pair</button>
              </div>
            )
          })}
        </div>
      </div>
            </div>
          )}
          {/* Jungian Archetypes & Tropes */}
          <div className="component-category">
            <div className="category-title">Jungian Archetypes</div>
            <div className="component-list archetype-list">
              {ARCHETYPES.map(a => (
                <div key={a.id} className="draggable-item" draggable onDragStart={() => handleDragStart('archetype', a.id)} data-testid={`quick-add-archetype-${a.id}`}>
                  <div className="icon" style={{ background: '#8A4BFF' }}>{a.symbol}</div>
                  <span className="label">{a.name}</span>
                  <button className="btn btn-secondary quick-add-btn" onClick={(e) => { e.stopPropagation(); addElement('archetype', 100, 100, a.id) }}>
                    + Quick Add
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="component-category">
            <div className="category-title">Jungian Tropes</div>
            <div className="component-list archetype-list">
              {TROPES.map(t => (
                <div key={t.id} className="draggable-item" draggable onDragStart={() => handleDragStart('trope', t.id)} data-testid={`quick-add-trope-${t.id}`}>
                  <div className="icon" style={{ background: '#8A4BFF' }}>⚜</div>
                  <span className="label">{t.name}</span>
                  <button className="btn btn-secondary quick-add-btn" onClick={(e) => { e.stopPropagation(); addElement('trope', 120, 140, t.id) }}>
                    + Quick Add
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          {/* AI Tab */}
          {activeTab === 'ai' && (
            <div className="sidebar-content ai-content">
              <div className="ai-header">
                <div className="ai-avatar">🦋</div>
                <div className="ai-title">
                  <h4>Dolphin</h4>
                  <span>Creative Assistant</span>
                </div>
              </div>
              
              <div className="ai-chat">
                {aiMessages.map((msg, i) => (
                  <div key={i} className={`ai-message ${msg.role}`}>
                    {msg.role === 'assistant' && <span className="msg-avatar">🦋</span>}
                    <div className="msg-content">{msg.content}</div>
                  </div>
                ))}
                {aiTyping && (
                  <div className="ai-message assistant">
                    <span className="msg-avatar">🦋</span>
                    <div className="msg-content typing"><span>.</span><span>.</span><span>.</span></div>
                  </div>
                )}
              </div>
              
              <div className="ai-quick-prompts">
                <p>Quick ideas:</p>
                <div className="quick-prompt-list">
                  {AI_QUICK_PROMPTS.map((item, i) => (
                    <button key={i} className="quick-prompt-btn" onClick={() => handleQuickPrompt(item.prompt)}>{item.label}</button>
                  ))}
                </div>
              </div>
              
              <div className="ai-input-container">
                <input type="text" className="ai-input" placeholder="Ask for ideas..." value={aiInput} onChange={(e) => setAiInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAiSubmit(aiInput)} />
                <button className="ai-send-btn" onClick={() => handleAiSubmit(aiInput)} disabled={!aiInput.trim() || aiTyping}>➤</button>
              </div>
            </div>
          )}
          
          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="sidebar-content settings-content">
              <div className="settings-dedication">
                <div className="dedication-icon">🌟</div>
                <div className="dedication-text">{DEDICATION.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}</div>
              </div>
              
              <div className="settings-section">
                <h4>Project</h4>
                <div className="property-group">
                  <label className="property-label">Name</label>
                  <input type="text" className="property-input" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
                </div>
                <div className="property-group">
                  <label className="property-label">Template</label>
                  <select className="property-input" value={selectedTemplate || ''} onChange={(e) => setSelectedTemplate(e.target.value || null)}>
                    <option value="">None</option>
                    {TEMPLATES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
              </div>
              
              <div className="settings-section">
                <h4>Statistics</h4>
                <div className="stats-grid">
                  <div className="stat-item"><span className="stat-value">{stats.total}</span><span className="stat-label">Elements</span></div>
                  <div className="stat-item"><span className="stat-value">{stats.characters}</span><span className="stat-label">Characters</span></div>
                  <div className="stat-item"><span className="stat-value">{stats.chapters}</span><span className="stat-label">Chapters</span></div>
                  <div className="stat-item"><span className="stat-value">{stats.settings}</span><span className="stat-label">Settings</span></div>
                </div>
              </div>
              <div className="component-category">
                <div className="category-title">Archetype/Trope Preview</div>
                <div className="starter-preview-grid">
                  <div className="preview-card">
                    <div className="preview-head">{ARCHETYPES[0]?.name ?? 'Archetype'}</div>
                    <div className="preview-desc">{ARCHETYPES[0]?.description ?? ''}</div>
                  </div>
                  <div className="preview-card">
                    <div className="preview-head">{TROPES[0]?.name ?? 'Trope'}</div>
                    <div className="preview-desc">{TROPES[0]?.description ?? ''}</div>
                  </div>
                </div>
              </div>
              
              <div className="settings-section">
                <h4>Shortcuts</h4>
                <div className="shortcuts-list">
                  <div className="shortcut-item"><span className="shortcut-key">Ctrl+Z</span><span className="shortcut-desc">Undo</span></div>
                  <div className="shortcut-item"><span className="shortcut-key">Ctrl+Shift+Z</span><span className="shortcut-desc">Redo</span></div>
                  <div className="shortcut-item"><span className="shortcut-key">Ctrl+D</span><span className="shortcut-desc">Duplicate</span></div>
                  <div className="shortcut-item"><span className="shortcut-key">Del</span><span className="shortcut-desc">Delete</span></div>
                  <div className="shortcut-item"><span className="shortcut-key">Esc</span><span className="shortcut-desc">Deselect</span></div>
                </div>
              </div>
              
              <div className="settings-section">
                <div className="settings-buttons">
                  <button className="btn btn-secondary" onClick={() => exportProject('json')}>Export JSON</button>
                  <button className="btn btn-secondary" onClick={() => exportProject('text')}>Export Text</button>
                  <button className="btn btn-danger" onClick={() => { if (confirm('Clear all elements?')) { setElements([]); pushHistory([]); showToast('Canvas cleared') }}}>Clear Canvas</button>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Canvas */}
        <div className="canvas-container" ref={canvasRef} onDragOver={(e) => e.preventDefault()} onDrop={handleDrop} onClick={handleCanvasClick}>
          <div className="canvas" style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}>
            <div className="canvas-grid" />
            <div className="canvas-elements">
              {elements.length === 0 && (
                <div className="canvas-placeholder">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                  <h3>Your story awaits</h3>
                  <p>Drag elements here to begin building your world</p>
                </div>
              )}
              
              {elements.map(el => (
                <CanvasElement key={el.id} element={el} selected={selectedElement === el.id} onSelect={() => setSelectedElement(el.id)} onMove={(x, y) => updateElement(el.id, { x, y })} onMoveEnd={() => pushHistory(elements)} />
              ))}
            </div>
          </div>
          
          <div className="zoom-controls">
            <button onClick={() => setZoom(z => Math.max(25, z - 25))}>−</button>
            <span>{zoom}%</span>
            <button onClick={() => setZoom(z => Math.min(200, z + 25))}>+</button>
            <button onClick={() => setZoom(100)}>⟲</button>
          </div>

          {/* Branding watermark on canvas */}
      <div className="brand-watermark" aria-label="Brand watermark">
        <img src={brandingLogo} className="brand-watermark-logo" alt="Brand Watermark" />
        <span className="brand-watermark-text">{brandingName}</span>
      </div>
        </div>

        {/* Properties Panel */}
        {selectedEl && (
          <aside className="properties-panel">
            <div className="properties-header">
              <h3>Edit {COMPONENT_TYPES[selectedEl.type]?.name}</h3>
              <div className="properties-actions">
                <button className="toolbar-btn" onClick={duplicateSelected} title="Duplicate (Ctrl+D)">⧉</button>
                <button className="toolbar-btn btn-danger" onClick={() => deleteElement(selectedEl.id)}>🗑</button>
              </div>
            </div>
            
            {selectedEl.type === 'character' && (
              <>
                <div className="property-group"><label className="property-label">Name</label><input type="text" className="property-input" value={selectedEl.name} onChange={(e) => updateElement(selectedEl.id, { name: e.target.value })} /></div>
                <div className="property-group"><label className="property-label">Role</label><select className="property-input" value={selectedEl.role} onChange={(e) => updateElement(selectedEl.id, { role: e.target.value })}><option>Protagonist</option><option>Antagonist</option><option>Supporting</option><option>Mentor</option><option>Ally</option></select></div>
                <div className="property-group"><label className="property-label">Description</label><textarea className="property-textarea" value={selectedEl.description || ''} onChange={(e) => updateElement(selectedEl.id, { description: e.target.value })} placeholder="Who is this character?" /></div>
              </>
            )}
            {selectedEl.type === 'archetype' && (
              <>
                <div className="property-group"><label className="property-label">Notes</label><textarea className="property-textarea" value={selectedEl.notes || ''} onChange={(e) => updateElement(selectedEl.id, { notes: e.target.value })} placeholder="Notes for this archetype in a scene" /></div>
              </>
            )}
            {selectedEl.type === 'trope' && (
              <>
                <div className="property-group"><label className="property-label">Notes</label><textarea className="property-textarea" value={selectedEl.notes || ''} onChange={(e) => updateElement(selectedEl.id, { notes: e.target.value })} placeholder="Notes for this trope in a scene" /></div>
              </>
            )}
            
            {selectedEl.type === 'setting' && (
              <>
                <div className="property-group"><label className="property-label">Name</label><input type="text" className="property-input" value={selectedEl.name} onChange={(e) => updateElement(selectedEl.id, { name: e.target.value })} /></div>
                <div className="property-group"><label className="property-label">Description</label><textarea className="property-textarea" value={selectedEl.description || ''} onChange={(e) => updateElement(selectedEl.id, { description: e.target.value })} placeholder="Describe this place..." /></div>
                <div className="property-group"><label className="property-label">Mood</label><select className="property-input" value={selectedEl.mood} onChange={(e) => updateElement(selectedEl.id, { mood: e.target.value })}>{MOOD_PALETTES.map(p => <option key={p.name}>{p.name}</option>)}</select></div>
              </>
            )}
            
            {selectedEl.type === 'chapter' && (
              <>
                <div className="property-group"><label className="property-label">Title</label><input type="text" className="property-input" value={selectedEl.name} onChange={(e) => updateElement(selectedEl.id, { name: e.target.value })} /></div>
                <div className="property-group"><label className="property-label">Synopsis</label><textarea className="property-textarea" value={selectedEl.synopsis || ''} onChange={(e) => updateElement(selectedEl.id, { synopsis: e.target.value })} placeholder="What happens?" /></div>
                <div className="property-group"><label className="property-label">Status</label><select className="property-input" value={selectedEl.status} onChange={(e) => updateElement(selectedEl.id, { status: e.target.value })}><option value="draft">Draft</option><option value="in-progress">In Progress</option><option value="complete">Complete</option></select></div>
              </>
            )}
            
            {selectedEl.type === 'dialogue' && (
              <>
                <div className="property-group"><label className="property-label">Character</label><input type="text" className="property-input" value={selectedEl.character || ''} onChange={(e) => updateElement(selectedEl.id, { character: e.target.value })} placeholder="Who speaks?" /></div>
                <div className="property-group"><label className="property-label">Dialogue</label><textarea className="property-textarea" value={selectedEl.text || ''} onChange={(e) => updateElement(selectedEl.id, { text: e.target.value })} placeholder="What do they say?" /></div>
              </>
            )}
            
            {selectedEl.type === 'note' && (
              <div className="property-group"><label className="property-label">Note</label><textarea className="property-textarea" value={selectedEl.name} onChange={(e) => updateElement(selectedEl.id, { name: e.target.value })} style={{ minHeight: '120px' }} /></div>
            )}
            
            {selectedEl.type === 'twist' && (
              <div className="property-group"><label className="property-label">Twist</label><textarea className="property-textarea" value={selectedEl.name} onChange={(e) => updateElement(selectedEl.id, { name: e.target.value })} placeholder="What changes everything?" /></div>
            )}
            
            {selectedEl.type === 'beat' && (
              <div className="property-group"><label className="property-label">Beat Type</label><select className="property-input" value={selectedEl.beatType} onChange={(e) => updateElement(selectedEl.id, { beatType: e.target.value })}>{EMOTIONAL_BEATS.map(b => <option key={b.type} value={b.type}>{b.icon} {b.label}</option>)}</select></div>
            )}
          </aside>
        )}
      </main>

      {/* Spark Button */}
      <button className="spark-button" onClick={() => { setInspirationOpen(true); setCurrentPrompt(Math.floor(Math.random() * INSPIRATION_PROMPTS.length)) }}>✨</button>

      {/* Inspiration Drawer */}
      <div className={`inspiration-drawer ${inspirationOpen ? 'open' : ''}`}>
        <div className="drawer-header" onClick={() => setInspirationOpen(!inspirationOpen)}>
          <h4>✨ Spark of Inspiration</h4>
          <span>{inspirationOpen ? '▼' : '▲'}</span>
        </div>
        <div className="drawer-content">
          <div className="inspiration-prompt" onClick={() => { const newEl = addElement('note', 100 + Math.random() * 200, 100 + Math.random() * 200); if (newEl) updateElement(newEl.id, { name: INSPIRATION_PROMPTS[currentPrompt] }); setCurrentPrompt(Math.floor(Math.random() * INSPIRATION_PROMPTS.length)) }}>
            <p>💭 {INSPIRATION_PROMPTS[currentPrompt]}</p>
          </div>
          <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setCurrentPrompt((currentPrompt + 1) % INSPIRATION_PROMPTS.length)}>Another Spark ✨</button>
        </div>
      </div>

      {/* Toast */}
      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// CANVAS ELEMENT COMPONENT
// ═══════════════════════════════════════════════════════════════

function CanvasElement({ element, selected, onSelect, onMove, onMoveEnd }) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const elementRef = useRef(null)

  const handleMouseDown = (e) => {
    e.stopPropagation()
    onSelect()
    setIsDragging(true)
    setDragOffset({ x: e.clientX - element.x, y: e.clientY - element.y })
  }

  useEffect(() => {
    if (!isDragging) return
    const handleMouseMove = (e) => onMove(e.clientX - dragOffset.x, e.clientY - dragOffset.y)
    const handleMouseUp = () => { setIsDragging(false); onMoveEnd() }
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => { document.removeEventListener('mousemove', handleMouseMove); document.removeEventListener('mouseup', handleMouseUp) }
  }, [isDragging, dragOffset, onMove, onMoveEnd])

  const beatData = EMOTIONAL_BEATS.find(b => b.type === element.beatType)
  const moodPalette = MOOD_PALETTES.find(p => p.name === element.mood) || MOOD_PALETTES[0]

  const renderContent = () => {
    switch (element.type) {
      case 'character':
        return <div className="element-character"><div className="portrait">👤</div><div className="name">{element.name}</div><div className="role">{element.role}</div></div>
      case 'setting':
        return <div className="element-setting"><div className="mood-bar" style={{ background: `linear-gradient(90deg, ${moodPalette.colors.join(', ')})` }} /><div className="content"><div className="name">{element.name}</div><div className="description">{element.description}</div></div></div>
      case 'chapter':
        return <div className="element-chapter"><div className="spine" /><div className="content"><div className="number">Chapter</div><div className="title">{element.name}</div><span className={`status-badge ${element.status}`}>{element.status}</span></div></div>
      case 'beat':
        return <div className={`element-beat ${element.beatType}`} title={beatData?.label}>{beatData?.icon}</div>
      case 'twist':
        return <div className="element-twist"><span>💎</span></div>
      case 'dialogue':
        return <div className="element-dialogue"><div className="character">{element.character || 'Character'}</div><div className="text">{element.text || '...'}</div></div>
      case 'note':
        return <div className="element-note">📝 {element.name}</div>
      case 'archetype': {
        const arche = ARCHETYPES.find(a => a.id === element.archetypeId)
        return (
          <div className="element-archetype" style={style}>
            <div className="archetype-icon" style={{ fontSize: 22 }}>{arche?.symbol ?? '🦁'}</div>
            <div className="archetype-name" style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{arche?.name ?? 'Archetype'}</div>
            <div className="archetype-desc" style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{arche?.description ?? ''}</div>
            {element.notes ? (
              <div className="archetype-notes" style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 6 }}>{element.notes}</div>
            ) : null}
          </div>
        )
      }
      case 'trope': {
        const trope = TROPES.find(t => t.id === element.tropeId)
        return (
          <div className="element-trope" style={style}>
            <span className="trope-name" style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{trope?.name ?? 'Trope'}</span>
            {element.notes ? (
              <span className="trope-notes" style={{ display: 'block', fontSize: 11, color: 'var(--color-text-secondary)' }}>{element.notes}</span>
            ) : null}
          </div>
        )
      }
      default:
        return null
    }
  }

  return (
    <div ref={elementRef} className={`canvas-element ${selected ? 'selected' : ''}`} onMouseDown={handleMouseDown} style={{ position: 'absolute', left: element.x, top: element.y }}>
      {renderContent()}
    </div>
  )
}

export default App
