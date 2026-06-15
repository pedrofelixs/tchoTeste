import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../../assets/logo.png';
import { getMe } from '../../services/api';
import type { UserData } from '../../services/api';
import { getUserRole, clearToken } from '../../utils/auth';

// ─── Views ────────────────────────────────────────────────────────────────────
import Inicio from './views/Inicio';
import Perfil from './shared/Perfil';
import AcoesSociaisOng from './ong/AcoesSociais';
import InscricoesOng from './ong/Inscricoes';
import AdminUsuarios from './admin/Usuarios';
import AdminOngs from './admin/Ongs';
import AdminEmpresas from './admin/Empresas';
import AdminAcoesSociais from './admin/AcoesSociais';
import AnalyticsAdmin from './admin/AnalyticsAdmin';
import AnalyticsOng from './ong/AnalyticsOng';
import AnalyticsEmpresa from './ong/AnalyticsEmpresa';
import RegrasCupomEmpresa from './empresa/RegrasCupom';
import ValidacaoCupom from './shared/ValidacaoCupom';
import MeusCupons from '../../components/MeusCupons';
import CatalogoRecompensas from '../../components/CatalogoRecompensas';
import DetalhesCupom from '../../components/DetalhesCupom';

import './Dashboard.css';

// ═══════════════════════════════════════════════════════════════════════════════
// Tipos públicos (re-exportados para views filhas)
// ═══════════════════════════════════════════════════════════════════════════════
export type UserTipo = 'voluntario' | 'empresa' | 'ong' | 'admin';
export type { UserData };

export interface NavItem {
  id: string;
  label: string;
  Icon: React.FC<{ className?: string }>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Constantes de role
// ═══════════════════════════════════════════════════════════════════════════════
export const ROLE_LABELS: Record<UserTipo, string> = {
  voluntario: 'Voluntário',
  empresa: 'Rep. da Empresa',
  ong: 'Rep. da ONG',
  admin: 'Administrador',
};

export const ROLE_COLORS: Record<UserTipo, string> = {
  voluntario: '#0d6efd',
  empresa: '#f97316',
  ong: '#16a34a',
  admin: '#dc2626',
};

const VALID_TIPOS: UserTipo[] = ['voluntario', 'empresa', 'ong', 'admin'];

// ═══════════════════════════════════════════════════════════════════════════════
// Ícones SVG (componentes reutilizáveis)
// ═══════════════════════════════════════════════════════════════════════════════
const Svg: React.FC<{ path: string; className?: string }> = ({ path, className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
);

const ICONS = {
  Home:    ({ className }: { className?: string }) => <Svg className={className} path="M3 12 12 3l9 9M5 10v10h14V10" />,
  User:    ({ className }: { className?: string }) => <Svg className={className} path="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />,
  Users:   ({ className }: { className?: string }) => <Svg className={className} path="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  Heart:   ({ className }: { className?: string }) => <Svg className={className} path="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />,
  Building:({ className }: { className?: string }) => <Svg className={className} path="M3 21h18M3 7l9-4 9 4M4 7v14h16V7M9 21v-4h6v4" />,
  Logout:  ({ className }: { className?: string }) => <Svg className={className} path="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
  Chart:   ({ className }: { className?: string }) => <Svg className={className} path="M18 20V10M12 20V4M6 20v-6" />,
  Tag:     ({ className }: { className?: string }) => <Svg className={className} path="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01" />,
  Ticket:  ({ className }: { className?: string }) => <Svg className={className} path="M15 5v2m0 10v2M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V7z" />,
};

// ═══════════════════════════════════════════════════════════════════════════════
// Navegação por role
// ═══════════════════════════════════════════════════════════════════════════════
const NAV_ITEMS: Record<UserTipo, NavItem[]> = {
  voluntario: [
    { id: 'inicio',      label: 'Início',      Icon: ICONS.Home   },
    { id: 'perfil',      label: 'Perfil',      Icon: ICONS.User   },
    { id: 'catalogo',    label: 'Catálogo',    Icon: ICONS.Ticket },
    { id: 'meus-cupons', label: 'Meus Cupons', Icon: ICONS.Ticket },
  ],
  empresa: [
    { id: 'inicio',       label: 'Início',          Icon: ICONS.Home  },
    { id: 'visao-geral',  label: 'Visão Geral',     Icon: ICONS.Chart },
    { id: 'regras-cupom', label: 'Regras de Cupom', Icon: ICONS.Tag   },
    { id: 'perfil',       label: 'Perfil',          Icon: ICONS.User  },
  ],
  ong: [
    { id: 'inicio',        label: 'Início',        Icon: ICONS.Home  },
    { id: 'visao-geral',   label: 'Visão Geral',   Icon: ICONS.Chart },
    { id: 'perfil',        label: 'Perfil',        Icon: ICONS.User  },
    { id: 'acoes-sociais', label: 'Ações Sociais', Icon: ICONS.Heart },
    { id: 'inscricoes',    label: 'Inscrições',    Icon: ICONS.Users },
  ],
  admin: [
    { id: 'inicio',        label: 'Início',        Icon: ICONS.Home     },
    { id: 'visao-geral',   label: 'Visão Geral',   Icon: ICONS.Chart },
    { id: 'perfil',        label: 'Perfil',         Icon: ICONS.User     },
    { id: 'acoes-sociais', label: 'Ações Sociais',  Icon: ICONS.Heart    },
    { id: 'ongs',          label: 'ONGs',           Icon: ICONS.Building },
    { id: 'empresas',      label: 'Empresas',       Icon: ICONS.Building },
    { id: 'usuarios',      label: 'Usuários',       Icon: ICONS.Users    },
  ],
};

const PAGE_TITLES: Record<string, string> = {
  inicio:          'Início',
  'visao-geral':   'Visão Geral e Estatísticas',
  perfil:          'Perfil',
  'acoes-sociais': 'Ações Sociais',
  'inscricoes':    'Inscrições e Presença',
  'regras-cupom':  'Regras de Cupom',
  'validar-cupom': 'Validar Cupom',
  'catalogo':      'Catálogo de Recompensas',
  'meus-cupons':   'Meus Cupons',
  'detalhes-cupom': 'Detalhes do Cupom',
  ongs:            'ONGs',
  empresas:        'Empresas',
  voluntarios:     'Voluntários',
  usuarios:        'Usuários',
};

// ═══════════════════════════════════════════════════════════════════════════════
// Componente principal
// ═══════════════════════════════════════════════════════════════════════════════
const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const role = getUserRole() as UserTipo | null;
  const tipo: UserTipo = role && VALID_TIPOS.includes(role) ? role : 'voluntario';

  const [activeView, setActiveView] = useState<string>('inicio');
  const [user, setUser] = useState<UserData | null>(null);
  const [userLoading, setUserLoading] = useState(true);

  const color = ROLE_COLORS[tipo];
  const navItems = NAV_ITEMS[tipo];

  useEffect(() => {
    setUser(null);
    setUserLoading(true);
    setActiveView('inicio');
    getMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setUserLoading(false));
  }, [tipo]);

  useEffect(() => {
    if (location.pathname.startsWith('/dashboard/cupom/')) {
      setActiveView('detalhes-cupom');
    }
  }, [location.pathname]);

  const handleNavigate = (id: string) => {
    setActiveView(id);
    if (location.pathname !== '/dashboard') {
      navigate('/dashboard', { replace: true });
    }
  };

  const renderView = () => {
    if (activeView === 'detalhes-cupom') return <DetalhesCupom />;

    switch (activeView) {
      case 'inicio':         return <Inicio user={user} tipo={tipo} loading={userLoading} />;
      case 'perfil':         return <Perfil tipo={tipo} user={user} loading={userLoading} />;
      case 'visao-geral':
        if (tipo === 'admin') return <AnalyticsAdmin />;
        if (tipo === 'ong') return <AnalyticsOng />;
        if (tipo === 'empresa') return <AnalyticsEmpresa />;
        return null;
      case 'acoes-sociais':
        return tipo === 'admin' ? <AdminAcoesSociais /> : <AcoesSociaisOng />;
      case 'inscricoes':     return <InscricoesOng />;
      case 'regras-cupom':   return <RegrasCupomEmpresa />;
      case 'validar-cupom':  return <ValidacaoCupom />;
      case 'catalogo':       return <CatalogoRecompensas />;
      case 'meus-cupons':    return <MeusCupons />;
      case 'ongs':           return <AdminOngs />;
      case 'empresas':       return <AdminEmpresas />;
      case 'usuarios':       return <AdminUsuarios />;
      default:               return null;
    }
  };

  return (
    <div className="dashboard-layout">
      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      <aside className="db-sidebar">
        {/* Logo */}
        <div className="db-sidebar-header">
          <img src={logo} alt="TCHO Logo" className="db-sidebar-logo" />
          <div>
            <div className="db-sidebar-brand">TCHO</div>
            <div className="db-sidebar-subbrand">Painel de Gestão</div>
          </div>
        </div>

        {/* Usuário */}
        <div className="db-user-block">
          <div className="db-user-avatar" style={{ background: color }}>
            {user ? user.nome.charAt(0).toUpperCase() : '?'}
          </div>
          <div>
            <div className="db-user-name">{user ? user.nome.split(' ')[0] : '—'}</div>
            <span className="db-user-role-badge" style={{ background: `${color}22`, color }}>
              {ROLE_LABELS[tipo]}
            </span>
            {tipo === 'voluntario' && user?.saldoPontos !== undefined && (
              <div style={{ marginTop: '4px', fontSize: '11px', color: '#eab308', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
                </svg>
                {user.saldoPontos} Pts
              </div>
            )}
          </div>
        </div>

        {/* Navegação */}
        <nav className="db-nav" aria-label="Menu principal">
          {navItems.map(({ id, label, Icon }) => (
            <button
              key={id}
              id={`nav-${id}`}
              className={`db-nav-item ${activeView === id ? 'active' : ''}`}
              onClick={() => handleNavigate(id)}
            >
              <Icon className="db-nav-icon" />
              {label}
            </button>
          ))}
        </nav>

        {/* Rodapé */}
        <div className="db-sidebar-footer">
          <button
            className="db-logout-btn"
            id="btn-logout"
            onClick={() => { clearToken(); navigate('/login'); }}
          >
            <ICONS.Logout className="db-nav-icon" />
            Sair
          </button>
        </div>
      </aside>

      {/* ── Área principal ───────────────────────────────────────────────────── */}
      <div className="db-main">
        {/* Top bar */}
        <header className="db-topbar">
          <h1 className="db-topbar-title">{PAGE_TITLES[activeView] ?? activeView}</h1>
          <span className="db-topbar-date">
            {new Date().toLocaleDateString('pt-BR', {
              weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
            })}
          </span>
        </header>

        {/* Conteúdo */}
        <main className="db-content">
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
