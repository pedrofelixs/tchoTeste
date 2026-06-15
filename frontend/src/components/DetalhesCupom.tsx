import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { getCupomById, type Cupom } from '../services/api';
import '../pages/dashboard/Dashboard.css';

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

function gerarImagemCupom(cupom: Cupom): void {
  const W = 480, H = 660;
  const SCALE = 3; // alta resolução para QR escaneável
  const canvas = document.createElement('canvas');
  canvas.width  = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(SCALE, SCALE);

  // Fundo
  ctx.fillStyle = '#f4f6f9';
  ctx.fillRect(0, 0, W, H);

  // Card branco
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 20, 20, W - 40, H - 40, 16);
  ctx.fill();

  // Header verde
  ctx.fillStyle = '#16a34a';
  roundRectTop(ctx, 20, 20, W - 40, 80, 16);
  ctx.fill();

  // TCHO no header
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('TCHO', W / 2, 70);

  // Empresa
  const empresa = cupom.regrasCupom?.empresa?.nomeFantasia
    || cupom.regrasCupom?.empresa?.razaoSocial
    || 'Empresa Parceira';
  ctx.fillStyle = '#f97316';
  ctx.font = 'bold 14px Arial';
  ctx.fillText(empresa.toUpperCase(), W / 2, 125);

  // Benefício label
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px Arial';
  ctx.fillText('BENEFÍCIO', W / 2, 150);

  // Benefício texto
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 20px Arial';
  wrapText(ctx, cupom.regrasCupom?.beneficio || 'Benefício', W / 2, 178, W - 80, 26);

  // QR Code — sem suavização para manter pixels nítidos
  const QR_SIZE = 240;
  const QR_X = W / 2 - QR_SIZE / 2;
  const QR_Y = 220;

  if (cupom.qrCode) {
    const img = new Image();
    img.onload = () => {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, QR_X, QR_Y, QR_SIZE, QR_SIZE);
      finalizarImagem(ctx, cupom, canvas, W, H, QR_Y + QR_SIZE);
    };
    img.src = `data:image/png;base64,${cupom.qrCode}`;
  } else {
    finalizarImagem(ctx, cupom, canvas, W, H, QR_Y);
  }
}

function finalizarImagem(ctx: CanvasRenderingContext2D, cupom: Cupom, canvas: HTMLCanvasElement, W: number, H: number, abaixoQR: number) {
  const validade = new Date(cupom.validadeEm).toLocaleDateString('pt-BR');
  const emitido  = new Date(cupom.emitidoEm).toLocaleDateString('pt-BR');
  const y0 = abaixoQR + 24;

  // Linha divisória
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(40, y0);
  ctx.lineTo(W - 40, y0);
  ctx.stroke();

  // Validade
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Válido até', W / 2, y0 + 26);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 16px Arial';
  ctx.fillText(validade, W / 2, y0 + 48);

  // Emitido em
  ctx.fillStyle = '#9ca3af';
  ctx.font = '11px Arial';
  ctx.fillText(`Emitido em ${emitido}`, W / 2, y0 + 72);

  // Footer
  ctx.fillStyle = '#d1d5db';
  ctx.font = '11px Arial';
  ctx.fillText('TCHO — Tecnologia Comunitária para Habilidades e Oportunidades', W / 2, H - 30);

  const link = document.createElement('a');
  link.download = `cupom-tcho-${cupom.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function roundRectTop(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lineH: number) {
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
}

const DetalhesCupom: React.FC = () => {
  const { id: paramId } = useParams<{ id: string }>();
  const location = useLocation();
  const id = paramId || location.pathname.split('/').pop();

  const [cupom, setCupom] = useState<Cupom | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      getCupomById(id)
        .then(setCupom)
        .catch(() => alert('Cupom não encontrado.'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) return (
    <div className="crm-loading" style={{ margin: '40px auto', textAlign: 'center' }}>
      <div className="crm-spinner"></div>Carregando cupom...
    </div>
  );
  if (!cupom) return (
    <div className="crm-empty" style={{ margin: '40px auto', color: '#dc2626' }}>
      Cupom não encontrado.
    </div>
  );

  const empresa   = cupom.regrasCupom?.empresa?.nomeFantasia || cupom.regrasCupom?.empresa?.razaoSocial || 'Empresa Parceira';
  const beneficio = cupom.regrasCupom?.beneficio || '—';
  const validade  = new Date(cupom.validadeEm).toLocaleDateString('pt-BR');
  const emitido   = new Date(cupom.emitidoEm).toLocaleDateString('pt-BR');

  return (
    <div className="crm-form-card" style={{ maxWidth: '520px', margin: '40px auto' }}>
      <h2 className="crm-form-title" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: '4px' }}>
        Seu Cupom
      </h2>
      <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '24px' }}>
        Aumente o brilho do celular para facilitar a leitura do QR Code.
      </p>

      <div style={{ textAlign: 'center', padding: '0 20px 20px' }}>
        {/* Empresa tag */}
        <div style={{ display: 'inline-block', background: '#fff7ed', color: '#f97316', border: '1px solid #fed7aa', borderRadius: 20, padding: '4px 14px', fontSize: '12px', fontWeight: 700, marginBottom: 12, textTransform: 'uppercase' }}>
          {empresa}
        </div>

        {/* Benefício */}
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '14px 20px', marginBottom: 20 }}>
          <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: 700, letterSpacing: 1, marginBottom: 4 }}>BENEFÍCIO</div>
          <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>{beneficio}</div>
        </div>

        {/* QR Code */}
        <div style={{ background: '#fff', padding: 16, display: 'inline-block', borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 16, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.08)' }}>
          {cupom.qrCode
            ? <img src={`data:image/png;base64,${cupom.qrCode}`} alt="QR Code" style={{ width: 180, height: 180, display: 'block' }} />
            : <div style={{ width: 180, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 13 }}>Sem QR Code</div>
          }
        </div>

        {/* Datas */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginBottom: 24, fontSize: '13px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#9ca3af', fontSize: '11px', marginBottom: 2 }}>EMITIDO EM</div>
            <div style={{ fontWeight: 600, color: '#374151' }}>{emitido}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#9ca3af', fontSize: '11px', marginBottom: 2 }}>VÁLIDO ATÉ</div>
            <div style={{ fontWeight: 600, color: '#374151' }}>{validade}</div>
          </div>
        </div>

        {/* Ações */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => gerarImagemCupom(cupom)}
            style={{ display: 'flex', alignItems: 'center', padding: '9px 20px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}
          >
            <DownloadIcon /> Baixar Imagem
          </button>
          <Link to="/dashboard/meus-cupons" className="crm-btn-cancel" style={{ textDecoration: 'none' }}>
            ← Meus Cupons
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DetalhesCupom;
