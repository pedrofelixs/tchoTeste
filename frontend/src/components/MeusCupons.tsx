import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMeusCupons, type Cupom } from '../services/api';

const TicketIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#0d6efd', marginRight: '8px' }}>
    <path d="M15 5v2m0 10v2M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V7z"></path>
  </svg>
);

const ExternalLinkIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '4px' }}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
    <polyline points="15 3 21 3 21 9"></polyline>
    <line x1="10" y1="14" x2="21" y2="3"></line>
  </svg>
);

const MeusCupons: React.FC = () => {
  const [cupons, setCupons] = useState<Cupom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [abaAtiva, setAbaAtiva] = useState<'disponiveis' | 'utilizados'>('disponiveis');

  useEffect(() => {
    getMeusCupons()
      .then(setCupons)
      .catch(() => setError('Não foi possível carregar a sua carteira de cupons.'))
      .finally(() => setLoading(false));
  }, []);

  const isVencido = (c: Cupom) => !c.resgatado && new Date(c.validadeEm) < new Date();

  const cuponsFiltrados = cupons.filter(c =>
    abaAtiva === 'disponiveis' ? !c.resgatado : c.resgatado
  );

  return (
    <>
      <div className="crm-form-card" style={{ marginBottom: '28px' }}>
        <h2 className="crm-form-title" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: '16px' }}>
          <TicketIcon />
          Minha Carteira de Cupons
        </h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px', marginTop: '-4px' }}>
          Aqui ficam armazenados todos os benefícios que você ganhou. Acesse o QR Code para ver os detalhes e baixar a imagem do cupom.
        </p>

        <div className="inicio-pills">
          <button
            className={`db-pill ${abaAtiva === 'disponiveis' ? 'db-pill--active' : ''}`}
            onClick={() => setAbaAtiva('disponiveis')}
          >
            Disponíveis ({cupons.filter(c => !c.resgatado).length})
          </button>
          <button
            className={`db-pill ${abaAtiva === 'utilizados' ? 'db-pill--active' : ''}`}
            onClick={() => setAbaAtiva('utilizados')}
          >
            Histórico ({cupons.filter(c => c.resgatado).length})
          </button>
        </div>
      </div>

      <div className="crm-list-card">
        <div className="crm-list-header">
          <h2 className="crm-list-title">
            {abaAtiva === 'disponiveis' ? 'Cupons Disponíveis' : 'Cupons Utilizados'}
          </h2>
          <span className="crm-list-count">{cuponsFiltrados.length} registros</span>
        </div>

        {loading ? (
          <div className="crm-loading"><div className="crm-spinner"></div>Buscando seus cupons...</div>
        ) : error ? (
          <div className="crm-empty" style={{ color: '#dc2626' }}>{error}</div>
        ) : cuponsFiltrados.length === 0 ? (
          <div className="crm-empty">
            Nenhum cupom encontrado nesta aba.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Benefício</th>
                  <th>Empresa</th>
                  <th>Emissão</th>
                  <th>Validade</th>
                  {abaAtiva === 'utilizados' && <th>Resgatado em</th>}
                  <th>Status</th>
                  {abaAtiva === 'disponiveis' && <th>Ação</th>}
                </tr>
              </thead>
              <tbody>
                {cuponsFiltrados.map(cupom => (
                  <tr key={cupom.id}>
                    <td style={{ fontWeight: 600, color: '#121212' }}>
                      {cupom.regrasCupom?.beneficio || '—'}
                    </td>
                    <td style={{ color: '#6b7280', fontSize: '0.88rem' }}>
                      {cupom.regrasCupom?.empresa?.nomeFantasia || cupom.regrasCupom?.empresa?.razaoSocial || '—'}
                    </td>
                    <td>{new Date(cupom.emitidoEm).toLocaleDateString('pt-BR')}</td>
                    <td>{new Date(cupom.validadeEm).toLocaleDateString('pt-BR')}</td>
                    {abaAtiva === 'utilizados' && (
                      <td>{cupom.resgatadoEm ? new Date(cupom.resgatadoEm).toLocaleDateString('pt-BR') : '—'}</td>
                    )}
                    <td>
                      <span className={`status-badge ${cupom.resgatado ? 'concluido' : isVencido(cupom) ? 'vencido' : 'em-andamento'}`}>
                        {cupom.resgatado ? 'Utilizado' : isVencido(cupom) ? 'Vencido' : 'Disponível'}
                      </span>
                    </td>
                    {abaAtiva === 'disponiveis' && (
                      <td>
                        <Link
                          to={`/dashboard/cupom/${cupom.id}`}
                          className="btn-action btn-action-edit"
                          style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
                        >
                          Ver Cupom <ExternalLinkIcon />
                        </Link>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default MeusCupons;
