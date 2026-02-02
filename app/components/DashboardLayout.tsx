'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Chart from 'chart.js/auto';
import Link from 'next/link';
import ExportReportsSimple from './ExportReportsSimple'; // Jika berada di folder yang sama

type PanelType = 'comp1' | 'comp2' | 'chiller';
type ParameterStatus = 'normal' | 'good' | 'warning' | 'danger';

interface Parameter {
  label: string;
  value: string;
  unit: string;
  status: ParameterStatus;
  min: string;
  max: string;
  icon: string;
}

interface PanelData {
  id: string;
  name: string;
  location: string;
  status: string;
  efficiency: string;
  parameters: Parameter[];
}

interface DashboardLayoutProps {
  panelType: PanelType;
  initialVoltageData: number[][];
  initialCurrentData: number[][];
  initialPowerData: number[];
  initialEnergyData: number[];
  initialPanelsData: Record<PanelType, PanelData>;
}

// Komponen Circular Gauge
const CircularGauge = ({ 
  value, 
  min, 
  max, 
  unit, 
  label,
  status 
}: { 
  value: number; 
  min: number; 
  max: number; 
  unit: string; 
  label: string;
  status: ParameterStatus;
}) => {
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  
  const getColor = () => {
    switch(status) {
      case 'good': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'danger': return '#ef4444';
      default: return '#3b82f6';
    }
  };

  const getRingColor = () => {
    if (percentage < 60) return '#10b981';
    if (percentage < 80) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="flex flex-col items-center p-4">
      <div className="relative w-28 h-28 mb-3">
        <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
        <div 
          className="absolute inset-0 rounded-full border-8 border-transparent"
          style={{
            borderTopColor: getRingColor(),
            borderRightColor: getRingColor(),
            transform: `rotate(${percentage * 3.6}deg)`,
            transition: 'transform 0.5s ease'
          }}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-xl font-bold" style={{ color: getColor() }}>
              {value.toFixed(1)}
            </div>
            <div className="text-xs text-gray-600">{unit}</div>
          </div>
        </div>
      </div>
      <div className="text-center">
        <div className="font-medium text-gray-800 text-sm mb-1">{label}</div>
        <div className={`text-xs px-2 py-1 rounded-full ${
          status === 'normal' ? 'bg-blue-100 text-blue-800' :
          status === 'good' ? 'bg-green-100 text-green-800' :
          status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {status.toUpperCase()}
        </div>
      </div>
    </div>
  );
};

// Komponen Progress Bar Gauge
const ProgressGauge = ({ 
  value, 
  min, 
  max, 
  unit, 
  label,
  status 
}: { 
  value: number; 
  min: number; 
  max: number; 
  unit: string; 
  label: string;
  status: ParameterStatus;
}) => {
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  
  const getColor = () => {
    switch(status) {
      case 'good': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'danger': return '#ef4444';
      default: return '#3b82f6';
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <div className="text-sm font-medium text-gray-700">{label}</div>
        <div className="text-sm font-bold" style={{ color: getColor() }}>
          {value.toFixed(1)} {unit}
        </div>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full rounded-full transition-all duration-500"
          style={{ 
            width: `${percentage}%`,
            backgroundColor: getColor()
          }}
        ></div>
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
};

export default function DashboardLayout({
  panelType,
  initialVoltageData,
  initialCurrentData,
  initialPowerData,
  initialEnergyData,
  initialPanelsData
}: DashboardLayoutProps) {
  const [activePanel, setActivePanel] = useState<PanelType>(panelType);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [refreshCounter, setRefreshCounter] = useState<number>(0);

  // Chart references
  const voltageChartRef = useRef<HTMLCanvasElement>(null);
  const currentChartRef = useRef<HTMLCanvasElement>(null);
  const powerChartRef = useRef<HTMLCanvasElement>(null);
  const energyChartRef = useRef<HTMLCanvasElement>(null);
  const voltageChartInstance = useRef<Chart | null>(null);
  const currentChartInstance = useRef<Chart | null>(null);
  const powerChartInstance = useRef<Chart | null>(null);
  const energyChartInstance = useRef<Chart | null>(null);

  // Chart data state
  const [voltageData, setVoltageData] = useState<number[][]>(initialVoltageData);
  const [currentData, setCurrentData] = useState<number[][]>(initialCurrentData);
  const [powerData, setPowerData] = useState<number[]>(initialPowerData);
  const [energyData, setEnergyData] = useState<number[]>(initialEnergyData);
  const [timeLabels, setTimeLabels] = useState<string[]>(['10:00', '10:05', '10:10', '10:15', '10:20', '10:25', '10:30']);
  const [panelsData, setPanelsData] = useState<Record<PanelType, PanelData>>(initialPanelsData);

  const activeData = panelsData[activePanel];

  // Fungsi untuk update data secara real-time
  const updateRealTimeData = useCallback(() => {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    
    // Update time labels
    const newTimeLabels = [...timeLabels.slice(1), timeLabel];
    setTimeLabels(newTimeLabels);

    // Update parameters dengan variasi kecil
    setPanelsData(prev => {
      const newData = { ...prev };
      
      Object.keys(newData).forEach((panelKey) => {
        const panel = panelKey as PanelType;
        newData[panel] = {
          ...newData[panel],
          parameters: newData[panel].parameters.map(param => {
            let newValue = parseFloat(param.value);
            let randomVariation = 0;
            
            // Tambahkan variasi kecil berdasarkan parameter
            if (param.label.includes('VOLTAGE')) {
              randomVariation = (Math.random() - 0.5) * 2;
            } else if (param.label.includes('CURRENT')) {
              randomVariation = (Math.random() - 0.5) * 4;
            } else if (param.label.includes('POWER') && !param.label.includes('FACTOR')) {
              randomVariation = (Math.random() - 0.5) * 3;
            } else if (param.label === 'FREQUENCY') {
              randomVariation = (Math.random() - 0.5) * 0.06;
            } else if (param.label === 'POWER FACTOR') {
              randomVariation = (Math.random() - 0.5) * 0.04;
            } else if (param.label === 'ACTIVE ENERGY') {
              randomVariation = Math.random() * 0.5;
            }
            
            // Validasi min dan max
            const minVal = parseFloat(param.min) || 0;
            const maxVal = parseFloat(param.max) || Infinity;
            newValue = Math.max(minVal, Math.min(maxVal, newValue + randomVariation));
            
            // Update status
            let status: ParameterStatus = 'normal';
            if (param.label.includes('CURRENT') && newValue > maxVal * 0.9) status = 'warning';
            if (param.label === 'POWER FACTOR' && newValue < 0.9) status = 'warning';
            if (param.label === 'FREQUENCY' && (newValue < 49.7 || newValue > 50.3)) status = 'warning';
            if (param.label === 'ALARM STATUS') {
              status = Math.random() > 0.9 ? 'warning' : 'good';
            }
            
            return {
              ...param,
              value: newValue.toFixed(param.label === 'POWER FACTOR' ? 2 : 1),
              status
            };
          })
        };
      });
      
      return newData;
    });
    
    // Update chart data
    setVoltageData(prev => {
      const newData = [...prev.slice(1), [
        (panelType === 'comp1' ? 220 : panelType === 'comp2' ? 219 : 221) + (Math.random() - 0.5) * 4,
        (panelType === 'comp1' ? 221 : panelType === 'comp2' ? 220 : 222) + (Math.random() - 0.5) * 4,
        (panelType === 'comp1' ? 219 : panelType === 'comp2' ? 218 : 220) + (Math.random() - 0.5) * 4
      ]];
      return newData;
    });
    
    setCurrentData(prev => {
      const newData = [...prev.slice(1), [
        (panelType === 'comp1' ? 150 : panelType === 'comp2' ? 120 : 85) + (Math.random() - 0.5) * 6,
        (panelType === 'comp1' ? 148 : panelType === 'comp2' ? 118 : 83) + (Math.random() - 0.5) * 6,
        (panelType === 'comp1' ? 152 : panelType === 'comp2' ? 122 : 86) + (Math.random() - 0.5) * 6
      ]];
      return newData;
    });
    
    setPowerData(prev => {
      const newData = [...prev.slice(1), 
        (panelType === 'comp1' ? 98 : panelType === 'comp2' ? 78 : 56) + (Math.random() - 0.5) * 4
      ];
      return newData;
    });
    
    setEnergyData(prev => {
      const newData = [...prev.slice(1), prev[prev.length - 1] + Math.random() * 0.5];
      return newData;
    });
    
    setRefreshCounter(prev => prev + 1);
  }, [panelType, timeLabels]);

  // Initialize charts
  useEffect(() => {
    const initCharts = () => {
      // Destroy existing charts
      [voltageChartInstance, currentChartInstance, powerChartInstance, energyChartInstance].forEach(instance => {
        if (instance.current) instance.current.destroy();
      });

      // Create Voltage Chart
      if (voltageChartRef.current) {
        voltageChartInstance.current = new Chart(voltageChartRef.current, {
          type: 'line',
          data: {
            labels: timeLabels,
            datasets: [
              {
                label: 'L1',
                data: voltageData.map(v => v[0]),
                borderColor: '#1E3A8A',
                backgroundColor: 'rgba(30, 58, 138, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
              },
              {
                label: 'L2',
                data: voltageData.map(v => v[1]),
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
              },
              {
                label: 'L3',
                data: voltageData.map(v => v[2]),
                borderColor: '#0EA5E9',
                backgroundColor: 'rgba(14, 165, 233, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { 
                position: 'top', 
                labels: { 
                  color: '#374151',
                  font: { size: 12 }
                } 
              }
            },
            scales: {
              y: {
                beginAtZero: false,
                min: 210,
                max: 230,
                title: { 
                  display: true, 
                  text: 'Voltage (V)', 
                  color: '#374151',
                  font: { size: 12 }
                },
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { color: '#6B7280' }
              },
              x: {
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { color: '#6B7280' }
              }
            }
          }
        });
      }

      // Create Current Chart
      if (currentChartRef.current) {
        currentChartInstance.current = new Chart(currentChartRef.current, {
          type: 'line',
          data: {
            labels: timeLabels,
            datasets: [
              {
                label: 'L1',
                data: currentData.map(v => v[0]),
                borderColor: '#1E3A8A',
                backgroundColor: 'rgba(30, 58, 138, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
              },
              {
                label: 'L2',
                data: currentData.map(v => v[1]),
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
              },
              {
                label: 'L3',
                data: currentData.map(v => v[2]),
                borderColor: '#0EA5E9',
                backgroundColor: 'rgba(14, 165, 233, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { 
                position: 'top', 
                labels: { 
                  color: '#374151',
                  font: { size: 12 }
                } 
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                max: activePanel === 'chiller' ? 100 : 200,
                title: { 
                  display: true, 
                  text: 'Current (A)', 
                  color: '#374151',
                  font: { size: 12 }
                },
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { color: '#6B7280' }
              },
              x: {
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { color: '#6B7280' }
              }
            }
          }
        });
      }

      // Create Power Chart
      if (powerChartRef.current) {
        powerChartInstance.current = new Chart(powerChartRef.current, {
          type: 'line',
          data: {
            labels: timeLabels,
            datasets: [
              {
                label: 'Active Power',
                data: powerData,
                borderColor: '#1E3A8A',
                backgroundColor: 'rgba(30, 58, 138, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { 
                position: 'top', 
                labels: { 
                  color: '#374151',
                  font: { size: 12 }
                } 
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                max: activePanel === 'chiller' ? 70 : 120,
                title: { 
                  display: true, 
                  text: 'Power (kW)', 
                  color: '#374151',
                  font: { size: 12 }
                },
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { color: '#6B7280' }
              },
              x: {
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { color: '#6B7280' }
              }
            }
          }
        });
      }

      // Create Energy Chart
      if (energyChartRef.current) {
        energyChartInstance.current = new Chart(energyChartRef.current, {
          type: 'line',
          data: {
            labels: timeLabels,
            datasets: [
              {
                label: 'Energy Consumption',
                data: energyData,
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2,
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { 
                position: 'top', 
                labels: { 
                  color: '#374151',
                  font: { size: 12 }
                } 
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                title: { 
                  display: true, 
                  text: 'Energy (kWh)', 
                  color: '#374151',
                  font: { size: 12 }
                },
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { color: '#6B7280' }
              },
              x: {
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { color: '#6B7280' }
              }
            }
          }
        });
      }
    };

    initCharts();

    return () => {
      [voltageChartInstance, currentChartInstance, powerChartInstance, energyChartInstance].forEach(instance => {
        if (instance.current) instance.current.destroy();
      });
    };
  }, [activePanel]);

  // Update chart data
  useEffect(() => {
    if (voltageChartInstance.current) {
      voltageChartInstance.current.data.labels = timeLabels;
      voltageChartInstance.current.data.datasets[0].data = voltageData.map(v => v[0]);
      voltageChartInstance.current.data.datasets[1].data = voltageData.map(v => v[1]);
      voltageChartInstance.current.data.datasets[2].data = voltageData.map(v => v[2]);
      voltageChartInstance.current.update('none');
    }

    if (currentChartInstance.current) {
      currentChartInstance.current.data.labels = timeLabels;
      currentChartInstance.current.data.datasets[0].data = currentData.map(v => v[0]);
      currentChartInstance.current.data.datasets[1].data = currentData.map(v => v[1]);
      currentChartInstance.current.data.datasets[2].data = currentData.map(v => v[2]);
      currentChartInstance.current.update('none');
    }

    if (powerChartInstance.current) {
      powerChartInstance.current.data.labels = timeLabels;
      powerChartInstance.current.data.datasets[0].data = powerData;
      powerChartInstance.current.update('none');
    }

    if (energyChartInstance.current) {
      energyChartInstance.current.data.labels = timeLabels;
      energyChartInstance.current.data.datasets[0].data = energyData;
      energyChartInstance.current.update('none');
    }
  }, [voltageData, currentData, powerData, energyData, timeLabels]);

  // Update waktu real-time
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
      setDate(now.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }));
    };
    
    updateDateTime();
    const timeInterval = setInterval(updateDateTime, 1000);
    return () => clearInterval(timeInterval);
  }, []);

  // Auto-refresh data setiap 5 detik
  useEffect(() => {
    if (!autoRefresh) return;
    
    const dataInterval = setInterval(updateRealTimeData, 5000);
    return () => clearInterval(dataInterval);
  }, [autoRefresh, updateRealTimeData]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Sesuai PT DIC Astra */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                <div className="text-white font-bold text-sm">
                  <div>DIC</div>
                  <div className="text-xs">ASTRA</div>
                </div>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">PT DIC ASTRA CHEMICALS</h1>
                <p className="text-xs text-gray-600">Energy Monitoring Dashboard</p>
              </div>
            </div>

            {/* Time & Status */}
            <div className="text-right">
              <div className="text-sm text-gray-600">{date}</div>
              <div className="text-xl font-mono font-bold text-blue-600">{currentTime}</div>
              <div className="text-xs text-gray-500">
                Auto: {autoRefresh ? 'ON' : 'OFF'} • Refresh: {refreshCounter}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Link href="/" className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700">
            ← Back to Home
          </Link>
          {(['comp1', 'comp2', 'chiller'] as PanelType[]).map((panel) => (
            <Link 
              key={panel}
              href={`/${panel}`}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activePanel === panel 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {panel === 'comp1' ? 'Compressor 1' : panel === 'comp2' ? 'Compressor 2' : 'Chiller'}
            </Link>
          ))}
          
          {/* Auto Refresh Toggle */}
          <div className="ml-auto flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Auto Refresh:</span>
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`w-12 h-6 rounded-full relative transition-all ${autoRefresh ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${autoRefresh ? 'left-7' : 'left-0.5'}`}></div>
              </button>
            </div>
            <button
              onClick={updateRealTimeData}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm"
            >
              Manual Refresh
            </button>
          </div>
        </div>

        {/* Panel Header */}
        <div className="bg-white rounded-xl p-6 mb-6 border border-gray-200 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{activeData.name}</h1>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-gray-600">{activeData.id}</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-600">{activeData.location}</span>
                <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm">
                  {activeData.status}
                </span>
              </div>
            </div>
            <div className="mt-2 md:mt-0">
              <div className="text-xl font-bold text-blue-600">Efficiency: {activeData.efficiency}</div>
            </div>
          </div>
        </div>

        {/* GAUGE METERS SECTION */}
        <div className="mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">REAL-TIME PARAMETER GAUGES</h2>
            
            {/* Voltage Parameters */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">VOLTAGE PARAMETERS</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {activeData.parameters
                  .filter(p => p.label.includes('VOLTAGE') && !p.label.includes('ALARM'))
                  .map((param, index) => (
                    <div key={index} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <CircularGauge
                        value={parseFloat(param.value)}
                        min={parseFloat(param.min)}
                        max={parseFloat(param.max)}
                        unit={param.unit}
                        label={param.label}
                        status={param.status}
                      />
                    </div>
                  ))}
              </div>
            </div>

            {/* Current Parameters */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">CURRENT PARAMETERS</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {activeData.parameters
                  .filter(p => p.label.includes('CURRENT'))
                  .map((param, index) => (
                    <div key={index} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <CircularGauge
                        value={parseFloat(param.value)}
                        min={parseFloat(param.min)}
                        max={parseFloat(param.max)}
                        unit={param.unit}
                        label={param.label}
                        status={param.status}
                      />
                    </div>
                  ))}
              </div>
            </div>

            {/* Power & Energy Parameters */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">POWER & ENERGY</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {activeData.parameters
                  .filter(p => 
                    (p.label.includes('POWER') || p.label.includes('ENERGY')) && 
                    !p.label.includes('FACTOR')
                  )
                  .map((param, index) => (
                    <div key={index} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <div className="mb-4">
                        <div className="text-center mb-2">
                          <div className="text-lg font-bold text-gray-800">{param.label}</div>
                          <div className="text-sm text-gray-600">Range: {param.min}-{param.max}{param.unit}</div>
                        </div>
                        <ProgressGauge
                          value={parseFloat(param.value)}
                          min={parseFloat(param.min)}
                          max={parseFloat(param.max)}
                          unit={param.unit}
                          label="Usage Level"
                          status={param.status}
                        />
                      </div>
                      <div className="text-center">
                        <span className="text-2xl font-bold text-blue-600">{param.value}</span>
                        <span className="text-gray-600 ml-1">{param.unit}</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Other Parameters */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">OTHER PARAMETERS</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {activeData.parameters
                  .filter(p => 
                    !p.label.includes('VOLTAGE') && 
                    !p.label.includes('CURRENT') && 
                    !p.label.includes('POWER') && 
                    !p.label.includes('ENERGY')
                  )
                  .map((param, index) => (
                    <div key={index} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                      <div className="flex items-center mb-3">
                        <span className="text-2xl mr-3">{param.icon}</span>
                        <div>
                          <h4 className="font-bold text-gray-800">{param.label}</h4>
                        </div>
                      </div>
                      
                      <div className="text-center mb-4">
                        <span className="text-3xl font-bold text-blue-600">{param.value}</span>
                        <span className="text-gray-600 ml-2">{param.unit}</span>
                      </div>
                      
                      <ProgressGauge
                        value={parseFloat(param.value)}
                        min={parseFloat(param.min) || 0}
                        max={parseFloat(param.max) || 100}
                        unit={param.unit}
                        label="Status Level"
                        status={param.status}
                      />
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* CHARTS SECTION */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">TREND ANALYSIS CHARTS</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Voltage Chart */}
            <div className="p-4 rounded-xl border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">VOLTAGE 3-PHASE (V)</h3>
                <span className="text-sm text-gray-600">Live Data</span>
              </div>
              <div className="h-64">
                <canvas ref={voltageChartRef} />
              </div>
            </div>

            {/* Current Chart */}
            <div className="p-4 rounded-xl border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">CURRENT 3-PHASE (A)</h3>
                <span className="text-sm text-gray-600">Live Data</span>
              </div>
              <div className="h-64">
                <canvas ref={currentChartRef} />
              </div>
            </div>

            {/* Active Power Chart */}
            <div className="p-4 rounded-xl border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">ACTIVE POWER (kW)</h3>
                <span className="text-sm text-gray-600">Live Data</span>
              </div>
              <div className="h-64">
                <canvas ref={powerChartRef} />
              </div>
            </div>

            {/* Energy Consumption Chart */}
            <div className="p-4 rounded-xl border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">ENERGY CONSUMPTION (kWh)</h3>
                <span className="text-sm text-gray-600">Cumulative</span>
              </div>
              <div className="h-64">
                <canvas ref={energyChartRef} />
              </div>
            </div>
          </div>
        </div>

        {/* Export Reports Section */}
        <div className="mb-8" id="dashboard-content">
          {ExportReportsSimple ? (
            <ExportReportsSimple
              panelName={activeData.name}
              panelId={activeData.id}
              parameters={activeData.parameters.map(p => ({
                label: p.label,
                value: p.value,
                unit: p.unit,
                status: p.status,
                min: p.min,
                max: p.max
              }))}
              voltageData={voltageData}
              currentData={currentData}
              powerData={powerData}
              energyData={energyData}
              timeLabels={timeLabels}
              efficiency={activeData.efficiency}
              location={activeData.location}
            />
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800">ExportReportsSimple component is not available</p>
              <p className="text-yellow-600 text-sm mt-1">
                Create the component at <code>./ExportReportsSimple.tsx</code> or adjust the import path
              </p>
            </div>
          )}
        </div>

        {/* Panel Comparison */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6">PANEL COMPARISON</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(['comp1', 'comp2', 'chiller'] as PanelType[]).map((panel) => (
              <Link href={`/${panel}`} key={panel}>
                <div className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                  activePanel === panel 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}>
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h4 className="font-bold text-gray-900">{panelsData[panel].name}</h4>
                      <p className="text-sm text-gray-600">{panelsData[panel].id}</p>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${
                      panelsData[panel].status === 'RUNNING' ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-gray-100 p-2 rounded">
                      <div className="text-xs text-gray-600">Efficiency</div>
                      <div className="font-bold text-gray-900">{panelsData[panel].efficiency}</div>
                    </div>
                    <div className="bg-gray-100 p-2 rounded">
                      <div className="text-xs text-gray-600">Status</div>
                      <div className={`font-bold ${
                        panelsData[panel].status === 'RUNNING' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {panelsData[panel].status}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    Power: {panelsData[panel].parameters.find(p => p.label === 'ACTIVE POWER')?.value} kW
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-6 mt-8 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-blue-600 font-bold mb-2 md:mb-0">
              PT DIC ASTRA CHEMICALS • Energy Monitoring System v3.0
            </div>
            <div className="text-sm text-gray-600">
              Last Updated: {currentTime} • Refresh Count: {refreshCounter}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}