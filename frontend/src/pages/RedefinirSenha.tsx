import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import bannerImage from '../assets/banner.png';
import { resetPassword } from '../services/api';
import './EsqueciSenha.css';

const RedefinirSenha: React.FC = () => {
  const navigate = useNavigate();
  const [token, setToken] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(token)) return setError('Informe o código de 6 dígitos.');
    if (senha.length < 8) return setError('A senha deve ter pelo menos 8 caracteres.');
    if (senha !== confirmar) return setError('As senhas não coincidem.');

    setLoading(true);
    try {
      await resetPassword(token, senha);
      setDone(true);
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      setError((err as Error).message || 'Não foi possível redefinir a senha.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="esqueci-senha-container">
      <div className="esqueci-senha-image-side">
        <img src={bannerImage} alt="Voluntários construindo" />
      </div>
      <div className="esqueci-senha-form-side">
        <div className="esqueci-senha-logo-wrapper">
          <img src={logo} alt="TCHO Logo" className="esqueci-senha-logo" />
        </div>

        {!done ? (
          <form className="esqueci-senha-form" onSubmit={handleSubmit}>
            <div className="esqueci-senha-header">
              <h2>Redefinir senha</h2>
              <p>Informe o código de 6 dígitos recebido por e-mail e a nova senha.</p>
            </div>

            <div className="esqueci-senha-input-group">
              <label>Código (6 dígitos):</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
                disabled={loading}
              />
            </div>

            <div className="esqueci-senha-input-group">
              <label>Nova senha:</label>
              <input
                type="password"
                placeholder="Mínimo 8 caracteres"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="esqueci-senha-input-group">
              <label>Confirmar senha:</label>
              <input
                type="password"
                placeholder="Repita a senha"
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                disabled={loading}
              />
            </div>

            {error && <span className="login-error-msg">{error}</span>}

            <button type="submit" className="btn-recuperar" disabled={loading}>
              {loading ? 'Salvando...' : 'Redefinir senha'}
            </button>

            <div className="esqueci-senha-links">
              <Link to="/login">Voltar para o login</Link>
            </div>
          </form>
        ) : (
          <div className="esqueci-senha-success">
            <div className="success-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline strokeLinecap="round" strokeLinejoin="round" points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2>Senha redefinida!</h2>
            <p>Você será redirecionado para o login.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RedefinirSenha;
