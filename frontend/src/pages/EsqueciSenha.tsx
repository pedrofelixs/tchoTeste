import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import bannerImage from '../assets/banner.png';
import { forgotPassword, resetPassword } from '../services/api';
import './EsqueciSenha.css';

type Step = 'email' | 'codigo' | 'sucesso';

const EsqueciSenha: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEnviarCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError('');
    try {
      await forgotPassword(email);
      setStep('codigo');
    } catch (err) {
      setError((err as Error).message || 'Erro ao enviar solicitação.');
    } finally {
      setLoading(false);
    }
  };

  const handleReenviar = async () => {
    setError('');
    setLoading(true);
    try {
      await forgotPassword(email);
    } catch (err) {
      setError((err as Error).message || 'Erro ao reenviar código.');
    } finally {
      setLoading(false);
    }
  };

  const handleRedefinir = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(codigo)) return setError('Informe o código de 6 dígitos.');
    if (senha.length < 8) return setError('A senha deve ter pelo menos 8 caracteres.');
    if (senha !== confirmar) return setError('As senhas não coincidem.');

    setLoading(true);
    try {
      await resetPassword(codigo, senha);
      setStep('sucesso');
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

        {step === 'email' && (
          <form className="esqueci-senha-form" onSubmit={handleEnviarCodigo}>
            <div className="esqueci-senha-header">
              <h2>Esqueci minha senha</h2>
              <p>Informe seu e-mail cadastrado e enviaremos um código de 6 dígitos para redefinir sua senha.</p>
            </div>

            <div className="esqueci-senha-input-group">
              <label>E-mail:</label>
              <input
                type="email"
                placeholder="exemplo@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                disabled={loading}
                required
              />
            </div>

            {error && <span className="login-error-msg">{error}</span>}

            <button type="submit" className="btn-recuperar" disabled={loading}>
              {loading ? 'Enviando...' : 'Enviar código'}
            </button>

            <div className="esqueci-senha-links">
              <Link to="/login">Voltar para o login</Link>
              <button
                type="button"
                className="link-button"
                onClick={() => setStep('codigo')}
              >
                Já tenho o código
              </button>
            </div>
          </form>
        )}

        {step === 'codigo' && (
          <form className="esqueci-senha-form" onSubmit={handleRedefinir}>
            <div className="esqueci-senha-header">
              <h2>Redefinir senha</h2>
              <p>
                Enviamos um código de 6 dígitos para <strong>{email || 'seu e-mail'}</strong>.
                Informe-o abaixo junto com a nova senha.
              </p>
            </div>

            <div className="esqueci-senha-input-group">
              <label>Código (6 dígitos):</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
                disabled={loading}
                autoFocus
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
              <button type="button" className="link-button" onClick={() => setStep('email')}>
                Voltar
              </button>
              <button
                type="button"
                className="link-button"
                onClick={handleReenviar}
                disabled={loading || !email}
              >
                Reenviar código
              </button>
            </div>
          </form>
        )}

        {step === 'sucesso' && (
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

export default EsqueciSenha;
