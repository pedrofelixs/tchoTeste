import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import bannerImage from '../assets/banner.png';
import { login } from '../services/api';
import { saveToken } from '../utils/auth';
import './Login.css';

const Login: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !senha) {
      setError('Preencha o e-mail e a senha.');
      return;
    }

    setLoading(true);
    try {
      const { token } = await login({ email, password: senha });
      saveToken(token);
      navigate('/dashboard');
    } catch {
      setError('E-mail ou senha incorretos. Verifique suas credenciais.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-image-side">
        <img src={bannerImage} alt="Voluntários construindo" />
      </div>
      <div className="login-form-side">
        <div className="login-logo-wrapper">
          <img src={logo} alt="TCHO Logo" className="login-logo" />
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-input-group">
            <label htmlFor="login-email">Login:</label>
            <input
              id="login-email"
              type="email"
              placeholder="exemplo@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              disabled={loading}
            />
          </div>

          <div className="login-input-group">
            <label htmlFor="login-senha">Senha:</label>
            <input
              id="login-senha"
              type="password"
              placeholder="Sua senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete="current-password"
              disabled={loading}
            />
          </div>

          {error && (
            <span className="login-error-msg">{error}</span>
          )}

          <button type="submit" className="btn-entrar" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="login-links">
          <Link to="/esqueci-senha">Esqueci minha senha</Link>
          <Link to="/cadastro">Cadastro</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
