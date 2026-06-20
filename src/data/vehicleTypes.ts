import { VehicleType } from '@/types';

export const vehicleTypes: VehicleType[] = [
  {
    id: 'van-4.2m',
    name: '4.2米冷藏车',
    description: '小型城市配送冷藏车，适合短途运输',
    length: 4.2,
    width: 2.2,
    height: 2.2,
    defaultPoints: [
      {
        id: 'head',
        name: '车头处',
        position: { x: 10, y: 50, location: 'head' },
        isRecommended: true,
        isRequired: true,
        description: '靠近制冷机组，温度最低区域'
      },
      {
        id: 'center',
        name: '货堆中心',
        position: { x: 50, y: 50, location: 'center' },
        isRecommended: true,
        isRequired: true,
        description: '货物中心位置，代表平均温度'
      },
      {
        id: 'tail',
        name: '车尾处',
        position: { x: 90, y: 50, location: 'tail' },
        isRecommended: true,
        isRequired: true,
        description: '靠近车门，温度最高区域'
      },
      {
        id: 'door',
        name: '门口内侧',
        position: { x: 85, y: 30, location: 'door' },
        isRecommended: true,
        isRequired: false,
        description: '车门内侧，监测开门温度波动'
      },
      {
        id: 'vent',
        name: '风机回风口',
        position: { x: 15, y: 20, location: 'vent' },
        isRecommended: true,
        isRequired: false,
        description: '制冷机组回风口，监测回风温度'
      },
      {
        id: 'side-left',
        name: '左侧中部',
        position: { x: 50, y: 15, location: 'side-left' },
        isRecommended: false,
        isRequired: false,
        description: '左侧厢壁，监测侧壁温度'
      },
      {
        id: 'side-right',
        name: '右侧中部',
        position: { x: 50, y: 85, location: 'side-right' },
        isRecommended: false,
        isRequired: false,
        description: '右侧厢壁，监测侧壁温度'
      }
    ]
  },
  {
    id: 'van-6.8m',
    name: '6.8米冷藏车',
    description: '中型长途冷藏车，适合中长途运输',
    length: 6.8,
    width: 2.4,
    height: 2.4,
    defaultPoints: [
      {
        id: 'head',
        name: '车头处',
        position: { x: 8, y: 50, location: 'head' },
        isRecommended: true,
        isRequired: true,
        description: '靠近制冷机组，温度最低区域'
      },
      {
        id: 'middle-left',
        name: '前中位置',
        position: { x: 30, y: 50, location: 'middle-left' },
        isRecommended: true,
        isRequired: false,
        description: '前部中间位置'
      },
      {
        id: 'center',
        name: '货堆中心',
        position: { x: 50, y: 50, location: 'center' },
        isRecommended: true,
        isRequired: true,
        description: '货物中心位置，代表平均温度'
      },
      {
        id: 'middle-right',
        name: '后中位置',
        position: { x: 70, y: 50, location: 'middle-right' },
        isRecommended: true,
        isRequired: false,
        description: '后部中间位置'
      },
      {
        id: 'tail',
        name: '车尾处',
        position: { x: 92, y: 50, location: 'tail' },
        isRecommended: true,
        isRequired: true,
        description: '靠近车门，温度最高区域'
      },
      {
        id: 'door',
        name: '门口内侧',
        position: { x: 88, y: 25, location: 'door' },
        isRecommended: true,
        isRequired: false,
        description: '车门内侧，监测开门温度波动'
      },
      {
        id: 'vent',
        name: '风机回风口',
        position: { x: 12, y: 20, location: 'vent' },
        isRecommended: true,
        isRequired: false,
        description: '制冷机组回风口，监测回风温度'
      },
      {
        id: 'side-left',
        name: '左侧中部',
        position: { x: 50, y: 12, location: 'side-left' },
        isRecommended: false,
        isRequired: false,
        description: '左侧厢壁，监测侧壁温度'
      },
      {
        id: 'side-right',
        name: '右侧中部',
        position: { x: 50, y: 88, location: 'side-right' },
        isRecommended: false,
        isRequired: false,
        description: '右侧厢壁，监测侧壁温度'
      }
    ]
  },
  {
    id: 'van-9.6m',
    name: '9.6米冷藏车',
    description: '大型长途冷藏车，适合跨省运输',
    length: 9.6,
    width: 2.4,
    height: 2.6,
    defaultPoints: [
      {
        id: 'head',
        name: '车头处',
        position: { x: 6, y: 50, location: 'head' },
        isRecommended: true,
        isRequired: true,
        description: '靠近制冷机组，温度最低区域'
      },
      {
        id: 'middle-left',
        name: '前中位置',
        position: { x: 28, y: 50, location: 'middle-left' },
        isRecommended: true,
        isRequired: true,
        description: '前部1/3位置'
      },
      {
        id: 'center',
        name: '货堆中心',
        position: { x: 50, y: 50, location: 'center' },
        isRecommended: true,
        isRequired: true,
        description: '货物中心位置，代表平均温度'
      },
      {
        id: 'middle-right',
        name: '后中位置',
        position: { x: 72, y: 50, location: 'middle-right' },
        isRecommended: true,
        isRequired: true,
        description: '后部1/3位置'
      },
      {
        id: 'tail',
        name: '车尾处',
        position: { x: 94, y: 50, location: 'tail' },
        isRecommended: true,
        isRequired: true,
        description: '靠近车门，温度最高区域'
      },
      {
        id: 'door',
        name: '门口内侧',
        position: { x: 90, y: 20, location: 'door' },
        isRecommended: true,
        isRequired: false,
        description: '车门内侧，监测开门温度波动'
      },
      {
        id: 'vent',
        name: '风机回风口',
        position: { x: 10, y: 15, location: 'vent' },
        isRecommended: true,
        isRequired: false,
        description: '制冷机组回风口，监测回风温度'
      },
      {
        id: 'side-left-top',
        name: '左上位置',
        position: { x: 50, y: 10, location: 'side-left' },
        isRecommended: false,
        isRequired: false,
        description: '左侧上部，监测上层温度'
      },
      {
        id: 'side-left-bottom',
        name: '左下位置',
        position: { x: 50, y: 30, location: 'side-left' },
        isRecommended: false,
        isRequired: false,
        description: '左侧下部，监测下层温度'
      },
      {
        id: 'side-right-top',
        name: '右上位置',
        position: { x: 50, y: 70, location: 'side-right' },
        isRecommended: false,
        isRequired: false,
        description: '右侧上部，监测上层温度'
      },
      {
        id: 'side-right-bottom',
        name: '右下位置',
        position: { x: 50, y: 90, location: 'side-right' },
        isRecommended: false,
        isRequired: false,
        description: '右侧下部，监测下层温度'
      }
    ]
  }
];

export const getVehicleTypeById = (id: string): VehicleType | undefined => {
  return vehicleTypes.find(v => v.id === id);
};
