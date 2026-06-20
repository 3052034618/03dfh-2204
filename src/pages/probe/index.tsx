import React, { useState, useEffect } from 'react';
import { View, Text, Input, Button, ScrollView } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppContext } from '@/store/AppContext';
import { probeList, getProbeByCode, getProbeById } from '@/data/probeMock';
import ProbeCard from '@/components/ProbeCard';
import StatusBadge from '@/components/StatusBadge';
import { Probe, LayoutPoint, ProbeBinding } from '@/types';
import { validateBindings } from '@/utils/validator';

const ProbePage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [manualCode, setManualCode] = useState('');
  const [selectedPoint, setSelectedPoint] = useState<string | null>(null);
  const [showPointOptions, setShowPointOptions] = useState(false);
  const [scannedProbe, setScannedProbe] = useState<Probe | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [bindingError, setBindingError] = useState<string | null>(null);

  useEffect(() => {
    if (state.layoutPoints.length === 0) {
      Taro.showToast({
        title: '请先完成点位布控',
        icon: 'none',
        duration: 2000
      });
    }
    runValidation();
  }, []);

  usePullDownRefresh(() => {
    runValidation();
    Taro.stopPullDownRefresh();
  });

  const selectedPoints = state.layoutPoints.filter(p => p.selected);
  const boundPoints = state.bindings.map(b => b.pointId);
  const unboundPoints = selectedPoints.filter(p => !boundPoints.includes(p.id));

  const boundCount = state.bindings.length;
  const pendingCount = unboundPoints.length;
  const errorCount = state.bindingErrors.length;

  const runValidation = () => {
    dispatch({ type: 'VALIDATE_BINDINGS' });
    setShowErrors(true);
    console.log('[ProbePage] Validation run, errors:', state.bindingErrors.length);
  };

  const handleScanCode = async () => {
    try {
      const res = await Taro.scanCode({
        onlyFromCamera: false,
        scanType: ['barCode', 'qrCode']
      });
      const code = res.result;
      console.log('[ProbePage] Scanned code:', code);
      handleProbeCodeInput(code);
    } catch (error) {
      console.error('[ProbePage] Scan failed:', error);
      Taro.showToast({ title: '扫码失败', icon: 'error' });
    }
  };

  const handleManualInputConfirm = () => {
    if (!manualCode.trim()) {
      Taro.showToast({ title: '请输入探头编号', icon: 'none' });
      return;
    }
    handleProbeCodeInput(manualCode.trim());
    setManualCode('');
  };

  const handleProbeCodeInput = (code: string) => {
    const probe = getProbeByCode(code);
    if (!probe) {
      Taro.showModal({
        title: '探头未找到',
        content: `未找到编号为【${code}】的探头，请检查编号是否正确`,
        showCancel: false,
        confirmColor: '#F53F3F'
      });
      console.warn('[ProbePage] Probe not found for code:', code);
      return;
    }

    if (probe.status === 'offline') {
      Taro.showModal({
        title: '探头离线',
        content: `探头【${code}】当前离线，建议更换探头后重试`,
        confirmText: '继续使用',
        cancelText: '重新扫描',
        confirmColor: '#FF7D00'
      }).then(res => {
        if (res.confirm) {
          setScannedProbe(probe);
          dispatch({ type: 'ADD_PROBE', payload: probe });
        }
      });
      return;
    }

    if (probe.battery < 20) {
      Taro.showModal({
        title: '电量警告',
        content: `探头【${code}】电量仅 ${probe.battery}%，可能无法支持全程运输，建议更换`,
        confirmText: '继续使用',
        cancelText: '重新扫描',
        confirmColor: '#FF7D00'
      }).then(res => {
        if (res.confirm) {
          setScannedProbe(probe);
          dispatch({ type: 'ADD_PROBE', payload: probe });
        }
      });
      return;
    }

    setScannedProbe(probe);
    dispatch({ type: 'ADD_PROBE', payload: probe });
    console.log('[ProbePage] Probe found:', probe.code);
  };

  const handlePointSelect = (pointId: string) => {
    const isBound = state.bindings.some(b => b.pointId === pointId);
    if (isBound) {
      const point = state.layoutPoints.find(p => p.id === pointId);
      const existingBinding = state.bindings.find(b => b.pointId === pointId);
      const existingProbe = existingBinding ? state.probes.find(p => p.id === existingBinding.probeId) : null;
      setBindingError(
        `❌ 点位【${point?.name || pointId}】已绑定探头【${existingProbe?.code || '未知'}】，请先解绑后再操作`
      );
      Taro.vibrateShort({ type: 'heavy' }).catch(() => {});
      return;
    }

    const isProbeBound = scannedProbe && state.bindings.some(b => b.probeId === scannedProbe.id);
    if (isProbeBound && scannedProbe) {
      const existingBinding = state.bindings.find(b => b.probeId === scannedProbe.id);
      const existingPoint = existingBinding ? state.layoutPoints.find(p => p.id === existingBinding.pointId) : null;
      setBindingError(
        `❌ 探头【${scannedProbe.code}】已绑定到点位【${existingPoint?.name || '未知'}】，请先解绑后再操作`
      );
      Taro.vibrateShort({ type: 'heavy' }).catch(() => {});
      return;
    }

    setBindingError(null);
    setSelectedPoint(pointId);
    setShowPointOptions(false);
  };

  const handleBindProbe = () => {
    if (!scannedProbe) {
      Taro.showToast({ title: '请先扫描探头', icon: 'none' });
      return;
    }
    if (!selectedPoint) {
      Taro.showToast({ title: '请选择绑定点位', icon: 'none' });
      return;
    }

    const existingPointBinding = state.bindings.find(
      b => b.pointId === selectedPoint
    );
    const existingProbeBinding = state.bindings.find(
      b => b.probeId === scannedProbe.id
    );

    if (existingPointBinding) {
      const point = state.layoutPoints.find(p => p.id === existingPointBinding.pointId);
      const probe = getProbeById(existingPointBinding.probeId);
      setBindingError(
        `❌ 点位【${point?.name || selectedPoint}】已绑定探头【${probe?.code || '未知'}】，请先解绑后再操作`
      );
      Taro.vibrateShort({ type: 'heavy' }).catch(() => {});
      return;
    }

    if (existingProbeBinding) {
      const point = state.layoutPoints.find(p => p.id === existingProbeBinding.pointId);
      setBindingError(
        `❌ 探头【${scannedProbe.code}】已绑定到点位【${point?.name || '未知'}】，请先解绑后再操作`
      );
      Taro.vibrateShort({ type: 'heavy' }).catch(() => {});
      return;
    }

    if (scannedProbe.status === 'offline') {
      setBindingError(
        `❌ 探头【${scannedProbe.code}】当前离线，请检查设备或更换探头`
      );
      Taro.vibrateShort({ type: 'heavy' }).catch(() => {});
      return;
    }

    if (scannedProbe.battery < 20) {
      setBindingError(
        `⚠️ 探头【${scannedProbe.code}】电量过低（${scannedProbe.battery}%），建议更换探头`
      );
      Taro.showModal({
        title: '电量警告',
        content: `探头【${scannedProbe.code}】电量仅 ${scannedProbe.battery}%，可能无法支持全程运输，是否继续？`,
        confirmText: '继续绑定',
        cancelText: '更换探头',
        confirmColor: '#FF7D00'
      }).then(res => {
        if (res.confirm) {
          setBindingError(null);
          doBind();
        }
      });
      return;
    }

    setBindingError(null);
    doBind();
  };

  const doBind = () => {
    if (!scannedProbe || !selectedPoint) return;

    const binding: ProbeBinding = {
      probeId: scannedProbe.id,
      pointId: selectedPoint,
      bindingTime: new Date().toISOString()
    };

    dispatch({ type: 'ADD_BINDING', payload: binding });
    runValidation();

    const point = state.layoutPoints.find(p => p.id === selectedPoint);
    Taro.showToast({
      title: `已绑定到${point?.name}`,
      icon: 'success'
    });

    console.log('[ProbePage] Binding created:', binding);
    setScannedProbe(null);
    setSelectedPoint(null);
  };

  const handleRemoveBinding = (probeId: string, pointId: string) => {
    Taro.showModal({
      title: '确认解绑',
      content: '确定要解除该探头的绑定吗？',
      confirmColor: '#F53F3F'
    }).then(res => {
      if (res.confirm) {
        dispatch({ type: 'REMOVE_BINDING', payload: { probeId, pointId } });
        runValidation();
        console.log('[ProbePage] Binding removed:', probeId, pointId);
        Taro.showToast({ title: '已解绑', icon: 'success' });
      }
    });
  };

  const handleNext = () => {
    runValidation();

    if (state.bindingErrors.length > 0) {
      Taro.showModal({
        title: '存在校验错误',
        content: `发现 ${state.bindingErrors.length} 个问题，请先修复后再继续`,
        showCancel: false,
        confirmColor: '#F53F3F'
      });
      return;
    }

    if (pendingCount > 0) {
      Taro.showModal({
        title: '点位未全部绑定',
        content: `还有 ${pendingCount} 个点位未绑定探头，是否继续？`,
        confirmText: '继续',
        cancelText: '去绑定'
      }).then(res => {
        if (res.confirm) {
          goToHandoverPage();
        }
      });
      return;
    }

    goToHandoverPage();
  };

  const goToHandoverPage = () => {
    console.log('[ProbePage] Navigating to handover page');
    Taro.switchTab({ url: '/pages/handover/index' });
  };

  const getPointName = (pointId: string): string => {
    return state.layoutPoints.find(p => p.id === pointId)?.name || pointId;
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

  const canBind = scannedProbe && selectedPoint;
  const canProceed = state.layoutPoints.length > 0;

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.title}>探头绑定</Text>
        <Text className={styles.subtitle}>扫描探头编号，绑定到对应点位</Text>
      </View>

      <ScrollView scrollY enhanced showScrollbar={false}>
        <View className={styles.statsSection}>
          <View className={styles.statsCard}>
            <View className={styles.statItem}>
              <Text className={classnames(styles.statNumber, styles.bound)}>{boundCount}</Text>
              <Text className={styles.statLabel}>已绑定</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={classnames(styles.statNumber, styles.pending)}>{pendingCount}</Text>
              <Text className={styles.statLabel}>待绑定</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={classnames(styles.statNumber, styles.error)}>{errorCount}</Text>
              <Text className={styles.statLabel}>错误</Text>
            </View>
          </View>
        </View>

        <View className={styles.scanSection}>
          <View className={styles.scanCard}>
            <Button className={styles.scanBtn} onClick={handleScanCode}>
              <Text className={styles.scanIcon}>📷</Text>
              <Text className={styles.scanText}>扫描探头</Text>
            </Button>
            <Text className={styles.scanHint}>扫描探头二维码或条形码</Text>

            <View className={styles.manualInput}>
              <Input
                className={styles.input}
                placeholder="或手动输入探头编号"
                value={manualCode}
                onInput={e => setManualCode(e.detail.value)}
                onConfirm={handleManualInputConfirm}
              />
              <Button className={styles.confirmBtn} onClick={handleManualInputConfirm}>
                <Text className={styles.btnText}>确定</Text>
              </Button>
            </View>
          </View>
        </View>

        {bindingError && (
          <View className={styles.bindingErrorSection}>
            <View className={styles.bindingErrorCard}>
              <View className={styles.errorHeader}>
                <Text className={styles.errorIcon}>🚨</Text>
                <Text className={styles.errorTitle}>绑定冲突</Text>
              </View>
              <Text className={styles.errorMessage}>{bindingError}</Text>
              <View className={styles.errorActions}>
                <Button
                  className={classnames(styles.actionBtn, styles.secondary)}
                  onClick={() => {
                    setBindingError(null);
                    setScannedProbe(null);
                    setSelectedPoint(null);
                  }}
                >
                  <Text className={styles.btnText}>重新扫描</Text>
                </Button>
                <Button
                  className={classnames(styles.actionBtn, styles.primary)}
                  onClick={() => {
                    setBindingError(null);
                  }}
                >
                  <Text className={styles.btnText}>我知道了</Text>
                </Button>
              </View>
            </View>
          </View>
        )}

        {scannedProbe && (
          <View className={styles.pointSelector}>
            <ProbeCard
              probe={scannedProbe}
              showActions={false}
            />

            <Text className={styles.sectionTitle}>选择绑定点位</Text>
            <View className={styles.pointSelectCard}>
              <Text className={styles.selectLabel}>请选择要绑定的点位</Text>
              <View
                className={styles.selectPicker}
                onClick={() => setShowPointOptions(!showPointOptions)}
              >
                <Text className={classnames(styles.selectValue, !selectedPoint && styles.placeholder)}>
                  {selectedPoint ? getPointName(selectedPoint) : '请选择点位'}
                </Text>
                <Text className={styles.selectArrow}>{showPointOptions ? '▲' : '▼'}</Text>
              </View>

              {showPointOptions && (
                <View className={styles.pointOptions}>
                  {selectedPoints.map(point => {
                    const isBound = boundPoints.includes(point.id);
                    return (
                      <View
                        key={point.id}
                        className={classnames(
                          styles.optionItem,
                          selectedPoint === point.id && styles.selected,
                          isBound && styles.bound
                        )}
                        onClick={() => handlePointSelect(point.id)}
                      >
                        <View className={styles.optionName}>
                          <Text>{point.name}</Text>
                          {point.isRequired && <Text className={styles.requiredTag}>必选</Text>}
                        </View>
                        <Text className={styles.optionStatus}>
                          {isBound ? '已绑定' : point.isRecommended ? '推荐' : '可选'}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}

              <Button
                className={classnames(styles.bindBtn, !canBind && styles.disabled)}
                onClick={handleBindProbe}
                disabled={!canBind}
              >
                <Text className={styles.btnText}>确认绑定</Text>
              </Button>
            </View>
          </View>
        )}

        {showErrors && state.bindingErrors.length > 0 && (
          <View className={styles.errorsSection}>
            <Text className={styles.sectionTitle}>
              ⚠️ 校验错误（{state.bindingErrors.length}项）
            </Text>
            <View className={styles.errorList}>
              {state.bindingErrors.map((error, index) => (
                <View key={index} className={styles.errorItem}>
                  <View className={styles.errorIcon}>
                    <Text className={styles.iconText}>!</Text>
                  </View>
                  <View className={styles.errorContent}>
                    <Text className={styles.errorType}>{getErrorTypeLabel(error.type)}</Text>
                    <Text className={styles.errorMessage}>{error.message}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        <View className={styles.boundSection}>
          <Text className={styles.sectionTitle}>已绑定探头</Text>
          {state.bindings.length === 0 ? (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>🔗</Text>
              <Text className={styles.emptyText}>暂无绑定记录</Text>
              <Text className={styles.emptyHint}>扫描探头开始绑定</Text>
            </View>
          ) : (
            state.bindings.map(binding => {
              const probe = getProbeById(binding.probeId);
              if (!probe) return null;
              const pointName = getPointName(binding.pointId);
              return (
                <ProbeCard
                  key={binding.probeId}
                  probe={probe}
                  pointName={pointName}
                  onRemove={() => handleRemoveBinding(binding.probeId, binding.pointId)}
                />
              );
            })
          )}
        </View>
      </ScrollView>

      <View className={styles.bottomBar}>
        <Button className={styles.validateBtn} onClick={runValidation}>
          <Text className={styles.btnText}>🔍 校验</Text>
        </Button>
        <Button
          className={classnames(styles.nextBtn, !canProceed && styles.disabled)}
          onClick={handleNext}
          disabled={!canProceed}
        >
          <Text className={styles.btnText}>下一步 →</Text>
        </Button>
      </View>
    </View>
  );
};

export default ProbePage;
