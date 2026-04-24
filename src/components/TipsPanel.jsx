import React, { useEffect, useState } from 'react'

export default function TipsPanel() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      const seen = localStorage.getItem('storyweaver_tips_seen')
      if (!seen) setVisible(true)
    } catch {
      // ignore
    }
  }, [])

  const dismiss = () => {
    setVisible(false)
    try { localStorage.setItem('storyweaver_tips_seen', '1') } catch {}
  }

  if (!visible) return null
  return (
    <aside className="tips-panel" aria-label="Hints">
      <strong>Tips</strong>
      <ul>
        <li>Use Pair to place archetypes quickly on canvas</li>
        <li>Tab to move focus; Enter to activate controls</li>
        <li>Open Settings to preview fonts and starter packs</li>
        <li>Export to save starter packs for sharing</li>
      </ul>
      <button onClick={dismiss} aria-label="Dismiss tips">Got it</button>
    </aside>
  )
}
