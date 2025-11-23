// Global region configuration for disaster sources
export const regionConfigs = {
  // Philippines (current)
  ph: {
    name: 'Philippines',
    center: [12.8797, 121.7740],
    zoom: 6,
    sources: {
      earthquakes: ['usgs', 'phivolcs'],
      weather: ['pagasa'],
      tsunamis: ['usgs', 'jma'],
      volcanoes: ['phivolcs', 'smithsonian']
    },
    emergencyNumbers: ['911', '143', '117'],
    defaultLanguage: 'en',
    fallbackLocation: [14.5995, 120.9842] // Manila
  },
  
  // Japan
  jp: {
    name: 'Japan',
    center: [36.2048, 138.2529],
    zoom: 6,
    sources: {
      earthquakes: ['usgs', 'jma'],
      weather: ['jma'],
      tsunamis: ['jma', 'usgs'],
      volcanoes: ['jma', 'smithsonian']
    },
    emergencyNumbers: ['110', '119', '118'],
    defaultLanguage: 'ja',
    fallbackLocation: [35.6762, 139.6503] // Tokyo
  },
  
  // Indonesia
  id: {
    name: 'Indonesia',
    center: [-0.7893, 113.9213],
    zoom: 5,
    sources: {
      earthquakes: ['usgs', 'bmkg'],
      weather: ['bmkg'],
      tsunamis: ['bmkg', 'usgs'],
      volcanoes: ['magma', 'smithsonian']
    },
    emergencyNumbers: ['112', '113', '118'],
    defaultLanguage: 'id',
    fallbackLocation: [-6.2088, 106.8456] // Jakarta
  },
  
  // USA (West Coast - earthquake prone)
  us: {
    name: 'United States',
    center: [37.7749, -122.4194],
    zoom: 5,
    sources: {
      earthquakes: ['usgs'],
      weather: ['noaa'],
      wildfires: ['noaa', 'nifc'],
      hurricanes: ['noaa']
    },
    emergencyNumbers: ['911'],
    defaultLanguage: 'en',
    fallbackLocation: [37.7749, -122.4194] // San Francisco
  },
  
  // Chile
  cl: {
    name: 'Chile',
    center: [-35.6751, -71.5430],
    zoom: 4,
    sources: {
      earthquakes: ['usgs', 'csn'],
      weather: ['meteochile'],
      tsunamis: ['shoa', 'usgs'],
      volcanoes: ['sernageomin', 'smithsonian']
    },
    emergencyNumbers: ['131', '132', '133'],
    defaultLanguage: 'es',
    fallbackLocation: [-33.4489, -70.6693] // Santiago
  }
}

// Data source configurations
export const dataSources = {
  usgs: {
    name: 'US Geological Survey',
    earthquakes: {
      url: (region, bounds) => 
        `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minmagnitude=4.5&starttime=${getStartTime()}`,
      processor: processUSGSData
    }
  },
  
  jma: {
    name: 'Japan Meteorological Agency',
    earthquakes: {
      url: (region, bounds) => 
        `https://www.jma.go.jp/bosai/quake/data/list.json`,
      processor: processJMAData
    },
    tsunamis: {
      url: () => 'https://www.jma.go.jp/bosai/tsunami/data/data.json',
      processor: processJMATsunamiData
    }
  },
  
  phivolcs: {
    name: 'PHIVOLCS',
    earthquakes: {
      url: () => 'https://earthquake.phivolcs.dost.gov.ph/Earthquake/feed.rss',
      processor: processPHIVOLCSData
    }
  },
  
  pagasa: {
    name: 'PAGASA',
    weather: {
      url: () => 'https://pagasa.gov.ph/rss/weather-advisory',
      processor: processPAGASAData
    }
  }
}

// Helper functions
const getStartTime = () => {
  const date = new Date()
  date.setDate(date.getDate() - 30) // Last 30 days
  return date.toISOString().split('T')[0]
}