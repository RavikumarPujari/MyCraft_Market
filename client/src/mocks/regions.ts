import type { Region } from '@/types/domain';

export const mockRegions: Region[] = [
  {
    id: 'reg-channapatna',
    slug: 'channapatna-karnataka',
    name: 'Channapatna',
    state: 'Karnataka',
    coordinates: [77.206, 12.6518],
    craftCount: 14,
    highlightCraft: 'Channapatna Lacquerware',
  },
  {
    id: 'reg-jaipur',
    slug: 'jaipur-rajasthan',
    name: 'Jaipur',
    state: 'Rajasthan',
    coordinates: [75.7873, 26.9124],
    craftCount: 18,
    highlightCraft: 'Jaipur Blue Pottery',
  },
  {
    id: 'reg-bidar',
    slug: 'bidar-karnataka',
    name: 'Bidar',
    state: 'Karnataka',
    coordinates: [77.5199, 17.9104],
    craftCount: 9,
    highlightCraft: 'Bidriware Metal Inlay',
  },
  {
    id: 'reg-kutch',
    slug: 'bhuj-kutch-gujarat',
    name: 'Bhuj, Kutch',
    state: 'Gujarat',
    coordinates: [69.6669, 23.242],
    craftCount: 22,
    highlightCraft: 'Ajrakh Block Print',
  },
];
