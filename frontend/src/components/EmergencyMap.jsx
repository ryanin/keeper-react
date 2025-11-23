import React, { useEffect, useRef, useState } from 'react'

const EmergencyMap = ({ alerts, userLocation, height = '300px' }) => {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const [mapReady, setMapReady] = useState(false)
  const [offlineStatus, setOfflineStatus] = useState({ isOffline: false, canDisplayMap: true })

  useEffect(() => {
    // Initialize map when component mounts
    const initMap = async () => {
      if (mapInstance.current) return

      try {
        // Dynamically import Leaflet to avoid SSR issues
        const L = await import('leaflet')
        
        // Fix for default markers in React
        delete L.Icon.Default.prototype._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });

        // Initialize map service
        const { mapService } = await import('../services/mapService.js')
        await mapService.initOfflineMaps()
        
        const mapConfig = mapService.getMapConfig()
        const status = mapService.getOfflineStatus()
        setOfflineStatus(status)

        // Create map instance
        mapInstance.current = L.map(mapRef.current).setView([14.5995, 120.9842], 10)

        // Add tile layer
        L.tileLayer(mapConfig.url, {
          attribution: mapConfig.attribution,
          maxZoom: mapConfig.maxZoom,
          minZoom: mapConfig.minZoom
        }).addTo(mapInstance.current)

        setMapReady(true)
        console.log('Map initialized', status.isOffline ? '(OFFLINE MODE)' : '(ONLINE MODE)')

      } catch (error) {
        console.error('Map initialization failed:', error)
      }
    }

    initMap()

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove()
      }
    }
  }, [])

  // Update map with alerts and user location
  useEffect(() => {
    if (!mapReady || !mapInstance.current) return

    const updateMap = async () => {
      const L = await import('leaflet')
      
      // Clear existing markers
      mapInstance.current.eachLayer(layer => {
        if (layer instanceof L.Marker || layer instanceof L.Circle) {
          mapInstance.current.removeLayer(layer)
        }
      })

      // Add user location
      if (userLocation) {
        const userIcon = L.divIcon({
          html: '📍',
          className: 'user-location-marker',
          iconSize: [30, 30],
          iconAnchor: [15, 30]
        })

        L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
          .addTo(mapInstance.current)
          .bindPopup('Your Location')
          .openPopup()

        // Add accuracy circle
        L.circle([userLocation.lat, userLocation.lng], {
          color: '#27AE60',
          fillColor: '#27AE60',
          fillOpacity: 0.1,
          radius: userLocation.accuracy || 50
        }).addTo(mapInstance.current)
      }

      // Add disaster alerts
      alerts.forEach(alert => {
        const alertColor = getAlertColor(alert.type)
        
        const disasterMarker = L.circleMarker(alert.coordinates, {
          color: alertColor,
          fillColor: alertColor,
          fillOpacity: 0.7,
          radius: getMarkerSize(alert.severity),
          weight: 2
        }).addTo(mapInstance.current)

        disasterMarker.bindPopup(`
          <div style="min-width: 200px;">
            <h3 style="margin: 0 0 8px 0; color: ${alertColor};">${alert.type.toUpperCase()}</h3>
            <p style="margin: 0 0 5px 0;"><strong>${alert.magnitude}</strong></p>
            <p style="margin: 0 0 5px 0;">${alert.location}</p>
            <p style="margin: 0; font-size: 12px; opacity: 0.7;">${alert.distance}km away</p>
          </div>
        `)
      })

      // Fit map to show all markers
      if (alerts.length > 0 || userLocation) {
        const group = new L.FeatureGroup()
        if (userLocation) group.addLayer(L.marker([userLocation.lat, userLocation.lng]))
        alerts.forEach(alert => group.addLayer(L.marker(alert.coordinates)))
        
        mapInstance.current.fitBounds(group.getBounds().pad(0.1))
      }
    }

    updateMap()
  }, [mapReady, alerts, userLocation])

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

  const getMarkerSize = (severity) => {
    const sizes = {
      critical: 12,
      high: 10,
      medium: 8,
      low: 6
    }
    return sizes[severity] || 8
  }

  return (
    <div style={{ 
      height, 
      borderRadius: '12px', 
      overflow: 'hidden',
      position: 'relative',
      border: '2px solid rgba(255,255,255,0.2)'
    }}>
      {/* Map Container */}
      <div 
        ref={mapRef} 
        style={{ 
          height: '100%', 
          width: '100%',
          background: offlineStatus.isOffline ? '#2C3E50' : '#1a1a1a'
        }}
      />
      
      {/* Offline Indicator */}
      {offlineStatus.isOffline && (
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '8px 12px',
          borderRadius: '6px',
          fontSize: '12px',
          zIndex: 1000
        }}>
          ⚡ OFFLINE MAPS - Using cached areas
        </div>
      )}
      
      {/* Loading State */}
      {!mapReady && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: '#2C3E50',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '14px'
        }}>
          🗺️ Loading maps...
        </div>
      )}
    </div>
  )
}

export default EmergencyMap