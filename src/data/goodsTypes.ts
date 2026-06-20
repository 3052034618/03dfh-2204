import { GoodsType } from '@/types';

export const goodsTypes: GoodsType[] = [
  {
    id: 'frozen-meat',
    name: '冷冻肉类',
    tempZone: 'frozen',
    description: '猪肉、牛肉、羊肉等冷冻肉制品',
    requiredPoints: ['head', 'center', 'tail']
  },
  {
    id: 'frozen-seafood',
    name: '冷冻水产',
    tempZone: 'frozen',
    description: '鱼虾蟹贝等冷冻水产品',
    requiredPoints: ['head', 'center', 'tail', 'vent']
  },
  {
    id: 'ice-cream',
    name: '冰淇淋',
    tempZone: 'frozen',
    description: '冰淇淋、雪糕等冷冻甜品',
    requiredPoints: ['head', 'center', 'tail', 'door']
  },
  {
    id: 'cold-meat',
    name: '冷鲜肉',
    tempZone: 'cold',
    description: '冷却排酸肉，0-4℃保存',
    requiredPoints: ['head', 'center', 'tail']
  },
  {
    id: 'dairy',
    name: '乳制品',
    tempZone: 'cold',
    description: '牛奶、酸奶、奶酪等',
    requiredPoints: ['center', 'tail', 'door']
  },
  {
    id: 'fruit-vegetable',
    name: '果蔬',
    tempZone: 'cool',
    description: '新鲜水果、蔬菜',
    requiredPoints: ['center', 'tail', 'vent']
  },
  {
    id: 'medicine',
    name: '医药产品',
    tempZone: 'cool',
    description: '疫苗、生物制剂等温控药品',
    requiredPoints: ['head', 'center', 'tail', 'vent']
  },
  {
    id: 'egg',
    name: '禽蛋',
    tempZone: 'cool',
    description: '鸡蛋、鸭蛋等鲜蛋',
    requiredPoints: ['center', 'tail']
  },
  {
    id: 'normal-goods',
    name: '常温货物',
    tempZone: 'normal',
    description: '无需温控的普通货物',
    requiredPoints: ['center']
  }
];

export const getGoodsTypeById = (id: string): GoodsType | undefined => {
  return goodsTypes.find(g => g.id === id);
};
