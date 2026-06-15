import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCupomPublico, type CupomPublico as CupomPublicoType } from '../services/api';

const CupomPublico: React.FC = () => {
  const { token, data } = useParams<{ token?: string; data?: string }>();
  const [cupom, setCupom] = useState<CupomPublicoType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Rota anónima: dados codificados em base64 na URL, sem chamada ao backend
    if (data) {
      try {
        const decoded = JSON.parse(atob(decodeURIComponent(data)));
        setCupom({ ...decoded, resgatado: false });
      } catch {
        setError('Dados do cupom inválidos.');
      }
      setLoading(false);
      return;
    }
    if (!token) return;
    getCupomPublico(token)
      .then(setCupom)
      .catch((err: any) => setError(err?.message ?? 'Erro desconhecido'))
      .finally(() => setLoading(false));
  }, [token, data]);

  if (loading) return (
    <div style={styles.center}>
      <div style={styles.spinner} />
      <p style={{ color: '#6b7280', marginTop: 16 }}>Carregando cupom...</p>
    </div>
  );

  if (error || !cupom) return (
    <div style={styles.center}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>❌</div>
      <h2 style={{ color: '#dc2626', margin: 0 }}>Cupom não encontrado</h2>
      <p style={{ color: '#6b7280', marginTop: 8 }}>Este link pode estar expirado ou inválido.</p>
      {error && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 8, maxWidth: 400, textAlign: 'center' }}>{error}</p>}
    </div>
  );

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logo}>TCHO</div>
          <div style={styles.headerSub}>Cupom de Benefício</div>
        </div>

        {/* Empresa */}
        <div style={styles.empresaTag}>{cupom.empresa}</div>

        {/* Status */}
        {cupom.resgatado && (
          <div style={styles.usedBanner}>✓ Este cupom já foi utilizado</div>
        )}

        {/* Ação Social */}
        <div style={styles.acaoLabel}>AÇÃO SOCIAL</div>
        <div style={styles.acaoTitle}>{cupom.acaoSocial}</div>

        {/* Benefício */}
        <div style={styles.beneficioCard}>
          <div style={styles.beneficioLabel}>SEU BENEFÍCIO</div>
          <div style={styles.beneficioText}>{cupom.beneficio}</div>
        </div>

        {/* Datas */}
        <div style={styles.datas}>
          <div style={styles.dataItem}>
            <span style={styles.dataLabel}>Emitido em</span>
            <span style={styles.dataValue}>{cupom.emitidoEm}</span>
          </div>
          <div style={styles.dataItem}>
            <span style={styles.dataLabel}>Válido até</span>
            <span style={{ ...styles.dataValue, color: cupom.resgatado ? '#9ca3af' : '#16a34a', fontWeight: 700 }}>
              {cupom.validadeEm}
            </span>
          </div>
        </div>

        <div style={styles.footer}>
          Apresente este link ou o QR Code recebido por e-mail na empresa parceira para resgatar seu benefício.
        </div>

        <div style={styles.tcho}>TCHO — Tecnologia Comunitária para Habilidades e Oportunidades</div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
  },
  card: {
    background: '#fff',
    borderRadius: 16,
    boxShadow: '0 8px 32px rgba(0,0,0,0.10)',
    maxWidth: 480,
    width: '100%',
    overflow: 'hidden',
  },
  header: {
    background: 'linear-gradient(135deg, #16a34a 0%, #0d6efd 100%)',
    padding: '32px 24px 24px',
    textAlign: 'center',
  },
  logo: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 800,
    letterSpacing: 4,
    fontFamily: 'Arial, sans-serif',
  },
  headerSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginTop: 4,
  },
  empresaTag: {
    textAlign: 'center',
    background: '#fff7ed',
    color: '#f97316',
    fontWeight: 700,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
    padding: '10px 24px',
    borderBottom: '1px solid #fed7aa',
  },
  usedBanner: {
    background: '#fef2f2',
    color: '#dc2626',
    textAlign: 'center',
    padding: '10px 24px',
    fontSize: 13,
    fontWeight: 600,
    borderBottom: '1px solid #fecaca',
  },
  acaoLabel: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1,
    marginTop: 24,
  },
  acaoTitle: {
    textAlign: 'center',
    color: '#374151',
    fontSize: 15,
    marginTop: 4,
    padding: '0 24px',
  },
  beneficioCard: {
    margin: '20px 24px',
    background: '#f0fdf4',
    border: '2px solid #bbf7d0',
    borderRadius: 12,
    padding: '20px',
    textAlign: 'center',
  },
  beneficioLabel: {
    color: '#16a34a',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1,
    marginBottom: 8,
  },
  beneficioText: {
    color: '#111827',
    fontSize: 22,
    fontWeight: 800,
    lineHeight: 1.3,
  },
  datas: {
    display: 'flex',
    justifyContent: 'space-around',
    padding: '0 24px 20px',
    borderBottom: '1px solid #f3f4f6',
  },
  dataItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  dataLabel: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dataValue: {
    fontSize: 15,
    color: '#374151',
    fontWeight: 600,
  },
  footer: {
    padding: '16px 24px 8px',
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 13,
    lineHeight: 1.6,
  },
  tcho: {
    textAlign: 'center',
    color: '#d1d5db',
    fontSize: 11,
    padding: '8px 24px 20px',
  },
  center: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    width: 40,
    height: 40,
    border: '3px solid #e5e7eb',
    borderTop: '3px solid #16a34a',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
};

export default CupomPublico;
