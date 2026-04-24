import React from 'react'

export default function StarterPackPanel({ onExport, onImport, onSavePack }) {
  const [packName, setPackName] = React.useState('My Starter Pack')
  return (
    <section className="starter-pack-panel" data-testid="starter-pack-panel" aria-label="Starter Packs">
      <h4>Starter Packs</h4>
      <div className="starter-pack-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button data-testid="export-starter-pack" className="btn btn-secondary" onClick={onExport}>Export Starter Pack</button>
        <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
          Import Starter Pack
          <input data-testid="import-starter-pack" type="file" accept="application/json" onChange={e=>onImport?.(e)} style={{ display: 'none' }} />
        </label>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <input aria-label="Pack name" placeholder="Pack name" value={packName} onChange={e=>setPackName(e.target.value)} />
          <button data-testid="save-starter-pack" className="btn btn-primary" onClick={()=>onSavePack?.(packName)}>Save Pack</button>
        </div>
      </div>
      <div className="starter-pack-note" style={{ marginTop: 8, fontSize: 12, color: 'var(--color-text-secondary)' }}>
        Use to back up or share your current starter configurations.
      </div>
    </section>
  )
}
