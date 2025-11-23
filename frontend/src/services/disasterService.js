import { earthquakeService } from './earthquakeService'
import { regionService } from './regionService'

class DisasterService {
  async getAllDisasters(userLocation) {
    try {
      // Detect user's region
      const regionConfig = await regionService.detectRegion(userLocation)
      
      const [earthquakes, weatherAlerts, otherDisasters] = await Promise.allSettled([
        this.getEarthquakes(regionConfig),
        this.getWeatherAlerts(regionConfig),
        this.getOtherDisasters(regionConfig)
      ])

      const allDisasters = []
      
      if (earthquakes.status === 'fulfilled') {
        allDisasters.push(...earthquakes.value)
      }
      
      if (weatherAlerts.status === 'fulfilled') {
        allDisasters.push(...weatherAlerts.value)
      }
      
      if (otherDisasters.status === 'fulfilled') {
        allDisasters.push(...otherDisasters.value)
      }

      // Calculate distances if user location available
      if (userLocation && !userLocation.isFallback) {
        return allDisasters.map(alert => ({
          ...alert,
          distance: this.calculateDistance(
            userLocation.lat,
            userLocation.lng,
            alert.coordinates[0],
            alert.coordinates[1]
          )
        })).sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity))
      }

      return allDisasters
    } catch (error) {
      console.error('Disaster service error:', error)
      return this.getDemoDisasters()
    }
  }

  async getEarthquakes(regionConfig) {
    try {
      const sources = regionService.getDataSources('earthquakes')
      const allQuakes = []
      
      for (const source of sources) {
        try {
          if (source.earthquakes) {
            const quakes = await this.fetchFromSource(source.earthquakes, regionConfig)
            allQuakes.push(...quakes)
          }
        } catch (error) {
          console.warn(`Earthquake source ${source.name} failed:`, error)
        }
      }
      
      return allQuakes.length > 0 ? allQuakes : earthquakeService.getDemoEarthquakes()
    } catch (error) {
      console.error('Error in getEarthquakes:', error)
      return earthquakeService.getDemoEarthquakes()
    }
  }

  async getWeatherAlerts(regionConfig) {
    // Return empty array for now - can be implemented later
    return []
  }

  async getOtherDisasters(regionConfig) {
    // Return empty array for other disaster types
    return []
  }

  async fetchFromSource(sourceConfig, regionConfig) {
    try {
      const url = sourceConfig.url(regionConfig)
      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error(`Source API failed: ${response.status}`)
      }
      
      const data = await response.json()
      return sourceConfig.processor(data, regionConfig)
    } catch (error) {
      console.error('Error fetching from source:', error)
      throw error
    }
  }

  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371
    const dLat = this.toRad(lat2 - lat1)
    const dLon = this.toRad(lon2 - lon1)
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return Math.round(R * c)
  }

  toRad(degrees) {
    return degrees * (Math.PI / 180)
  }

  getDemoDisasters() {
    // Return demo data that matches your component expectations
    return [
      {
        id: 'demo-1',
        type: 'earthquake',
        magnitude: '6.2 Magnitude',
        description: 'Strong shaking reported. Potential for damage and aftershocks.',
        location: 'Bogo, Cebu, Philippines',
        coordinates: [11.0500, 124.0167],
        timestamp: new Date(),
        source: 'PHIVOLCS',
        verified: true,
        agencies: ['PHIVOLCS', 'NDRRMC'],
        severity: 'critical',
        distance: 450
      },
      {
        id: 'demo-2',
        type: 'typhoon',
        magnitude: 'Category 3 Typhoon',
        description: 'Heavy rainfall and strong winds expected. Flooding possible.',
        location: 'Eastern Visayas, Philippines',
        coordinates: [11.5000, 124.5000],
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        source: 'PAGASA',
        verified: true,
        agencies: ['PAGASA'],
        severity: 'high',
        distance: 500
      }
    ]
  }
}

export const disasterService = new DisasterService()