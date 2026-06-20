import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import PointMarker from '../PointMarker';
import { VehicleType, LayoutPoint, TempZone } from '@/types';

interface VehicleDiagramProps {
  vehicle: VehicleType;
  points: LayoutPoint[];
  tempZone?: TempZone;
  onPointClick?: (point: LayoutPoint) => void;
}

const VehicleDiagram: React.FC<VehicleDiagramProps> = ({ vehicle, points, tempZone, onPointClick }) => {
  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.vehicleInfo}>
          <Text className={styles.vehicleName}>{vehicle.name}</Text>
          <Text className={styles.vehicleSize}>
            {vehicle.length}×{vehicle.width}×{vehicle.height}m
          </Text>
        </View>
        {tempZone && (
          <View
            className={styles.tempZoneBadge}
            style={{ backgroundColor: `${tempZone.color}20`, borderColor: tempZone.color }}
          >
            <Text className={styles.tempZoneText} style={{ color: tempZone.color }}>
              {tempZone.name} {tempZone.minTemp}~{tempZone.maxTemp}℃
            </Text>
          </View>
        )}
      </View>

      <View className={styles.diagramWrapper}>
        <View className={styles.diagram}>
          <View className={styles.truckHead}>
            <Text className={styles.truckHeadText}>车头</Text>
          </View>
          <View className={styles.cargoBox}>
            <View className={styles.cargoInner}>
              <View className={styles.gridLines}>
                {[...Array(5)].map((_, i) => (
                  <View key={`h-${i}`} className={classnames(styles.gridLine, styles.hLine)} style={{ top: `${(i + 1) * 16.67}%` }} />
                ))}
                {[...Array(5)].map((_, i) => (
                  <View key={`v-${i}`} className={classnames(styles.gridLine, styles.vLine)} style={{ left: `${(i + 1) * 16.67}%` }} />
                ))}
              </View>

              <View className={styles.ventMarker}>
                <Text className={styles.ventText}>风机</Text>
              </View>

              <View className={styles.doorMarker}>
                <Text className={styles.doorText}>车门</Text>
              </View>

              {points.map(point => (
                <PointMarker
                  key={point.id}
                  point={point}
                  onClick={() => onPointClick?.(point)}
                />
              ))}
            </View>
          </View>
        </View>

        <View className={styles.legend}>
          <View className={styles.legendItem}>
            <View className={classnames(styles.legendDot, styles.legendRequired)} />
            <Text className={styles.legendText}>必选点位</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={classnames(styles.legendDot, styles.legendRecommended)} />
            <Text className={styles.legendText}>推荐点位</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={classnames(styles.legendDot, styles.legendSelected)} />
            <Text className={styles.legendText}>已选点位</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={classnames(styles.legendDot, styles.legendBound)} />
            <Text className={styles.legendText}>已绑定探头</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default VehicleDiagram;
