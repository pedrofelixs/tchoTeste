import React, { useState } from 'react';

type Period = '7d' | '30d' | '3m' | '6m' | '1a';
type UserType = 'todos' | 'voluntario' | 'ong' | 'empresa';

const PERIOD_LABELS: Record<Period, string> = {
  '7d': '7 dias', '30d': '30 dias', '3m': '3 meses', '6m': '6 meses', '1a': '1 ano',
};

const DATA: Record<Period, Record<UserType, {
  users: string; userTrend: string;
  acoes: number; acoesTrend: string;
  horas: string;
  bars: number[];
  cupons: string;
}>> = {
  '7d': {
    todos:      { users: '48',    userTrend: '↑ 3% esta semana', acoes: 2,   acoesTrend: '↑ 2 novas',  horas: '390',   bars: [28,32,30,36,38,40], cupons: '310'   },
    voluntario: { users: '36',    userTrend: '75% do total',      acoes: 2,   acoesTrend: '↑ 2 novas',  horas: '390',   bars: [22,26,24,28,30,32], cupons: '280'   },
    ong:        { users: '7',     userTrend: '14.5% do total',    acoes: 2,   acoesTrend: '↑ 2 novas',  horas: '390',   bars: [4,5,4,6,5,7],       cupons: '20'    },
    empresa:    { users: '5',     userTrend: '10.5% do total',    acoes: 2,   acoesTrend: '↑ 2 novas',  horas: '390',   bars: [3,4,3,4,4,5],       cupons: '10'    },
  },
  '30d': {
    todos:      { users: '186',   userTrend: '↑ 8% este mês',    acoes: 12,  acoesTrend: '↑ 5 novas',  horas: '1.8K',  bars: [25,35,50,42,60,70], cupons: '1.200' },
    voluntario: { users: '142',   userTrend: '76% do total',      acoes: 12,  acoesTrend: '↑ 5 novas',  horas: '1.8K',  bars: [20,28,40,32,48,55], cupons: '1.100' },
    ong:        { users: '27',    userTrend: '14.5% do total',    acoes: 12,  acoesTrend: '↑ 5 novas',  horas: '1.8K',  bars: [3,5,7,6,9,11],      cupons: '70'    },
    empresa:    { users: '17',    userTrend: '9.5% do total',     acoes: 12,  acoesTrend: '↑ 5 novas',  horas: '1.8K',  bars: [2,3,4,4,5,6],       cupons: '30'    },
  },
  '3m': {
    todos:      { users: '524',   userTrend: '↑ 10% no trimestre', acoes: 38, acoesTrend: '↑ 12 novas', horas: '5.2K',  bars: [20,32,48,42,62,78], cupons: '3.100' },
    voluntario: { users: '400',   userTrend: '76% do total',      acoes: 38,  acoesTrend: '↑ 12 novas', horas: '5.2K',  bars: [16,26,38,34,50,62], cupons: '2.900' },
    ong:        { users: '76',    userTrend: '14.5% do total',    acoes: 38,  acoesTrend: '↑ 12 novas', horas: '5.2K',  bars: [3,4,7,6,9,13],      cupons: '140'   },
    empresa:    { users: '48',    userTrend: '9.5% do total',     acoes: 38,  acoesTrend: '↑ 12 novas', horas: '5.2K',  bars: [2,3,5,4,6,8],       cupons: '60'    },
  },
  '6m': {
    todos:      { users: '896',   userTrend: '↑ 11% no semestre', acoes: 98, acoesTrend: '↑ 3 novas',  horas: '8.9K',  bars: [18,30,44,54,68,82], cupons: '5.800' },
    voluntario: { users: '685',   userTrend: '76.5% do total',    acoes: 98,  acoesTrend: '↑ 3 novas',  horas: '8.9K',  bars: [14,24,34,42,52,64], cupons: '5.400' },
    ong:        { users: '130',   userTrend: '14.5% do total',    acoes: 98,  acoesTrend: '↑ 3 novas',  horas: '8.9K',  bars: [2,4,7,9,12,14],     cupons: '280'   },
    empresa:    { users: '81',    userTrend: '9% do total',       acoes: 98,  acoesTrend: '↑ 3 novas',  horas: '8.9K',  bars: [2,3,4,5,6,8],       cupons: '120'   },
  },
  '1a': {
    todos:      { users: '1.240', userTrend: '↑ 12% este mês',   acoes: 210, acoesTrend: '↑ 5 novas', horas: '12.5K', bars: [30,45,55,40,70,85], cupons: '8.400' },
    voluntario: { users: '950',   userTrend: '76.6% do total',    acoes: 210, acoesTrend: '↑ 5 novas', horas: '12.5K', bars: [23,34,42,30,54,65], cupons: '7.900' },
    ong:        { users: '180',   userTrend: '14.5% do total',    acoes: 210, acoesTrend: '↑ 5 novas', horas: '12.5K', bars: [4,7,9,7,12,15],     cupons: '380'   },
    empresa:    { users: '110',   userTrend: '8.9% do total',     acoes: 210, acoesTrend: '↑ 5 novas', horas: '12.5K', bars: [3,4,5,4,6,8],       cupons: '120'   },
  },
};

const FilterBar: React.FC<{
  period: Period; onPeriod: (p: Period) => void;
  userType: UserType; onUserType: (t: UserType) => void;
}> = ({ period, onPeriod, userType, onUserType }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 24, background: '#fff', borderRadius: 12, padding: '14px 18px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
    <span style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', marginRight: 4 }}>Período:</span>
    {(Object.keys(PERIOD_LABELS) as Period[]).map(p => (
      <button key={p} onClick={() => onPeriod(p)} style={{
        padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none',
        background: period === p ? '#2563eb' : '#f1f5f9', color: period === p ? '#fff' : '#374151',
        transition: 'all 0.15s',
      }}>{PERIOD_LABELS[p]}</button>
    ))}
    <div style={{ width: 1, height: 24, background: '#e5e7eb', margin: '0 4px' }} />
    <span style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', marginRight: 4 }}>Perfil:</span>
    <select value={userType} onChange={e => onUserType(e.target.value as UserType)} style={{
      padding: '5px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600, border: '1.5px solid #e5e7eb',
      background: '#fff', color: '#374151', cursor: 'pointer', outline: 'none',
    }}>
      <option value="todos">Todos</option>
      <option value="voluntario">Voluntários</option>
      <option value="ong">ONGs</option>
      <option value="empresa">Empresas</option>
    </select>
  </div>
);

const AnalyticsAdmin: React.FC = () => {
  const [period, setPeriod] = useState<Period>('1a');
  const [userType, setUserType] = useState<UserType>('todos');

  const d = DATA[period][userType];

  return (
    <div className="analytics-container">
      <FilterBar period={period} onPeriod={setPeriod} userType={userType} onUserType={setUserType} />

      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-title">Total de Usuários</span>
            <div className="analytics-icon blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>
            </div>
          </div>
          <div className="analytics-value">{d.users}</div>
          <div className="analytics-trend trend-up">{d.userTrend}</div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-title">Ações Sociais Concluídas</span>
            <div className="analytics-icon green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3" /></svg>
            </div>
          </div>
          <div className="analytics-value">{d.acoes}</div>
          <div className="analytics-trend trend-up">{d.acoesTrend}</div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-header">
            <span className="analytics-title">Total de Horas Doadas</span>
            <div className="analytics-icon purple">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
          </div>
          <div className="analytics-value">{d.horas}</div>
          <div className="analytics-trend trend-up">Impacto gerado</div>
        </div>
      </div>

      <div className="analytics-chart-row">
        <div className="analytics-panel">
          <h3>Crescimento de Engajamento — {PERIOD_LABELS[period]}</h3>
          <div className="mock-chart">
            {d.bars.map((h, i) => (
              <div key={i} className="mock-bar" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>

        <div className="analytics-panel">
          <h3>Cupons Resgatados (Sistema)</h3>
          <div className="analytics-value" style={{ fontSize: '42px', marginTop: '30px' }}>{d.cupons}</div>
          <p style={{ color: '#666', fontSize: '14px' }}>Cupons validados nas empresas parceiras da TCHO.</p>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsAdmin;
