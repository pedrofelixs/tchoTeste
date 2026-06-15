import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCatalogoCupons, emitirCupom, getMe, type RegraCupom } from '../services/api';
import '../pages/dashboard/Dashboard.css';

// Ícone simples de Loja/Catálogo
const StoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#0d6efd', marginRight: '8px' }}>
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const CoinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px', color: '#eab308' }}>
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="8" x2="12" y2="16"></line>
    <line x1="8" y1="12" x2="16" y2="12"></line>
  </svg>
);

const CatalogoRecompensas: React.FC = () => {
  const [regras, setRegras] = useState<RegraCupom[]>([]);
  const [saldoPontos, setSaldoPontos] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [regraSelecionada, setRegraSelecionada] = useState<RegraCupom | null>(null);
  const [isResgatando, setIsResgatando] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([getCatalogoCupons(), getMe()])
      .then(([regrasData, userData]) => {
        setRegras(regrasData);
        setSaldoPontos(userData.saldoPontos || 0);
      })
      .catch(() => setError('Não foi possível carregar o catálogo de recompensas.'))
      .finally(() => setLoading(false));
  }, []);

  const handleResgatar = async () => {
    if (!regraSelecionada) return;
    setIsResgatando(true);
    
    try {
      const cupom = await emitirCupom(regraSelecionada.id);
      
      // Atualizar Pontos após o resgate
      const user = await getMe();
      setSaldoPontos(user.saldoPontos || 0);

      alert('Cupom resgatado com sucesso! Você também receberá uma cópia no seu e-mail.');
      navigate(`/dashboard/cupom/${cupom.id}`);
    } catch (err: any) {
      alert(err.message || 'Saldo insuficiente ou erro ao processar o resgate.');
      setRegraSelecionada(null);
    } finally {
      setIsResgatando(false);
    }
  };

  const regrasAtivas = regras.filter(r => r.ativo !== false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* ── HEADER ── */}
      <div className="crm-form-card" style={{ marginBottom: 0 }}>
        <h2 className="crm-form-title" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: '16px' }}>
          <StoreIcon />
          Catálogo de Recompensas
        </h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: 0, marginTop: '-4px' }}>
          Troque os pontos que você acumulou em ações sociais por benefícios incríveis oferecidos por nossos parceiros. Seu saldo atual é de <strong>{saldoPontos} pontos</strong>.
        </p>
      </div>

      {/* ── GRID DE RECOMPENSAS ── */}
      {loading ? (
        <div className="crm-list-card">
          <div className="crm-loading">
            <div className="crm-spinner"></div>
            Carregando catálogo...
          </div>
        </div>
      ) : error ? (
        <div className="crm-list-card">
          <div className="crm-empty" style={{ color: '#dc2626' }}>{error}</div>
        </div>
      ) : regrasAtivas.length === 0 ? (
        <div className="crm-list-card">
          <div className="crm-empty">
            No momento, não há novas recompensas disponíveis no catálogo.<br/>
            <span style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginTop: '6px' }}>
              Volte novamente mais tarde!
            </span>
          </div>
        </div>
      ) : (
        <div className="inicio-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
          {regrasAtivas.map((regra) => {
            const hasSufficientPoints = saldoPontos >= (regra.pontosNecessarios || 0);
            
            return (
              <div key={regra.id} className="inicio-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', opacity: hasSufficientPoints ? 1 : 0.6 }}>
                <div>
                  <span className={`inicio-badge ${hasSufficientPoints ? 'badge-em-breve' : 'badge-concluido'}`} style={{ marginBottom: '12px', display: 'inline-flex', alignItems: 'center' }}>
                    <CoinIcon /> {regra.pontosNecessarios} Pontos
                  </span>
                  
                  <h3 style={{ fontSize: '18px', color: '#121212', marginBottom: '8px' }}>
                    {regra.descricao}
                  </h3>
                  
                  <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
                    Disponíveis: <strong>{regra.limiteUso} un.</strong>
                  </div>
                </div>

                <div className="inicio-card-meta" style={{ justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                    Validade:<br/>{regra.dataValidade ? new Date(regra.dataValidade).toLocaleDateString('pt-BR') : 'Indeterminada'}
                  </span>
                  {hasSufficientPoints ? (
                    <button 
                      className="crm-btn-primary" 
                      style={{ padding: '8px 16px', fontSize: '13px' }}
                      onClick={() => setRegraSelecionada(regra)}
                    >
                      Resgatar
                    </button>
                  ) : (
                    <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: 600 }}>
                      Saldo Insuficiente
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── MODAL CRM DE CONFIRMAÇÃO ── */}
      {regraSelecionada && (
        <div className="crm-modal-overlay">
          <div className="crm-modal">
            <div className="crm-modal-icon confirm" style={{ width: '48px', height: '48px', margin: '0 auto 16px' }}>
               <CoinIcon style={{ width: '24px', height: '24px', marginRight: 0 }} />
            </div>
            
            <h3 className="crm-modal-title">Confirmar Resgate</h3>
            <p className="crm-modal-body">
              Você está prestes a resgatar <strong>{regraSelecionada.descricao}</strong>.<br/>
              Isso irá descontar <strong>{regraSelecionada.pontosNecessarios} pontos</strong> do seu saldo. Deseja continuar?
            </p>
            
            <div className="crm-modal-actions">
              <button 
                className="crm-btn-cancel" 
                onClick={() => setRegraSelecionada(null)}
                disabled={isResgatando}
              >
                Cancelar
              </button>
              <button 
                className="crm-btn-primary" 
                onClick={handleResgatar}
                disabled={isResgatando}
              >
                {isResgatando ? 'Processando...' : 'Confirmar Resgate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CatalogoRecompensas;