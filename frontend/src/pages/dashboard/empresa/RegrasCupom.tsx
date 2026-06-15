import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  getMinhasRegrasCupom,
  createRegrasCupom,
  updateRegrasCupom,
  deleteRegrasCupom,
  getAcoesSociais,
} from '../../../services/api';
import type { RegrasCupom, RegrasCupomInput, AcaoSocial } from '../../../services/api';
import { parseApiError, type ApiError } from '../shared/Perfil';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const EMPTY_FORM: RegrasCupomInput = {
  acaoSocialId: 0,
  beneficio: '',
  validadeDias: 30,
  limiteEmissao: 0,
};

const VALIDADE_OPCOES = [5, 15, 30, 60, 90];

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const IconEdit = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const IconTrash = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6M9 6V4h6v2" />
  </svg>
);
const IconPlus = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconChevron = ({ open }: { open: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
    style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const IconSearch = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const IconXSmall = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

// ─── SearchableSelect ─────────────────────────────────────────────────────────
const SearchableSelect: React.FC<{
  acoes: AcaoSocial[];
  value: number;
  onChange: (id: number) => void;
  hasError?: boolean;
}> = ({ acoes, value, onChange, hasError }) => {
  const [open, setOpen]   = useState(false);
  const [query, setQuery] = useState('');
  const ref               = useRef<HTMLDivElement>(null);
  const inputRef          = useRef<HTMLInputElement>(null);
  const selected          = acoes.find(a => a.id === value) ?? null;

  const filtered = query.trim()
    ? acoes.filter(a =>
        a.titulo.toLowerCase().includes(query.toLowerCase()) ||
        (a.local ?? '').toLowerCase().includes(query.toLowerCase()))
    : acoes;

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  useEffect(() => {
    if (open) { setQuery(''); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '9px 12px', border: `1.5px solid ${hasError ? '#f87171' : open ? '#f97316' : '#d1d5db'}`,
          borderRadius: 8, background: '#fff', cursor: 'pointer', fontSize: '0.9rem',
          color: selected ? '#111827' : '#9ca3af', textAlign: 'left', gap: 8,
          boxShadow: open ? '0 0 0 3px #f9731620' : 'none',
          transition: 'border-color 0.15s, box-shadow 0.15s',
        }}
      >
        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selected ? selected.titulo : 'Selecione uma ação social...'}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          {selected && (
            <span
              onClick={e => { e.stopPropagation(); onChange(0); }}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 18, height: 18, borderRadius: '50%', background: '#e5e7eb',
                color: '#6b7280', cursor: 'pointer',
              }}
            >
              <IconXSmall />
            </span>
          )}
          <IconChevron open={open} />
        </div>
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, zIndex: 100,
          background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 10,
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)', overflow: 'hidden',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderBottom: '1px solid #f3f4f6' }}>
            <IconSearch />
            <input
              ref={inputRef}
              type="text"
              placeholder="Buscar ação social..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              style={{ flex: 1, border: 'none', outline: 'none', fontSize: '0.88rem', color: '#111827', background: 'transparent' }}
            />
            {query && (
              <button type="button" onClick={() => setQuery('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: 0, display: 'flex' }}>
                <IconXSmall />
              </button>
            )}
          </div>

          <div style={{ maxHeight: 260, overflowY: 'auto' }}>
            {filtered.length === 0 ? (
              <div style={{ padding: '16px 14px', color: '#9ca3af', fontSize: '0.88rem', textAlign: 'center' }}>
                Nenhuma ação encontrada
              </div>
            ) : filtered.map(a => {
              const sel = a.id === value;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => { onChange(a.id); setOpen(false); setQuery(''); }}
                  style={{
                    width: '100%', textAlign: 'left', padding: '10px 14px',
                    border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 2,
                    background: sel ? '#fff7ed' : 'transparent',
                    borderLeft: sel ? '3px solid #f97316' : '3px solid transparent',
                  }}
                  onMouseEnter={e => { if (!sel) (e.currentTarget as HTMLButtonElement).style.background = '#f9fafb'; }}
                  onMouseLeave={e => { if (!sel) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                >
                  <span style={{ fontWeight: sel ? 700 : 500, fontSize: '0.9rem', color: sel ? '#c2410c' : '#111827' }}>
                    {a.titulo}
                  </span>
                  {(a.local || a.dataInicio) && (
                    <span style={{ fontSize: '0.78rem', color: '#6b7280' }}>
                      {[a.local, a.dataInicio ? new Date(a.dataInicio).toLocaleDateString('pt-BR') : null]
                        .filter(Boolean).join(' · ')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div style={{ padding: '6px 14px', borderTop: '1px solid #f3f4f6', fontSize: '0.75rem', color: '#9ca3af', background: '#fafafa' }}>
            {filtered.length} ação{filtered.length !== 1 ? 'ões' : ''} disponível{filtered.length !== 1 ? 'is' : ''}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── ValidadePicker ───────────────────────────────────────────────────────────
const ValidadePicker: React.FC<{ value: number; onChange: (v: number) => void }> = ({ value, onChange }) => (
  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
    {VALIDADE_OPCOES.map(dias => {
      const active = value === dias;
      return (
        <button
          key={dias}
          type="button"
          onClick={() => onChange(dias)}
          style={{
            padding: '7px 14px', border: `1.5px solid ${active ? '#f97316' : '#d1d5db'}`,
            borderRadius: 8, fontSize: '0.88rem', fontWeight: active ? 700 : 400,
            background: active ? '#fff7ed' : '#fff',
            color: active ? '#c2410c' : '#374151',
            cursor: 'pointer',
            boxShadow: active ? '0 0 0 3px #f9731620' : 'none',
            transition: 'all 0.12s',
          }}
        >
          {dias} dias
        </button>
      );
    })}
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────
const RegrasCupomPage: React.FC = () => {
  const [regras, setRegras]     = useState<RegrasCupom[]>([]);
  const [acoes, setAcoes]       = useState<AcaoSocial[]>([]);
  const [loading, setLoading]   = useState(true);
  const [apiError, setApiError] = useState<ApiError | null>(null);

  const [showForm, setShowForm]   = useState(false);
  const [editId, setEditId]       = useState<number | null>(null);
  const [form, setForm]           = useState<RegrasCupomInput>(EMPTY_FORM);
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r, a] = await Promise.all([getMinhasRegrasCupom(), getAcoesSociais()]);
      setRegras(r);
      setAcoes(a);
    } catch (err: any) {
      setApiError(parseApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditId(null); setForm(EMPTY_FORM); setFormError(null); setShowForm(true);
  };

  const openEdit = (regra: RegrasCupom) => {
    setEditId(regra.id);
    setForm({
      acaoSocialId:  regra.acaoSocialId ?? 0,
      beneficio:     regra.beneficio,
      validadeDias:  regra.validadeDias,
      limiteEmissao: regra.limiteEmissao,
    });
    setFormError(null);
    setShowForm(true);
  };

  const cancelForm = () => { setShowForm(false); setEditId(null); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.acaoSocialId) { setFormError('Selecione uma ação social.'); return; }
    if (!form.beneficio.trim()) { setFormError('Informe o benefício.'); return; }

    setSaving(true); setFormError(null);
    try {
      if (editId !== null) {
        const updated = await updateRegrasCupom(editId, form);
        setRegras(prev => prev.map(r => r.id === editId ? updated : r));
      } else {
        const created = await createRegrasCupom(form);
        setRegras(prev => [created, ...prev]);
      }
      setShowForm(false); setEditId(null);
    } catch (err: any) {
      setFormError(parseApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Excluir esta regra de cupom? Os cupons já emitidos não serão afetados.')) return;
    setDeleting(id);
    try {
      await deleteRegrasCupom(id);
      setRegras(prev => prev.filter(r => r.id !== id));
    } catch (err: any) {
      setApiError(parseApiError(err));
    } finally {
      setDeleting(null);
    }
  };

  const setField = <K extends keyof RegrasCupomInput>(k: K, v: RegrasCupomInput[K]) =>
    setForm(prev => ({ ...prev, [k]: v }));

  const fieldLabel: React.CSSProperties = {
    fontSize: '0.82rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6,
  };
  const fieldInput: React.CSSProperties = {
    width: '100%', padding: '9px 12px', border: '1.5px solid #d1d5db', borderRadius: 8,
    fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none', color: '#111827',
    transition: 'border-color 0.15s',
  };

  return (
    <div>
      {apiError && (
        <div className="crm-error-banner" style={{ marginBottom: 16 }}>
          <div>
            <strong>⚠ {apiError.message}</strong>
            {apiError.details && (
              <span style={{ display: 'block', marginTop: 4, fontSize: '0.85em', opacity: 0.9 }}>{apiError.details}</span>
            )}
          </div>
          <button onClick={() => setApiError(null)}>✕</button>
        </div>
      )}

      {/* Cabeçalho */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#1a1a2e' }}>Regras de Cupom</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#6b7280' }}>
            Configure os benefícios que sua empresa oferece aos voluntários presentes.
          </p>
        </div>
        <button
          onClick={openCreate}
          style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px',
            border: 'none', borderRadius: 8, background: '#f97316', color: '#fff',
            fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem',
            boxShadow: '0 2px 8px #f9731640',
          }}
        >
          <IconPlus /> Nova Regra
        </button>
      </div>

      {/* Formulário */}
      {showForm && (
        <div className="crm-list-card" style={{ marginBottom: 24 }}>
          <div className="crm-list-header">
            <span className="crm-list-title">{editId ? 'Editar Regra' : 'Nova Regra de Cupom'}</span>
          </div>

          <form onSubmit={handleSave} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            {formError && (
              <div style={{
                background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8,
                padding: '10px 14px', color: '#dc2626', fontSize: '0.88rem',
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                ⚠ {formError}
              </div>
            )}

            {/* Ação Social */}
            <div>
              <label style={fieldLabel}>Ação Social *</label>
              <SearchableSelect
                acoes={acoes}
                value={form.acaoSocialId}
                onChange={id => setField('acaoSocialId', id)}
                hasError={!!formError && !form.acaoSocialId}
              />
            </div>

            {/* Benefício */}
            <div>
              <label style={fieldLabel}>Benefício *</label>
              <input
                type="text"
                placeholder="Ex: 20% de desconto em toda a loja"
                value={form.beneficio}
                onChange={e => setField('beneficio', e.target.value)}
                style={fieldInput}
              />
            </div>

            {/* Validade em dias */}
            <div>
              <label style={fieldLabel}>
                Validade do cupom após o check-in *
                <span style={{ fontWeight: 400, color: '#6b7280', marginLeft: 6 }}>
                  — o voluntário tem esse prazo para resgatar
                </span>
              </label>
              <ValidadePicker value={form.validadeDias} onChange={v => setField('validadeDias', v)} />
            </div>

            {/* Botões */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 4 }}>
              <button
                type="button"
                onClick={cancelForm}
                style={{
                  padding: '9px 18px', border: '1.5px solid #d1d5db', borderRadius: 8,
                  background: '#fff', cursor: 'pointer', fontSize: '0.9rem', color: '#374151', fontWeight: 500,
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '9px 22px', border: 'none', borderRadius: 8, background: '#f97316',
                  color: '#fff', fontWeight: 600, cursor: saving ? 'wait' : 'pointer',
                  fontSize: '0.9rem', opacity: saving ? 0.7 : 1, boxShadow: '0 2px 8px #f9731640',
                }}
              >
                {saving ? 'Salvando...' : (editId ? 'Salvar Alterações' : 'Criar Regra')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista */}
      <div className="crm-list-card">
        <div className="crm-list-header">
          <span className="crm-list-title">Regras Cadastradas</span>
          {!loading && <span className="crm-list-count">{regras.length}</span>}
        </div>

        {loading ? (
          <div className="crm-loading"><div className="crm-spinner" />Carregando...</div>
        ) : regras.length === 0 ? (
          <div className="crm-empty">Nenhuma regra cadastrada. Clique em "Nova Regra" para começar.</div>
        ) : (
          <table className="crm-table">
            <thead>
              <tr>
                <th>Ação Social</th>
                <th>Benefício</th>
                <th>Validade</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {regras.map(regra => (
                <tr key={regra.id}>
                  <td style={{ fontWeight: 600 }}>
                    {regra.acaoSocial?.titulo ?? `Ação #${regra.acaoSocialId}`}
                  </td>
                  <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {regra.beneficio}
                  </td>
                  <td>
                    <span style={{
                      display: 'inline-block', padding: '3px 10px', borderRadius: 12,
                      fontSize: '0.8rem', fontWeight: 600,
                      background: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa',
                    }}>
                      {regra.validadeDias} dias após check-in
                    </span>
                  </td>
                  <td>
                    <div className="crm-table-actions">
                      <button
                        className="btn-action"
                        onClick={() => openEdit(regra)}
                        style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <IconEdit /> Editar
                      </button>
                      <button
                        className="btn-action"
                        disabled={deleting === regra.id}
                        onClick={() => handleDelete(regra.id)}
                        style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: 4, opacity: deleting === regra.id ? 0.5 : 1 }}
                      >
                        <IconTrash /> Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default RegrasCupomPage;
