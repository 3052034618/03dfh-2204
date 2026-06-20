import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import StatusBadge from '../StatusBadge';
import { Probe } from '@/types';
import { formatTemp, formatBattery, formatSignal } from '@/utils/formatter';
import { getSignalText, getStatusText } from '@/data/probeMock';

interface ProbeCardProps {
  probe: Probe;
  pointName?: string;
  onRemove?: () => void;
  onBind?: () => void;
  showActions?: boolean;
}

const ProbeCard: React.FC<ProbeCardProps> = ({ probe, pointName, onRemove, onBind, showActions = true }) => {
  const getBatteryColor = () => {
    if (probe.battery >= 50) return '#00B42A';
    if (probe.battery >= 20) return '#FF7D00';
    return '#F53F3F';
  };

  const getStatusType = (): 'success' | 'warning' | 'error' | 'default' => {
    if (probe.status === 'online' && probe.battery >= 20 && probe.signal !== 'none') return 'success';
    if (probe.status === 'offline' || probe.signal === 'none') return 'error';
    return 'warning';
  };

  return (
    <View className={styles.card}>
      <View className={styles.header}>
        <View className={styles.probeCode}>
          <Text className={styles.codeText}>{probe.code}</Text>
        </View>
        <StatusBadge type={getStatusType()} text={getStatusText(probe.status)} size="sm" />
      </View>

      <View className={styles.statusGrid}>
        <View className={styles.statusItem}>
          <View className={styles.statusLabel}>
            <Text className={styles.labelText}>温度</Text>
          </View>
          <View className={styles.statusValue}>
            <Text className={styles.valueText} style={{ color: getBatteryColor() }}>
              {formatTemp(probe.lastTemp)}
            </Text>
          </View>
        </View>

        <View className={styles.statusItem}>
          <View className={styles.statusLabel}>
            <Text className={styles.labelText}>电量</Text>
          </View>
          <View className={styles.statusValue}>
            <View className={styles.batteryBar}>
              <View
                className={styles.batteryFill}
                style={{ width: `${probe.battery}%`, backgroundColor: getBatteryColor() }}
              />
            </View>
            <Text className={styles.batteryText} style={{ color: getBatteryColor() }}>
              {formatBattery(probe.battery)}
            </Text>
          </View>
        </View>

        <View className={styles.statusItem}>
          <View className={styles.statusLabel}>
            <Text className={styles.labelText}>信号</Text>
          </View>
          <View className={styles.statusValue}>
            <Text className={styles.signalText}>{formatSignal(probe.signal)}</Text>
            <Text className={styles.signalLabel}>{getSignalText(probe.signal)}</Text>
          </View>
        </View>
      </View>

      {pointName && (
        <View className={styles.boundInfo}>
          <Text className={styles.boundLabel}>绑定点位：</Text>
          <Text className={styles.boundValue}>{pointName}</Text>
        </View>
      )}

      <View className={styles.footer}>
        <Text className={styles.updateTime}>更新时间：{probe.lastUpdate}</Text>
        {showActions && (
          <View className={styles.actions}>
            {probe.boundPointId ? (
              <View className={classnames(styles.actionBtn, styles.removeBtn)} onClick={onRemove}>
                <Text className={styles.actionText}>解绑</Text>
              </View>
            ) : (
              <View className={classnames(styles.actionBtn, styles.bindBtn)} onClick={onBind}>
                <Text className={styles.actionText}>绑定</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

export default ProbeCard;
