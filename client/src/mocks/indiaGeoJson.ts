export interface IndiaGeoFeatureCollection {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: { name: string };
    geometry: {
      type: 'Polygon';
      coordinates: number[][][];
    };
  }>;
}

/**
 * Simplified offline GeoJSON outline of India ([longitude, latitude] pairs)
 * so the interactive cluster map renders cleanly without external tile keys.
 */
export const INDIA_OUTLINE_GEOJSON: IndiaGeoFeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'India' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [68.4, 23.7],
            [70.2, 24.4],
            [71.1, 25.4],
            [70.1, 27.1],
            [72.8, 29.8],
            [74.7, 31.8],
            [73.9, 34.1],
            [75.8, 35.4],
            [77.9, 35.4],
            [79.3, 33.1],
            [78.9, 31.2],
            [80.8, 29.8],
            [83.4, 27.6],
            [87.4, 26.7],
            [88.3, 27.9],
            [89.4, 26.8],
            [91.8, 27.8],
            [95.4, 28.9],
            [97.1, 28.0],
            [95.3, 26.1],
            [94.4, 24.2],
            [93.1, 22.1],
            [92.2, 23.9],
            [89.9, 25.2],
            [88.5, 24.5],
            [88.9, 21.8],
            [86.9, 20.6],
            [84.9, 19.2],
            [82.2, 16.9],
            [80.3, 14.8],
            [80.2, 12.6],
            [79.8, 10.3],
            [78.6, 8.9],
            [77.5, 8.1],
            [76.4, 9.5],
            [75.1, 12.1],
            [74.0, 14.9],
            [73.2, 17.6],
            [72.8, 19.2],
            [72.6, 21.2],
            [71.4, 20.8],
            [69.4, 22.1],
            [68.9, 22.9],
            [68.4, 23.7],
          ],
        ],
      },
    },
  ],
};
