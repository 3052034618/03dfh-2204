import { HandoverRecord } from '@/types';
import { vehicleTypes } from './vehicleTypes';
import { goodsTypes } from './goodsTypes';
import { temperatureZones } from './temperatureZones';

export const handoverRecords: HandoverRecord[] = [
  {
    id: 'record-001',
    orderNo: 'LL202606210001',
    vehicleInfo: {
      plateNumber: '京A·88888',
      driverName: '张师傅',
      route: '北京 → 上海',
      sealNumber: 'FS20260621001',
      departureTime: '2026-06-21 04:30:00'
    },
    vehicleType: vehicleTypes[1],
    goodsType: goodsTypes[0],
    tempZone: temperatureZones[0],
    points: [
      {
        id: 'head',
        name: '车头处',
        position: { x: 8, y: 50, location: 'head' },
        isRecommended: true,
        isRequired: true,
        description: '靠近制冷机组，温度最低区域',
        selected: true,
        probeId: 'probe-001',
        verified: true
      },
      {
        id: 'center',
        name: '货堆中心',
        position: { x: 50, y: 50, location: 'center' },
        isRecommended: true,
        isRequired: true,
        description: '货物中心位置，代表平均温度',
        selected: true,
        probeId: 'probe-002',
        verified: true
      },
      {
        id: 'tail',
        name: '车尾处',
        position: { x: 92, y: 50, location: 'tail' },
        isRecommended: true,
        isRequired: true,
        description: '靠近车门，温度最高区域',
        selected: true,
        probeId: 'probe-005',
        verified: true
      },
      {
        id: 'door',
        name: '门口内侧',
        position: { x: 88, y: 25, location: 'door' },
        isRecommended: true,
        isRequired: false,
        description: '车门内侧，监测开门温度波动',
        selected: true,
        probeId: 'probe-007',
        verified: true
      },
      {
        id: 'vent',
        name: '风机回风口',
        position: { x: 12, y: 20, location: 'vent' },
        isRecommended: true,
        isRequired: false,
        description: '制冷机组回风口，监测回风温度',
        selected: false,
        verified: false
      }
    ],
    probes: [
      { id: 'probe-001', code: 'T-2026-0001', battery: 85, lastTemp: -18.2, signal: 'good', status: 'online', boundPointId: 'head', lastUpdate: '2026-06-21 03:45:00' },
      { id: 'probe-002', code: 'T-2026-0002', battery: 92, lastTemp: -17.8, signal: 'good', status: 'online', boundPointId: 'center', lastUpdate: '2026-06-21 03:45:01' },
      { id: 'probe-005', code: 'T-2026-0005', battery: 78, lastTemp: -17.2, signal: 'good', status: 'online', boundPointId: 'tail', lastUpdate: '2026-06-21 03:45:02' },
      { id: 'probe-007', code: 'T-2026-0007', battery: 68, lastTemp: -18.5, signal: 'good', status: 'online', boundPointId: 'door', lastUpdate: '2026-06-21 03:45:03' }
    ],
    bindings: [
      { probeId: 'probe-001', pointId: 'head', bindingTime: '2026-06-21 03:30:00' },
      { probeId: 'probe-002', pointId: 'center', bindingTime: '2026-06-21 03:32:00' },
      { probeId: 'probe-005', pointId: 'tail', bindingTime: '2026-06-21 03:34:00' },
      { probeId: 'probe-007', pointId: 'door', bindingTime: '2026-06-21 03:36:00' }
    ],
    createTime: '2026-06-21 03:40:00',
    status: 'dispatched',
    operator: '李装车员',
    photos: []
  },
  {
    id: 'record-002',
    orderNo: 'LL202606200002',
    vehicleInfo: {
      plateNumber: '沪B·66666',
      driverName: '王师傅',
      route: '上海 → 杭州',
      sealNumber: 'FS20260620008',
      departureTime: '2026-06-20 22:15:00'
    },
    vehicleType: vehicleTypes[0],
    goodsType: goodsTypes[4],
    tempZone: temperatureZones[2],
    points: [
      {
        id: 'head',
        name: '车头处',
        position: { x: 10, y: 50, location: 'head' },
        isRecommended: true,
        isRequired: true,
        description: '靠近制冷机组，温度最低区域',
        selected: true,
        probeId: 'probe-003',
        verified: true
      },
      {
        id: 'center',
        name: '货堆中心',
        position: { x: 50, y: 50, location: 'center' },
        isRecommended: true,
        isRequired: true,
        description: '货物中心位置，代表平均温度',
        selected: true,
        probeId: 'probe-004',
        verified: true
      },
      {
        id: 'tail',
        name: '车尾处',
        position: { x: 90, y: 50, location: 'tail' },
        isRecommended: true,
        isRequired: true,
        description: '靠近车门，温度最高区域',
        selected: true,
        probeId: 'probe-008',
        verified: true
      }
    ],
    probes: [
      { id: 'probe-003', code: 'T-2026-0003', battery: 15, lastTemp: -16.5, signal: 'medium', status: 'online', boundPointId: 'head', lastUpdate: '2026-06-21 03:44:58' },
      { id: 'probe-004', code: 'T-2026-0004', battery: 45, lastTemp: -18.0, signal: 'weak', status: 'online', boundPointId: 'center', lastUpdate: '2026-06-21 03:44:55' },
      { id: 'probe-008', code: 'T-2026-0008', battery: 55, lastTemp: -17.9, signal: 'medium', status: 'online', boundPointId: 'tail', lastUpdate: '2026-06-21 03:44:59' }
    ],
    bindings: [
      { probeId: 'probe-003', pointId: 'head', bindingTime: '2026-06-20 22:00:00' },
      { probeId: 'probe-004', pointId: 'center', bindingTime: '2026-06-20 22:02:00' },
      { probeId: 'probe-008', pointId: 'tail', bindingTime: '2026-06-20 22:04:00' }
    ],
    createTime: '2026-06-20 22:08:00',
    status: 'completed',
    operator: '赵装车员',
    photos: []
  },
  {
    id: 'record-003',
    orderNo: 'LL202606200001',
    vehicleInfo: {
      plateNumber: '粤C·12345',
      driverName: '刘师傅',
      route: '广州 → 深圳',
      sealNumber: 'FS20260620005',
      departureTime: '2026-06-20 18:45:00'
    },
    vehicleType: vehicleTypes[0],
    goodsType: goodsTypes[5],
    tempZone: temperatureZones[2],
    points: [
      {
        id: 'center',
        name: '货堆中心',
        position: { x: 50, y: 50, location: 'center' },
        isRecommended: true,
        isRequired: true,
        description: '货物中心位置，代表平均温度',
        selected: true,
        probeId: 'probe-010',
        verified: true
      },
      {
        id: 'tail',
        name: '车尾处',
        position: { x: 90, y: 50, location: 'tail' },
        isRecommended: true,
        isRequired: true,
        description: '靠近车门，温度最高区域',
        selected: true,
        probeId: 'probe-002',
        verified: true
      },
      {
        id: 'vent',
        name: '风机回风口',
        position: { x: 15, y: 20, location: 'vent' },
        isRecommended: true,
        isRequired: false,
        description: '制冷机组回风口，监测回风温度',
        selected: true,
        probeId: 'probe-007',
        verified: true
      }
    ],
    probes: [
      { id: 'probe-010', code: 'T-2026-0010', battery: 72, lastTemp: -18.3, signal: 'good', status: 'online', boundPointId: 'center', lastUpdate: '2026-06-21 03:45:04' },
      { id: 'probe-002', code: 'T-2026-0002', battery: 92, lastTemp: -17.8, signal: 'good', status: 'online', boundPointId: 'tail', lastUpdate: '2026-06-21 03:45:01' },
      { id: 'probe-007', code: 'T-2026-0007', battery: 68, lastTemp: -18.5, signal: 'good', status: 'online', boundPointId: 'vent', lastUpdate: '2026-06-21 03:45:03' }
    ],
    bindings: [
      { probeId: 'probe-010', pointId: 'center', bindingTime: '2026-06-20 18:30:00' },
      { probeId: 'probe-002', pointId: 'tail', bindingTime: '2026-06-20 18:32:00' },
      { probeId: 'probe-007', pointId: 'vent', bindingTime: '2026-06-20 18:34:00' }
    ],
    createTime: '2026-06-20 18:38:00',
    status: 'completed',
    operator: '孙装车员',
    photos: []
  }
];

export const getStatusText = (status: HandoverRecord['status']): string => {
  const map = {
    draft: '草稿',
    confirmed: '已确认',
    dispatched: '已发车',
    completed: '已完成'
  };
  return map[status];
};

export const getStatusColor = (status: HandoverRecord['status']): string => {
  const map = {
    draft: '#86909C',
    confirmed: '#1E88E5',
    dispatched: '#FF7D00',
    completed: '#00B42A'
  };
  return map[status];
};
