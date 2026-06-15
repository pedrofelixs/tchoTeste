import React, { useState } from 'react';
import '../Dashboard.css';
import { validarCupom } from '../../../services/api';

const CheckIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#10b981' }}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);

const ValidacaoCupom: React.FC = () => {
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState<{ texto: string, tipo: 'sucesso' | 'erro' } | null>(null);

  const handleValidar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim()) return;
    
    setLoading(true);
    setMensagem(null);
    try {
      const res = await validarCupom(codigo);
      setMensagem({ texto: res.message || 'Cupom Validado com Sucesso!', tipo: 'sucesso' });
      setCodigo('');
    } catch (err: any) {
      let errorMsg = err.message || 'Cupom Inválido/Já Utilizado.';
      
      try {
        const match = errorMsg.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (parsed.erro) errorMsg = parsed.erro;
        }
      } catch {}
      
      setMensagem({ texto: errorMsg, tipo: 'erro' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="crm-form-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="crm-form-title">
        <CheckIcon />
        Validar Recompensa
      </h2>
      
      <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '24px', lineHeight: '1.5' }}>
        Digite o código apresentado pelo voluntário ou utilize um leitor de código de barras para confirmar o resgate do cupom.
      </p>

      {mensagem && (
        <div style={{
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '24px',
          fontSize: '0.95rem',
          fontWeight: 500,
          backgroundColor: mensagem.tipo === 'sucesso' ? '#ecfdf5' : '#fef2f2',
          color: mensagem.tipo === 'sucesso' ? '#065f46' : '#991b1b',
          border: `1px solid ${mensagem.tipo === 'sucesso' ? '#a7f3d0' : '#fecaca'}`
        }}>
          {mensagem.texto}
        </div>
      )}

      <form onSubmit={handleValidar}>
        <div className="crm-form-group full-width">
          <label className="crm-form-label">Código do Cupom *</label>
          <input 
            type="text" 
            placeholder="Ex: TCHO-A1B2C3" 
            value={codigo}
            onChange={e => setCodigo(e.target.value.toUpperCase())}
            disabled={loading}
            className="crm-form-input"
            style={{ fontSize: '1.25rem', letterSpacing: '2px', textAlign: 'center', padding: '16px' }}
            required
          />
        </div>

        <div className="crm-form-actions" style={{ marginTop: '24px' }}>
          <button type="submit" className="crm-btn-primary" disabled={loading || !codigo.trim()} style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
            {loading ? 'Validando...' : 'Confirmar Validação'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ValidacaoCupom;