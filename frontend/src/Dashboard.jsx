import React, { useState, useRef } from 'react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { 
  Globe, 
  TrendingUp, 
  DollarSign, 
  Percent, 
  Download,
  Check,
  MapPin,
  Award,
  Sparkles,
  Layers
} from 'lucide-react';
import './Dashboard.css';

// Dataset for country-level sales queried from Power BI local instance
const countrySalesData = [
  { country: "Canada", sales: 24887654.88, profit: 3529228.89 },
  { country: "Germany", sales: 23505340.82, profit: 3680388.82 },
  { country: "France", sales: 24354172.28, profit: 3781020.78 },
  { country: "Mexico", sales: 20949352.11, profit: 2907523.11 },
  { country: "United States", sales: 25029830.17, profit: 2995540.66 }
];

// Pre-calculate margins and shares for country data
const totalSales = countrySalesData.reduce((acc, c) => acc + c.sales, 0);
const totalProfit = countrySalesData.reduce((acc, c) => acc + c.profit, 0);

const processedCountryData = countrySalesData.map(item => {
  const margin = item.sales > 0 ? (item.profit / item.sales) * 100 : 0;
  const share = item.sales > 0 ? (item.sales / totalSales) * 100 : 0;
  return {
    ...item,
    margin: parseFloat(margin.toFixed(2)),
    share: parseFloat(share.toFixed(2))
  };
}).sort((a, b) => b.sales - a.sales); // Sort by sales desc

const totals = {
  sales: totalSales,
  profit: totalProfit,
  margin: parseFloat(((totalProfit / totalSales) * 100).toFixed(2)),
  topCountry: processedCountryData[0].country,
  topCountrySales: processedCountryData[0].sales
};

// Custom color palette for the countries (Power BI style)
const COLORS = ['#118dff', '#12b5cb', '#22c55e', '#8b5cf6', '#f59e0b'];

export default function Dashboard() {
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [activeMetric, setActiveMetric] = useState('sales'); // 'sales' or 'profit'
  const [downloadedId, setDownloadedId] = useState(null);
  const barChartRef = useRef(null);
  const pieChartRef = useRef(null);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleDownloadChart = async (containerRef, id, filename) => {
    try {
      const svgElement = containerRef.current.querySelector('.recharts-surface');
      if (!svgElement) {
        alert("Chart SVG element not found.");
        return;
      }

      // Clone the SVG
      const clonedSvg = svgElement.cloneNode(true);
      
      // Copy computed styles recursively to ensure fonts, colors and strokes are preserved
      const copyStyles = (source, target) => {
        const computed = window.getComputedStyle(source);
        const props = [
          'fill', 'stroke', 'strokeWidth', 'strokeDasharray', 'strokeLinecap', 
          'strokeLinejoin', 'fontSize', 'fontFamily', 'fontWeight', 'textAnchor', 
          'opacity', 'visibility', 'display'
        ];
        props.forEach(prop => {
          if (computed[prop]) {
            target.style[prop] = computed[prop];
          }
        });
        
        for (let i = 0; i < source.children.length; i++) {
          copyStyles(source.children[i], target.children[i]);
        }
      };
      
      copyStyles(svgElement, clonedSvg);

      const rect = svgElement.getBoundingClientRect();
      clonedSvg.setAttribute('width', rect.width);
      clonedSvg.setAttribute('height', rect.height);

      const svgString = new XMLSerializer().serializeToString(clonedSvg);
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const URL = window.URL || window.webkitURL || window;
      const blobURL = URL.createObjectURL(svgBlob);

      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = 2; // High DPI resolution
        canvas.width = rect.width * scale;
        canvas.height = rect.height * scale;
        const context = canvas.getContext('2d');
        context.scale(scale, scale);

        // Fill background with white so it looks clean when downloaded
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, rect.width, rect.height);

        context.drawImage(image, 0, 0, rect.width, rect.height);

        try {
          const imageURL = canvas.toDataURL("image/png");
          const downloadLink = document.createElement("a");
          downloadLink.href = imageURL;
          downloadLink.download = `${filename}.png`;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);

          setDownloadedId(id);
          setTimeout(() => setDownloadedId(null), 2000);
        } catch (err) {
          console.error(err);
          alert("Failed to download image: " + err.message);
        }
        URL.revokeObjectURL(blobURL);
      };
      image.onerror = (err) => {
        console.error(err);
        alert("Error loading image from SVG.");
        URL.revokeObjectURL(blobURL);
      };
      image.src = blobURL;
    } catch (error) {
      console.error(error);
      alert("Error downloading chart: " + error.message);
    }
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header animate-fade">
        <div className="header-title-area">
          <Globe className="header-icon pulse-alert" style={{ color: '#118dff' }} />
          <div>
            <h1>Global Sales Performance</h1>
            <p className="subtitle">Visualizing Sales, Net Profits, and Market Shares by Country from the Sample Model</p>
          </div>
        </div>
        
        {/* Metric Selector & Model Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div className="tab-switcher glass-glow">
            <button 
              className={`tab-btn ${activeMetric === 'sales' ? 'active' : ''}`}
              onClick={() => setActiveMetric('sales')}
            >
              Sales Focus
            </button>
            <button 
              className={`tab-btn ${activeMetric === 'profit' ? 'active' : ''}`}
              onClick={() => setActiveMetric('profit')}
            >
              Profitability Focus
            </button>
          </div>
          <div className="connection-badge">
            <span className="dot online"></span>
            Model Connected: Port 51797
          </div>
        </div>
      </header>

      {/* KPI Cards */}
      <section className="kpi-grid">
        <div className="kpi-card glass-glow">
          <div className="kpi-header">
            <span className="kpi-title">Global Net Sales</span>
            <DollarSign className="kpi-icon icon-cyan" />
          </div>
          <div className="kpi-value">{formatCurrency(totals.sales)}</div>
          <div className="kpi-footer">Total revenue across all regions</div>
        </div>

        <div className="kpi-card glass-glow">
          <div className="kpi-header">
            <span className="kpi-title">Global Net Profit</span>
            <TrendingUp className="kpi-icon icon-purple" />
          </div>
          <div className="kpi-value">{formatCurrency(totals.profit)}</div>
          <div className="kpi-footer">Cumulative operating income</div>
        </div>

        <div className="kpi-card glass-glow">
          <div className="kpi-header">
            <span className="kpi-title">Avg Profit Margin</span>
            <Percent className="kpi-icon icon-amber" />
          </div>
          <div className="kpi-value">{totals.margin}%</div>
          <div className="kpi-footer">Ratio of net profit to net sales</div>
        </div>

        <div className="kpi-card glass-glow">
          <div className="kpi-header">
            <span className="kpi-title">Leading Country</span>
            <Award className="kpi-icon icon-cyan" />
          </div>
          <div className="kpi-value" style={{ fontSize: '1.5rem', paddingTop: '0.2rem', paddingBottom: '0.25rem' }}>
            {totals.topCountry}
          </div>
          <div className="kpi-footer">{formatCurrency(totals.topCountrySales)} Sales</div>
        </div>
      </section>

      {/* Graphs Grid */}
      <section className="graph-and-detail-section">
        {/* Main Bar Chart Card */}
        <div className="graph-card glass-glow" ref={barChartRef}>
          <div className="card-header">
            <h2>{activeMetric === 'sales' ? 'Sales Revenue by Country' : 'Net Operating Profit by Country'}</h2>
            <div className="legend-pills-and-actions">
              <button 
                onClick={() => handleDownloadChart(barChartRef, 'bar_chart', `country_${activeMetric}_chart`)}
                className="download-chart-btn"
                title="Download chart as PNG"
              >
                {downloadedId === 'bar_chart' ? <Check size={14} className="text-green" /> : <Download size={14} />}
                <span>{downloadedId === 'bar_chart' ? 'Downloaded!' : 'Download'}</span>
              </button>
            </div>
          </div>

          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={340}>
              <ComposedChart 
                data={processedCountryData} 
                margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                onClick={(node) => node && node.activePayload && setSelectedCountry(node.activePayload[0].payload)}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="country" stroke="#64748b" tickLine={false} />
                <YAxis stroke="#64748b" tickLine={false} tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`} />
                <Tooltip 
                  cursor={{ fill: 'rgba(17, 141, 255, 0.04)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="custom-tooltip">
                          <p className="tooltip-label" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '0.25rem', fontWeight: 'bold' }}>{data.country}</p>
                          <p className="tooltip-value">Sales: <span style={{ color: '#118dff' }}>{formatCurrency(data.sales)}</span></p>
                          <p className="tooltip-value">Profit: <span style={{ color: '#10b981' }}>{formatCurrency(data.profit)}</span></p>
                          <p className="tooltip-value">Margin: <span style={{ fontWeight: '600' }}>{data.margin}%</span></p>
                          <p className="tooltip-value">Share: <span style={{ fontWeight: '600' }}>{data.share}%</span></p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar 
                  dataKey={activeMetric} 
                  fill={activeMetric === 'sales' ? '#118dff' : '#10b981'} 
                  radius={[6, 6, 0, 0]} 
                  maxBarSize={45}
                >
                  {processedCountryData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={selectedCountry && selectedCountry.country === entry.country ? '#1e3a8a' : COLORS[index % COLORS.length]} 
                    />
                  ))}
                </Bar>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Secondary Donut/Pie Chart Card */}
        <div className="detail-card glass-glow" ref={pieChartRef}>
          <div className="card-header">
            <h2>Market Share Breakdown</h2>
            <button 
              onClick={() => handleDownloadChart(pieChartRef, 'pie_chart', 'market_share_pie')}
              className="download-chart-btn"
              title="Download chart as PNG"
            >
              {downloadedId === 'pie_chart' ? <Check size={14} className="text-green" /> : <Download size={14} />}
            </button>
          </div>
          
          <div className="chart-wrapper" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '260px' }}>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={processedCountryData}
                  dataKey="sales"
                  nameKey="country"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  onClick={(node) => node && setSelectedCountry(node.payload)}
                >
                  {processedCountryData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={selectedCountry && selectedCountry.country === entry.country ? '#1e3a8a' : COLORS[index % COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="custom-tooltip">
                          <p className="tooltip-label" style={{ fontWeight: 'bold' }}>{data.country}</p>
                          <p className="tooltip-value">Sales Share: <span style={{ color: '#118dff' }}>{data.share}%</span></p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Custom Pie Legend */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem', width: '100%' }}>
              {processedCountryData.map((entry, index) => (
                <button
                  key={entry.country}
                  onClick={() => setSelectedCountry(entry)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: selectedCountry && selectedCountry.country === entry.country ? '700' : '500',
                    color: selectedCountry && selectedCountry.country === entry.country ? '#1e3a8a' : '#475569'
                  }}
                >
                  <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: COLORS[index % COLORS.length] }} />
                  {entry.country} ({entry.share}%)
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Table and Inspector Section */}
      <section className="graph-and-detail-section">
        {/* Table List of Countries */}
        <div className="table-section glass-glow">
          <div className="card-header">
            <h2>Country Performance Leaderboard</h2>
          </div>
          
          <div className="table-responsive">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Country</th>
                  <th className="numeric-cell">Sales</th>
                  <th className="numeric-cell">Profit</th>
                  <th className="numeric-cell">Margin</th>
                  <th className="numeric-cell" style={{ width: '130px' }}>Market Share</th>
                </tr>
              </thead>
              <tbody>
                {processedCountryData.map((row, index) => (
                  <tr 
                    key={row.country} 
                    className={`table-row-clickable ${selectedCountry && selectedCountry.country === row.country ? 'selected-row' : ''}`}
                    onClick={() => setSelectedCountry(row)}
                  >
                    <td className="font-semibold center-cell" style={{ width: '50px' }}>#{index + 1}</td>
                    <td className="font-semibold">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MapPin size={14} style={{ color: COLORS[index % COLORS.length] }} />
                        {row.country}
                      </div>
                    </td>
                    <td className="numeric-cell blue-text">{formatCurrency(row.sales)}</td>
                    <td className="numeric-cell" style={{ color: '#10b981' }}>{formatCurrency(row.profit)}</td>
                    <td className="numeric-cell">
                      <span className={`badge-audit ${row.margin >= 14.5 ? 'badge-normal' : 'badge-med'}`}>
                        {row.margin}%
                      </span>
                    </td>
                    <td className="numeric-cell">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>{row.share}%</span>
                        <div style={{ width: '50px', height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ width: `${row.share * 4}%`, height: '100%', backgroundColor: COLORS[index % COLORS.length] }} />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Country Details Inspector */}
        <div className="detail-card glass-glow">
          <div className="card-header">
            <h2>Country Performance Analyst</h2>
          </div>
          
          <div className="select-prompt">
            {selectedCountry ? (
              <div className="active-details animate-fade">
                <div className="details-card-header">
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin size={18} style={{ color: '#118dff' }} />
                    {selectedCountry.country}
                  </h3>
                  <span className="employee-id-badge" style={{ backgroundColor: '#eff6ff', color: '#1d4ed8' }}>
                    Rank #{processedCountryData.findIndex(c => c.country === selectedCountry.country) + 1}
                  </span>
                </div>
                <div className="detail-item-section">
                  <div className="detail-metric">
                    <span>Revenue:</span>
                    <strong className="blue-text">{formatCurrency(selectedCountry.sales)}</strong>
                  </div>
                  <div className="detail-metric">
                    <span>Operating Profit:</span>
                    <strong style={{ color: '#10b981', fontWeight: 'bold' }}>{formatCurrency(selectedCountry.profit)}</strong>
                  </div>
                  <div className="detail-metric">
                    <span>Operating Margin:</span>
                    <strong style={{ color: selectedCountry.margin >= 14.5 ? '#10b981' : '#ea580c' }}>
                      {selectedCountry.margin}%
                    </strong>
                  </div>
                  <div className="detail-metric">
                    <span>Global Sales Share:</span>
                    <strong>{selectedCountry.share}%</strong>
                  </div>
                </div>
                
                {selectedCountry.share >= 21 ? (
                  <div className="anomaly-reason-box normal-box">
                    <Sparkles size={18} />
                    <div>
                      <p className="reason-title">Core Market Leader</p>
                      <p className="reason-desc">This country is a primary driver of overall global volume, capturing over 21% of total market sales.</p>
                    </div>
                  </div>
                ) : selectedCountry.margin >= 15 ? (
                  <div className="anomaly-reason-box normal-box">
                    <TrendingUp size={18} style={{ color: '#15803d' }} />
                    <div>
                      <p className="reason-title">High Profit Efficiency</p>
                      <p className="reason-desc">Outstanding profit-to-revenue efficiency, performing well above the average portfolio margins.</p>
                    </div>
                  </div>
                ) : (
                  <div className="anomaly-reason-box med-box">
                    <Layers size={18} />
                    <div>
                      <p className="reason-title">Stable Region</p>
                      <p className="reason-desc">Consistent sales volumes with steady performance indicators aligning with baseline operations.</p>
                    </div>
                  </div>
                )}
                
                <button className="reset-button" onClick={() => setSelectedCountry(null)}>
                  Clear Selection
                </button>
              </div>
            ) : (
              <div className="empty-details">
                <Globe className="kpi-icon" style={{ width: '2.5rem', height: '2.5rem', margin: '0 auto', color: '#64748b' }} />
                <p>Click on any segment in the graphs, or select a country from the leaderboard on the left, to trigger a full diagnostic inspection.</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', justifyContent: 'center' }}>
                  {processedCountryData.slice(0, 3).map(c => (
                    <button key={c.country} className="reset-button" style={{ marginTop: 0 }} onClick={() => setSelectedCountry(c)}>
                      {c.country}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
