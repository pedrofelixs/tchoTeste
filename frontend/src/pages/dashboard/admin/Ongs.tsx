import React, { useEffect, useState } from 'react';
import { getOngs, createOng, updateOng, deleteOng } from '../../../services/api';
import type { Ong, OngInput } from '../../../services/api';

const EMPTY: OngInput = {
  razaoSocial: '', nomeFantasia: '', cnpj: '', email: '', telefone: '',
  areaAtuacao: '', descricao: '', site: '', cidade: '', estado: '', cep: '',
};

const Ongs: React.FC = () => {
  const [list, setList] = useState<Ong[]>([]);
  const [form, setForm] = useState<OngInput>(EMPTY);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    getOngs().then(setList).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(() => { refresh(); }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null);
    try {
      if (editId) await updateOng(editId, form);
      else        await createOng(form);
      setForm(EMPTY); setEditId(null); refresh();
    } catch (err) { setError((err as Error).message); }
  };

  const edit = (o: Ong) => {
    setEditId(o.id);
    setForm({
      razaoSocial: o.razaoSocial, nomeFantasia: o.nomeFantasia, cnpj: o.cnpj,
      email: o.email, telefone: o.telefone, areaAtuacao: o.areaAtuacao,
      descricao: o.descricao, site: o.site ?? '', cidade: o.cidade,
      estado: o.estado, cep: o.cep,
    });
  };

  const remove = async (id: number) => {
    if (!confirm('Excluir esta ONG?')) return;
    try { await deleteOng(id); refresh(); } catch (err) { setError((err as Error).message); }
  };

  return (
    <div>
      {error && <div className="crm-error-banner"><span>⚠ {error}</span><button onClick={() => setError(null)}>✕</button></div>}

      <div className="crm-form-card">
        <div className="crm-form-title">{editId ? 'Editar ONG' : 'Nova ONG'}</div>
        <form onSubmit={submit}>
          <div className="crm-form-grid">
            <div className="crm-form-group"><label className="crm-form-label">Razão Social *</label>
              <input className="crm-form-input" name="razaoSocial" value={form.razaoSocial} onChange={onChange} required /></div>
            <div className="crm-form-group"><label className="crm-form-label">Nome Fantasia *</label>
              <input className="crm-form-input" name="nomeFantasia" value={form.nomeFantasia} onChange={onChange} required /></div>
            <div className="crm-form-group"><label className="crm-form-label">CNPJ *</label>
              <input className="crm-form-input" name="cnpj" value={form.cnpj} onChange={onChange} required /></div>
            <div className="crm-form-group"><label className="crm-form-label">E-mail *</label>
              <input className="crm-form-input" type="email" name="email" value={form.email} onChange={onChange} required /></div>
            <div className="crm-form-group"><label className="crm-form-label">Telefone</label>
              <input className="crm-form-input" name="telefone" value={form.telefone} onChange={onChange} /></div>
            <div className="crm-form-group"><label className="crm-form-label">Área de atuação</label>
              <input className="crm-form-input" name="areaAtuacao" value={form.areaAtuacao} onChange={onChange} /></div>
            <div className="crm-form-group"><label className="crm-form-label">Site</label>
              <input className="crm-form-input" name="site" value={form.site ?? ''} onChange={onChange} /></div>
            <div className="crm-form-group"><label className="crm-form-label">Cidade</label>
              <input className="crm-form-input" name="cidade" value={form.cidade} onChange={onChange} /></div>
            <div className="crm-form-group"><label className="crm-form-label">Estado</label>
              <input className="crm-form-input" name="estado" value={form.estado} onChange={onChange} /></div>
            <div className="crm-form-group"><label className="crm-form-label">CEP</label>
              <input className="crm-form-input" name="cep" value={form.cep} onChange={onChange} /></div>
            <div className="crm-form-group full-width"><label className="crm-form-label">Descrição</label>
              <textarea className="crm-form-textarea" name="descricao" value={form.descricao} onChange={onChange} /></div>
          </div>
          <div className="crm-form-actions">
            {editId && <button type="button" className="crm-btn-cancel" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancelar edição</button>}
            <button type="submit" className="crm-btn-primary">{editId ? 'Salvar alterações' : 'Cadastrar ONG'}</button>
          </div>
        </form>
      </div>

      <div className="crm-list-card">
        <div className="crm-list-header">
          <span className="crm-list-title">ONGs cadastradas</span>
          {!loading && <span className="crm-list-count">{list.length}</span>}
        </div>
        {loading ? <div className="crm-loading"><div className="crm-spinner" />Carregando...</div>
        : list.length === 0 ? <div className="crm-empty">Nenhuma ONG cadastrada.</div>
        : (
          <table className="crm-table">
            <thead><tr><th>Razão Social</th><th>CNPJ</th><th>E-mail</th><th>Cidade/UF</th><th>Ações</th></tr></thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 600 }}>{o.razaoSocial}</td>
                  <td>{o.cnpj}</td>
                  <td>{o.email}</td>
                  <td>{o.cidade}/{o.estado}</td>
                  <td>
                    <div className="crm-table-actions">
                      <button className="btn-action btn-action-edit" onClick={() => edit(o)}>Editar</button>
                      <button className="btn-action btn-action-delete" onClick={() => remove(o.id)}>Excluir</button>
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

export default Ongs;
