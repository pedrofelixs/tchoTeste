import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Páginas públicas
import Home from './pages/Home';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import AcoesSociaisPage from './pages/AcoesSociais';
import EsqueciSenha from './pages/EsqueciSenha';
import RedefinirSenha from './pages/RedefinirSenha';
import CupomPublico from './pages/CupomPublico';

// Aplicação autenticada (layout unificado)
import Dashboard from './pages/dashboard/Dashboard';

import './index.css';

// Rotas onde a Navbar pública não aparece (layout próprio)
const HIDDEN_NAVBAR_ROUTES = ['/dashboard'];

function AppContent() {
  const location = useLocation();
  const hideNavbar = HIDDEN_NAVBAR_ROUTES.some((r) => location.pathname.startsWith(r));

  return (
    <>
      {!hideNavbar && <Navbar />}
      <Routes>
        {/* ── Públicas ── */}
        <Route path="/"                element={<Home />} />
        <Route path="/login"           element={<Login />} />
        <Route path="/cadastro"        element={<Cadastro />} />
        <Route path="/acoes-sociais"   element={<AcoesSociaisPage />} />
        <Route path="/esqueci-senha"   element={<EsqueciSenha />} />
        <Route path="/redefinir-senha" element={<RedefinirSenha />} />
        <Route path="/cupom/anon/:data" element={<CupomPublico />} />
        <Route path="/cupom/:token"    element={<CupomPublico />} />

        {/* ── Autenticadas ── */}
        <Route path="/dashboard/*" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />

        {/* Redirecionar /home → /dashboard (compatibilidade) */}
        <Route path="/home" element={<Navigate to="/dashboard" replace />} />

        {/* Rota não encontrada */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
