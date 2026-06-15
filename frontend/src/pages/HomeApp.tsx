import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { getMe, getAcoesSociais } from '../services/api';
import type { UserData, AcaoSocial } from '../services/api';
import { clearToken, getUserRole } from '../utils/auth';
import { InscricaoButton } from '../components/InscricaoButton';
import './HomeApp.css';

type FilterStatus = 'todos' | AcaoSocial['status'];

const STATUS_LABELS: Record<AcaoSocial['status'], string> = {
  'em-breve': 'Em Breve',
  'em-andamento': 'Em Andamento',
  concluido: 'Concluído',
};

const ROLE_LABELS: Record<string, string> = {
  voluntario: 'Voluntário',
  ong: 'Rep. da ONG',
  empresa: 'Rep. da Empresa',
  admin: 'Administrador',
};

const formatDate = (iso: string) =>
  iso ? new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') : '—';

// ─── Icons ───────────────────────────────────────────────────────────────────
const Icon: React.FC<{ d: string; className?: string }> = ({ d, className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const ICONS = {
  home:    'M3 12 12 3l9 9M5 10v10h14V10',
  list:    'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  panel:   'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  user:    'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  logout:  'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
};

const HomeApp: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserData | null>(null);
  const [acoes, setAcoes] = useState<AcaoSocial[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('todos');
  const role = getUserRole() ?? 'voluntario';
  const roleLabel = ROLE_LABELS[role] ?? role;

  useEffect(() => {
    Promise.all([getMe().catch(() => null), getAcoesSociais().catch(() => [])])
      .then(([u, a]) => { setUser(u); setAcoes(a); })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => acoes.filter((a) => {
    const q = search.toLowerCase();
    const matchQ = a.titulo.toLowerCase().includes(q) || a.descricao.toLowerCase().includes(q);
    const matchS = statusFilter === 'todos' ? true : a.status === statusFilter;
    return matchQ && matchS;
  }), [acoes, search, statusFilter]);

  const stats = useMemo(() => ({
    total: acoes.length,
    emBreve: acoes.filter((a) => a.status === 'em-breve').length,
    emAndamento: acoes.filter((a) => a.status === 'em-andamento').length,
    concluido: acoes.filter((a) => a.status === 'concluido').length,
  }), [acoes]);

  const logout = () => { clearToken(); navigate('/login'); };

  return (
    <div className="homeapp-layout">
      {/* ── Sidebar ── */}
      <aside className="homeapp-sidebar">
        <div className="homeapp-sidebar-header">
          <img src={logo} alt="TCHO" />
          <div>
            <strong>TCHO</strong>
            <span>Plataforma</span>
          </div>
        </div>

        <div className="homeapp-sidebar-user">
          <div className="homeapp-avatar">
            {user ? user.nome.charAt(0).toUpperCase() : '?'}
          </div>
          <div className="homeapp-userinfo">
            <strong>{user ? user.nome.split(' ')[0] : '—'}</strong>
            <span>{roleLabel}</span>
          </div>
        </div>

        <nav className="homeapp-sidebar-nav">
          <Link to="/home" className="active">
            <Icon d={ICONS.home} /> Início
          </Link>
          <Link to="/acoes-sociais">
            <Icon d={ICONS.list} /> Ações Sociais
          </Link>
          <Link to="/dashboard">
            <Icon d={ICONS.panel} /> Painel
          </Link>
          <Link to="/dashboard">
            <Icon d={ICONS.user} /> Perfil
          </Link>
        </nav>

        <button className="homeapp-sidebar-logout" onClick={logout}>
          <Icon d={ICONS.logout} /> Sair
        </button>
      </aside>

      {/* ── Conteúdo ── */}
      <div className="homeapp-main">
        <header className="homeapp-header">
          <div>
            <h1>Bem-vindo{user ? `, ${user.nome.split(' ')[0]}` : ''}!</h1>
            <p>Acompanhe as ações sociais e participe de causas que transformam vidas.</p>
          </div>
        </header>

        <section className="homeapp-stats-row">
          <div className="stat-card"><strong>{stats.total}</strong><span>Ações cadastradas</span></div>
          <div className="stat-card stat-blue"><strong>{stats.emBreve}</strong><span>Em breve</span></div>
          <div className="stat-card stat-green"><strong>{stats.emAndamento}</strong><span>Em andamento</span></div>
          <div className="stat-card stat-gray"><strong>{stats.concluido}</strong><span>Concluídas</span></div>
        </section>

        <section className="homeapp-filters">
          <input
            type="text"
            placeholder="Buscar por título ou descrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="status-pills">
            {(['todos', 'em-breve', 'em-andamento', 'concluido'] as FilterStatus[]).map((s) => (
              <button key={s}
                className={`pill ${statusFilter === s ? 'active' : ''}`}
                onClick={() => setStatusFilter(s)}>
                {s === 'todos' ? 'Todos' : STATUS_LABELS[s as AcaoSocial['status']]}
              </button>
            ))}
          </div>
        </section>

        <main className="homeapp-feed">
          <h2>Ações em destaque</h2>
          {loading ? (
            <div className="feed-empty">Carregando...</div>
          ) : filtered.length === 0 ? (
            <div className="feed-empty">Nenhuma ação social encontrada.</div>
          ) : (
            <div className="feed-grid">
              {filtered.slice(0, 9).map((a) => (
                <article key={a.id} className="feed-card">
                  <span className={`feed-badge badge-${a.status}`}>{STATUS_LABELS[a.status]}</span>
                  <h3>{a.titulo}</h3>
                  <p>{a.descricao || 'Sem descrição.'}</p>
                  <div className="feed-meta">
                    <span>📍 {a.local || '—'}</span>
                    <span>📅 {formatDate(a.dataInicio)}</span>
                    <span>👥 {a.vagas} vagas</span>
                  </div>
                  <div style={{ marginTop: '16px' }}>
                    <InscricaoButton acaoId={a.id} userRole={role} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default HomeApp;
