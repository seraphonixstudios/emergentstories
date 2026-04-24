import React, { useState } from 'react'
import { ARCHETYPES, TROPES } from '../archetypes.js'

export default function StarterPackDesigner({ onAddPair, onSave, onLoad }) {
  const [arc, setArc] = useState(ARCHETYPES[0]?.id ?? 'hero')
  const [trope, setTrope] = useState(TROPES[0]?.id ?? 'call')
  const [snippet, setSnippet] = useState('New pair snippet')
  const [name, setName] = useState('Custom Starter Pack')

  const add = () => {
    const pair = { archetypeId: arc, tropeId: trope, snippet, label: `${ARCHETYPES.find(a=>a.id===arc)?.name} + ${TROPES.find(t=>t.id===trope)?.name}`, }
    onAddPair?.(pair)
  }

  return (
    <section className="starter-designer" aria-label="Starter Pack Designer" data-testid="starter-designer">
      <h4>Starter Pack Designer</h4>
      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
        <div>
          <label>Archetype</label>
          <select value={arc} onChange={(e)=>setArc(e.target.value)}>
            {ARCHETYPES.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <div>
          <label>Trope</label>
          <select value={trope} onChange={(e)=>setTrope(e.target.value)}>
            {TROPES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div>
          <label>Snippet</label>
          <input value={snippet} onChange={(e)=>setSnippet(e.target.value)} />
        </div>
        <div>
          <label>Name</label>
          <input value={name} onChange={(e)=>setName(e.target.value)} />
        </div>
      </div>
      <div style={{ marginTop:8 }}>
        <button onClick={add}>Add Pair</button>
        <button onClick={()=>onSave?.({ name, arc, trope, snippet })} style={{marginLeft:8}}>Save Pack</button>
        <label style={{marginLeft:8}}>
          Import
          <input type="file" accept="application/json" onChange={(e)=>onLoad?.(e)} style={{ display:'none' }} />
        </label>
      </div>
    </section>
  )
}
