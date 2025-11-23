import React, { useState } from 'react'
import AlertCard from './AlertCard'

const CollapsibleAlerts = ({ alerts }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  if (alerts.length === 0) return null

  return (
    <div style={{ marginTop: '15px' }}>
      {/* Header Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          background: 'rgba(255,255,255,0.1)',
          border: '1px solid rgba(255,255,255,0.2)',
          color: 'white',
          padding: '12px 15px',
          borderRadius: '10px',
          width: '100%',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '14px',
          fontWeight: 'bold',
          backdropFilter: 'blur(5px)',
          transition: 'all 0.3s ease'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>📋</span>
          <span>OTHER ACTIVE ALERTS ({alerts.length})</span>
        </div>
        <span style={{ 
          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.3s ease',
          fontSize: '12px'
        }}>
          ▼
        </span>
      </button>

      {/* Collapsible Content */}
      {isExpanded && (
        <div style={{
          marginTop: '10px',
          background: 'rgba(0,0,0,0.2)',
          borderRadius: '8px',
          padding: '10px',
          border: '1px solid rgba(255,255,255,0.1)',
          maxHeight: '300px',
          overflowY: 'auto'
        }}>
          {alerts.map(alert => (
            <AlertCard 
              key={alert.id} 
              alert={alert} 
              isCompact={true}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default CollapsibleAlerts