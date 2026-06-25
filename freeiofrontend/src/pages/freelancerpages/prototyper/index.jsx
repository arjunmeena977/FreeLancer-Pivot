import React, { useState } from 'react';
import FreelancerDashboardLayout from '@/components/dashboard/FreelancerDashboardLayout';
import { Settings, Play, Copy, Code, LayoutGrid, Eye } from 'lucide-react';

export default function PrototyperPage() {
  const [cols, setCols] = useState(3);
  const [gap, setGap] = useState(24);
  const [primaryColor, setPrimaryColor] = useState("#ff3c6a");
  const [borderRadius, setBorderRadius] = useState(16);
  const [cardCount, setCardCount] = useState(6);
  const [copied, setCopied] = useState(false);

  const mockCards = Array.from({ length: cardCount }, (_, idx) => ({
    id: idx + 1,
    title: `Prototype Card ${idx + 1}`,
    desc: "Interactive layout sandbox for visualizing components in real-time."
  }));

  const generatedHTML = `<div class="proto-grid">
  ${mockCards.map(c => `  <div class="proto-card">
    <h3>${c.title}</h3>
    <p>${c.desc}</p>
  </div>`).join('\n')}
</div>`;

  const generatedCSS = `.proto-grid {
  display: grid;
  grid-template-columns: repeat(${cols}, 1fr);
  gap: ${gap}px;
}
.proto-card {
  background: white;
  border-radius: ${borderRadius}px;
  border: 1px solid rgba(0,0,0,0.05);
  padding: 24px;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
  border-top: 4px solid ${primaryColor};
}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(`${generatedHTML}\n\n/* CSS */\n${generatedCSS}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <FreelancerDashboardLayout>
      <div className="container-fluid py-5 px-md-5" style={{ minHeight: "85vh", background: "#f8f9fa" }}>
        
        {/* Header */}
        <div className="mb-4">
          <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2">
            <LayoutGrid size={28} className="text-primary" />
            <span>Interactive UI Prototyper</span>
          </h2>
          <p className="text-muted">Draft layout grids, test configurations, and grab code snippets instantly.</p>
        </div>

        <div className="row g-4">
          {/* Controls Panel */}
          <div className="col-12 col-xl-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white border border-light">
              <h5 className="fw-bold text-dark mb-4 d-flex align-items-center gap-2">
                <Settings size={18} className="text-primary" />
                <span>Layout Controls</span>
              </h5>

              {/* Number of columns */}
              <div className="mb-3">
                <label className="form-label fw-semibold text-muted d-flex justify-content-between mb-2">
                  <span>Columns ({cols})</span>
                </label>
                <input 
                  type="range" 
                  className="form-range" 
                  min={1} 
                  max={4} 
                  step={1} 
                  value={cols} 
                  onChange={(e) => setCols(parseInt(e.target.value))}
                />
              </div>

              {/* Gaps */}
              <div className="mb-3">
                <label className="form-label fw-semibold text-muted d-flex justify-content-between mb-2">
                  <span>Gap spacing ({gap}px)</span>
                </label>
                <input 
                  type="range" 
                  className="form-range" 
                  min={8} 
                  max={48} 
                  step={4} 
                  value={gap} 
                  onChange={(e) => setGap(parseInt(e.target.value))}
                />
              </div>

              {/* Border radius */}
              <div className="mb-3">
                <label className="form-label fw-semibold text-muted d-flex justify-content-between mb-2">
                  <span>Border Radius ({borderRadius}px)</span>
                </label>
                <input 
                  type="range" 
                  className="form-range" 
                  min={0} 
                  max={32} 
                  step={4} 
                  value={borderRadius} 
                  onChange={(e) => setBorderRadius(parseInt(e.target.value))}
                />
              </div>

              {/* Colors */}
              <div className="mb-3">
                <label className="form-label fw-semibold text-muted mb-2">Theme Primary Color</label>
                <div className="d-flex align-items-center gap-3">
                  <input 
                    type="color" 
                    className="form-control-color border-0 rounded" 
                    value={primaryColor} 
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    style={{ width: "48px", height: "40px", cursor: "pointer" }}
                  />
                  <input 
                    type="text" 
                    className="form-control form-control-sm rounded shadow-none text-uppercase" 
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    style={{ fontSize: "14px", height: "40px" }}
                  />
                </div>
              </div>

              {/* Card counts */}
              <div className="mb-4">
                <label className="form-label fw-semibold text-muted mb-2">Item count</label>
                <select 
                  className="form-select rounded shadow-none" 
                  value={cardCount}
                  onChange={(e) => setCardCount(parseInt(e.target.value))}
                  style={{ height: "40px" }}
                >
                  <option value={3}>3 Cards</option>
                  <option value={6}>6 Cards</option>
                  <option value={9}>9 Cards</option>
                </select>
              </div>

              {/* Copy Code button */}
              <button 
                onClick={handleCopy}
                className="btn btn-primary w-100 py-2.5 rounded-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm"
                style={{ backgroundColor: "#ff3c6a", borderColor: "#ff3c6a" }}
              >
                {copied ? (
                  <span>Copied!</span>
                ) : (
                  <>
                    <Copy size={16} />
                    <span>Copy CSS &amp; HTML</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sandbox & Code Output */}
          <div className="col-12 col-xl-8 d-flex flex-column gap-4">
            
            {/* Sandbox Canvas */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white border border-light flex-grow-1">
              <h6 className="fw-bold text-dark mb-4 d-flex align-items-center gap-2 border-bottom border-light pb-3">
                <Eye size={16} className="text-primary" />
                <span>Canvas Live Preview</span>
              </h6>

              <div 
                className="sandbox-grid"
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${cols}, 1fr)`,
                  gap: `${gap}px`
                }}
              >
                {mockCards.map(card => (
                  <div 
                    key={card.id}
                    className="sandbox-card p-4 transition-all"
                    style={{
                      background: "white",
                      borderRadius: `${borderRadius}px`,
                      border: "1px solid rgba(0,0,0,0.06)",
                      borderTop: `4px solid ${primaryColor}`,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.03)"
                    }}
                  >
                    <div className="d-flex align-items-center gap-2 mb-2 text-muted" style={{ fontSize: "11px" }}>
                      <span className="p-1 rounded bg-light text-uppercase fw-bold" style={{ fontSize: "9px" }}>Mockup</span>
                    </div>
                    <h6 className="fw-bold text-dark mb-2">{card.title}</h6>
                    <p className="text-muted small mb-0" style={{ lineHeight: "1.5" }}>{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Generated Code Panel */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-dark text-white border-0">
              <h6 className="fw-bold text-white mb-3 d-flex align-items-center gap-2 pb-2 border-bottom border-secondary">
                <Code size={16} className="text-primary" />
                <span>Generated CSS Stylesheet</span>
              </h6>
              <pre className="m-0 p-3 rounded bg-black text-info font-monospace overflow-auto" style={{ fontSize: "13px", maxH: "200px" }}>
                {generatedCSS}
              </pre>
            </div>

          </div>
        </div>

      </div>

      <style>{`
        .form-range::-webkit-slider-thumb {
          background: #ff3c6a;
        }
        .form-range::-moz-range-thumb {
          background: #ff3c6a;
        }
        .sandbox-card {
          transition: transform 0.2s ease-in-out;
        }
        .sandbox-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.06) !important;
        }
      `}</style>
    </FreelancerDashboardLayout>
  );
}
