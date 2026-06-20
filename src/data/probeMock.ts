import { Probe } from '@/types';

export const probeList: Probe[] = [
  {
    id: 'probe-001',
    code: 'T-2026-0001',
    battery: 85,
    lastTemp: -18.2,
    signal: 'good',
    status: 'online',
    lastUpdate: '2026-06-21 03:45:00'
  },
  {
    id: 'probe-002',
    code: 'T-2026-0002',
    battery: 92,
    lastTemp: -17.8,
    signal: 'good',
    status: 'online',
    lastUpdate: '2026-06-21 03:45:01'
  },
  {
    id: 'probe-003',
    code: 'T-2026-0003',
    battery: 15,
    lastTemp: -16.5,
    signal: 'medium',
    status: 'online',
    lastUpdate: '2026-06-21 03:44:58'
  },
  {
    id: 'probe-004',
    code: 'T-2026-0004',
    battery: 45,
    lastTemp: -18.0,
    signal: 'weak',
    status: 'online',
    lastUpdate: '2026-06-21 03:44:55'
  },
  {
    id: 'probe-005',
    code: 'T-2026-0005',
    battery: 78,
    lastTemp: -17.2,
    signal: 'good',
    status: 'online',
    lastUpdate: '2026-06-21 03:45:02'
  },
  {
    id: 'probe-006',
    code: 'T-2026-0006',
    battery: 5,
    lastTemp: -15.8,
    signal: 'none',
    status: 'offline',
    lastUpdate: '2026-06-20 23:30:00'
  },
  {
    id: 'probe-007',
    code: 'T-2026-0007',
    battery: 68,
    lastTemp: -18.5,
    signal: 'good',
    status: 'online',
    lastUpdate: '2026-06-21 03:45:03'
  },
  {
    id: 'probe-008',
    code: 'T-2026-0008',
    battery: 55,
    lastTemp: -17.9,
    signal: 'medium',
    status: 'online',
    lastUpdate: '2026-06-21 03:44:59'
  },
  {
    id: 'probe-009',
    code: 'T-2026-0009',
    battery: 0,
    lastTemp: 0,
    signal: 'none',
    status: 'offline',
    lastUpdate: '2026-06-19 15:00:00'
  },
  {
    id: 'probe-010',
    code: 'T-2026-0010',
    battery: 72,
    lastTemp: -18.3,
    signal: 'good',
    status: 'online',
    lastUpdate: '2026-06-21 03:45:04'
  }
];

export const getProbeByCode = (code: string): Probe | undefined => {
  return probeList.find(p => p.code === code);
};

export const getProbeById = (id: string): Probe | undefined => {
  return probeList.find(p => p.id === id);
};

export const getSignalText = (signal: Probe['signal']): string => {
  const map = {
    good: '信号强',
    medium: '信号中',
    weak: '信号弱',
    none: '无信号'
  };
  return map[signal];
};

export const getStatusText = (status: Probe['status']): string => {
  const map = {
    online: '在线',
    offline: '离线',
    error: '异常'
  };
  return map[status];
};
