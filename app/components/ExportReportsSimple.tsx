// app/components/ExportReportsSimple.tsx
'use client';

import { useState } from 'react';

interface ExportReportsProps {
  panelName: string;
  panelId: string;
  parameters: Array<{
    label: string;
    value: string;
    unit: string;
    status: string;
    min: string;
    max: string;
  }>;
  voltageData: number[][];
  currentData: number[][];
  powerData: number[];
  energyData: number[];
  timeLabels: string[];
  efficiency: string;
  location: string;
}

export default function ExportReportsSimple({
  panelName,
  panelId,
  parameters,
  voltageData,
  currentData,
  powerData,
  energyData,
  timeLabels,
  efficiency,
  location
}: ExportReportsProps) {
  const [exporting, setExporting] = useState<string>('');

  // SVG Icons as inline components
  const Icons = {
    FileSpreadsheet: () => (
      <svg className="w-8 h-8 text-green-600 mb-2" fill="currentColor" viewBox="0 0 24 24">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/>
        <path d="M8 10h8v2H8zm0 4h8v2H8zm0 4h5v2H8z"/>
      </svg>
    ),
    FileText: () => (
      <svg className="w-8 h-8 text-blue-600 mb-2" fill="currentColor" viewBox="0 0 24 24">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM6 20V4h7v5h5v11H6zm4-12H8V6h2v2zm4 0h-2V6h2v2zm4 0h-2V6h2v2zm-8 4H8v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm-8 4H8v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z"/>
      </svg>
    ),
    Printer: () => (
      <svg className="w-8 h-8 text-purple-600 mb-2" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/>
      </svg>
    ),
    Download: () => (
      <svg className="w-8 h-8 text-amber-600 mb-2" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
      </svg>
    )
  };

  // Export to CSV
  const exportToCSV = () => {
    setExporting('csv');
    try {
      const headers = ['Parameter', 'Value', 'Unit', 'Status', 'Min', 'Max'];
      const rows = parameters.map(param => [
        param.label,
        param.value,
        param.unit,
        param.status.toUpperCase(),
        param.min,
        param.max
      ]);
      
      const summaryRows = [
        ['', '', '', '', '', ''],
        ['Panel Information', '', '', '', '', ''],
        ['Panel Name', panelName, '', '', '', ''],
        ['Panel ID', panelId, '', '', '', ''],
        ['Location', location, '', '', '', ''],
        ['Efficiency', efficiency, '', '', '', ''],
        ['Data Points', timeLabels.length.toString(), '', '', '', ''],
        ['Report Date', new Date().toLocaleDateString('id-ID'), '', '', '', ''],
        ['Report Time', new Date().toLocaleTimeString('id-ID'), '', '', '', '']
      ];
      
      const allData = [headers, ...rows, ...summaryRows];
      const csvContent = allData.map(row => 
        row.map(cell => `"${cell}"`).join(',')
      ).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `DIC_Astra_${panelId}_Report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (error) {
      console.error('CSV Export Error:', error);
      alert('Failed to generate CSV report');
    } finally {
      setTimeout(() => setExporting(''), 1000);
    }
  };

  // Export to JSON
  const exportToJSON = () => {
    setExporting('json');
    try {
      const reportData = {
        company: 'PT DIC ASTRA CHEMICALS',
        reportType: 'Energy Monitoring Report',
        panelInfo: {
          name: panelName,
          id: panelId,
          location: location,
          efficiency: efficiency,
          status: 'ACTIVE'
        },
        generatedAt: new Date().toISOString(),
        dataPoints: timeLabels.length,
        voltageData: {
          average: voltageData.length > 0 
            ? (voltageData.flat().reduce((a, b) => a + b, 0) / (voltageData.length * 3)).toFixed(2)
            : '0.00',
          unit: 'V'
        },
        currentData: {
          average: currentData.length > 0 
            ? (currentData.flat().reduce((a, b) => a + b, 0) / (currentData.length * 3)).toFixed(2)
            : '0.00',
          unit: 'A'
        },
        powerData: {
          average: powerData.length > 0 
            ? (powerData.reduce((a, b) => a + b, 0) / powerData.length).toFixed(2)
            : '0.00',
          unit: 'kW'
        },
        energyData: {
          total: energyData.length > 0 
            ? energyData[energyData.length - 1].toFixed(2)
            : '0.00',
          unit: 'kWh'
        },
        parameters: parameters.map(param => ({
          label: param.label,
          value: parseFloat(param.value),
          unit: param.unit,
          status: param.status,
          min: parseFloat(param.min),
          max: parseFloat(param.max),
          normalizedValue: ((parseFloat(param.value) - parseFloat(param.min)) / (parseFloat(param.max) - parseFloat(param.min)) * 100).toFixed(1) + '%'
        })),
        summary: {
          totalParameters: parameters.length,
          normalParameters: parameters.filter(p => p.status === 'normal' || p.status === 'good').length,
          warningParameters: parameters.filter(p => p.status === 'warning').length,
          dangerParameters: parameters.filter(p => p.status === 'danger').length,
          averageEfficiency: efficiency
        }
      };
      
      const jsonString = JSON.stringify(reportData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `DIC_Astra_${panelId}_Data_${new Date().toISOString().split('T')[0]}.json`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (error) {
      console.error('JSON Export Error:', error);
      alert('Failed to generate JSON report');
    } finally {
      setTimeout(() => setExporting(''), 1000);
    }
  };

  // Print Report
  const printReport = () => {
    setExporting('print');
    
    const printContent = `
      <html>
        <head>
          <title>${panelName} - Energy Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .company { color: #1E3A8A; font-size: 24px; font-weight: bold; }
            .title { font-size: 18px; margin: 10px 0; }
            .panel-info { margin-bottom: 20px; }
            .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .table th { background-color: #1E3A8A; color: white; padding: 10px; text-align: left; }
            .table td { padding: 8px; border-bottom: 1px solid #ddd; }
            .table tr:nth-child(even) { background-color: #f9f9f9; }
            .status-normal { color: #10b981; }
            .status-warning { color: #f59e0b; }
            .status-danger { color: #ef4444; }
            .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
            @media print {
              .no-print { display: none; }
              body { margin: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company">PT DIC ASTRA CHEMICALS</div>
            <div class="title">ENERGY MONITORING REPORT</div>
          </div>
          
          <div class="panel-info">
            <strong>Panel:</strong> ${panelName}<br>
            <strong>ID:</strong> ${panelId}<br>
            <strong>Location:</strong> ${location}<br>
            <strong>Efficiency:</strong> ${efficiency}<br>
            <strong>Data Points:</strong> ${timeLabels.length}<br>
            <strong>Report Date:</strong> ${new Date().toLocaleDateString('id-ID')}<br>
            <strong>Report Time:</strong> ${new Date().toLocaleTimeString('id-ID')}
          </div>
          
          <h3>Parameter Summary</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Value</th>
                <th>Unit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${parameters.map(param => `
                <tr>
                  <td>${param.label}</td>
                  <td>${param.value}</td>
                  <td>${param.unit}</td>
                  <td class="status-${param.status}">${param.status.toUpperCase()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <h3>Data Averages</h3>
          <ul>
            <li><strong>Voltage Average:</strong> ${voltageData.length > 0 
              ? (voltageData.flat().reduce((a, b) => a + b, 0) / (voltageData.length * 3)).toFixed(2)
              : '0.00'} V</li>
            <li><strong>Current Average:</strong> ${currentData.length > 0 
              ? (currentData.flat().reduce((a, b) => a + b, 0) / (currentData.length * 3)).toFixed(2)
              : '0.00'} A</li>
            <li><strong>Power Average:</strong> ${powerData.length > 0 
              ? (powerData.reduce((a, b) => a + b, 0) / powerData.length).toFixed(2)
              : '0.00'} kW</li>
            <li><strong>Total Energy:</strong> ${energyData.length > 0 
              ? energyData[energyData.length - 1].toFixed(2)
              : '0.00'} kWh</li>
          </ul>
          
          <div class="footer">
            Generated by PT DIC Astra Energy Monitoring System v3.0<br>
            Confidential - For Internal Use Only
          </div>
          
          <div class="no-print">
            <button onclick="window.print()" style="padding: 10px 20px; background: #1E3A8A; color: white; border: none; cursor: pointer;">
              Print Now
            </button>
            <button onclick="window.close()" style="padding: 10px 20px; margin-left: 10px; background: #666; color: white; border: none; cursor: pointer;">
              Close
            </button>
          </div>
        </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
    }
    
    setTimeout(() => setExporting(''), 1000);
  };

  // Copy to Clipboard
  const copyToClipboard = async () => {
    setExporting('clipboard');
    try {
      const summaryText = `
PT DIC ASTRA CHEMICALS - ENERGY MONITORING REPORT
=================================================
Panel: ${panelName}
ID: ${panelId}
Location: ${location}
Efficiency: ${efficiency}
Data Points: ${timeLabels.length}
Report Date: ${new Date().toLocaleDateString('id-ID')}
Report Time: ${new Date().toLocaleTimeString('id-ID')}

PARAMETER SUMMARY:
${parameters.map(p => `• ${p.label}: ${p.value} ${p.unit} [${p.status.toUpperCase()}]`).join('\n')}

DATA AVERAGES:
• Voltage: ${voltageData.length > 0 
  ? (voltageData.flat().reduce((a, b) => a + b, 0) / (voltageData.length * 3)).toFixed(2)
  : '0.00'} V
• Current: ${currentData.length > 0 
  ? (currentData.flat().reduce((a, b) => a + b, 0) / (currentData.length * 3)).toFixed(2)
  : '0.00'} A
• Power: ${powerData.length > 0 
  ? (powerData.reduce((a, b) => a + b, 0) / powerData.length).toFixed(2)
  : '0.00'} kW
• Energy: ${energyData.length > 0 
  ? energyData[energyData.length - 1].toFixed(2)
  : '0.00'} kWh

Generated by DIC Astra Energy System v3.0
      `.trim();
      
      await navigator.clipboard.writeText(summaryText);
      alert('Report summary copied to clipboard!');
    } catch (error) {
      console.error('Clipboard Error:', error);
      alert('Failed to copy to clipboard');
    } finally {
      setTimeout(() => setExporting(''), 1000);
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">EXPORT REPORTS</h2>
        <div className="text-sm text-gray-600">
          Panel: {panelName} • ID: {panelId}
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* CSV Export */}
        <button
          onClick={exportToCSV}
          disabled={!!exporting}
          className="flex flex-col items-center justify-center p-4 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Icons.FileSpreadsheet />
          <span className="font-medium text-gray-900">CSV/Excel</span>
          <span className="text-sm text-gray-500 mt-1">Spreadsheet data</span>
          {exporting === 'csv' && (
            <span className="text-xs text-green-600 mt-1">Exporting...</span>
          )}
        </button>
        
        {/* JSON Export */}
        <button
          onClick={exportToJSON}
          disabled={!!exporting}
          className="flex flex-col items-center justify-center p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Icons.FileText />
          <span className="font-medium text-gray-900">JSON Data</span>
          <span className="text-sm text-gray-500 mt-1">Structured data</span>
          {exporting === 'json' && (
            <span className="text-xs text-blue-600 mt-1">Exporting...</span>
          )}
        </button>
        
        {/* Print Report */}
        <button
          onClick={printReport}
          disabled={!!exporting}
          className="flex flex-col items-center justify-center p-4 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Icons.Printer />
          <span className="font-medium text-gray-900">Print Report</span>
          <span className="text-sm text-gray-500 mt-1">Printable format</span>
          {exporting === 'print' && (
            <span className="text-xs text-purple-600 mt-1">Opening...</span>
          )}
        </button>
        
        {/* Copy to Clipboard */}
        <button
          onClick={copyToClipboard}
          disabled={!!exporting}
          className="flex flex-col items-center justify-center p-4 rounded-lg border border-gray-200 hover:border-amber-300 hover:bg-amber-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Icons.Download />
          <span className="font-medium text-gray-900">Copy Summary</span>
          <span className="text-sm text-gray-500 mt-1">To clipboard</span>
          {exporting === 'clipboard' && (
            <span className="text-xs text-amber-600 mt-1">Copying...</span>
          )}
        </button>
      </div>
      
      {/* Data Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="text-xs text-blue-600 mb-1">VOLTAGE AVG</div>
          <div className="text-lg font-bold text-gray-900">
            {voltageData.length > 0 
              ? (voltageData.flat().reduce((a, b) => a + b, 0) / (voltageData.length * 3)).toFixed(1)
              : '0.0'} V
          </div>
        </div>
        
        <div className="bg-green-50 p-3 rounded-lg">
          <div className="text-xs text-green-600 mb-1">CURRENT AVG</div>
          <div className="text-lg font-bold text-gray-900">
            {currentData.length > 0 
              ? (currentData.flat().reduce((a, b) => a + b, 0) / (currentData.length * 3)).toFixed(1)
              : '0.0'} A
          </div>
        </div>
        
        <div className="bg-purple-50 p-3 rounded-lg">
          <div className="text-xs text-purple-600 mb-1">POWER AVG</div>
          <div className="text-lg font-bold text-gray-900">
            {powerData.length > 0 
              ? (powerData.reduce((a, b) => a + b, 0) / powerData.length).toFixed(1)
              : '0.0'} kW
          </div>
        </div>
        
        <div className="bg-yellow-50 p-3 rounded-lg">
          <div className="text-xs text-yellow-600 mb-1">ENERGY TOTAL</div>
          <div className="text-lg font-bold text-gray-900">
            {energyData.length > 0 
              ? energyData[energyData.length - 1].toFixed(1)
              : '0.0'} kWh
          </div>
        </div>
      </div>
      
      <div className="text-sm text-gray-600 border-t border-gray-200 pt-4">
        <p className="font-medium mb-2">Report Information:</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium">Data Points</div>
            <div className="text-lg font-bold text-gray-900">{timeLabels.length}</div>
            <div className="text-xs text-gray-500">Time series data points</div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium">Parameters</div>
            <div className="text-lg font-bold text-gray-900">{parameters.length}</div>
            <div className="text-xs text-gray-500">Monitored parameters</div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium">Last Updated</div>
            <div className="text-lg font-bold text-gray-900">{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
            <div className="text-xs text-gray-500">Real-time data</div>
          </div>
        </div>
      </div>
    </div>
  );
}