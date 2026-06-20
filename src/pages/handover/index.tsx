import React, { useState, useEffect } from 'react';
import { View, Text, Input, Button, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppContext } from '@/store/AppContext';
import { getStatusText } from '@/data/handoverMock';
import StatusBadge from '@/components/StatusBadge';
import { HandoverRecord, BindingError } from '@/types';
import { generateOrderNo, generateSealNo, formatDateTime } from '@/utils/formatter';
import { validateBindings } from '@/utils/validator';

type TabType = 'pending' | 'history';

const HandoverPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [showPreview, setShowPreview] = useState(false);
  const [generatedRecord, setGeneratedRecord] = useState<HandoverRecord | null>(null);
  const [expandPoints, setExpandPoints] = useState(true);
  const [validationErrors, setValidationErrors] = useState<BindingError[]>([]);
  const [showValidationErrors, setShowValidationErrors] = useState(false);

  useEffect(() => {
    if (state.bindings.length === 0 && activeTab === 'pending') {
      Taro.showToast({
        title: '请先完成探头绑定',
        icon: 'none',
        duration: 2000
      });
    }
  }, [activeTab]);

  usePullDownRefresh(() => {
    dispatch({ type: 'SET_HANDOVER_RECORDS', payload: [...state.handoverRecords] });
    Taro.stopPullDownRefresh();
  });

  const selectedPoints = state.layoutPoints.filter(p => p.selected);
  const boundPoints = selectedPoints.filter(p => p.probeId);

  const getProbeForPoint = (pointId: string) => {
    const binding = state.bindings.find(b => b.pointId === pointId);
    if (!binding) return null;
    return state.probes.find(p => p.id === binding.probeId) || null;
  };

  const handleInputChange = (field: keyof typeof state.vehicleInfo, value: string) => {
    dispatch({ type: 'SET_VEHICLE_INFO', payload: { [field]: value } });
    console.log('[HandoverPage] Vehicle info updated:', field, value);
  };

  const handleGenerateSealNo = () => {
    const sealNo = generateSealNo();
    dispatch({ type: 'SET_VEHICLE_INFO', payload: { sealNumber: sealNo } });
    Taro.showToast({ title: '封签号已生成', icon: 'success' });
    console.log('[HandoverPage] Seal number generated:', sealNo);
  };

  const handleGenerateRecord = () => {
    const { vehicleInfo, currentVehicle, currentGoods, currentTempZone, layoutPoints, probes, bindings } = state;

    if (!vehicleInfo.plateNumber) {
      Taro.showToast({ title: '请输入车牌号码', icon: 'none' });
      return;
    }
    if (!vehicleInfo.driverName) {
      Taro.showToast({ title: '请输入司机姓名', icon: 'none' });
      return;
    }
    if (!vehicleInfo.route) {
      Taro.showToast({ title: '请输入运输线路', icon: 'none' });
      return;
    }
    if (!vehicleInfo.sealNumber) {
      Taro.showToast({ title: '请输入封签号', icon: 'none' });
      return;
    }
    if (!currentVehicle || !currentGoods || !currentTempZone) {
      Taro.showToast({ title: '请先完成点位布控', icon: 'none' });
      return;
    }
    if (boundPoints.length === 0) {
      Taro.showToast({ title: '请先绑定探头', icon: 'none' });
      return;
    }

    const validationResult = validateBindings(layoutPoints, probes, bindings, currentGoods);
    if (!validationResult.valid) {
      const sortedErrors = [...validationResult.errors].sort((a, b) => {
        const priority = { missing: 0, offline: 1, 'low-battery': 2, duplicate: 3 };
        return (priority[a.type] ?? 9) - (priority[b.type] ?? 9);
      });

      setValidationErrors(sortedErrors);
      setShowValidationErrors(true);
      Taro.vibrateShort({ type: 'heavy' }).catch(() => {});

      const missingCount = sortedErrors.filter(e => e.type === 'missing').length;
      const offlineCount = sortedErrors.filter(e => e.type === 'offline').length;
      const lowBatteryCount = sortedErrors.filter(e => e.type === 'low-battery').length;
      const duplicateCount = sortedErrors.filter(e => e.type === 'duplicate').length;

      let summaryMsg = `共发现 ${sortedErrors.length} 项问题，无法生成交接单：\n\n`;
      if (missingCount > 0) summaryMsg += `• 点位缺失：${missingCount} 项\n`;
      if (offlineCount > 0) summaryMsg += `• 探头离线：${offlineCount} 项\n`;
      if (lowBatteryCount > 0) summaryMsg += `• 低电量：${lowBatteryCount} 项\n`;
      if (duplicateCount > 0) summaryMsg += `• 重复绑定：${duplicateCount} 项\n`;
      summaryMsg += `\n下方红色清单列出了所有问题，请逐项处理后再生成。`;

      Taro.showModal({
        title: '校验不通过',
        content: summaryMsg,
        showCancel: false,
        confirmColor: '#F53F3F',
        confirmText: '查看问题清单'
      });
      return;
    }

    const record: HandoverRecord = {
      id: `record-${Date.now()}`,
      orderNo: generateOrderNo(),
      vehicleInfo: {
        ...vehicleInfo,
        departureTime: new Date().toISOString()
      },
      vehicleType: currentVehicle,
      goodsType: currentGoods,
      tempZone: currentTempZone,
      points: layoutPoints.filter(p => p.selected),
      probes: probes.filter(p => p.boundPointId),
      bindings,
      createTime: new Date().toISOString(),
      status: 'confirmed',
      operator: '装车员',
      photos: layoutPoints.filter(p => p.photoUrl).map(p => p.photoUrl!)
    };

    setGeneratedRecord(record);
    setShowPreview(true);
    setShowValidationErrors(false);
    setValidationErrors([]);
    dispatch({ type: 'SET_CURRENT_RECORD', payload: record });
    console.log('[HandoverPage] Record generated:', record.orderNo);
  };

  const handleConfirmDispatch = () => {
    if (!generatedRecord) return;

    const updatedRecord: HandoverRecord = {
      ...generatedRecord,
      status: 'dispatched',
      vehicleInfo: {
        ...generatedRecord.vehicleInfo,
        departureTime: new Date().toISOString()
      }
    };

    dispatch({ type: 'ADD_HANDOVER_RECORD', payload: updatedRecord });
    setShowPreview(false);

    Taro.showModal({
      title: '发车成功',
      content: `交接单【${updatedRecord.orderNo}】已生成，是否分享给调度和值班客服？`,
      confirmText: '立即分享',
      cancelText: '稍后分享',
      confirmColor: '#00B42A'
    }).then(res => {
      if (res.confirm) {
        handleShare();
      } else {
        resetForm();
      }
    });

    console.log('[HandoverPage] Record dispatched:', updatedRecord.orderNo);
  };

  const handleShare = async () => {
    try {
      Taro.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage', 'shareTimeline']
      });

      Taro.showToast({
        title: '已分享给调度和客服',
        icon: 'success',
        duration: 2000
      });

      console.log('[HandoverPage] Record shared');
      setTimeout(() => resetForm(), 1500);
    } catch (error) {
      console.error('[HandoverPage] Share failed:', error);
      Taro.showToast({ title: '分享失败', icon: 'error' });
    }
  };

  const resetForm = () => {
    dispatch({ type: 'RESET_STATE' });
    setGeneratedRecord(null);
    setShowPreview(false);
    console.log('[HandoverPage] Form reset');
  };

  const handleViewDetail = (record: HandoverRecord) => {
    console.log('[HandoverPage] View detail:', record.orderNo);
    Taro.navigateTo({
      url: `/pages/layout-detail/index?id=${record.id}`
    });
  };

  const getErrorTypeLabel = (type: string): string => {
    const map: Record<string, string> = {
      duplicate: '重复绑定',
      missing: '点位缺失',
      'low-battery': '低电量',
      offline: '离线'
    };
    return map[type] || '错误';
  };

  const getErrorTypeColor = (type: string): string => {
    const map: Record<string, string> = {
      duplicate: '#FF7D00',
      missing: '#F53F3F',
      'low-battery': '#FF7D00',
      offline: '#86909C'
    };
    return map[type] || '#86909C';
  };

  const canGenerate = state.currentVehicle && state.currentGoods && state.bindings.length > 0;
  const canShare = generatedRecord && generatedRecord.status === 'confirmed';

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.title}>交接清单</Text>
        <Text className={styles.subtitle}>确认车辆信息，生成布控结果并分享</Text>
      </View>

      <View className={styles.tabBar}>
        <View
          className={classnames(styles.tabItem, activeTab === 'pending' && styles.active)}
          onClick={() => setActiveTab('pending')}
        >
          <Text className={styles.tabText}>待确认</Text>
        </View>
        <View
          className={classnames(styles.tabItem, activeTab === 'history' && styles.active)}
          onClick={() => setActiveTab('history')}
        >
          <Text className={styles.tabText}>历史记录</Text>
        </View>
      </View>

      <ScrollView scrollY enhanced showScrollbar={false}>
        {activeTab === 'pending' ? (
          <>
            <View className={styles.formSection}>
              <View className={styles.formCard}>
                <Text className={styles.formTitle}>车辆信息确认</Text>

                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>
                    车牌号码<Text className={styles.required}>*</Text>
                  </Text>
                  <View className={styles.formInput}>
                    <Input
                      className={styles.inputValue}
                      placeholder="请输入车牌号码，如京A·88888"
                      value={state.vehicleInfo.plateNumber}
                      onInput={e => handleInputChange('plateNumber', e.detail.value)}
                    />
                  </View>
                </View>

                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>
                    司机姓名<Text className={styles.required}>*</Text>
                  </Text>
                  <View className={styles.formInput}>
                    <Input
                      className={styles.inputValue}
                      placeholder="请输入司机姓名"
                      value={state.vehicleInfo.driverName}
                      onInput={e => handleInputChange('driverName', e.detail.value)}
                    />
                  </View>
                </View>

                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>
                    运输线路<Text className={styles.required}>*</Text>
                  </Text>
                  <View className={styles.formInput}>
                    <Input
                      className={styles.inputValue}
                      placeholder="请输入运输线路，如北京→上海"
                      value={state.vehicleInfo.route}
                      onInput={e => handleInputChange('route', e.detail.value)}
                    />
                  </View>
                </View>

                <View className={styles.formItem}>
                  <Text className={styles.formLabel}>
                    封签号<Text className={styles.required}>*</Text>
                  </Text>
                  <View className={styles.formInput}>
                    <Input
                      className={styles.inputValue}
                      placeholder="请输入或点击生成封签号"
                      value={state.vehicleInfo.sealNumber}
                      onInput={e => handleInputChange('sealNumber', e.detail.value)}
                    />
                    <View className={styles.inputSuffix}>
                      <View className={styles.suffixBtn} onClick={handleGenerateSealNo}>
                        <Text className={styles.suffixText}>生成</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {state.currentVehicle && state.currentGoods && (
              <View className={styles.summarySection}>
                <View className={styles.summaryCard}>
                  <Text className={styles.summaryTitle}>布控摘要</Text>
                  <View className={styles.summaryGrid}>
                    <View className={classnames(styles.summaryItem, styles.temp)}>
                      <Text className={styles.summaryValue}>
                        {state.currentTempZone?.minTemp}~{state.currentTempZone?.maxTemp}℃
                      </Text>
                      <Text className={styles.summaryLabel}>温控要求</Text>
                    </View>
                    <View className={classnames(styles.summaryItem, styles.point)}>
                      <Text className={styles.summaryValue}>{selectedPoints.length}</Text>
                      <Text className={styles.summaryLabel}>布点点位</Text>
                    </View>
                    <View className={classnames(styles.summaryItem, styles.probe)}>
                      <Text className={styles.summaryValue}>{boundPoints.length}</Text>
                      <Text className={styles.summaryLabel}>绑定探头</Text>
                    </View>
                  </View>
                  <View className={styles.summaryDetail}>
                    <View className={styles.detailRow}>
                      <Text className={styles.detailLabel}>车型</Text>
                      <Text className={styles.detailValue}>{state.currentVehicle.name}</Text>
                    </View>
                    <View className={styles.detailRow}>
                      <Text className={styles.detailLabel}>货品类型</Text>
                      <Text className={styles.detailValue}>{state.currentGoods.name}</Text>
                    </View>
                    <View className={styles.detailRow}>
                      <Text className={styles.detailLabel}>温区</Text>
                      <Text className={styles.detailValue}>{state.currentTempZone?.name}</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {boundPoints.length > 0 && (
              <View className={styles.pointsListSection}>
                <View className={styles.pointsListCard}>
                  <View className={styles.listHeader}>
                    <Text className={styles.headerTitle}>点位清单</Text>
                    <Text className={styles.toggleBtn} onClick={() => setExpandPoints(!expandPoints)}>
                      {expandPoints ? '收起' : '展开'}
                    </Text>
                  </View>
                  {expandPoints && (
                    <View className={styles.pointsList}>
                      {boundPoints.map((point, index) => {
                        const probe = getProbeForPoint(point.id);
                        return (
                          <View key={point.id} className={styles.pointRow}>
                            <View className={styles.pointIndex}>
                              <Text className={styles.indexText}>{index + 1}</Text>
                            </View>
                            <View className={styles.pointInfo}>
                              <View className={styles.pointName}>
                                <Text>{point.name}</Text>
                                {point.isRequired && <Text className={styles.requiredTag}>必选</Text>}
                              </View>
                              <Text className={styles.probeCode}>{probe?.code || '-'}</Text>
                            </View>
                            <View className={styles.pointStatus}>
                              <StatusBadge
                                type={probe?.status === 'online' ? 'success' : 'error'}
                                text={probe?.status === 'online' ? '在线' : '离线'}
                                size="sm"
                              />
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              </View>
            )}

            {showValidationErrors && validationErrors.length > 0 && (
              <View className={styles.validationErrorsSection}>
                <View className={styles.validationErrorsCard}>
                  <View className={styles.errorsHeader}>
                    <Text className={styles.errorsIcon}>⚠️</Text>
                    <Text className={styles.errorsTitle}>
                      校验不通过（{validationErrors.length}项问题）
                    </Text>
                  </View>
                  <View className={styles.errorsList}>
                    {validationErrors.map((error, index) => (
                      <View key={index} className={styles.errorItem}>
                        <View
                          className={styles.errorTypeBadge}
                          style={{ backgroundColor: `${getErrorTypeColor(error.type)}20}`, color: getErrorTypeColor(error.type)}}
                        >
                          <Text className={styles.errorTypeText}>{getErrorTypeLabel(error.type)}</Text>
                        </View>
                        <Text className={styles.errorMessage}>{error.message}</Text>
                      </View>
                    ))}
                  </View>
                  <View className={styles.errorsActions}>
                    <Button
                      className={styles.errorsFixBtn}
                      onClick={() => {
                        setShowValidationErrors(false);
                        Taro.switchTab({ url: '/pages/probe/index' });
                      }}
                    >
                      <Text className={styles.btnText}>去修复</Text>
                    </Button>
                    <Button
                      className={styles.errorsCloseBtn}
                      onClick={() => setShowValidationErrors(false)}
                    >
                      <Text className={styles.btnText}>关闭</Text>
                    </Button>
                  </View>
                </View>
              </View>
            )}
          </>
        ) : (
          <View className={styles.historySection}>
            {state.handoverRecords.length === 0 ? (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>📋</Text>
                <Text className={styles.emptyText}>暂无历史记录</Text>
                <Text className={styles.emptyHint}>完成交接后记录将显示在这里</Text>
              </View>
            ) : (
              state.handoverRecords.map(record => (
                <View
                  key={record.id}
                  className={classnames(styles.historyCard, styles[record.status])}
                  onClick={() => handleViewDetail(record)}
                >
                  <View className={styles.cardHeader}>
                    <Text className={styles.orderNo}>{record.orderNo}</Text>
                    <StatusBadge
                      type={
                        record.status === 'completed' ? 'success' :
                        record.status === 'dispatched' ? 'warning' :
                        record.status === 'confirmed' ? 'info' : 'default'
                      }
                      text={getStatusText(record.status)}
                      size="sm"
                    />
                  </View>
                  <View className={styles.cardBody}>
                    <View className={styles.infoRow}>
                      <Text className={styles.infoLabel}>车牌</Text>
                      <Text className={styles.infoValue}>{record.vehicleInfo.plateNumber}</Text>
                    </View>
                    <View className={styles.infoRow}>
                      <Text className={styles.infoLabel}>线路</Text>
                      <Text className={styles.infoValue}>{record.vehicleInfo.route}</Text>
                    </View>
                    <View className={styles.infoRow}>
                      <Text className={styles.infoLabel}>货品</Text>
                      <Text className={styles.infoValue}>{record.goodsType.name}</Text>
                    </View>
                    <View className={styles.infoRow}>
                      <Text className={styles.infoLabel}>探头数量</Text>
                      <Text className={styles.infoValue}>{record.probes.length} 个</Text>
                    </View>
                  </View>
                  <View className={styles.cardFooter}>
                    <Text className={styles.createTime}>{formatDateTime(record.createTime)}</Text>
                    <Text className={styles.viewDetail}>查看详情 →</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {activeTab === 'pending' && (
        <View className={styles.bottomBar}>
          <Button
            className={classnames(styles.generateBtn, !canGenerate && styles.disabled)}
            onClick={handleGenerateRecord}
            disabled={!canGenerate}
          >
            <Text className={styles.btnText}>📄 生成交接单</Text>
          </Button>
          <Button
            className={classnames(styles.shareBtn, !canShare && styles.disabled)}
            onClick={handleShare}
            disabled={!canShare}
          >
            <Text className={styles.btnText}>📤 分享</Text>
          </Button>
        </View>
      )}

      {showPreview && generatedRecord && (
        <View className={styles.previewModal} onClick={() => setShowPreview(false)}>
          <View className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>交接单预览 - {generatedRecord.orderNo}</Text>
              <View className={styles.closeBtn} onClick={() => setShowPreview(false)}>
                <Text className={styles.closeText}>×</Text>
              </View>
            </View>

            <ScrollView scrollY className={styles.modalBody}>
              <View className={styles.previewSection}>
                <Text className={styles.sectionTitle}>车辆信息</Text>
                <View className={styles.sectionContent}>
                  <View className={styles.infoLine}>
                    <Text className={styles.infoLabel}>车牌号码</Text>
                    <Text className={styles.infoValue}>{generatedRecord.vehicleInfo.plateNumber}</Text>
                  </View>
                  <View className={styles.infoLine}>
                    <Text className={styles.infoLabel}>司机姓名</Text>
                    <Text className={styles.infoValue}>{generatedRecord.vehicleInfo.driverName}</Text>
                  </View>
                  <View className={styles.infoLine}>
                    <Text className={styles.infoLabel}>运输线路</Text>
                    <Text className={styles.infoValue}>{generatedRecord.vehicleInfo.route}</Text>
                  </View>
                  <View className={styles.infoLine}>
                    <Text className={styles.infoLabel}>封签号</Text>
                    <Text className={styles.infoValue}>{generatedRecord.vehicleInfo.sealNumber}</Text>
                  </View>
                </View>
              </View>

              <View className={styles.previewSection}>
                <Text className={styles.sectionTitle}>布控信息</Text>
                <View className={styles.sectionContent}>
                  <View className={styles.infoLine}>
                    <Text className={styles.infoLabel}>车型</Text>
                    <Text className={styles.infoValue}>{generatedRecord.vehicleType.name}</Text>
                  </View>
                  <View className={styles.infoLine}>
                    <Text className={styles.infoLabel}>货品类型</Text>
                    <Text className={styles.infoValue}>{generatedRecord.goodsType.name}</Text>
                  </View>
                  <View className={styles.infoLine}>
                    <Text className={styles.infoLabel}>温控要求</Text>
                    <Text className={styles.infoValue}>
                      {generatedRecord.tempZone.name} {generatedRecord.tempZone.minTemp}~{generatedRecord.tempZone.maxTemp}℃
                    </Text>
                  </View>
                  <View className={styles.infoLine}>
                    <Text className={styles.infoLabel}>布点点位</Text>
                    <Text className={styles.infoValue}>{generatedRecord.points.length} 个</Text>
                  </View>
                  <View className={styles.infoLine}>
                    <Text className={styles.infoLabel}>绑定探头</Text>
                    <Text className={styles.infoValue}>{generatedRecord.probes.length} 个</Text>
                  </View>
                </View>
              </View>

              <View className={styles.qrSection}>
                <View className={styles.qrPlaceholder}>
                  <Text className={styles.qrText}>📱</Text>
                </View>
                <Text className={styles.qrHint}>调度和客服可扫码查看实时温度</Text>
              </View>
            </ScrollView>

            <View className={styles.modalFooter}>
              <Button className={classnames(styles.actionBtn, styles.primary)} onClick={() => setShowPreview(false)}>
                <Text className={styles.btnText}>取消</Text>
              </Button>
              <Button className={classnames(styles.actionBtn, styles.success)} onClick={handleConfirmDispatch}>
                <Text className={styles.btnText}>✓ 确认发车</Text>
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default HandoverPage;
