class EarthquakeService {
  getDemoEarthquakes() {
    return [
      {
        id: 'demo-quake-1',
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
        id: 'demo-quake-2',
        type: 'earthquake',
        magnitude: '4.8 Magnitude',
        description: 'Light shaking reported. No significant damage expected.',
        location: 'Batangas, Philippines',
        coordinates: [13.7565, 121.0583],
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        source: 'PHIVOLCS',
        verified: true,
        agencies: ['PHIVOLCS'],
        severity: 'medium',
        distance: 120
      }
    ];
  }
}

export const earthquakeService = new EarthquakeService();