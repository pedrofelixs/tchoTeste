import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { isAuthenticated, clearToken } from '../utils/auth';
import './Navbar.css';

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const logged = isAuthenticated();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    clearToken();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-content">
        <Link to={logged ? '/home' : '/'} className="nav-logo">
          <img src={logo} alt="TCHO Logo" />
        </Link>
        <ul className="nav-links">
          {logged ? (
            <>
              <li>
                <Link to="/home" className={isActive('/home') ? 'active' : ''}>
                  início
                </Link>
              </li>
              <li>
                <Link to="/acoes-sociais" className={isActive('/acoes-sociais') ? 'active' : ''}>
                  ações sociais
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className={isActive('/dashboard') ? 'active' : ''}>
                  painel
                </Link>
              </li>
              <li>
                <button type="button" className="nav-link-btn" onClick={handleLogout}>
                  sair
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/" className={isActive('/') ? 'active' : ''}>
                  página principal
                </Link>
              </li>
              <li>
                <Link to="/acoes-sociais" className={isActive('/acoes-sociais') ? 'active' : ''}>
                  ações sociais
                </Link>
              </li>
              <li>
                <Link to="/login" className={isActive('/login') ? 'active' : ''}>
                  login
                </Link>
              </li>
              <li>
                <Link to="/cadastro" className={isActive('/cadastro') ? 'active' : ''}>
                  cadastro
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
