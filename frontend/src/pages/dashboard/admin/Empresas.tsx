import React, { useEffect, useState } from 'react';
import { getEmpresas, createEmpresa, updateEmpresa, deleteEmpresa } from '../../../services/api';
import type { Empresa, EmpresaInput } from '../../../services/api';

const SETORES = [
  'Alimentação', 'Construção', 'Educação', 'Entretenimento',
  'Esportes', 'Financeiro', 'Saúde', 'Tecnologia', 'Transporte', 'Vestuário',
];

const EMPTY: EmpresaInput = {
  razaoSocial: '', nomeFantasia: '', cnpj: '', email: '', telefone: '',
  segmento: '', setor: '', cidade: '', estado: '', cep: '',
};

const Empresas: React.FC = () => {
  const [list, setList] = useState<Empresa[]>([]);
  const [form, setForm] = useState<EmpresaInput>(EMPTY);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    getEmpresas().then(setList).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(() => { refresh(); }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null);
    try {
      if (editId) await updateEmpresa(editId, form);
      else        await createEmpresa(form);
      setForm(EMPTY); setEditId(null); refresh();
    } catch (err) { setError((err as Error).message); }
  };

  const edit = (o: Empresa) => { setEditId(o.id); setForm({ ...o, id: undefined } as EmpresaInput); };

  const remove = async (id: number) => {
    if (!confirm('Excluir esta empresa?')) return;
    try { await deleteEmpresa(id); refresh(); } catch (err) { setError((err as Error).message); }
  };

  return (
    <div>
      {error && <div className="crm-error-banner"><span>⚠ {error}</span><button onClick={() => setError(null)}>✕</button></div>}

      <div className="crm-form-card">
        <div className="crm-form-title">{editId ? 'Editar Empresa' : 'Nova Empresa'}</div>
        <form onSubmit={submit}>
          <div className="crm-form-grid">
            {(['razaoSocial', 'nomeFantasia', 'cnpj', 'email', 'telefone', 'segmento', 'cidade', 'estado', 'cep'] as const).map((field) => (
              <div className="crm-form-group" key={field}>
                <label className="crm-form-label">{field}</label>
                <input className="crm-form-input" name={field} value={form[field] as string} onChange={onChange} />
              </div>
            ))}
            <div className="crm-form-group">
              <label className="crm-form-label">setor</label>
              <select className="crm-form-input" name="setor" value={form.setor} onChange={onChange}>
                <option value="">Selecione...</option>
                {SETORES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="crm-form-actions">
            {editId && <button type="button" className="crm-btn-cancel" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancelar</button>}
            <button type="submit" className="crm-btn-primary">{editId ? 'Salvar' : 'Cadastrar'}</button>
          </div>
        </form>
      </div>

      <div className="crm-list-card">
        <div className="crm-list-header">
          <span className="crm-list-title">Empresas</span>
          {!loading && <span className="crm-list-count">{list.length}</span>}
        </div>
        {loading ? <div className="crm-loading"><div className="crm-spinner" />Carregando...</div>
        : list.length === 0 ? <div className="crm-empty">Nenhuma empresa.</div>
        : (
          <table className="crm-table">
            <thead><tr><th>Razão Social</th><th>CNPJ</th><th>Segmento</th><th>Setor</th><th>E-mail</th><th>Ações</th></tr></thead>
            <tbody>
              {list.map((e) => (
                <tr key={e.id}>
                  <td style={{ fontWeight: 600 }}>{e.razaoSocial}</td>
                  <td>{e.cnpj}</td>
                  <td>{e.segmento}</td>
                  <td>{e.setor}</td>
                  <td>{e.email}</td>
                  <td>
                    <div className="crm-table-actions">
                      <button className="btn-action btn-action-edit" onClick={() => edit(e)}>Editar</button>
                      <button className="btn-action btn-action-delete" onClick={() => remove(e.id)}>Excluir</button>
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

export default Empresas;
