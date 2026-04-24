import React from 'react'

export default function ProgressBar({ progress }) {
  const value = Math.max(0, Math.min(100, progress || 0))
  return (
    <div className="progress-bar" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${value}%` }} />
    </div>
  )
}
