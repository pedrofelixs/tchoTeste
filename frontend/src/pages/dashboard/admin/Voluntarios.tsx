import React, { useEffect, useState } from 'react';
import { getVoluntarios, createVoluntario, updateVoluntario, deleteVoluntario } from '../../../services/api';
import type { Voluntario, VoluntarioInput } from '../../../services/api';

const EMPTY: VoluntarioInput = {
  nome: '', cpf: '', email: '', telefone: '',
  dataNascimento: '', habilidades: '', disponibilidade: '',
  cidade: '', estado: '',
};

const Voluntarios: React.FC = () => {
  const [list, setList] = useState<Voluntario[]>([]);
  const [form, setForm] = useState<VoluntarioInput>(EMPTY);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    getVoluntarios().then(setList).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(() => { refresh(); }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null);
    try {
      if (editId) await updateVoluntario(editId, form);
      else        await createVoluntario(form);
      setForm(EMPTY); setEditId(null); refresh();
    } catch (err) { setError((err as Error).message); }
  };

  const edit = (v: Voluntario) => {
    setEditId(v.id);
    setForm({
      nome: v.nome, cpf: v.cpf, email: v.email, telefone: v.telefone,
      dataNascimento: v.dataNascimento?.substring(0, 10) ?? '',
      habilidades: v.habilidades, disponibilidade: v.disponibilidade,
      cidade: v.cidade, estado: v.estado,
    });
  };

  const remove = async (id: number) => {
    if (!confirm('Excluir este voluntário?')) return;
    try { await deleteVoluntario(id); refresh(); } catch (err) { setError((err as Error).message); }
  };

  return (
    <div>
      {error && <div className="crm-error-banner"><span>⚠ {error}</span><button onClick={() => setError(null)}>✕</button></div>}

      <div className="crm-form-card">
        <div className="crm-form-title">{editId ? 'Editar Voluntário' : 'Novo Voluntário'}</div>
        <form onSubmit={submit}>
          <div className="crm-form-grid">
            <div className="crm-form-group"><label className="crm-form-label">Nome *</label>
              <input className="crm-form-input" name="nome" value={form.nome} onChange={onChange} required /></div>
            <div className="crm-form-group"><label className="crm-form-label">CPF *</label>
              <input className="crm-form-input" name="cpf" value={form.cpf} onChange={onChange} required /></div>
            <div className="crm-form-group"><label className="crm-form-label">E-mail *</label>
              <input className="crm-form-input" type="email" name="email" value={form.email} onChange={onChange} required /></div>
            <div className="crm-form-group"><label className="crm-form-label">Telefone</label>
              <input className="crm-form-input" name="telefone" value={form.telefone} onChange={onChange} /></div>
            <div className="crm-form-group"><label className="crm-form-label">Data de Nascimento</label>
              <input className="crm-form-input" type="date" name="dataNascimento" value={form.dataNascimento} onChange={onChange} /></div>
            <div className="crm-form-group"><label className="crm-form-label">Disponibilidade</label>
              <input className="crm-form-input" name="disponibilidade" value={form.disponibilidade} onChange={onChange} placeholder="Ex: fins de semana" /></div>
            <div className="crm-form-group"><label className="crm-form-label">Cidade</label>
              <input className="crm-form-input" name="cidade" value={form.cidade} onChange={onChange} /></div>
            <div className="crm-form-group"><label className="crm-form-label">Estado</label>
              <input className="crm-form-input" name="estado" value={form.estado} onChange={onChange} /></div>
            <div className="crm-form-group full-width"><label className="crm-form-label">Habilidades</label>
              <textarea className="crm-form-textarea" name="habilidades" value={form.habilidades} onChange={onChange} /></div>
          </div>
          <div className="crm-form-actions">
            {editId && <button type="button" className="crm-btn-cancel" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancelar</button>}
            <button type="submit" className="crm-btn-primary">{editId ? 'Salvar' : 'Cadastrar'}</button>
          </div>
        </form>
      </div>

      <div className="crm-list-card">
        <div className="crm-list-header">
          <span className="crm-list-title">Voluntários</span>
          {!loading && <span className="crm-list-count">{list.length}</span>}
        </div>
        {loading ? <div className="crm-loading"><div className="crm-spinner" />Carregando...</div>
        : list.length === 0 ? <div className="crm-empty">Nenhum voluntário.</div>
        : (
          <table className="crm-table">
            <thead><tr><th>Nome</th><th>CPF</th><th>E-mail</th><th>Cidade/UF</th><th>Ações</th></tr></thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.id}>
                  <td style={{ fontWeight: 600 }}>{v.nome}</td>
                  <td>{v.cpf}</td>
                  <td>{v.email}</td>
                  <td>{v.cidade}/{v.estado}</td>
                  <td>
                    <div className="crm-table-actions">
                      <button className="btn-action btn-action-edit" onClick={() => edit(v)}>Editar</button>
                      <button className="btn-action btn-action-delete" onClick={() => remove(v.id)}>Excluir</button>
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

export default Voluntarios;
