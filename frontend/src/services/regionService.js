class RegionService {
  constructor() {
    this.regions = {
      philippines: {
        name: 'Philippines',
        bounds: {
          north: 21.5,
          south: 4.0,
          west: 116.0,
          east: 127.0
        }
      },
      japan: {
        name: 'Japan',
        bounds: {
          north: 45.0,
          south: 24.0,
          west: 128.0,
          east: 146.0
        }
      },
      indonesia: {
        name: 'Indonesia',
        bounds: {
          north: 6.0,
          south: -11.0,
          west: 95.0,
          east: 141.0
        }
      }
    };
    
    this.currentRegion = this.regions.philippines;
  }

  async detectRegion(userLocation) {
    if (!userLocation || userLocation.isFallback) {
      return this.regions.philippines; // Default to Philippines
    }

    const { lat, lng } = userLocation;
    
    // Check which region contains the coordinates
    for (const [key, region] of Object.entries(this.regions)) {
      if (this.isInBounds(lat, lng, region.bounds)) {
        this.currentRegion = region;
        return region;
      }
    }

    // Default to Philippines if no region matches
    this.currentRegion = this.regions.philippines;
    return this.regions.philippines;
  }

  isInBounds(lat, lng, bounds) {
    return lat >= bounds.south && 
           lat <= bounds.north && 
           lng >= bounds.west && 
           lng <= bounds.east;
  }

  getDataSources(type) {
    // Return sources in the format your disasterService expects
    if (type === 'earthquakes') {
      return [
        {
          name: 'USGS',
          earthquakes: {
            url: () => 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
            processor: (data, regionConfig) => this.processUSGSData(data, regionConfig)
          }
        }
      ];
    }
    
    return [];
  }

  processUSGSData(data, regionConfig) {
    if (!data.features) return [];
    
    return data.features
      .filter(feature => {
        const mag = feature.properties.mag;
        const lat = feature.geometry.coordinates[1];
        const lng = feature.geometry.coordinates[0];
        
        // Filter by magnitude and region bounds
        return mag >= 2.5 && this.isInBounds(lat, lng, regionConfig.bounds);
      })
      .map(feature => ({
        id: `usgs-${feature.id}`,
        type: 'earthquake',
        magnitude: `${feature.properties.mag.toFixed(1)} Magnitude`,
        description: feature.properties.place || 'Earthquake detected',
        location: feature.properties.place || 'Unknown location',
        coordinates: [feature.geometry.coordinates[1], feature.geometry.coordinates[0]],
        timestamp: new Date(feature.properties.time),
        source: 'USGS',
        verified: true,
        agencies: ['USGS'],
        severity: this.getSeverity(feature.properties.mag),
        distance: null
      }));
  }

  getSeverity(magnitude) {
    if (magnitude >= 6.0) return 'critical';
    if (magnitude >= 5.0) return 'high';
    if (magnitude >= 4.0) return 'medium';
    return 'low';
  }

  getCurrentRegion() {
    return this.currentRegion;
  }
}

export const regionService = new RegionService();