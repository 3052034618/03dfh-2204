import React, { useState, useEffect } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { useAppContext } from '../../store/AppContext';
import { HandoverRecord, ProbeBinding, LayoutPoint } from '../../types';
import { formatDateTime, formatTemp, formatBattery, formatSignal } from '../../utils/formatter';

const LayoutDetail: React.FC = () => {
  const { state } = useAppContext();
  const [record, setRecord] = useState<HandoverRecord | null>(null);
  const [bindings, setBindings] = useState<ProbeBinding[]>([]);
  const [points, setPoints] = useState<LayoutPoint[]>([]);

  useEffect(() => {
    const instance = Taro.getCurrentInstance();
    const recordId = instance.router?.params?.id as string;

    if (recordId) {
      const found = state.handoverRecords.find(r => r.id === recordId);
      if (found) {
        setRecord(found);
        setBindings(found.bindings);
        setPoints(found.points);
        console.log('[LayoutDetail] Record found:', found.orderNo);
      } else {
        console.warn('[LayoutDetail] Record not found for id:', recordId);
      }
    }
  }, [state.handoverRecords]);

  const getTempZoneStyle = (type: string) => {
    switch (type) {
      case 'frozen': return { className: 'frozen', icon: '❄️' };
      case 'cold': return { className: 'cold', icon: '🧊' };
      case 'cool': return { className: 'cool', icon: '🌿' };
      case 'normal': return { className: 'normal', icon: '🌡️' };
      default: return { className: 'normal', icon: '🌡️' };
    }
  };

  const getProbeForPoint = (pointId: string) => {
    const binding = bindings.find(b => b.pointId === pointId);
    if (!binding) return null;
    return record?.probes.find(p => p.id === binding.probeId);
  };

  const handleShare = () => {
    Taro.showToast({
      title: '分享功能开发中',
      icon: 'none'
    });
  };

  const handleExport = () => {
    Taro.showToast({
      title: '导出功能开发中',
      icon: 'none'
    });
  };

  const handleBack = () => {
    Taro.navigateBack();
  };

  if (!record) {
    return (
      <View className={styles.container}>
        <View className={styles.placeholder}>
          <Text className={styles.emoji}>📋</Text>
          <Text className={styles.title}>暂无布控详情</Text>
          <Text className={styles.desc}>请先完成布控操作，或从历史记录中选择查看</Text>
          <View className={styles.btn} onClick={handleBack}>
            <Text>←</Text>
            <Text>返回</Text>
          </View>
        </View>
      </View>
    );
  }

  const tempStyle = getTempZoneStyle(record.tempZone.type);
  const boundPoints = points.filter(p => p.selected);

  return (
    <View className={styles.container}>
      <View className={styles.headerCard}>
        <Text className={styles.orderNo}>{record.orderNo}</Text>
        <View className={styles.statusRow}>
          <Text className={styles.status}>已发车</Text>
          <Text className={styles.time}>{formatDateTime(record.createTime)}</Text>
        </View>
        <View className={styles.infoGrid}>
          <View className={styles.infoItem}>
            <Text className={styles.label}>车牌号</Text>
            <Text className={styles.value}>{record.vehicleInfo.plateNumber}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.label}>司机</Text>
            <Text className={styles.value}>{record.vehicleInfo.driverName}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.label}>线路</Text>
            <Text className={styles.value}>{record.vehicleInfo.route}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.label}>封签号</Text>
            <Text className={styles.value}>{record.vehicleInfo.sealNumber}</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>温区要求</Text>
        <View className={styles.content}>
          <View className={styles.tempInfo}>
            <View className={`${styles.tempBadge} ${styles[tempStyle.className]}`}>
              <Text>{tempStyle.icon}</Text>
            </View>
            <View className={styles.tempInfoText}>
              <Text className={styles.name}>{record.tempZone.name}</Text>
              <Text className={styles.range}>
                {record.tempZone.minTemp}~{record.tempZone.maxTemp}℃
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text>货品信息</Text>
        </Text>
        <View className={styles.content}>
          <View className={styles.tempInfo}>
            <View className={`${styles.tempBadge} ${styles[tempStyle.className]}`}>
              <Text>📦</Text>
            </View>
            <View className={styles.tempInfoText}>
              <Text className={styles.name}>{record.goodsType.name}</Text>
              <Text className={styles.range}>{record.vehicleType.name}</Text>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text>布控摘要</Text>
        </Text>
        <View className={styles.content}>
          <View className={styles.summaryGrid}>
            <View className={styles.summaryItem}>
              <Text className={styles.num}>{boundPoints.length}</Text>
              <Text className={styles.label}>点位数量</Text>
            </View>
            <View className={styles.summaryItem}>
              <Text className={styles.num}>{bindings.length}</Text>
              <Text className={styles.label}>探头绑定</Text>
            </View>
            <View className={styles.summaryItem}>
              <Text className={styles.num}>{record.photos.length}</Text>
              <Text className={styles.label}>现场照片</Text>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text>点位清单</Text>
          <Text className={styles.count}>{boundPoints.length}个点位</Text>
        </Text>
        <View className={styles.content}>
          <View className={styles.pointList}>
            {boundPoints.map(point => {
              const probe = getProbeForPoint(point.id);
              return (
                <View key={point.id} className={styles.pointItem}>
                  <View className={`${styles.pointIcon} ${point.isRecommended ? styles.recommended : ''}`}>
                    <Text>✓</Text>
                  </View>
                  <View className={styles.pointInfo}>
                    <View className={styles.pointName}>
                      <Text>{point.name}</Text>
                      {point.isRecommended && <Text className={styles.tag}>推荐</Text>}
                      {point.isRequired && <Text className={styles.tag} style={{ backgroundColor: '#ffebee', color: '#f53f3f' }}>关键</Text>}
                    </View>
                    <View className={styles.probeInfo}>
                      {probe ? (
                        <>
                          <Text>📡 {probe.code}</Text>
                          <Text>🔋 {formatBattery(probe.battery)}</Text>
                        </>
                      ) : (
                        <Text style={{ color: '#f53f3f' }}>未绑定探头</Text>
                      )}
                    </View>
                  </View>
                  {probe && (
                    <View className={styles.probeStatus}>
                      <Text className={styles.temp}>{formatTemp(probe.lastTemp)}</Text>
                      <Text className={styles.signal}>{formatSignal(probe.signal)}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {record.photos.length > 0 && (
        <View className={styles.section}>
          <Text className={styles.sectionTitle}>
            <Text>现场照片</Text>
            <Text className={styles.count}>{record.photos.length}张</Text>
          </Text>
          <View className={styles.content}>
            <View className={styles.photoSection}>
              <View className={styles.photoGrid}>
                {record.photos.map((photo, index) => (
                  <View key={index} className={styles.photoItem}>
                    <Image
                      className={styles.photo}
                      src={photo}
                      mode='aspectFill'
                      onClick={() => {
                        Taro.previewImage({
                          urls: record.photos,
                          current: photo
                        });
                      }}
                    />
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      )}

      <View className={styles.operationBar}>
        <View className={`${styles.btn} ${styles.outline}`} onClick={handleExport}>
          <Text>📄</Text>
          <Text>导出PDF</Text>
        </View>
        <View className={`${styles.btn} ${styles.primary}`} onClick={handleShare}>
          <Text>📤</Text>
          <Text>一键分享</Text>
        </View>
      </View>
    </View>
  );
};

export default LayoutDetail;
