import React, { useEffect, useMemo, useState } from 'react';
import { getAcoesSociais, getMinhasInscricoesVoluntario, inscreverAcaoSocial, desincreverAcaoSocial } from '../../../services/api';
import type { AcaoSocial, UserData, MinhaInscricao } from '../../../services/api';
import type { UserTipo } from '../Dashboard';
import { getUserName } from '../../../utils/auth';

interface InicioProps {
  user: UserData | null;
  tipo: UserTipo;
  loading?: boolean;
}

const STATUS_LABELS: Record<AcaoSocial['status'], string> = {
  'em-breve': 'Em Breve',
  'em-andamento': 'Em Andamento',
  concluido: 'Concluído',
};

const ROLE_GREETINGS: Record<UserTipo, string> = {
  voluntario: 'Pronto para fazer a diferença?',
  ong: 'Gerencie suas ações sociais abaixo.',
  empresa: 'Acompanhe as iniciativas sociais.',
  admin: 'Visão geral da plataforma.',
};

const formatDate = (iso: string) => {
  if (!iso) return '—';
  return new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

const Inicio: React.FC<InicioProps> = ({ user, tipo, loading: userLoading }) => {
  const [acoes, setAcoes] = useState<AcaoSocial[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | AcaoSocial['status']>('todos');
  const [minhasInscricoes, setMinhasInscricoes] = useState<MinhaInscricao[]>([]);
  const [inscricaoLoading, setInscricaoLoading] = useState<number | null>(null);
  const [selectedAcao, setSelectedAcao] = useState<AcaoSocial | null>(null);

  useEffect(() => {
    getAcoesSociais().then(setAcoes).catch(() => setAcoes([])).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tipo === 'voluntario') {
      getMinhasInscricoesVoluntario().then(setMinhasInscricoes).catch(() => {});
    }
  }, [tipo]);

  const stats = useMemo(() => ({
    total: acoes.length,
    emBreve: acoes.filter((a) => a.status === 'em-breve').length,
    emAndamento: acoes.filter((a) => a.status === 'em-andamento').length,
    concluido: acoes.filter((a) => a.status === 'concluido').length,
  }), [acoes]);

  const filtered = useMemo(() => acoes.filter((a) => {
    const q = search.toLowerCase();
    const matchQ = a.titulo.toLowerCase().includes(q) || a.descricao.toLowerCase().includes(q);
    const matchS = statusFilter === 'todos' || a.status === statusFilter;
    return matchQ && matchS;
  }), [acoes, search, statusFilter]);

  const isInscrito = (acaoId: number) => minhasInscricoes.some(i => i.acaoSocialId === acaoId);

  const handleInscrever = async (acaoId: number) => {
    setInscricaoLoading(acaoId);
    try {
      await inscreverAcaoSocial(acaoId);
      const updated = await getMinhasInscricoesVoluntario();
      setMinhasInscricoes(updated);
    } catch {
      // silencia erro — o usuário vê pelo estado não mudar
    } finally {
      setInscricaoLoading(null);
    }
  };

  const handleDesincrever = async (acaoId: number) => {
    setInscricaoLoading(acaoId);
    try {
      await desincreverAcaoSocial(acaoId);
      setMinhasInscricoes(prev => prev.filter(i => i.acaoSocialId !== acaoId));
    } catch {
      // silencia erro
    } finally {
      setInscricaoLoading(null);
    }
  };

  return (
    <div className="view-inicio">
      <div className="inicio-welcome">
        <h2>Olá, {(user?.nome || getUserName() || (userLoading ? '...' : 'visitante')).split(' ')[0]}!</h2>
        <p>{ROLE_GREETINGS[tipo]}</p>
      </div>

      <div className="inicio-stats">
        <div className="stat-box">
          <strong>{stats.total}</strong>
          <span>Ações cadastradas</span>
        </div>
        <div className="stat-box stat-box--blue">
          <strong>{stats.emBreve}</strong>
          <span>Em breve</span>
        </div>
        <div className="stat-box stat-box--green">
          <strong>{stats.emAndamento}</strong>
          <span>Em andamento</span>
        </div>
        <div className="stat-box stat-box--gray">
          <strong>{stats.concluido}</strong>
          <span>Concluídas</span>
        </div>
      </div>

      <div className="inicio-filters">
        <input
          type="text"
          className="inicio-search"
          placeholder="Buscar por título ou descrição..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="inicio-pills">
          {(['todos', 'em-breve', 'em-andamento', 'concluido'] as const).map((s) => (
            <button
              key={s}
              className={`db-pill ${statusFilter === s ? 'db-pill--active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === 'todos' ? 'Todos' : STATUS_LABELS[s as AcaoSocial['status']]}
            </button>
          ))}
        </div>
      </div>

      <div className="inicio-section-title">Ações em destaque</div>
      {loading ? (
        <div className="inicio-empty">Carregando ações sociais...</div>
      ) : filtered.length === 0 ? (
        <div className="inicio-empty">Nenhuma ação encontrada para esses filtros.</div>
      ) : (
        <div className="inicio-grid">
          {filtered.slice(0, 9).map((a) => (
            <article key={a.id} className="inicio-card" style={{ position: 'relative' }}>
              <span className={`inicio-badge badge-${a.status}`}>{STATUS_LABELS[a.status]}</span>
              {a.isPatrocinada && (
                <span style={{
                  position: 'absolute', top: 8, right: 8,
                  background: '#f97316', color: '#fff',
                  fontSize: '10px', fontWeight: 700, padding: '2px 8px',
                  borderRadius: 20, letterSpacing: '0.5px', textTransform: 'uppercase',
                }}>Patrocinada</span>
              )}
              <h3>{a.titulo}</h3>
              <p>{a.descricao || 'Sem descrição.'}</p>
              <div className="inicio-card-meta">
                <span>📍 {a.local || '—'}</span>
                <span>📅 {formatDate(a.dataInicio)}</span>
                <span>👥 {a.vagas} vagas</span>
              </div>

              {/* Ações do card */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                <button
                  onClick={() => setSelectedAcao(a)}
                  style={{
                    width: '100%', padding: '8px', borderRadius: 20,
                    border: '1.5px solid #2563eb', background: 'transparent',
                    color: '#2563eb', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                  }}
                >
                  Ver detalhes
                </button>

                {tipo === 'voluntario' && a.status !== 'concluido' && (
                  isInscrito(a.id) ? (
                    <button
                      onClick={() => handleDesincrever(a.id)}
                      disabled={inscricaoLoading === a.id}
                      style={{
                        width: '100%', padding: '8px', borderRadius: 20,
                        border: '1.5px solid #fca5a5', background: '#fee2e2',
                        color: '#dc2626', fontWeight: 600, fontSize: 13,
                        cursor: inscricaoLoading === a.id ? 'not-allowed' : 'pointer',
                        opacity: inscricaoLoading === a.id ? 0.7 : 1,
                      }}
                    >
                      {inscricaoLoading === a.id ? 'Processando...' : 'Desinscrever-me'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleInscrever(a.id)}
                      disabled={inscricaoLoading === a.id}
                      style={{
                        width: '100%', padding: '8px', borderRadius: 20,
                        border: 'none', background: '#2563eb',
                        color: '#fff', fontWeight: 600, fontSize: 13,
                        cursor: inscricaoLoading === a.id ? 'not-allowed' : 'pointer',
                        opacity: inscricaoLoading === a.id ? 0.7 : 1,
                      }}
                    >
                      {inscricaoLoading === a.id ? 'Processando...' : 'Quero me inscrever'}
                    </button>
                  )
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal de detalhes — sem opções de inscrição */}
      {selectedAcao && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: 16,
          }}
          onClick={() => setSelectedAcao(null)}
        >
          <div
            style={{
              background: '#fff', borderRadius: 16, padding: 32, maxWidth: 520,
              width: '100%', position: 'relative', boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedAcao(null)}
              style={{
                position: 'absolute', top: 16, right: 16,
                background: 'none', border: 'none', fontSize: 20,
                cursor: 'pointer', color: '#6b7280',
              }}
            >✕</button>

            <span className={`inicio-badge badge-${selectedAcao.status}`} style={{ marginBottom: 12, display: 'inline-block' }}>
              {STATUS_LABELS[selectedAcao.status]}
            </span>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: '8px 0 16px', color: '#111827' }}>
              {selectedAcao.titulo}
            </h2>
            <p style={{ color: '#4b5563', marginBottom: 24, lineHeight: 1.6 }}>
              {selectedAcao.descricao || 'Sem descrição.'}
            </p>

            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16,
              background: '#f9fafb', borderRadius: 10, padding: 16, marginBottom: 24,
            }}>
              {[
                { label: 'Local', value: selectedAcao.local || 'Não informado' },
                { label: 'Data', value: formatDate(selectedAcao.dataInicio) },
                {
                  label: 'Horário', value: selectedAcao.horarioInicio
                    ? `${selectedAcao.horarioInicio.slice(0, 5)}${selectedAcao.horarioFim ? ` às ${selectedAcao.horarioFim.slice(0, 5)}` : ''}`
                    : '—'
                },
                { label: 'Vagas', value: selectedAcao.vagas ?? '—' },
                { label: 'Pontos de recompensa', value: selectedAcao.pontosRecompensa ?? 0 },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 14, color: '#111827', fontWeight: 500 }}>{value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setSelectedAcao(null)}
                style={{
                  padding: '10px 28px', borderRadius: 20,
                  background: '#2563eb', color: '#fff',
                  border: 'none', fontWeight: 600, fontSize: 14, cursor: 'pointer',
                }}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inicio;
