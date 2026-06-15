import React, { useState } from 'react';

type Period = '7d' | '30d' | '3m' | '6m';
type BeneficioFilter = 'todos' | 'desconto' | 'produto' | 'frete';

const PERIOD_LABELS: Record<Period, string> = {
  '7d': '7 dias', '30d': '30 dias', '3m': '3 meses', '6m': '6 meses',
};

const BENEFICIO_LABELS: Record<BeneficioFilter, string> = {
  todos: 'Todos', desconto: 'Desconto', produto: 'Produto Grátis', frete: 'Frete Grátis',
};

type DataRow = {
  gerados: string; resgatados: string; resgatadosTrend: string; alcancados: string;
  taxa: string; bars: number[];
  topBeneficios: { label: string; count: number; pct: number }[];
};

const DATA: Record<Period, Record<BeneficioFilter, DataRow>> = {
  '7d': {
    todos:    { gerados: '80',   resgatados: '52',  resgatadosTrend: '↑ 3 hoje',  alcancados: '40',  taxa: '65%', bars: [8,12,18,30,22],  topBeneficios: [{ label: '15% OFF (Geral)', count: 30, pct: 75 }, { label: 'Bebida Grátis', count: 14, pct: 35 }, { label: 'Frete Grátis', count: 8, pct: 20 }] },
    desconto: { gerados: '50',   resgatados: '35',  resgatadosTrend: '↑ 2 hoje',  alcancados: '28',  taxa: '70%', bars: [5,8,12,22,16],   topBeneficios: [{ label: '15% OFF (Geral)', count: 22, pct: 80 }, { label: '10% OFF (App)', count: 10, pct: 36 }, { label: '5% OFF (Site)', count: 3, pct: 12 }] },
    produto:  { gerados: '18',   resgatados: '12',  resgatadosTrend: '↑ 1 hoje',  alcancados: '10',  taxa: '67%', bars: [2,3,4,6,4],       topBeneficios: [{ label: 'Bebida Grátis', count: 8, pct: 80 }, { label: 'Sobremesa Grátis', count: 4, pct: 40 }] },
    frete:    { gerados: '12',   resgatados: '5',   resgatadosTrend: '1 hoje',    alcancados: '4',   taxa: '42%', bars: [1,1,2,2,2],       topBeneficios: [{ label: 'Frete Grátis (Acima R$50)', count: 5, pct: 100 }] },
  },
  '30d': {
    todos:    { gerados: '280',  resgatados: '195', resgatadosTrend: '↑ 15 hoje', alcancados: '145', taxa: '70%', bars: [10,25,35,65,50],  topBeneficios: [{ label: '15% OFF (Geral)', count: 120, pct: 80 }, { label: 'Bebida Grátis', count: 50, pct: 33 }, { label: 'Frete Grátis', count: 25, pct: 17 }] },
    desconto: { gerados: '180',  resgatados: '130', resgatadosTrend: '↑ 10 hoje', alcancados: '100', taxa: '72%', bars: [8,18,26,48,38],   topBeneficios: [{ label: '15% OFF (Geral)', count: 85, pct: 82 }, { label: '10% OFF (App)', count: 35, pct: 34 }, { label: '5% OFF (Site)', count: 10, pct: 10 }] },
    produto:  { gerados: '62',   resgatados: '42',  resgatadosTrend: '↑ 4 hoje',  alcancados: '35',  taxa: '68%', bars: [2,5,7,14,10],     topBeneficios: [{ label: 'Bebida Grátis', count: 28, pct: 80 }, { label: 'Sobremesa Grátis', count: 14, pct: 40 }] },
    frete:    { gerados: '38',   resgatados: '23',  resgatadosTrend: '↑ 1 hoje',  alcancados: '18',  taxa: '61%', bars: [1,3,4,7,5],       topBeneficios: [{ label: 'Frete Grátis (Acima R$50)', count: 23, pct: 100 }] },
  },
  '3m': {
    todos:    { gerados: '650',  resgatados: '420', resgatadosTrend: '↑ 15 hoje', alcancados: '300', taxa: '65%', bars: [10,28,38,78,58],  topBeneficios: [{ label: '15% OFF (Geral)', count: 260, pct: 80 }, { label: 'Bebida Grátis', count: 105, pct: 32 }, { label: 'Frete Grátis', count: 55, pct: 17 }] },
    desconto: { gerados: '420',  resgatados: '290', resgatadosTrend: '↑ 11 hoje', alcancados: '210', taxa: '69%', bars: [8,22,30,62,46],   topBeneficios: [{ label: '15% OFF (Geral)', count: 190, pct: 81 }, { label: '10% OFF (App)', count: 75, pct: 32 }, { label: '5% OFF (Site)', count: 25, pct: 11 }] },
    produto:  { gerados: '145',  resgatados: '90',  resgatadosTrend: '↑ 3 hoje',  alcancados: '65',  taxa: '62%', bars: [2,5,7,16,11],     topBeneficios: [{ label: 'Bebida Grátis', count: 60, pct: 80 }, { label: 'Sobremesa Grátis', count: 30, pct: 40 }] },
    frete:    { gerados: '85',   resgatados: '40',  resgatadosTrend: '↑ 1 hoje',  alcancados: '30',  taxa: '47%', bars: [1,2,3,6,4],       topBeneficios: [{ label: 'Frete Grátis (Acima R$50)', count: 40, pct: 100 }] },
  },
  '6m': {
    todos:    { gerados: '1.000', resgatados: '650', resgatadosTrend: '↑ 15 hoje', alcancados: '480', taxa: '65%', bars: [10,30,40,80,60], topBeneficios: [{ label: '15% OFF (Geral)', count: 400, pct: 80 }, { label: 'Bebida Grátis', count: 150, pct: 40 }, { label: 'Frete Grátis', count: 100, pct: 20 }] },
    desconto: { gerados: '650',  resgatados: '440', resgatadosTrend: '↑ 12 hoje', alcancados: '330', taxa: '68%', bars: [8,24,32,64,48],   topBeneficios: [{ label: '15% OFF (Geral)', count: 285, pct: 82 }, { label: '10% OFF (App)', count: 115, pct: 33 }, { label: '5% OFF (Site)', count: 40, pct: 11 }] },
    produto:  { gerados: '220',  resgatados: '135', resgatadosTrend: '↑ 2 hoje',  alcancados: '100', taxa: '61%', bars: [2,5,7,16,11],     topBeneficios: [{ label: 'Bebida Grátis', count: 90, pct: 81 }, { label: 'Sobremesa Grátis', count: 45, pct: 40 }] },
    frete:    { gerados: '130',  resgatados: '75',  resgatadosTrend: '↑ 1 hoje',  alcancados: '55',  taxa: '58%', bars: [1,2,3,6,4],       topBeneficios: [{ label: 'Frete Grátis (Acima R$50)', count: 75, pct: 100 }] },
  },
};

const AnalyticsEmpresa: React.FC = () => {
  const [period, setPeriod] = useState<Period>('6m');
  const [beneficio, setBeneficio] = useState<BeneficioFilter>('todos');

  const d = DATA[period][beneficio];

  return (
    <div className="analytics-container">
      {/* Filtros */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 24, background: '#fff', borderRadius: 12, padding: '14px 18px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', marginRight: 4 }}>Período:</span>
        {(Object.keys(PERIOD_LABELS) as Period[]).map(p => (
          <button key={p} onClick={() => setPeriod(p)} style={{
            padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none',
            background: period === p ? '#f97316' : '#f1f5f9', color: period === p ? '#fff' : '#374151',
            transition: 'all 0.15s',
          }}>{PERIOD_LABELS[p]}</button>
        ))}
        <div style={{ width: 1, height: 24, background: '#e5e7eb', margin: '0 4px' }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', marginRight: 4 }}>Benefício:</span>
        <select value={beneficio} onChange={e => setBeneficio(e.target.value as BeneficioFilter)} style={{
          padding: '5px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600, border: '1.5px solid #e5e7eb',
          background: '#fff', color: '#374151', cursor: 'pointer', outline: 'none',
        }}>
          {(Object.keys(BENEFICIO_LABELS) as BeneficioFilter[]).map(b => (
            <option key={b} value={b}>{BENEFICIO_LABELS[b]}</option>
          ))}
        </select>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-title">Cupons Gerados</span>
            <div className="analytics-icon orange">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 5.5A3.5 3.5 0 0 0 18.5 9V20H5.5A3.5 3.5 0 0 0 2 16.5v-11C2 4.12 3.12 3 4.5 3H15c0 1.38 1.12 2.5 2.5 2.5Z"/></svg>
            </div>
          </div>
          <div className="analytics-value">{d.gerados}</div>
          <div className="analytics-trend trend-up">Disponibilizados no sistema</div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-title">Cupons Resgatados</span>
            <div className="analytics-icon green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3" /></svg>
            </div>
          </div>
          <div className="analytics-value">{d.resgatados}</div>
          <div className="analytics-trend trend-up">{d.resgatadosTrend}</div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-title">Pessoas Alcançadas</span>
            <div className="analytics-icon blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" /></svg>
            </div>
          </div>
          <div className="analytics-value">{d.alcancados}</div>
          <div className="analytics-trend trend-up">Novos clientes únicos</div>
        </div>
      </div>

      <div className="analytics-chart-row">
        <div className="analytics-panel">
          <h3>Resgate Mensal (Taxa de Conversão {d.taxa})</h3>
          <div className="mock-chart">
            {d.bars.map((h, i) => (
              <div key={i} className="mock-bar" style={{ height: `${h}%`, background: '#f97316' }} />
            ))}
          </div>
        </div>

        <div className="analytics-panel">
          <h3>Top Benefícios — {BENEFICIO_LABELS[beneficio]}</h3>
          {d.topBeneficios.map((b) => (
            <div key={b.label} className="analytics-list-item">
              <div className="ali-header"><span>{b.label}</span><span>{b.count}</span></div>
              <div className="ali-progress-bg">
                <div className="ali-progress-fill" style={{ width: `${b.pct}%`, background: '#f97316' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsEmpresa;
