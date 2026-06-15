import React, { useEffect, useState } from 'react';
import {
  getMinhasAcoesSociais,
  createAcaoSocial,
  updateAcaoSocial,
  deleteAcaoSocial,
} from '../../../services/api';
import type { AcaoSocial, AcaoSocialInput } from '../../../services/api';

const STATUS_LABELS: Record<AcaoSocial['status'], string> = {
  'em-breve': 'Em Breve',
  'em-andamento': 'Em Andamento',
  concluido: 'Concluído',
};

const EMPTY: AcaoSocialInput = {
  titulo: '', descricao: '', local: '',
  dataInicio: '', dataFim: '',
  horarioInicio: '', horarioFim: '',
  vagas: 0, pontosRecompensa: 0,
  status: 'em-breve',
};

const formatDate = (iso: string) =>
  iso ? new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') : '—';

const AdminAcoesSociais: React.FC = () => {
  const [list, setList] = useState<AcaoSocial[]>([]);
  const [form, setForm] = useState<AcaoSocialInput>(EMPTY);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    getMinhasAcoesSociais()
      .then(setList)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  };
  useEffect(() => { refresh(); }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: ['vagas', 'pontosRecompensa'].includes(name) ? Number(value) : value,
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (editId) await updateAcaoSocial(editId, form);
      else        await createAcaoSocial(form);
      setForm(EMPTY);
      setEditId(null);
      refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const edit = (item: AcaoSocial) => {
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
      pontosRecompensa: item.pontosRecompensa ?? 0,
      status: item.status,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id: number) => {
    if (!confirm('Excluir esta ação social?')) return;
    try { await deleteAcaoSocial(id); refresh(); }
    catch (err) { setError((err as Error).message); }
  };

  return (
    <div>
      {error && (
        <div className="crm-error-banner">
          <span>⚠ {error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* Formulário de criação / edição */}
      <div className="crm-form-card">
        <div className="crm-form-title">
          {editId ? 'Editar Ação Social' : '⊕ Nova Ação Social'}
        </div>
        <form onSubmit={submit}>
          <div className="crm-form-grid">
            <div className="crm-form-group">
              <label className="crm-form-label">Título *</label>
              <input className="crm-form-input" name="titulo" value={form.titulo} onChange={onChange} placeholder="Ex: Páscoa Solidária" required />
            </div>
            <div className="crm-form-group">
              <label className="crm-form-label">Local</label>
              <input className="crm-form-input" name="local" value={form.local} onChange={onChange} placeholder="Ex: Colombo, PR" />
            </div>
            <div className="crm-form-group">
              <label className="crm-form-label">Data de início</label>
              <input className="crm-form-input" type="date" name="dataInicio" value={form.dataInicio} onChange={onChange} />
            </div>
            <div className="crm-form-group">
              <label className="crm-form-label">Data de término</label>
              <input className="crm-form-input" type="date" name="dataFim" value={form.dataFim} onChange={onChange} />
            </div>
            <div className="crm-form-group">
              <label className="crm-form-label">Horário de início</label>
              <input className="crm-form-input" type="time" name="horarioInicio" value={form.horarioInicio ?? ''} onChange={onChange} />
            </div>
            <div className="crm-form-group">
              <label className="crm-form-label">Horário de término</label>
              <input className="crm-form-input" type="time" name="horarioFim" value={form.horarioFim ?? ''} onChange={onChange} />
            </div>
            <div className="crm-form-group">
              <label className="crm-form-label">Vagas</label>
              <input className="crm-form-input" type="number" name="vagas" value={form.vagas || ''} onChange={onChange} min="0" placeholder="0" />
            </div>
            <div className="crm-form-group">
              <label className="crm-form-label">Pontos ofertados</label>
              <input className="crm-form-input" type="number" name="pontosRecompensa" value={form.pontosRecompensa || ''} onChange={onChange} min="0" placeholder="Ex: 50" />
            </div>
            <div className="crm-form-group full-width">
              <label className="crm-form-label">Status</label>
              <select className="crm-form-input" name="status" value={form.status} onChange={onChange}>
                <option value="em-breve">Em Breve</option>
                <option value="em-andamento">Em Andamento</option>
                <option value="concluido">Concluído</option>
              </select>
            </div>
            <div className="crm-form-group full-width">
              <label className="crm-form-label">Descrição</label>
              <textarea className="crm-form-textarea" name="descricao" value={form.descricao} onChange={onChange} placeholder="Descreva a ação social..." />
            </div>
          </div>

          <div className="crm-form-actions">
            {editId && (
              <button type="button" className="crm-btn-cancel" onClick={() => { setEditId(null); setForm(EMPTY); }}>
                Cancelar edição
              </button>
            )}
            <button type="submit" className="crm-btn-primary">
              {editId ? 'Salvar alterações' : '+ Adicionar Ação Social'}
            </button>
          </div>
        </form>
      </div>

      {/* Tabela */}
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
          <div className="crm-loading"><div className="crm-spinner" />Carregando...</div>
        ) : list.length === 0 ? (
          <div className="crm-empty">Nenhuma ação social cadastrada.</div>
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
                        <button className="btn-action btn-action-edit" onClick={() => edit(item)}>Editar</button>
                        <button className="btn-action btn-action-delete" onClick={() => remove(item.id)}>Excluir</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAcoesSociais;
