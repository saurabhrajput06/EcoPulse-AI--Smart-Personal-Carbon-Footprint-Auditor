import { Car, Bike, Bus, Train, Zap, Flame } from 'lucide-react';

export const EMISSION_FACTORS = {
  ELECTRICITY_PER_KWH: 0.82,
  LPG_PER_CYLINDER: 42.5,
  PNG_PER_SCM: 2.0,
  COMMUTE_PER_KM: {
    car: 0.2,
    bike: 0.1,
    bus: 0.05,
    metro: 0.03
  }
};

export const COMMUTE_OPTIONS = [
  {
    id: 'car',
    label: 'Car (Petrol/Diesel)',
    icon: Car,
    desc: 'Personal four-wheeler',
    factorLabel: '0.20 kg/km'
  },
  {
    id: 'bike',
    label: 'Motorcycle / Scooter',
    icon: Bike,
    desc: 'Two-wheeler commute',
    factorLabel: '0.10 kg/km'
  },
  {
    id: 'bus',
    label: 'Public Bus',
    icon: Bus,
    desc: 'Shared road transit',
    factorLabel: '0.05 kg/km'
  },
  {
    id: 'metro',
    label: 'Metro / Electric Train',
    icon: Train,
    desc: 'Electrified rail transit',
    factorLabel: '0.03 kg/km'
  }
];

export const CONTRIBUTOR_META = {
  Electricity: {
    label: 'Electricity & Home',
    color: '#E76F51',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    icon: Zap
  },
  Commute: {
    label: 'Commute & Travel',
    color: '#15803D',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: Car
  },
  LPG: {
    label: 'Cooking Gas (LPG)',
    color: '#52B788',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    icon: Flame
  },
  'Cooking Fuel': {
    label: 'Cooking Fuel (LPG / PNG)',
    color: '#52B788',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    icon: Flame
  }
};

export const INDIA_BENCHMARKS = [
  {
    metric: '0.82 kg CO2 / kWh',
    title: 'CEA Indian Grid Factor',
    detail: 'Scope 2 household electricity emission benchmark'
  },
  {
    metric: '42.5 kg CO2 / Cylinder',
    title: '14.2 kg Domestic LPG',
    detail: 'Scope 1 direct household cooking gas combustion'
  },
  {
    metric: '85% Lower / km',
    title: 'Metro (0.03) vs Car (0.20)',
    detail: 'Per-km emission savings on urban daily commutes'
  }
];
