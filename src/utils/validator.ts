import { LayoutPoint, Probe, ProbeBinding, BindingError, ValidationResult, GoodsType } from '@/types';

export const validateBindings = (
  points: LayoutPoint[],
  probes: Probe[],
  bindings: ProbeBinding[],
  goodsType: GoodsType | null
): ValidationResult => {
  const errors: BindingError[] = [];

  const selectedPoints = points.filter(p => p.selected);
  const requiredPointIds = goodsType?.requiredPoints || [];

  requiredPointIds.forEach(pointId => {
    const point = selectedPoints.find(p => p.id === pointId);
    const hasBinding = bindings.some(b => b.pointId === pointId);
    if (!point || !hasBinding) {
      errors.push({
        type: 'missing',
        pointId,
        message: `关键点位【${points.find(p => p.id === pointId)?.name || pointId}】未绑定探头`
      });
    }
  });

  const pointBindingMap = new Map<string, string[]>();
  bindings.forEach(b => {
    if (!pointBindingMap.has(b.pointId)) {
      pointBindingMap.set(b.pointId, []);
    }
    pointBindingMap.get(b.pointId)!.push(b.probeId);
  });

  pointBindingMap.forEach((probeIds, pointId) => {
    if (probeIds.length > 1) {
      const point = points.find(p => p.id === pointId);
      errors.push({
        type: 'duplicate',
        pointId,
        message: `点位【${point?.name || pointId}】重复绑定了 ${probeIds.length} 个探头`
      });
    }
  });

  const probeBindingMap = new Map<string, string[]>();
  bindings.forEach(b => {
    if (!probeBindingMap.has(b.probeId)) {
      probeBindingMap.set(b.probeId, []);
    }
    probeBindingMap.get(b.probeId)!.push(b.pointId);
  });

  probeBindingMap.forEach((pointIds, probeId) => {
    if (pointIds.length > 1) {
      const probe = probes.find(p => p.id === probeId);
      errors.push({
        type: 'duplicate',
        probeId,
        message: `探头【${probe?.code || probeId}】重复绑定到 ${pointIds.length} 个点位`
      });
    }
  });

  bindings.forEach(b => {
    const probe = probes.find(p => p.id === b.probeId);
    const point = points.find(p => p.id === b.pointId);
    const pointName = point?.name || b.pointId;
    if (probe) {
      if (probe.battery < 20) {
        errors.push({
          type: 'low-battery',
          probeId: probe.id,
          pointId: b.pointId,
          message: `【${pointName}】探头【${probe.code}】电量过低（${probe.battery}%），建议更换`
        });
      }
      if (probe.status === 'offline') {
        errors.push({
          type: 'offline',
          probeId: probe.id,
          pointId: b.pointId,
          message: `【${pointName}】探头【${probe.code}】当前离线，请检查设备`
        });
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
};

export const checkPointHasBinding = (pointId: string, bindings: ProbeBinding[]): boolean => {
  return bindings.some(b => b.pointId === pointId);
};

export const checkProbeHasBinding = (probeId: string, bindings: ProbeBinding[]): boolean => {
  return bindings.some(b => b.probeId === probeId);
};

export const getBindingForPoint = (pointId: string, bindings: ProbeBinding[]): ProbeBinding | undefined => {
  return bindings.find(b => b.pointId === pointId);
};

export const getBindingForProbe = (probeId: string, bindings: ProbeBinding[]): ProbeBinding | undefined => {
  return bindings.find(b => b.probeId === probeId);
};
