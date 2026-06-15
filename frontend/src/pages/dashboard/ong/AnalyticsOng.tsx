import React, { useState } from 'react';

type Period = '7d' | '30d' | '3m' | '1a';
type StatusFilter = 'todos' | 'em-breve' | 'em-andamento' | 'concluido';

const PERIOD_LABELS: Record<Period, string> = {
  '7d': '7 dias', '30d': '30 dias', '3m': '3 meses', '1a': '1 ano',
};

const STATUS_LABELS: Record<StatusFilter, string> = {
  todos: 'Todos', 'em-breve': 'Em Breve', 'em-andamento': 'Em Andamento', concluido: 'Concluído',
};

const STATUS_COLORS: Record<StatusFilter, string> = {
  todos: '#16a34a', 'em-breve': '#2563eb', 'em-andamento': '#f97316', concluido: '#6b7280',
};

type DataRow = { inscritos: string; inscritosTrend: string; checkin: string; avaliacao: number; bars: number[] };

const DATA: Record<Period, Record<StatusFilter, DataRow>> = {
  '7d': {
    todos:          { inscritos: '28',  inscritosTrend: '↑ 6% esta semana',  checkin: '76%', avaliacao: 4.6, bars: [20,30,60,40] },
    'em-breve':     { inscritos: '14',  inscritosTrend: 'Pré-inscrições',     checkin: '—',   avaliacao: 4.5, bars: [10,20,40,30] },
    'em-andamento': { inscritos: '10',  inscritosTrend: 'Em campo agora',     checkin: '80%', avaliacao: 4.7, bars: [40,60,80,70] },
    concluido:      { inscritos: '4',   inscritosTrend: 'Finalizadas',        checkin: '92%', avaliacao: 4.9, bars: [60,70,90,80] },
  },
  '30d': {
    todos:          { inscritos: '120', inscritosTrend: '↑ 18% este mês',    checkin: '80%', avaliacao: 4.7, bars: [25,45,75,55] },
    'em-breve':     { inscritos: '55',  inscritosTrend: 'Pré-inscrições',     checkin: '—',   avaliacao: 4.5, bars: [15,30,55,40] },
    'em-andamento': { inscritos: '40',  inscritosTrend: 'Em campo agora',     checkin: '82%', avaliacao: 4.7, bars: [35,55,80,65] },
    concluido:      { inscritos: '25',  inscritosTrend: 'Finalizadas',        checkin: '93%', avaliacao: 4.9, bars: [60,75,95,85] },
  },
  '3m': {
    todos:          { inscritos: '210', inscritosTrend: '↑ 22% no trimestre', checkin: '83%', avaliacao: 4.8, bars: [30,50,88,62] },
    'em-breve':     { inscritos: '85',  inscritosTrend: 'Pré-inscrições',     checkin: '—',   avaliacao: 4.5, bars: [20,35,60,45] },
    'em-andamento': { inscritos: '70',  inscritosTrend: 'Em campo agora',     checkin: '84%', avaliacao: 4.8, bars: [38,58,88,68] },
    concluido:      { inscritos: '55',  inscritosTrend: 'Finalizadas',        checkin: '94%', avaliacao: 4.9, bars: [65,80,96,88] },
  },
  '1a': {
    todos:          { inscritos: '340', inscritosTrend: '↑ 24% (últimos 30 dias)', checkin: '85%', avaliacao: 4.8, bars: [35,50,90,65] },
    'em-breve':     { inscritos: '120', inscritosTrend: 'Pré-inscrições',           checkin: '—',   avaliacao: 4.5, bars: [20,35,65,48] },
    'em-andamento': { inscritos: '110', inscritosTrend: 'Em campo agora',           checkin: '87%', avaliacao: 4.8, bars: [40,60,90,70] },
    concluido:      { inscritos: '110', inscritosTrend: 'Finalizadas',              checkin: '95%', avaliacao: 4.9, bars: [70,82,98,90] },
  },
};

const AnalyticsOng: React.FC = () => {
  const [period, setPeriod] = useState<Period>('1a');
  const [status, setStatus] = useState<StatusFilter>('todos');

  const d = DATA[period][status];
  const barColor = STATUS_COLORS[status];

  return (
    <div className="analytics-container">
      {/* Filtros */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 24, background: '#fff', borderRadius: 12, padding: '14px 18px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', marginRight: 4 }}>Período:</span>
        {(Object.keys(PERIOD_LABELS) as Period[]).map(p => (
          <button key={p} onClick={() => setPeriod(p)} style={{
            padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none',
            background: period === p ? '#16a34a' : '#f1f5f9', color: period === p ? '#fff' : '#374151',
            transition: 'all 0.15s',
          }}>{PERIOD_LABELS[p]}</button>
        ))}
        <div style={{ width: 1, height: 24, background: '#e5e7eb', margin: '0 4px' }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', marginRight: 4 }}>Status:</span>
        {(Object.keys(STATUS_LABELS) as StatusFilter[]).map(s => (
          <button key={s} onClick={() => setStatus(s)} style={{
            padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none',
            background: status === s ? STATUS_COLORS[s] : '#f1f5f9', color: status === s ? '#fff' : '#374151',
            transition: 'all 0.15s',
          }}>{STATUS_LABELS[s]}</button>
        ))}
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-title">Voluntários Inscritos</span>
            <div className="analytics-icon blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" /></svg>
            </div>
          </div>
          <div className="analytics-value">{d.inscritos}</div>
          <div className="analytics-trend trend-up">{d.inscritosTrend}</div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-title">Check-in (QR Code)</span>
            <div className="analytics-icon green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><rect x="7" y="7" width="3" height="3"/><rect x="14" y="7" width="3" height="3"/><rect x="7" y="14" width="3" height="3"/><rect x="14" y="14" width="3" height="3"/></svg>
            </div>
          </div>
          <div className="analytics-value">{d.checkin}</div>
          <div className="analytics-trend trend-up">Presença real no local</div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-title">Avaliação Média</span>
            <div className="analytics-icon yellow">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            </div>
          </div>
          <div className="analytics-value">{d.avaliacao}</div>
          <div className="rating-stars">
            {[1,2,3,4,5].map(i => (
              <svg key={i} viewBox="0 0 24 24" fill="currentColor" style={{ opacity: i <= Math.round(d.avaliacao) ? 1 : 0.3 }}>
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            ))}
          </div>
        </div>
      </div>

      <div className="analytics-chart-row">
        <div className="analytics-panel">
          <h3>Voluntários por Ação Social — {PERIOD_LABELS[period]}</h3>
          <div className="mock-chart">
            {d.bars.map((h, i) => (
              <div key={i} className="mock-bar" style={{ height: `${h}%`, background: barColor }} />
            ))}
          </div>
        </div>

        <div className="analytics-panel">
          <h3>Feedback Recente</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '8px', fontSize: '13px' }}>
              "A organização foi impecável e me senti muito útil ajudando os cães!"
              <div style={{ marginTop: '4px', color: '#888' }}>- Maria S.</div>
            </div>
            <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '8px', fontSize: '13px' }}>
              "Foi muito gratificante. Gostaria de mais ações aos finais de semana."
              <div style={{ marginTop: '4px', color: '#888' }}>- João P.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsOng;
