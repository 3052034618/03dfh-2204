import { TempZone, TempZoneType } from '@/types';

export const temperatureZones: TempZone[] = [
  {
    type: 'frozen',
    name: '深冻区',
    minTemp: -30,
    maxTemp: -18,
    color: '#7B1FA2'
  },
  {
    type: 'cold',
    name: '冷藏区',
    minTemp: -18,
    maxTemp: 0,
    color: '#1E88E5'
  },
  {
    type: 'cool',
    name: '控温区',
    minTemp: 0,
    maxTemp: 10,
    color: '#00ACC1'
  },
  {
    type: 'normal',
    name: '常温区',
    minTemp: 10,
    maxTemp: 25,
    color: '#8BC34A'
  }
];

export const getTempZoneByType = (type: TempZoneType): TempZone | undefined => {
  return temperatureZones.find(t => t.type === type);
};

export const formatTemp = (temp: number): string => {
  return `${temp > 0 ? '+' : ''}${temp.toFixed(1)}℃`;
};

export const getTempZoneColor = (type: TempZoneType): string => {
  const zone = getTempZoneByType(type);
  return zone?.color || '#86909C';
};
