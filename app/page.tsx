// app/page.tsx - VERSI DENGAN WARNA STANDARD
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Zap, 
  Thermometer,
  Activity,
  AlertCircle,
  BarChart3,
  Shield,
  Factory,
  CheckCircle,
  Clock,
  Battery,
  Target,
  ChevronRight,
  Menu,
  X,
  Home,
  Building,
  Users,
  Award,
  Cpu
} from 'lucide-react';

export default function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
      }));
    };
    
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const panels = [
    {
      id: 'comp1',
      title: 'COMPRESSOR PANEL 1',
      location: 'Compressor Room A',
      status: 'OPERATIONAL',
      icon: <Zap className="w-6 h-6" />,
      color: 'blue',
      metrics: {
        power: '98.5 kW',
        efficiency: '92.5%',
        voltage: '220.5 V',
        current: '150.3 A'
      },
      alerts: 0
    },
    {
      id: 'comp2',
      title: 'COMPRESSOR PANEL 2',
      location: 'Compressor Room B',
      status: 'OPERATIONAL',
      icon: <Zap className="w-6 h-6" />,
      color: 'emerald',
      metrics: {
        power: '78.2 kW',
        efficiency: '88.7%',
        voltage: '219.8 V',
        current: '120.5 A'
      },
      alerts: 1
    },
    {
      id: 'chiller',
      title: 'CHILLER PANEL',
      location: 'Chiller Plant Room',
      status: 'OPERATIONAL',
      icon: <Thermometer className="w-6 h-6" />,
      color: 'cyan',
      metrics: {
        power: '56.3 kW',
        efficiency: '90.1%',
        voltage: '221.8 V',
        current: '85.2 A'
      },
      alerts: 2
    }
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string, text: string, border: string, light: string }> = {
      blue: {
        bg: 'bg-blue-600',
        text: 'text-blue-600',
        border: 'border-blue-200',
        light: 'bg-blue-50'
      },
      emerald: {
        bg: 'bg-emerald-600',
        text: 'text-emerald-600',
        border: 'border-emerald-200',
        light: 'bg-emerald-50'
      },
      cyan: {
        bg: 'bg-cyan-600',
        text: 'text-cyan-600',
        border: 'border-cyan-200',
        light: 'bg-cyan-50'
      }
    };
    return colors[color] || colors.blue;
  };

  const systemStats = [
    { label: 'Total Power', value: '233.0 kW', icon: <Zap className="w-5 h-5" />, color: 'blue' },
    { label: 'Today\'s Energy', value: '4,081 kWh', icon: <Battery className="w-5 h-5" />, color: 'emerald' },
    { label: 'System Efficiency', value: '90.4%', icon: <Target className="w-5 h-5" />, color: 'amber' },
    { label: 'Active Alerts', value: '3', icon: <AlertCircle className="w-5 h-5" />, color: 'red' }
  ];

  const features = [
    {
      icon: <Activity className="w-6 h-6" />,
      title: 'Real-time Monitoring',
      description: 'Continuous 5-second data updates from PM2200 power meters',
      color: 'blue'
    },
    {
      icon: <AlertCircle className="w-6 h-6" />,
      title: 'Smart Alert System',
      description: 'Instant notifications for abnormal parameters',
      color: 'amber'
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: 'Energy Analytics',
      description: 'Historical data analysis and optimization insights',
      color: 'emerald'
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Safety Protocols',
      description: 'Automatic protection and emergency systems',
      color: 'red'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                <div className="text-white font-bold text-sm">
                  <div>DIC</div>
                  <div className="text-xs">ASTRA</div>
                </div>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">PT DIC ASTRA CHEMICALS</h1>
                <p className="text-xs text-gray-600">Energy Monitoring System</p>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center space-x-6">
              <div className="hidden md:flex items-center space-x-1 text-blue-600 font-medium">
                <Home className="w-4 h-4" />
                <span>Dashboard</span>
              </div>
              <div className="hidden md:block text-sm text-gray-600">
                {currentTime}
              </div>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mb-10">
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-6 md:p-8 mb-8 border border-blue-100">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              Industrial Energy Monitoring & Management
            </h1>
            <p className="text-gray-700 md:text-lg">
              Advanced monitoring system for optimal energy efficiency and equipment reliability 
              at PT DIC ASTRA CHEMICALS facility.
            </p>
          </div>

          {/* System Status */}
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl border border-green-200 mb-8">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <div className="font-semibold text-green-800">All Systems Operational</div>
                <div className="text-sm text-green-600">Last updated: {currentTime}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">99.8%</div>
              <div className="text-sm text-gray-600">Uptime</div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {systemStats.map((stat, index) => (
            <div 
              key={index}
              className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={`p-2 rounded-lg ${
                stat.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                stat.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                stat.color === 'amber' ? 'bg-amber-50 text-amber-600' :
                'bg-red-50 text-red-600'
              } w-fit mb-3`}>
                {stat.icon}
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Monitoring Panels */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">Equipment Monitoring</h2>
            <div className="text-sm text-gray-600">
              Total: <span className="font-bold text-blue-600">233.0 kW</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {panels.map((panel) => {
              const colors = getColorClasses(panel.color);
              return (
                <Link 
                  href={`/${panel.id}`}
                  key={panel.id}
                  className="group"
                >
                  <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all duration-300">
                    {/* Panel Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${colors.light} ${colors.text}`}>
                          {panel.icon}
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{panel.title}</h3>
                          <p className="text-sm text-gray-600">{panel.location}</p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="flex items-center justify-end space-x-1 mb-1">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span className="text-xs font-medium text-green-700">OPERATIONAL</span>
                        </div>
                        {panel.alerts > 0 && (
                          <div className="px-2 py-1 bg-red-50 text-red-700 text-xs rounded-full">
                            {panel.alerts} Alert{panel.alerts > 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-600 mb-1">Power</div>
                        <div className="font-bold text-gray-900">{panel.metrics.power}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-600 mb-1">Efficiency</div>
                        <div className="font-bold text-gray-900">{panel.metrics.efficiency}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-600 mb-1">Voltage</div>
                        <div className="font-bold text-gray-900">{panel.metrics.voltage}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-600 mb-1">Current</div>
                        <div className="font-bold text-gray-900">{panel.metrics.current}</div>
                      </div>
                    </div>

                    {/* Action */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <span className="text-sm text-gray-600">View detailed metrics</span>
                      <div className="flex items-center text-blue-600 group-hover:text-blue-800 transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Features */}
        <div className="mb-12">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">System Capabilities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className={`p-3 rounded-lg ${
                  feature.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                  feature.color === 'amber' ? 'bg-amber-50 text-amber-600' :
                  feature.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                  'bg-red-50 text-red-600'
                } w-fit mb-4`}>
                  {feature.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-700 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* System Summary */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl p-6 md:p-8 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between mb-6">
            <div>
              <div className="text-2xl md:text-3xl font-bold mb-2">Energy Management Platform</div>
              <div className="text-blue-100">Integrated monitoring for optimal efficiency</div>
            </div>
            <div className="mt-4 md:mt-0 text-center">
              <div className="text-3xl md:text-4xl font-bold">4,081 kWh</div>
              <div className="text-blue-200">Energy consumed today</div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-xl font-bold">3</div>
              <div className="text-sm text-blue-200">Monitoring Panels</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">36</div>
              <div className="text-sm text-blue-200">Parameters Tracked</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">24/7</div>
              <div className="text-sm text-blue-200">Operation</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">5s</div>
              <div className="text-sm text-blue-200">Update Interval</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-100 border-t border-gray-200 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center">
                  <div className="text-white font-bold text-xs">
                    <div>DIC</div>
                    <div>ASTRA</div>
                  </div>
                </div>
                <div className="font-bold text-gray-900">PT DIC ASTRA CHEMICALS</div>
              </div>
              <p className="text-gray-600 text-sm">
                Energy Monitoring System v3.0 • PM2200 Integration
              </p>
            </div>
            
            <div className="text-center md:text-right">
              <div className="text-gray-600 mb-2 text-sm">
                Live Data: <span className="font-mono">{currentTime}</span>
              </div>
              <p className="text-gray-500 text-sm">
                © {new Date().getFullYear()} All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}