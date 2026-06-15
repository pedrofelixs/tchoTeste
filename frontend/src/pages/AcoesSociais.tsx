import React, { useEffect, useState, useRef } from 'react';
import Footer from '../components/Footer';
import { getAcoesSociais, getAcaoSocial, inscreverVoluntarioAnonimo, getMinhasInscricoesVoluntario } from '../services/api';
import type { AcaoSocial, MinhaInscricao } from '../services/api';
import { getUserRole } from '../utils/auth';
import { InscricaoButton } from '../components/InscricaoButton';
import './AcoesSociais.css';

// ─── Types ────────────────────────────────────────────────────────────────────
type FilterStatus = 'todos' | AcaoSocial['status'];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const STATUS_LABELS: Record<AcaoSocial['status'], string> = {
  'em-breve': 'Em Breve',
  'em-andamento': 'Em Andamento',
  concluido: 'Concluído',
};

const formatDateLabel = (iso: string): string => {
  if (!iso) return '—';
  const date = iso.includes('T') ? new Date(iso) : new Date(iso + 'T00:00:00');
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

const formatTimeLabel = (iso?: string): string => {
  if (!iso) return '—';
  const date = iso.includes('T') ? new Date(iso) : new Date(iso + 'T00:00:00');
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Estende os tipos para garantir que TS suporte os campos adicionais vindos do back-end
type AcaoSocialComDetalhes = AcaoSocial & {
  vagas?: number;
  numeroInscritos?: number;
  dataFim?: string;
};

// ─── Component ────────────────────────────────────────────────────────────────
const AcoesSociaisPage: React.FC = () => {
  const [acoes, setAcoes] = useState<AcaoSocial[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('todos');
  const [selectedAcao, setSelectedAcao] = useState<AcaoSocialComDetalhes | null>(null);
  const [inscricaoStep, setInscricaoStep] = useState<'idle' | 'form' | 'loading' | 'success' | 'error'>('idle');
  const [inscricaoForm, setInscricaoForm] = useState({ nome: '', sobrenome: '', email: '' });
  const [inscricaoErro, setInscricaoErro] = useState('');
  const [minhasInscricoes, setMinhasInscricoes] = useState<MinhaInscricao[]>([]);

  const role = getUserRole();

  const headerRef = useRef<HTMLDivElement>(null);

  const closeModal = () => {
    setSelectedAcao(null);
    setInscricaoStep('idle');
    setInscricaoForm({ nome: '', sobrenome: '', email: '' });
    setInscricaoErro('');
  };

  const handleInscricaoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAcao) return;
    setInscricaoStep('loading');
    try {
      await inscreverVoluntarioAnonimo(selectedAcao.id, inscricaoForm);
      setInscricaoStep('success');
      setSelectedAcao(prev => prev ? { ...prev, numeroInscritos: (prev.numeroInscritos ?? 0) + 1 } : prev);
      setAcoes(prev => prev.map(a =>
        a.id === selectedAcao.id
          ? { ...a, numeroInscritos: ((a as AcaoSocialComDetalhes).numeroInscritos ?? 0) + 1 } as AcaoSocial
          : a
      ));
    } catch (err: unknown) {
      let msg = 'Erro ao realizar inscrição. Tente novamente.';
      if (err instanceof Error) {
        const match = err.message.match(/\[\d+\] (.+)/);
        if (match) {
          try { msg = (JSON.parse(match[1]) as { message?: string }).message ?? msg; }
          catch { msg = match[1]; }
        } else {
          msg = err.message;
        }
      }
      setInscricaoErro(msg);
      setInscricaoStep('error');
    }
  };

  // ── Carrega da API ──
  useEffect(() => {
    getAcoesSociais()
      .then(setAcoes)
      .catch(() => setAcoes([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (role === 'voluntario') {
      getMinhasInscricoesVoluntario().then(setMinhasInscricoes).catch(() => {});
    }
  }, [role]);

  // ── IntersectionObserver para animação do hero ──
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.1 }
    );
    if (headerRef.current) observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);

  const filtered = acoes.filter((a) => {
    const matchTitle = a.titulo.toLowerCase().includes(search.toLowerCase());
    const matchDate = dateFilter ? a.dataInicio.startsWith(dateFilter) : true;
    const matchStatus = statusFilter === 'todos' ? true : a.status === statusFilter;
    return matchTitle && matchDate && matchStatus;
  });

  return (
    <div className="acoes-sociais-page">
      {/* ── Hero ── */}
      <div className="acoes-sociais-hero">
        <div className="container fade-up" ref={headerRef}>
          <h1 className="acoes-sociais-hero-title">
            Nossas <span className="text-primary">Ações Sociais</span>
          </h1>
          <p className="acoes-sociais-hero-sub">
            Acompanhe as ações sociais e atividades promovidas pela TCHO nas comunidades.
          </p>
        </div>
      </div>

      {/* ── Filtros ── */}
      <div className="acoes-sociais-filters-bar">
        <div className="container acoes-sociais-filters-inner">
          {/* Busca por título */}
          <div className="search-input-wrapper">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="search-title"
              type="text"
              placeholder="Buscar por título..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')} aria-label="Limpar busca">✕</button>
            )}
          </div>

          {/* Filtro por data */}
          <div className="date-input-wrapper">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <input
              id="filter-date"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="search-input date-input"
            />
            {dateFilter && (
              <button className="search-clear" onClick={() => setDateFilter('')} aria-label="Limpar data">✕</button>
            )}
          </div>
        </div>

        {/* Pills de status */}
        <div className="container status-filters">
          {(['todos', 'em-breve', 'em-andamento', 'concluido'] as FilterStatus[]).map((s) => (
            <button
              key={s}
              id={`filter-status-${s}`}
              className={`status-pill ${statusFilter === s ? 'active' : ''} ${s !== 'todos' ? `pill-${s}` : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === 'todos' ? 'Todos' : STATUS_LABELS[s as AcaoSocial['status']]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Grid de Cards ── */}
      <main className="container acoes-sociais-main">
        {loading ? (
          <div className="events-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="event-skeleton" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="no-results">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <p>Nenhuma ação social encontrada para os filtros selecionados.</p>
            <button
              className="btn-reset"
              onClick={() => { setSearch(''); setDateFilter(''); setStatusFilter('todos'); }}
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="events-grid">
            {filtered.map((acao, index) => (
              <article
                key={acao.id}
                className="event-card"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {/* Badge de status */}
                <div className="event-card-image-placeholder">
                  <span className={`event-badge badge-${acao.status}`}>
                    {STATUS_LABELS[acao.status]}
                  </span>
                  {acao.isPatrocinada && (
                    <span style={{
                      position: 'absolute', top: 8, right: 8,
                      background: '#f97316', color: '#fff',
                      fontSize: '10px', fontWeight: 700, padding: '3px 8px',
                      borderRadius: 20, letterSpacing: '0.5px', textTransform: 'uppercase',
                    }}>
                      Patrocinada
                    </span>
                  )}
                </div>

                {/* Corpo */}
                <div className="event-card-body">
                  <div className="event-card-meta">
                    <span className="event-card-date">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      {formatDateLabel(acao.dataInicio)}
                    </span>
                  </div>

                  <h2 className="event-card-title">{acao.titulo}</h2>
                  <p className="event-card-description">{acao.descricao}</p>

                  <div className="event-card-location">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {acao.local || '—'}
                  </div>
                </div>

                {/* Footer */}
                <div className="event-card-footer">
                  <button id={`btn-details-${acao.id}`} className="btn-details" onClick={async () => {
                      setSelectedAcao(acao as AcaoSocialComDetalhes);
                      try {
                        const fresh = await getAcaoSocial(acao.id);
                        setSelectedAcao(fresh as AcaoSocialComDetalhes);
                      } catch { /* mantém dados do cache */ }
                    }}>
                    Ver detalhes
                  </button>
                  <InscricaoButton
                    acaoId={acao.id}
                    userRole={role ?? undefined}
                    jaInscrito={minhasInscricoes.some(i => i.acaoSocialId === acao.id)}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* ── Modal de Detalhes ── */}
      {selectedAcao && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>✕</button>

            <div className="modal-header">
              <span className={`event-badge badge-${selectedAcao.status}`}>
                {STATUS_LABELS[selectedAcao.status as AcaoSocial['status']]}
              </span>
              {selectedAcao.isPatrocinada && (
                <span style={{
                  background: '#fff7ed', color: '#f97316', border: '1px solid #fed7aa',
                  fontSize: '12px', fontWeight: 700, padding: '3px 10px', borderRadius: 20,
                  marginLeft: 8,
                }}>
                  Patrocinada
                </span>
              )}
              <h2>{selectedAcao.titulo}</h2>
            </div>

            <div className="modal-body">
              <p className="modal-description">{selectedAcao.descricao}</p>

              <div className="modal-details-grid">
                <div className="detail-item">
                  <span className="detail-label">Local</span>
                  <span className="detail-value">{selectedAcao.local || 'Não informado'}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Data</span>
                  <span className="detail-value">{formatDateLabel(selectedAcao.dataInicio)}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Horário</span>
                  <span className="detail-value">
                    {selectedAcao.horarioInicio
                      ? `${selectedAcao.horarioInicio.slice(0, 5)}${selectedAcao.horarioFim ? ` às ${selectedAcao.horarioFim.slice(0, 5)}` : ''}`
                      : '—'}
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Vagas Totais</span>
                  <span className="detail-value">{selectedAcao.vagas || 'Não informado'}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Pessoas Cadastradas</span>
                  <span className="detail-value">{selectedAcao.numeroInscritos ?? 0}</span>
                </div>
              </div>

              {/* ── Inscrição ── */}
              {inscricaoStep === 'form' && (
                <form className="inscricao-form" onSubmit={handleInscricaoSubmit}>
                  <h3 className="inscricao-form-title">Inscrever-se nesta ação</h3>
                  <div className="inscricao-form-row">
                    <div className="inscricao-field">
                      <label htmlFor="inscricao-nome">Nome</label>
                      <input
                        id="inscricao-nome"
                        type="text"
                        required
                        value={inscricaoForm.nome}
                        onChange={(e) => setInscricaoForm(f => ({ ...f, nome: e.target.value }))}
                        placeholder="Seu nome"
                      />
                    </div>
                    <div className="inscricao-field">
                      <label htmlFor="inscricao-sobrenome">Sobrenome</label>
                      <input
                        id="inscricao-sobrenome"
                        type="text"
                        required
                        value={inscricaoForm.sobrenome}
                        onChange={(e) => setInscricaoForm(f => ({ ...f, sobrenome: e.target.value }))}
                        placeholder="Seu sobrenome"
                      />
                    </div>
                  </div>
                  <div className="inscricao-field">
                    <label htmlFor="inscricao-email">E-mail</label>
                    <input
                      id="inscricao-email"
                      type="email"
                      required
                      value={inscricaoForm.email}
                      onChange={(e) => setInscricaoForm(f => ({ ...f, email: e.target.value }))}
                      placeholder="seu@email.com"
                    />
                  </div>
                  <div className="inscricao-form-actions">
                    <button type="button" className="btn-inscricao-cancel" onClick={() => setInscricaoStep('idle')}>
                      Cancelar
                    </button>
                    <button type="submit" className="btn-inscricao-submit">
                      Confirmar Inscrição
                    </button>
                  </div>
                </form>
              )}

              {inscricaoStep === 'loading' && (
                <div className="inscricao-feedback inscricao-loading">Realizando inscrição...</div>
              )}

              {inscricaoStep === 'success' && (
                <div className="inscricao-feedback inscricao-success">
                  ✓ Inscrição realizada com sucesso! Verifique seu e-mail para mais detalhes.
                </div>
              )}

              {inscricaoStep === 'error' && (
                <div className="inscricao-feedback inscricao-error">
                  {inscricaoErro}
                </div>
              )}
            </div>

            <div className="modal-footer">
              {inscricaoStep === 'idle'
                && selectedAcao.status !== 'concluido'
                && !minhasInscricoes.some(i => i.acaoSocialId === selectedAcao.id) && (
                <button className="btn-inscricao-open" onClick={() => setInscricaoStep('form')}>
                  Quero me inscrever
                </button>
              )}
              <button className="btn-modal-action" onClick={closeModal}>Fechar</button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default AcoesSociaisPage;
