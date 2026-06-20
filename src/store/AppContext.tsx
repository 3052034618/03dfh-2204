import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import {
  AppState,
  VehicleType,
  GoodsType,
  TempZone,
  LayoutPoint,
  Probe,
  ProbeBinding,
  VehicleInfo,
  HandoverRecord,
  BindingError
} from '@/types';
import { validateBindings } from '@/utils/validator';

type AppAction =
  | { type: 'SET_VEHICLE'; payload: VehicleType | null }
  | { type: 'SET_GOODS'; payload: GoodsType | null }
  | { type: 'SET_TEMP_ZONE'; payload: TempZone | null }
  | { type: 'SET_LAYOUT_POINTS'; payload: LayoutPoint[] }
  | { type: 'TOGGLE_POINT'; payload: string }
  | { type: 'SET_POINT_PHOTO'; payload: { pointId: string; photoUrl: string } }
  | { type: 'SET_POINT_VERIFIED'; payload: { pointId: string; verified: boolean } }
  | { type: 'ADD_PROBE'; payload: Probe }
  | { type: 'REMOVE_PROBE'; payload: string }
  | { type: 'ADD_BINDING'; payload: ProbeBinding }
  | { type: 'REMOVE_BINDING'; payload: { probeId: string; pointId: string } }
  | { type: 'SET_VEHICLE_INFO'; payload: Partial<VehicleInfo> }
  | { type: 'SET_CURRENT_RECORD'; payload: HandoverRecord | null }
  | { type: 'VALIDATE_BINDINGS' }
  | { type: 'CLEAR_ERRORS' }
  | { type: 'RESET_STATE' };

const initialState: AppState = {
  currentVehicle: null,
  currentGoods: null,
  currentTempZone: null,
  layoutPoints: [],
  probes: [],
  bindings: [],
  vehicleInfo: {
    plateNumber: '',
    driverName: '',
    route: '',
    sealNumber: ''
  },
  currentRecord: null,
  bindingErrors: []
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_VEHICLE':
      return { ...state, currentVehicle: action.payload };

    case 'SET_GOODS':
      return { ...state, currentGoods: action.payload };

    case 'SET_TEMP_ZONE':
      return { ...state, currentTempZone: action.payload };

    case 'SET_LAYOUT_POINTS':
      return { ...state, layoutPoints: action.payload };

    case 'TOGGLE_POINT': {
      const points = state.layoutPoints.map(p =>
        p.id === action.payload ? { ...p, selected: !p.selected } : p
      );
      return { ...state, layoutPoints: points };
    }

    case 'SET_POINT_PHOTO': {
      const points = state.layoutPoints.map(p =>
        p.id === action.payload.pointId ? { ...p, photoUrl: action.payload.photoUrl } : p
      );
      return { ...state, layoutPoints: points };
    }

    case 'SET_POINT_VERIFIED': {
      const points = state.layoutPoints.map(p =>
        p.id === action.payload.pointId ? { ...p, verified: action.payload.verified } : p
      );
      return { ...state, layoutPoints: points };
    }

    case 'ADD_PROBE': {
      const exists = state.probes.some(p => p.id === action.payload.id);
      if (exists) return state;
      return { ...state, probes: [...state.probes, action.payload] };
    }

    case 'REMOVE_PROBE': {
      const probes = state.probes.filter(p => p.id !== action.payload);
      const bindings = state.bindings.filter(b => b.probeId !== action.payload);
      const points = state.layoutPoints.map(p =>
        p.probeId === action.payload ? { ...p, probeId: undefined, verified: false } : p
      );
      return { ...state, probes, bindings, layoutPoints: points };
    }

    case 'ADD_BINDING': {
      const existingBinding = state.bindings.find(
        b => b.probeId === action.payload.probeId || b.pointId === action.payload.pointId
      );

      let newBindings = [...state.bindings];
      let newPoints = [...state.layoutPoints];
      let newProbes = [...state.probes];

      if (existingBinding) {
        newBindings = newBindings.filter(
          b => b.probeId !== action.payload.probeId && b.pointId !== action.payload.pointId
        );
        newPoints = newPoints.map(p => {
          if (p.id === existingBinding.pointId) {
            return { ...p, probeId: undefined, verified: false };
          }
          return p;
        });
        newProbes = newProbes.map(p => {
          if (p.id === existingBinding.probeId) {
            return { ...p, boundPointId: undefined };
          }
          return p;
        });
      }

      newBindings.push(action.payload);
      newPoints = newPoints.map(p =>
        p.id === action.payload.pointId ? { ...p, probeId: action.payload.probeId, verified: true } : p
      );
      newProbes = newProbes.map(p =>
        p.id === action.payload.probeId ? { ...p, boundPointId: action.payload.pointId } : p
      );

      return { ...state, bindings: newBindings, layoutPoints: newPoints, probes: newProbes };
    }

    case 'REMOVE_BINDING': {
      const bindings = state.bindings.filter(
        b => !(b.probeId === action.payload.probeId && b.pointId === action.payload.pointId)
      );
      const points = state.layoutPoints.map(p =>
        p.id === action.payload.pointId ? { ...p, probeId: undefined, verified: false } : p
      );
      const probes = state.probes.map(p =>
        p.id === action.payload.probeId ? { ...p, boundPointId: undefined } : p
      );
      return { ...state, bindings, layoutPoints: points, probes };
    }

    case 'SET_VEHICLE_INFO':
      return { ...state, vehicleInfo: { ...state.vehicleInfo, ...action.payload } };

    case 'SET_CURRENT_RECORD':
      return { ...state, currentRecord: action.payload };

    case 'VALIDATE_BINDINGS': {
      const result = validateBindings(
        state.layoutPoints,
        state.probes,
        state.bindings,
        state.currentGoods
      );
      return { ...state, bindingErrors: result.errors };
    }

    case 'CLEAR_ERRORS':
      return { ...state, bindingErrors: [] };

    case 'RESET_STATE':
      return {
        ...initialState,
        vehicleInfo: {
          plateNumber: '',
          driverName: '',
          route: '',
          sealNumber: ''
        }
      };

    default:
      return state;
  }
};

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
