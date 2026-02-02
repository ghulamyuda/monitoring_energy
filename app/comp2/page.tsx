'use client';

import DashboardLayout from '../components/DashboardLayout';

const comp1Data = {
  voltageData: [
    [220, 221, 219],
    [221, 220, 218],
    [219, 222, 220],
    [220, 221, 219],
    [222, 220, 221],
    [220, 219, 218],
    [221, 220, 219],
  ],
  currentData: [
    [150, 148, 152],
    [152, 149, 151],
    [148, 147, 153],
    [151, 150, 149],
    [149, 148, 152],
    [150, 151, 150],
    [152, 149, 151],
  ],
  powerData: [98, 99, 97, 100, 96, 98, 99],
  energyData: [1250, 1252, 1254, 1257, 1260, 1263, 1265],
  panelsData: {
    comp1: {
      id: 'COMP-001',
      name: 'COMPRESSOR PANEL 1',
      location: 'Compressor Room A',
      status: 'RUNNING',
      efficiency: '92.5%',
      parameters: [
        { label: 'VOLTAGE L1-N', value: '220.5', unit: 'V', status: 'normal' as const, min: '215', max: '230', icon: '⚡' },
        { label: 'VOLTAGE L2-N', value: '221.2', unit: 'V', status: 'normal' as const, min: '215', max: '230', icon: '⚡' },
        { label: 'VOLTAGE L3-N', value: '219.8', unit: 'V', status: 'normal' as const, min: '215', max: '230', icon: '⚡' },
        { label: 'CURRENT L1', value: '150.3', unit: 'A', status: 'normal' as const, min: '0', max: '200', icon: '🔌' },
        { label: 'CURRENT L2', value: '148.7', unit: 'A', status: 'normal' as const, min: '0', max: '200', icon: '🔌' },
        { label: 'CURRENT L3', value: '152.1', unit: 'A', status: 'warning' as const, min: '0', max: '200', icon: '🔌' },
        { label: 'ACTIVE POWER', value: '98.5', unit: 'kW', status: 'normal' as const, min: '0', max: '120', icon: '📊' },
        { label: 'APPARENT POWER', value: '105.3', unit: 'kVA', status: 'normal' as const, min: '0', max: '130', icon: '🔋' },
        { label: 'POWER FACTOR', value: '0.93', unit: '', status: 'good' as const, min: '0.85', max: '1', icon: '📈' },
        { label: 'ACTIVE ENERGY', value: '1250.3', unit: 'kWh', status: 'normal' as const, min: '0', max: '2000', icon: '⏱️' },
        { label: 'FREQUENCY', value: '49.98', unit: 'Hz', status: 'normal' as const, min: '49.5', max: '50.5', icon: '📉' },
        { label: 'ALARM STATUS', value: 'NORMAL', unit: '', status: 'good' as const, min: '', max: '', icon: '✅' },
      ],
    },
    comp2: {
      id: 'COMP-002',
      name: 'COMPRESSOR PANEL 2',
      location: 'Compressor Room B',
      status: 'RUNNING',
      efficiency: '88.7%',
      parameters: [
        { label: 'VOLTAGE L1-N', value: '219.8', unit: 'V', status: 'normal' as const, min: '215', max: '230', icon: '⚡' },
        { label: 'VOLTAGE L2-N', value: '220.5', unit: 'V', status: 'normal' as const, min: '215', max: '230', icon: '⚡' },
        { label: 'VOLTAGE L3-N', value: '218.9', unit: 'V', status: 'normal' as const, min: '215', max: '230', icon: '⚡' },
        { label: 'CURRENT L1', value: '120.5', unit: 'A', status: 'normal' as const, min: '0', max: '200', icon: '🔌' },
        { label: 'CURRENT L2', value: '118.7', unit: 'A', status: 'normal' as const, min: '0', max: '200', icon: '🔌' },
        { label: 'CURRENT L3', value: '122.3', unit: 'A', status: 'normal' as const, min: '0', max: '200', icon: '🔌' },
        { label: 'ACTIVE POWER', value: '78.2', unit: 'kW', status: 'normal' as const, min: '0', max: '120', icon: '📊' },
        { label: 'APPARENT POWER', value: '85.6', unit: 'kVA', status: 'normal' as const, min: '0', max: '130', icon: '🔋' },
        { label: 'POWER FACTOR', value: '0.91', unit: '', status: 'good' as const, min: '0.85', max: '1', icon: '📈' },
        { label: 'ACTIVE ENERGY', value: '980.5', unit: 'kWh', status: 'normal' as const, min: '0', max: '2000', icon: '⏱️' },
        { label: 'FREQUENCY', value: '49.97', unit: 'Hz', status: 'normal' as const, min: '49.5', max: '50.5', icon: '📉' },
        { label: 'ALARM STATUS', value: 'NORMAL', unit: '', status: 'good' as const, min: '', max: '', icon: '✅' },
      ],
    },
    chiller: {
      id: 'CHIL-001',
      name: 'CHILLER PANEL',
      location: 'Chiller Plant Room',
      status: 'RUNNING',
      efficiency: '90.1%',
      parameters: [
        { label: 'VOLTAGE L1-N', value: '221.8', unit: 'V', status: 'normal' as const, min: '215', max: '230', icon: '⚡' },
        { label: 'VOLTAGE L2-N', value: '222.1', unit: 'V', status: 'normal' as const, min: '215', max: '230', icon: '⚡' },
        { label: 'VOLTAGE L3-N', value: '220.3', unit: 'V', status: 'normal' as const, min: '215', max: '230', icon: '⚡' },
        { label: 'CURRENT L1', value: '85.2', unit: 'A', status: 'normal' as const, min: '0', max: '100', icon: '🔌' },
        { label: 'CURRENT L2', value: '83.7', unit: 'A', status: 'normal' as const, min: '0', max: '100', icon: '🔌' },
        { label: 'CURRENT L3', value: '86.5', unit: 'A', status: 'warning' as const, min: '0', max: '100', icon: '🔌' },
        { label: 'ACTIVE POWER', value: '56.3', unit: 'kW', status: 'normal' as const, min: '0', max: '70', icon: '📊' },
        { label: 'APPARENT POWER', value: '60.8', unit: 'kVA', status: 'normal' as const, min: '0', max: '75', icon: '🔋' },
        { label: 'POWER FACTOR', value: '0.92', unit: '', status: 'good' as const, min: '0.85', max: '1', icon: '📈' },
        { label: 'ACTIVE ENERGY', value: '1850.7', unit: 'kWh', status: 'normal' as const, min: '0', max: '3000', icon: '⏱️' },
        { label: 'FREQUENCY', value: '50.01', unit: 'Hz', status: 'normal' as const, min: '49.5', max: '50.5', icon: '📉' },
        { label: 'ALARM STATUS', value: 'OVERLOAD WARNING', unit: '', status: 'warning' as const, min: '', max: '', icon: '⚠️' },
      ],
    }
  }
};

export default function Comp1Dashboard() {
  return (
    <DashboardLayout
      panelType="comp1"
      initialVoltageData={comp1Data.voltageData}
      initialCurrentData={comp1Data.currentData}
      initialPowerData={comp1Data.powerData}
      initialEnergyData={comp1Data.energyData}
      initialPanelsData={comp1Data.panelsData}
    />
  );
}