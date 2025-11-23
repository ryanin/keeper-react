import React from 'react'

const AlertCard = ({ alert, isCompact = false }) => {
  const getAlertColor = (type) => {
    const colors = {
      earthquake: '#E74C3C',
      flood: '#3498DB',
      tsunami: '#1ABC9C',
      volcanic: '#E67E22',
      typhoon: '#9B59B6'
    }
    return colors[type] || '#E74C3C'
  }

  const getAlertIcon = (type) => {
    const icons = {
      earthquake: '🌋',
      flood: '🌊',
      tsunami: '🌊',
      volcanic: '🏔️',
      typhoon: '🌀'
    }
    return icons[type] || '⚠️'
  }

  const getSeverityBadge = (severity) => {
    const styles = {
      critical: { background: '#E74C3C', color: 'white' },
      high: { background: '#E67E22', color: 'white' },
      medium: { background: '#F39C12', color: 'black' },
      low: { background: '#F1C40F', color: 'black' }
    }
    return styles[severity] || styles.low
  }

  const formatTime = (timestamp) => {
    const now = new Date()
    const alertTime = new Date(timestamp)
    const diffMinutes = Math.floor((now - alertTime) / (1000 * 60))
    
    if (diffMinutes < 1) return 'Just now'
    if (diffMinutes < 60) return `${diffMinutes}m ago`
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`
    return alertTime.toLocaleDateString()
  }

  if (isCompact) {
    // Compact version for additional alerts
    return (
      <div style={{
        background: 'rgba(255,255,255,0.1)',
        borderLeft: `3px solid ${getAlertColor(alert.type)}`,
        padding: '10px',
        borderRadius: '6px',
        margin: '5px 0',
        backdropFilter: 'blur(5px)',
        border: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '16px' }}>{getAlertIcon(alert.type)}</span>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '13px' }}>{alert.magnitude}</div>
              <div style={{ fontSize: '11px', opacity: 0.8 }}>{alert.location}</div>
            </div>
          </div>
          <span style={{
            ...getSeverityBadge(alert.severity),
            padding: '1px 6px',
            borderRadius: '8px',
            fontSize: '9px',
            fontWeight: 'bold',
            textTransform: 'uppercase'
          }}>
            {alert.severity}
          </span>
        </div>
      </div>
    )
  }

  // Full version for main alert
  return (
    <div style={{
      background: 'rgba(0,0,0,0.3)',
      borderLeft: `4px solid ${getAlertColor(alert.type)}`,
      padding: '15px',
      borderRadius: '8px',
      margin: '10px 0',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255,255,255,0.1)'
    }}>
      {/* Header with icon, type, and severity */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>{getAlertIcon(alert.type)}</span>
          <span style={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '14px' }}>
            {alert.type}
          </span>
        </div>
        <span style={{
          ...getSeverityBadge(alert.severity),
          padding: '2px 8px',
          borderRadius: '12px',
          fontSize: '10px',
          fontWeight: 'bold',
          textTransform: 'uppercase'
        }}>
          {alert.severity}
        </span>
      </div>
      
      {/* Magnitude and Description */}
      <div style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '5px' }}>
        {alert.magnitude}
      </div>
      <div style={{ marginBottom: '10px', fontSize: '14px' }}>{alert.description}</div>
      
      {/* Location and Distance */}
      <div style={{ fontSize: '12px', opacity: '0.8', marginBottom: '5px' }}>
        📍 {alert.location}
      </div>
      
      {/* Source and Time */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', opacity: '0.7' }}>
        <div>
          Source: {alert.source} • {formatTime(alert.timestamp)}
        </div>
        {alert.distance > 0 && (
          <div>
            {alert.distance}km away
          </div>
        )}
      </div>

      {/* Agency Verification */}
      {alert.verified && (
        <div style={{ marginTop: '8px', display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
          {alert.agencies.map(agency => (
            <span 
              key={agency}
              style={{
                background: '#27AE60',
                color: 'white',
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: '9px',
                fontWeight: 'bold'
              }}
            >
              {agency} VERIFIED
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default AlertCard