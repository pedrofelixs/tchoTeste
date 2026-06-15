import React, { useState, useEffect, useCallback } from 'react';
import {
  getMinhasAcoesSociais,
  getInscricoesByAcaoSocial,
  atualizarStatusInscricao,
  removerInscricao,
} from '../../../services/api';
import type { AcaoSocial, Inscricao } from '../../../services/api';
import { parseApiError, type ApiError } from '../shared/Perfil';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('pt-BR') : '—';

const STATUS_LABELS: Record<Inscricao['status'], string> = {
  pendente:   'Pendente',
  confirmada: 'Confirmada',
  'em-fila':  'Em Fila',
  presente:   'Presente',
  ausente:    'Ausente',
  cancelada:  'Cancelada',
};

const STATUS_COLOR: Record<Inscricao['status'], string> = {
  pendente:   '#6b7280',
  confirmada: '#2563eb',
  'em-fila':  '#d97706',
  presente:   '#16a34a',
  ausente:    '#dc2626',
  cancelada:  '#9ca3af',
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const IconCheck = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const IconX = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const IconTrash = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6M9 6V4h6v2" />
  </svg>
);

// ─── Component ────────────────────────────────────────────────────────────────
const Inscricoes: React.FC = () => {
  const [acoes, setAcoes] = useState<AcaoSocial[]>([]);
  const [acaoSelecionada, setAcaoSelecionada] = useState<AcaoSocial | null>(null);
  const [inscricoes, setInscricoes] = useState<Inscricao[]>([]);
  const [loadingAcoes, setLoadingAcoes] = useState(true);
  const [loadingInscricoes, setLoadingInscricoes] = useState(false);
  const [updating, setUpdating] = useState<number | null>(null);
  const [apiError, setApiError] = useState<ApiError | null>(null);

  // ── Carrega ações da ONG ──
  useEffect(() => {
    setLoadingAcoes(true);
    getMinhasAcoesSociais()
      .then(setAcoes)
      .catch((err: any) => setApiError(parseApiError(err)))
      .finally(() => setLoadingAcoes(false));
  }, []);

  // ── Carrega inscrições ao selecionar ação ──
  const selecionarAcao = useCallback(async (acao: AcaoSocial) => {
    setAcaoSelecionada(acao);
    setInscricoes([]);
    setApiError(null);
    setLoadingInscricoes(true);
    try {
      const data = await getInscricoesByAcaoSocial(acao.id);
      setInscricoes(data);
    } catch (err: any) {
      setApiError(parseApiError(err));
    } finally {
      setLoadingInscricoes(false);
    }
  }, []);

  // ── Atualiza status de uma inscrição ──
  const atualizarStatus = async (inscricao: Inscricao, novoStatus: Inscricao['status']) => {
    if (!acaoSelecionada) return;
    setUpdating(inscricao.id);
    setApiError(null);
    try {
      const resultado = await atualizarStatusInscricao(acaoSelecionada.id, inscricao.id, novoStatus, inscricao.tipo);
      setInscricoes((prev) =>
        prev.map((i) => (i.id === inscricao.id && i.tipo === inscricao.tipo ? resultado : i))
      );
    } catch (err: any) {
      setApiError(parseApiError(err));
    } finally {
      setUpdating(null);
    }
  };

  // ── Contadores ──
  const presentes = inscricoes.filter((i) => i.status === 'presente').length;
  const ausentes  = inscricoes.filter((i) => i.status === 'ausente').length;
  const pendentes = inscricoes.filter((i) => i.status === 'pendente' || i.status === 'confirmada').length;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px', alignItems: 'start' }}>

      {/* ── Coluna esquerda: lista de ações ── */}
      <div className="crm-list-card" style={{ minHeight: 400 }}>
        <div className="crm-list-header">
          <span className="crm-list-title">Ações Sociais</span>
          {!loadingAcoes && (
            <span className="crm-list-count">{acoes.length}</span>
          )}
        </div>

        {loadingAcoes ? (
          <div className="crm-loading"><div className="crm-spinner" />Carregando...</div>
        ) : acoes.length === 0 ? (
          <div className="crm-empty">Nenhuma ação cadastrada.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 0' }}>
            {acoes.map((acao) => (
              <button
                key={acao.id}
                onClick={() => selecionarAcao(acao)}
                style={{
                  textAlign: 'left',
                  padding: '10px 16px',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  background: acaoSelecionada?.id === acao.id ? '#e8f5e9' : 'transparent',
                  borderLeft: acaoSelecionada?.id === acao.id ? '3px solid #16a34a' : '3px solid transparent',
                  transition: 'background 0.15s',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#111' }}>{acao.titulo}</div>
                <div style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: 2 }}>
                  {acao.local || 'Local não definido'}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Coluna direita: lista de inscritos ── */}
      <div>
        {/* Erro */}
        {apiError && (
          <div className="crm-error-banner" style={{ marginBottom: 16 }}>
            <div>
              <strong>⚠ {apiError.message}</strong>
              {apiError.details && (
                <span style={{ display: 'block', marginTop: 4, fontSize: '0.85em', opacity: 0.9 }}>
                  {apiError.details}
                </span>
              )}
            </div>
            <button onClick={() => setApiError(null)}>✕</button>
          </div>
        )}

        {!acaoSelecionada ? (
          <div className="crm-list-card">
            <div className="crm-empty" style={{ padding: '60px 0' }}>
              Selecione uma ação social para ver os inscritos.
            </div>
          </div>
        ) : (
          <div className="crm-list-card">
            <div className="crm-list-header">
              <span className="crm-list-title">{acaoSelecionada.titulo}</span>
              {!loadingInscricoes && (
                <div style={{ display: 'flex', gap: 10, fontSize: '0.82rem' }}>
                  <span style={{ color: '#16a34a', fontWeight: 600 }}>✓ {presentes}</span>
                  <span style={{ color: '#dc2626', fontWeight: 600 }}>✗ {ausentes}</span>
                  <span style={{ color: '#6b7280' }}>⏳ {pendentes}</span>
                </div>
              )}
            </div>

            {loadingInscricoes ? (
              <div className="crm-loading"><div className="crm-spinner" />Carregando inscritos...</div>
            ) : inscricoes.length === 0 ? (
              <div className="crm-empty">Nenhum voluntário inscrito nesta ação.</div>
            ) : (
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Voluntário</th>
                    <th>E-mail</th>
                    <th>Inscrito em</th>
                    <th>Status</th>
                    <th>Check-in</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {inscricoes.map((inscricao) => (
                    <tr key={inscricao.id}>
                      <td style={{ fontWeight: 600 }}>{inscricao.nomeVoluntario}</td>
                      <td style={{ color: '#6b7280', fontSize: '0.88rem' }}>{inscricao.emailVoluntario}</td>
                      <td style={{ fontSize: '0.85rem' }}>{formatDate(inscricao.inscritoEm)}</td>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '2px 10px',
                            borderRadius: 12,
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            background: `${STATUS_COLOR[inscricao.status]}22`,
                            color: STATUS_COLOR[inscricao.status],
                          }}
                        >
                          {STATUS_LABELS[inscricao.status]}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                        {inscricao.checkInEm ? formatDate(inscricao.checkInEm) : '—'}
                      </td>
                      <td>
                        <div className="crm-table-actions">
                          <button
                            className="btn-action"
                            disabled={inscricao.status === 'presente' || updating === inscricao.id}
                            onClick={() => atualizarStatus(inscricao, 'presente')}
                            style={{
                              background: '#dcfce7',
                              color: '#16a34a',
                              border: '1px solid #bbf7d0',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                              opacity: inscricao.status === 'presente' ? 0.5 : 1,
                            }}
                            title="Marcar como Presente"
                          >
                            <IconCheck /> Presente
                          </button>
                          <button
                            className="btn-action"
                            disabled={inscricao.status === 'ausente' || updating === inscricao.id}
                            onClick={() => atualizarStatus(inscricao, 'ausente')}
                            style={{
                              background: '#fee2e2',
                              color: '#dc2626',
                              border: '1px solid #fecaca',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                              opacity: inscricao.status === 'ausente' ? 0.5 : 1,
                            }}
                            title="Marcar como Ausente"
                          >
                            <IconX /> Ausente
                          </button>
                          <button
                            className="btn-action"
                            disabled={updating === inscricao.id}
                            onClick={async () => {
                              if (!confirm(`Remover ${inscricao.nomeVoluntario} desta ação? Esta ação é irreversível.`)) return;
                              setUpdating(inscricao.id);
                              try {
                                await removerInscricao(acaoSelecionada!.id, inscricao.id, inscricao.tipo);
                                setInscricoes(prev => prev.filter(i => !(i.id === inscricao.id && i.tipo === inscricao.tipo)));
                              } catch (err: any) {
                                setApiError(parseApiError(err));
                              } finally {
                                setUpdating(null);
                              }
                            }}
                            style={{
                              background: '#f3f4f6',
                              color: '#6b7280',
                              border: '1px solid #d1d5db',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                              opacity: inscricao.status === 'cancelada' ? 0.5 : 1,
                            }}
                            title="Remover voluntário"
                          >
                            <IconTrash /> Remover
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Inscricoes;
