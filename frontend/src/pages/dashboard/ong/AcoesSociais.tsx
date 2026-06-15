import React, { useState, useEffect } from 'react';
import {
  getMinhasAcoesSociais,
  createAcaoSocial,
  updateAcaoSocial,
  deleteAcaoSocial,
  getInscritos,
  confirmarPresenca,
  type InscritoPresenca
} from '../../../services/api';
import type { AcaoSocial, AcaoSocialInput } from '../../../services/api';
import { parseApiError, type ApiError } from '../shared/Perfil';

// ─── Types ────────────────────────────────────────────────────────────────────
type ModalType = 'confirm-create' | 'confirm-delete' | 'inscritos' | null;

// ─── Constants ────────────────────────────────────────────────────────────────
const STATUS_LABELS: Record<AcaoSocial['status'], string> = {
  'em-breve': 'Em Breve',
  'em-andamento': 'Em Andamento',
  concluido: 'Concluído',
};

const EMPTY_FORM: AcaoSocialInput = {
  titulo: '',
  descricao: '',
  local: '',
  dataInicio: '',
  dataFim: '',
  horarioInicio: '',
  horarioFim: '',
  vagas: 0,
  pontosRecompensa: 0,
  status: 'em-breve',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatDate = (iso: string) =>
  iso ? new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') : '—';

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const IconPlus = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
  </svg>
);
const IconAdd = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconHeart = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0d6efd" strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);
const IconTrash = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);
const IconUsers = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

// ─── Form Fields (reutilizável em criação e edição) ───────────────────────────
const FormFields = ({
  data,
  onChange,
}: {
  data: AcaoSocialInput;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}) => (
  <>
    <div className="crm-form-group">
      <label className="crm-form-label">Título *</label>
      <input className="crm-form-input" name="titulo" value={data.titulo} onChange={onChange} placeholder="Ex: Páscoa Solidária" required />
    </div>
    <div className="crm-form-group">
      <label className="crm-form-label">Local</label>
      <input className="crm-form-input" name="local" value={data.local} onChange={onChange} placeholder="Ex: Colombo, PR" />
    </div>
    <div className="crm-form-group">
      <label className="crm-form-label">Data de início</label>
      <input className="crm-form-input" type="date" name="dataInicio" value={data.dataInicio} onChange={onChange} />
    </div>
    <div className="crm-form-group">
      <label className="crm-form-label">Data de término</label>
      <input className="crm-form-input" type="date" name="dataFim" value={data.dataFim} onChange={onChange} />
    </div>
    <div className="crm-form-group">
      <label className="crm-form-label">Horário de início</label>
      <input className="crm-form-input" type="time" name="horarioInicio" value={data.horarioInicio ?? ''} onChange={onChange} />
    </div>
    <div className="crm-form-group">
      <label className="crm-form-label">Horário de término</label>
      <input className="crm-form-input" type="time" name="horarioFim" value={data.horarioFim ?? ''} onChange={onChange} />
    </div>
    <div className="crm-form-group">
      <label className="crm-form-label">Vagas</label>
      <input className="crm-form-input" type="number" name="vagas" value={data.vagas || ''} onChange={onChange} min="0" placeholder="0" />
    </div>
    <div className="crm-form-group">
      <label className="crm-form-label">Pontos Ofertados</label>
      <input className="crm-form-input" type="number" name="pontosRecompensa" value={data.pontosRecompensa || ''} onChange={onChange} min="0" placeholder="Ex: 50" />
    </div>
    <div className="crm-form-group full-width">
      <label className="crm-form-label">Status</label>
      <select className="crm-form-select" name="status" value={data.status} onChange={onChange}>
        <option value="em-breve">Em Breve</option>
        <option value="em-andamento">Em Andamento</option>
        <option value="concluido">Concluído</option>
      </select>
    </div>
    <div className="crm-form-group full-width">
      <label className="crm-form-label">Descrição</label>
      <textarea className="crm-form-textarea" name="descricao" value={data.descricao} onChange={onChange} placeholder="Descreva a ação social..." />
    </div>
  </>
);

// ─── Component ────────────────────────────────────────────────────────────────
const AcoesSociais: React.FC = () => {
  const [list, setList] = useState<AcaoSocial[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<AcaoSocialInput>(EMPTY_FORM);
  const [editId, setEditId] = useState<number | null>(null);
  const [modal, setModal] = useState<ModalType>(null);
  const [selected, setSelected] = useState<AcaoSocial | null>(null);

  const [inscritos, setInscritos] = useState<InscritoPresenca[]>([]);
  const [loadingInscritos, setLoadingInscritos] = useState(false);

  // ── Carrega a lista ao montar ──
  useEffect(() => {
    setLoading(true);
    getMinhasAcoesSociais()
      .then(setList)
      .catch((err: any) => setApiError(parseApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  // ── Handlers de formulário ──
  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: ['vagas', 'pontosRecompensa'].includes(name) ? Number(value) : value }));
  };

  // ── CRUD ──
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titulo.trim()) return;
    if (editId) {
      confirmEdit();
    } else {
      setModal('confirm-create');
    }
  };

  const confirmCreate = async () => {
    setSubmitting(true);
    setApiError(null);
    try {
      const created = await createAcaoSocial(form);
      setList((prev) => [created, ...prev]);
      setForm(EMPTY_FORM);
      setModal(null);
    } catch (err) {
      setApiError(parseApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (item: AcaoSocial) => {
    setEditId(item.id);
    setForm({
      titulo: item.titulo,
      descricao: item.descricao,
      local: item.local,
      dataInicio: item.dataInicio,
      dataFim: item.dataFim,
      horarioInicio: item.horarioInicio?.slice(0, 5) ?? '',
      horarioFim: item.horarioFim?.slice(0, 5) ?? '',
      vagas: item.vagas,
      status: item.status,
      pontosRecompensa: item.pontosRecompensa || 0,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmEdit = async () => {
    if (!editId) return;
    setSubmitting(true);
    setApiError(null);
    try {
      const updated = await updateAcaoSocial(editId, form);
      setList((prev) => prev.map((i) => (i.id === editId ? updated : i)));
      setEditId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setApiError(parseApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const openDelete = (item: AcaoSocial) => {
    setSelected(item);
    setModal('confirm-delete');
  };

  const confirmDelete = async () => {
    if (!selected) return;
    setSubmitting(true);
    setApiError(null);
    try {
      await deleteAcaoSocial(selected.id);
      setList((prev) => prev.filter((i) => i.id !== selected.id));
      close();
    } catch (err) {
      setApiError(parseApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const openInscritos = async (item: AcaoSocial) => {
    setSelected(item);
    setModal('inscritos');
    setLoadingInscritos(true);
    setApiError(null);
    try {
      const insc = await getInscritos(item.id);
      setInscritos(insc);
    } catch (err) {
      setApiError(parseApiError(err));
    } finally {
      setLoadingInscritos(false);
    }
  };

  const handleConfirmarPresenca = async (inscricaoId: number) => {
    if (!selected) return;
    try {
      await confirmarPresenca(selected.id, inscricaoId);
      // Atualiza a lista local marcando como presente
      setInscritos((prev) => prev.map(i => i.id === inscricaoId ? { ...i, presente: true } : i));
      alert('Presença confirmada e pontos atribuídos com sucesso!');
    } catch (err: any) {
      alert(err.message || 'Erro ao confirmar presença.');
    }
  };

  const close = () => { setModal(null); setSelected(null); setInscritos([]); };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Erro global */}
      {apiError && (
        <div className="crm-error-banner">
        <div>
          <strong>⚠ {apiError.message}</strong>
          {apiError.details && (
            <span style={{ display: 'block', marginTop: '4px', fontSize: '0.85em', opacity: 0.9 }}>
              {apiError.details}
            </span>
          )}
        </div>
          <button onClick={() => setApiError(null)}>✕</button>
        </div>
      )}

      {/* ── Formulário de criação / edição ── */}
      <div className="crm-form-card">
        <div className="crm-form-title">
          {editId ? 'Editar Ação Social' : <><IconPlus /> Nova Ação Social</>}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="crm-form-grid">
            <FormFields data={form} onChange={onChange} />
          </div>
          <div className="crm-form-actions">
            {editId && (
              <button type="button" className="crm-btn-cancel" onClick={() => { setEditId(null); setForm(EMPTY_FORM); }}>
                Cancelar edição
              </button>
            )}
            <button type="submit" className="crm-btn-primary" disabled={submitting}>
              <IconAdd />
              {editId ? (submitting ? 'Salvando...' : 'Salvar alterações') : 'Adicionar Ação Social'}
            </button>
          </div>
        </form>
      </div>

      {/* ── Lista ── */}
      <div className="crm-list-card">
        <div className="crm-list-header">
          <span className="crm-list-title">Ações cadastradas</span>
          {!loading && (
            <span className="crm-list-count">
              {list.length} {list.length === 1 ? 'ação' : 'ações'}
            </span>
          )}
        </div>

        {loading ? (
          <div className="crm-loading">
            <div className="crm-spinner" />
            Carregando ações sociais...
          </div>
        ) : list.length === 0 ? (
          <div className="crm-empty">Nenhuma ação social cadastrada ainda.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Local</th>
                  <th>Data início</th>
                  <th>Data término</th>
                  <th>Vagas</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {list.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.titulo}</td>
                    <td>{item.local || '—'}</td>
                    <td>{formatDate(item.dataInicio)}</td>
                    <td>{formatDate(item.dataFim)}</td>
                    <td>{item.vagas || '—'}</td>
                    <td>
                      <span className={`status-badge ${item.status}`}>
                        {STATUS_LABELS[item.status]}
                      </span>
                    </td>
                    <td>
                      <div className="crm-table-actions">
                        <button className="btn-action btn-action-edit" onClick={() => openEdit(item)}>Editar</button>
                        <button className="btn-action btn-action-delete" onClick={() => openDelete(item)}>Excluir</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modal: Confirmar criação ── */}
      {modal === 'confirm-create' && (
        <div className="crm-modal-overlay" onClick={close}>
          <div className="crm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="crm-modal-icon confirm"><IconHeart /></div>
            <div className="crm-modal-title">Confirmar criação</div>
            <div className="crm-modal-body">
              Deseja criar a ação social <strong>"{form.titulo}"</strong>?
            </div>
            <div className="crm-modal-actions">
              <button className="crm-btn-cancel" onClick={close} disabled={submitting}>Cancelar</button>
              <button className="crm-btn-primary" onClick={confirmCreate} disabled={submitting}>
                {submitting ? 'Criando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Confirmar exclusão ── */}
      {modal === 'confirm-delete' && selected && (
        <div className="crm-modal-overlay" onClick={close}>
          <div className="crm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="crm-modal-icon danger"><IconTrash /></div>
            <div className="crm-modal-title">Excluir ação social</div>
            <div className="crm-modal-body">
              Tem certeza que deseja excluir <strong>"{selected.titulo}"</strong>? Esta ação não pode ser desfeita.
            </div>
            <div className="crm-modal-actions">
              <button className="crm-btn-cancel" onClick={close} disabled={submitting}>Cancelar</button>
              <button className="crm-btn-danger" onClick={confirmDelete} disabled={submitting}>
                {submitting ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Inscritos ── */}
      {modal === 'inscritos' && selected && (
        <div className="crm-modal-overlay" onClick={close}>
          <div className="crm-modal large" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="crm-modal-title" style={{ textAlign: 'left', marginBottom: 20 }}>
              Inscritos - {selected.titulo}
            </div>
            
            {loadingInscritos ? (
              <div className="crm-loading">
                <div className="crm-spinner" />
                Buscando inscritos...
              </div>
            ) : inscritos.length === 0 ? (
              <div className="crm-empty">Nenhum voluntário inscrito nesta ação ainda.</div>
            ) : (
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <table className="crm-table">
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>E-mail</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inscritos.map((insc) => (
                      <tr key={insc.id}>
                        <td style={{ fontWeight: 500 }}>{insc.nome}</td>
                        <td>{insc.email}</td>
                        <td>
                          <span className={`status-badge ${insc.presente ? 'concluido' : 'em-andamento'}`}>
                            {insc.presente ? 'Presente' : 'Pendente'}
                          </span>
                        </td>
                        <td>
                          {!insc.presente && (
                            <button 
                              className="btn-action" 
                              style={{ borderColor: '#16a34a', color: '#16a34a', background: 'transparent' }}
                              onClick={() => handleConfirmarPresenca(insc.id)}
                            >
                              Confirmar Presença
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            <div className="crm-modal-actions" style={{ marginTop: '24px' }}>
              <button className="crm-btn-cancel" onClick={close}>Fechar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AcoesSociais;
