import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppContext } from '@/store/AppContext';
import { vehicleTypes } from '@/data/vehicleTypes';
import { goodsTypes } from '@/data/goodsTypes';
import { getTempZoneByType } from '@/data/temperatureZones';
import VehicleDiagram from '@/components/VehicleDiagram';
import PhotoUploader from '@/components/PhotoUploader';
import { LayoutPoint, VehicleType, GoodsType, TempZone } from '@/types';

const LayoutPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType | null>(state.currentVehicle);
  const [selectedGoods, setSelectedGoods] = useState<GoodsType | null>(state.currentGoods);
  const [currentTempZone, setCurrentTempZone] = useState<TempZone | null>(state.currentTempZone);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [currentPhotoPoint, setCurrentPhotoPoint] = useState<LayoutPoint | null>(null);

  useEffect(() => {
    if (selectedVehicle && selectedGoods) {
      const tempZone = getTempZoneByType(selectedGoods.tempZone);
      setCurrentTempZone(tempZone || null);
      dispatch({ type: 'SET_TEMP_ZONE', payload: tempZone || null });

      const points: LayoutPoint[] = selectedVehicle.defaultPoints.map(p => ({
        ...p,
        selected: p.isRecommended || selectedGoods.requiredPoints.includes(p.id),
        verified: false
      }));
      dispatch({ type: 'SET_LAYOUT_POINTS', payload: points });
      dispatch({ type: 'SET_VEHICLE', payload: selectedVehicle });
      dispatch({ type: 'SET_GOODS', payload: selectedGoods });
    } else {
      dispatch({ type: 'SET_LAYOUT_POINTS', payload: [] });
    }
  }, [selectedVehicle, selectedGoods, dispatch]);

  usePullDownRefresh(() => {
    handleReset();
    Taro.stopPullDownRefresh();
  });

  const handleVehicleSelect = (vehicle: VehicleType) => {
    setSelectedVehicle(vehicle);
    console.log('[LayoutPage] Vehicle selected:', vehicle.name);
  };

  const handleGoodsSelect = (goods: GoodsType) => {
    setSelectedGoods(goods);
    console.log('[LayoutPage] Goods selected:', goods.name);
  };

  const handlePointClick = (point: LayoutPoint) => {
    dispatch({ type: 'TOGGLE_POINT', payload: point.id });
    console.log('[LayoutPage] Point toggled:', point.name, 'selected:', !point.selected);
  };

  const handlePhotoClick = (point: LayoutPoint, e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentPhotoPoint(point);
    setShowPhotoModal(true);
  };

  const handlePhotoUpload = (pointId: string, photoUrl: string) => {
    dispatch({ type: 'SET_POINT_PHOTO', payload: { pointId, photoUrl } });
    if (photoUrl) {
      dispatch({ type: 'SET_POINT_VERIFIED', payload: { pointId, verified: true } });
      Taro.showToast({ title: '拍照成功', icon: 'success' });
    }
    console.log('[LayoutPage] Photo uploaded for point:', pointId);
  };

  const handleClosePhotoModal = () => {
    setShowPhotoModal(false);
    setCurrentPhotoPoint(null);
  };

  const handleNext = () => {
    const selectedPoints = state.layoutPoints.filter(p => p.selected);
    const requiredPoints = selectedGoods?.requiredPoints || [];
    const missingRequired = requiredPoints.filter(
      id => !selectedPoints.some(p => p.id === id)
    );

    if (missingRequired.length > 0) {
      Taro.showModal({
        title: '关键点位缺失',
        content: `请先勾选必选点位：${missingRequired.map(id => state.layoutPoints.find(p => p.id === id)?.name || id).join('、')}`,
        showCancel: false,
        confirmColor: '#F53F3F'
      });
      return;
    }

    const unverifiedPoints = selectedPoints.filter(p => !p.photoUrl);
    if (unverifiedPoints.length > 0) {
      Taro.showModal({
        title: '拍照确认',
        content: `还有 ${unverifiedPoints.length} 个点位未拍照确认，是否继续？`,
        confirmText: '继续',
        cancelText: '去拍照'
      }).then(res => {
        if (res.confirm) {
          goToProbePage();
        }
      });
      return;
    }

    goToProbePage();
  };

  const goToProbePage = () => {
    console.log('[LayoutPage] Navigating to probe page');
    Taro.switchTab({ url: '/pages/probe/index' });
  };

  const handleReset = () => {
    setSelectedVehicle(null);
    setSelectedGoods(null);
    setCurrentTempZone(null);
    dispatch({ type: 'RESET_STATE' });
    console.log('[LayoutPage] All selections reset');
  };

  const selectedCount = state.layoutPoints.filter(p => p.selected).length;
  const requiredCount = selectedGoods?.requiredPoints.length || 0;
  const photoCount = state.layoutPoints.filter(p => p.selected && p.photoUrl).length;
  const canProceed = selectedCount > 0;

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.title}>冷链探头布控</Text>
        <Text className={styles.subtitle}>选择车型和货品，系统自动推荐布点位置</Text>
      </View>

      <ScrollView scrollY enhanced showScrollbar={false}>
        <View className={styles.selectionSection}>
          <Text className={styles.sectionTitle}>
            选择车型<Text className={styles.required}>*</Text>
          </Text>
          <View className={styles.cardRow}>
            {vehicleTypes.map(vehicle => (
              <View
                key={vehicle.id}
                className={classnames(styles.selectCard, selectedVehicle?.id === vehicle.id && styles.selected)}
                onClick={() => handleVehicleSelect(vehicle)}
              >
                <Text className={styles.cardName}>{vehicle.name}</Text>
                <Text className={styles.cardDesc}>{vehicle.description}</Text>
                <Text className={styles.cardSize}>
                  {vehicle.length}×{vehicle.width}×{vehicle.height}m
                </Text>
              </View>
            ))}
          </View>

          <Text className={styles.sectionTitle}>
            选择货品类型<Text className={styles.required}>*</Text>
          </Text>
          <ScrollView scrollX enhanced showScrollbar={false} className={styles.cardRow}>
            {goodsTypes.map(goods => (
              <View
                key={goods.id}
                className={classnames(styles.selectCard, selectedGoods?.id === goods.id && styles.selected)}
                style={{ minWidth: '280rpx', flex: '0 0 auto' }}
                onClick={() => handleGoodsSelect(goods)}
              >
                <Text className={styles.cardName}>{goods.name}</Text>
                <Text className={styles.cardDesc}>{goods.description}</Text>
                <Text className={styles.cardSize}>
                  {getTempZoneByType(goods.tempZone)?.name || ''}
                </Text>
              </View>
            ))}
          </ScrollView>

          {currentTempZone && (
            <View className={styles.tempZoneDisplay}>
              <Text className={styles.tempLabel}>温控要求</Text>
              <View className={styles.tempValue}>
                <View
                  className={styles.tempBadge}
                  style={{ backgroundColor: currentTempZone.color }}
                >
                  <Text>{currentTempZone.name}</Text>
                </View>
                <Text className={styles.tempRange}>
                  {currentTempZone.minTemp}~{currentTempZone.maxTemp}℃
                </Text>
              </View>
            </View>
          )}
        </View>

        {selectedVehicle && (
          <View className={styles.diagramSection}>
            <VehicleDiagram
              vehicle={selectedVehicle}
              points={state.layoutPoints}
              tempZone={currentTempZone || undefined}
              onPointClick={handlePointClick}
            />
          </View>
        )}

        {selectedVehicle && (
          <View className={styles.pointListSection}>
            <Text className={styles.sectionTitle}>点位列表（点击勾选）</Text>
            {state.layoutPoints.length === 0 ? (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>📦</Text>
                <Text className={styles.emptyText}>请先选择车型</Text>
              </View>
            ) : (
              state.layoutPoints.map(point => (
                <View
                  key={point.id}
                  className={styles.pointListItem}
                  onClick={() => handlePointClick(point)}
                >
                  <View
                    className={classnames(
                      styles.checkbox,
                      point.selected && styles.checked,
                      point.isRequired && !point.selected && styles.required
                    )}
                  >
                    {point.selected && <Text className={styles.checkIcon}>✓</Text>}
                  </View>
                  <View className={styles.pointInfo}>
                    <View className={styles.pointName}>
                      <Text>{point.name}</Text>
                      {point.isRequired && <Text className={styles.requiredTag}>必选</Text>}
                      {!point.isRequired && point.isRecommended && <Text className={styles.recommendTag}>推荐</Text>}
                    </View>
                    <Text className={styles.pointDesc}>{point.description}</Text>
                  </View>
                  {point.selected && (
                    <View className={styles.photoStatus}>
                      <Button
                        className={classnames(styles.photoBtn, point.photoUrl && styles.photoTaken)}
                        onClick={(e) => handlePhotoClick(point, e as any)}
                      >
                        <Text className={styles.btnText}>
                          {point.photoUrl ? '✓ 已拍' : '📷 拍照'}
                        </Text>
                      </Button>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      <View className={styles.bottomBar}>
        <View className={styles.progressInfo}>
          <Text className={styles.progressText}>布点进度</Text>
          <View className={styles.progressNumbers}>
            <Text>已选 </Text>
            <Text className={styles.selected}>{selectedCount}</Text>
            <Text> / 必选 </Text>
            <Text className={styles.required}>{requiredCount}</Text>
            <Text> / 已拍照 </Text>
            <Text className={styles.photo}>{photoCount}</Text>
          </View>
        </View>
        <Button
          className={classnames(styles.nextBtn, !canProceed && styles.disabled)}
          onClick={handleNext}
          disabled={!canProceed}
        >
          <Text className={styles.btnText}>下一步 →</Text>
        </Button>
      </View>

      {showPhotoModal && currentPhotoPoint && (
        <View className={styles.photoModal} onClick={handleClosePhotoModal}>
          <View className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>拍照确认 - {currentPhotoPoint.name}</Text>
              <View className={styles.closeBtn} onClick={handleClosePhotoModal}>
                <Text className={styles.closeText}>×</Text>
              </View>
            </View>
            <PhotoUploader
              point={currentPhotoPoint}
              onPhotoUpload={handlePhotoUpload}
            />
          </View>
        </View>
      )}
    </View>
  );
};

export default LayoutPage;
