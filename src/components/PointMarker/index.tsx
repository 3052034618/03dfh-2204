import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import { LayoutPoint } from '@/types';

interface PointMarkerProps {
  point: LayoutPoint;
  onClick?: () => void;
  showLabel?: boolean;
}

const PointMarker: React.FC<PointMarkerProps> = ({ point, onClick, showLabel = true }) => {
  const getMarkerClass = () => {
    if (point.verified && point.probeId) return 'bound';
    if (point.selected) return 'selected';
    if (point.isRequired) return 'required';
    if (point.isRecommended) return 'recommended';
    return 'normal';
  };

  return (
    <View
      className={classnames(styles.marker, styles[getMarkerClass()])}
      style={{
        left: `${point.position.x}%`,
        top: `${point.position.y}%`
      }}
      onClick={onClick}
    >
      <View className={styles.markerDot}>
        <Text className={styles.markerNumber}>
          {point.verified && point.probeId ? '✓' : point.isRequired ? '!' : ''}
        </Text>
      </View>
      {showLabel && (
        <View className={styles.markerLabel}>
          <Text className={styles.labelText}>{point.name}</Text>
        </View>
      )}
      {point.probeId && (
        <View className={styles.probeIndicator}>
          <Text className={styles.probeText}>探头</Text>
        </View>
      )}
    </View>
  );
};

export default PointMarker;
