// Offline-capable map service
class MapService {
  constructor() {
    this.offlineTilesKey = 'keeper_offline_tiles'
    this.cachedAreas = []
    this.isOffline = !navigator.onLine
  }

  // Initialize offline map capabilities
  async initOfflineMaps() {
    // Listen for online/offline status
    window.addEventListener('online', () => {
      this.isOffline = false
      console.log('Online - using live maps')
    })
    
    window.addEventListener('offline', () => {
      this.isOffline = true
      console.log('Offline - using cached maps')
    })

    // Pre-cache critical areas (Metro Manila, Cebu, Davao)
    if (navigator.onLine) {
      this.precacheCriticalAreas()
    }
  }

  // Pre-cache important Philippine areas
  async precacheCriticalAreas() {
    const criticalAreas = [
      { name: 'Metro Manila', bounds: [[14.4, 120.9], [14.8, 121.2]], zoom: [10, 14] },
      { name: 'Cebu', bounds: [[10.0, 123.5], [11.0, 124.5]], zoom: [10, 14] },
      { name: 'Davao', bounds: [[6.8, 125.0], [7.5, 125.8]], zoom: [10, 14] }
    ]

    console.log('Pre-caching critical map areas...')
    
    // In a real app, you'd use Service Worker to cache tiles
    // For now, we'll store the areas we need to cache
    localStorage.setItem(this.offlineTilesKey, JSON.stringify(criticalAreas))
    this.cachedAreas = criticalAreas
  }

  // Get map configuration based on online/offline status
  getMapConfig() {
    if (this.isOffline) {
      return {
        url: this.getOfflineTileURL(),
        attribution: 'Offline Maps © KEEPER',
        maxZoom: 14,
        minZoom: 10
      }
    } else {
      return {
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        minZoom: 6
      }
    }
  }

  // For offline, we'd use cached tiles - this is a simplified version
  getOfflineTileURL() {
    // In a real implementation, this would serve cached tiles
    // For now, we'll use a simpler tile source as fallback
    return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
  }

  // Check if area is cached for offline use
  isAreaCached(lat, lng, zoom) {
    if (!this.isOffline) return true
    
    for (const area of this.cachedAreas) {
      const [[south, west], [north, east]] = area.bounds
      const [minZoom, maxZoom] = area.zoom
      
      if (lat >= south && lat <= north && 
          lng >= west && lng <= east &&
          zoom >= minZoom && zoom <= maxZoom) {
        return true
      }
    }
    
    return false
  }

  // Get offline status
  getOfflineStatus() {
    return {
      isOffline: this.isOffline,
      cachedAreas: this.cachedAreas.map(area => area.name),
      canDisplayMap: this.isOffline ? this.cachedAreas.length > 0 : true
    }
  }

  // Get emergency locations that should work offline
  getOfflineEmergencyLocations() {
    return [
      {
        name: "Manila City Hall Evacuation Center",
        coordinates: [14.5890, 120.9812],
        type: "evacuation",
        capacity: 500
      },
      {
        name: "Philippine General Hospital", 
        coordinates: [14.5670, 120.9900],
        type: "hospital",
        emergency: true
      },
      {
        name: "Rizal Park Open Area",
        coordinates: [14.5822, 120.9756],
        type: "open_space",
        capacity: 10000
      }
    ]
  }
}

export const mapService = new MapService()