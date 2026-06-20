export interface VehicleType {
  id: string;
  name: string;
  description: string;
  length: number;
  width: number;
  height: number;
  defaultPoints: PointTemplate[];
}

export interface GoodsType {
  id: string;
  name: string;
  tempZone: TempZoneType;
  description: string;
  requiredPoints: string[];
}

export type TempZoneType = 'frozen' | 'cold' | 'cool' | 'normal';

export interface TempZone {
  type: TempZoneType;
  name: string;
  minTemp: number;
  maxTemp: number;
  color: string;
}

export interface PointTemplate {
  id: string;
  name: string;
  position: PointPosition;
  isRecommended: boolean;
  isRequired: boolean;
  description: string;
}

export interface PointPosition {
  x: number;
  y: number;
  location: PointLocation;
}

export type PointLocation = 'head' | 'tail' | 'door' | 'vent' | 'center' | 'side-left' | 'side-right' | 'middle-left' | 'middle-right';

export interface LayoutPoint extends PointTemplate {
  selected: boolean;
  photoUrl?: string;
  probeId?: string;
  verified: boolean;
}

export interface Probe {
  id: string;
  code: string;
  battery: number;
  lastTemp: number;
  signal: 'good' | 'medium' | 'weak' | 'none';
  status: 'online' | 'offline' | 'error';
  boundPointId?: string;
  lastUpdate: string;
}

export interface ProbeBinding {
  probeId: string;
  pointId: string;
  bindingTime: string;
}

export interface VehicleInfo {
  plateNumber: string;
  driverName: string;
  route: string;
  sealNumber: string;
  departureTime?: string;
}

export interface HandoverRecord {
  id: string;
  orderNo: string;
  vehicleInfo: VehicleInfo;
  vehicleType: VehicleType;
  goodsType: GoodsType;
  tempZone: TempZone;
  points: LayoutPoint[];
  probes: Probe[];
  bindings: ProbeBinding[];
  createTime: string;
  status: 'draft' | 'confirmed' | 'dispatched' | 'completed';
  operator: string;
  photos: string[];
}

export interface AppState {
  currentVehicle: VehicleType | null;
  currentGoods: GoodsType | null;
  currentTempZone: TempZone | null;
  layoutPoints: LayoutPoint[];
  probes: Probe[];
  bindings: ProbeBinding[];
  vehicleInfo: VehicleInfo;
  currentRecord: HandoverRecord | null;
  bindingErrors: BindingError[];
  handoverRecords: HandoverRecord[];
}

export interface BindingError {
  type: 'duplicate' | 'missing' | 'low-battery' | 'offline';
  pointId?: string;
  probeId?: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: BindingError[];
}
