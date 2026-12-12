import type { Region } from '@/types/domain';

export const mockRegions: Region[] = [
  {
    id: 'reg-channapatna',
    state: 'Karnataka',
    cluster: 'Channapatna Toy Cluster',
    location: { type: 'Point', coordinates: [77.2067, 12.6518] },
    craftCount: 14,
    highlightCraft: 'Channapatna Lacquerware',
  },
  {
    id: 'reg-jaipur',
    state: 'Rajasthan',
    cluster: 'Jaipur Blue Pottery Cluster',
    location: { type: 'Point', coordinates: [75.7873, 26.9124] },
    craftCount: 18,
    highlightCraft: 'Jaipur Blue Pottery',
  },
  {
    id: 'reg-kutch',
    state: 'Gujarat',
    cluster: 'Ajrakhpur Block Print Cluster',
    location: { type: 'Point', coordinates: [69.6669, 23.242] },
    craftCount: 22,
    highlightCraft: 'Kutch Ajrakh Block Print',
  },
  {
    id: 'reg-bidar',
    state: 'Karnataka',
    cluster: 'Bidar Bidriware Cluster',
    location: { type: 'Point', coordinates: [77.5199, 17.9104] },
    craftCount: 9,
    highlightCraft: 'Bidriware Metal Inlay',
  },
];
