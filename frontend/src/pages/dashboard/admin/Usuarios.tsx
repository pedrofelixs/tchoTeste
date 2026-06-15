import React, { useState, useEffect } from 'react';
import { getUsuarios, updateUsuario, deleteUsuario } from '../../../services/api';
import type { Usuario, UserTipoAPI } from '../../../services/api';
import { ROLE_LABELS, ROLE_COLORS } from '../Dashboard';

const roleMap: Record<UserTipoAPI, 'Admin' | 'Voluntario' | 'Ong' | 'Empresa'> = {
  admin: 'Admin', voluntario: 'Voluntario', ong: 'Ong', empresa: 'Empresa',
};

const IconTrash = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

const Usuarios: React.FC = () => {
  const [list, setList] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Usuario | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [filterTipo, setFilterTipo] = useState<'todos' | UserTipoAPI>('todos');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    getUsuarios()
      .then(setList)
      .catch((err: Error) => setApiError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = list.filter((u) => {
    const matchTipo = filterTipo === 'todos' ? true : u.tipo === filterTipo;
    const q = search.toLowerCase();
    const matchQ = !q || u.nome.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchTipo && matchQ;
  });

  const handleStatusChange = async (item: Usuario, newStatus: 'Ativo' | 'Inativo') => {
    setSavingId(item.id);
    setApiError(null);
    try {
      await updateUsuario(item.id, { role: roleMap[item.tipo], status: newStatus });
      setList((prev) => prev.map((u) => u.id === item.id ? { ...u, status: newStatus.toLowerCase() as 'ativo' | 'inativo' } : u));
    } catch (err) {
      setApiError((err as Error).message);
    } finally {
      setSavingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true); setApiError(null);
    try {
      await deleteUsuario(deleteTarget.id);
      setList((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setApiError((err as Error).message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {apiError && (
        <div className="crm-error-banner">
          <span>⚠ {apiError}</span>
          <button onClick={() => setApiError(null)}>✕</button>
        </div>
      )}

      <div className="crm-form-card">
        <div className="crm-form-title">Filtros</div>
        <div className="crm-form-grid">
          <div className="crm-form-group">
            <label className="crm-form-label">Buscar</label>
            <input className="crm-form-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nome ou e-mail..." />
          </div>
          <div className="crm-form-group">
            <label className="crm-form-label">Tipo</label>
            <select className="crm-form-select" value={filterTipo} onChange={(e) => setFilterTipo(e.target.value as 'todos' | UserTipoAPI)}>
              <option value="todos">Todos</option>
              <option value="voluntario">Voluntário</option>
              <option value="empresa">Rep. da Empresa</option>
              <option value="ong">Rep. da ONG</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
        </div>
      </div>

      <div className="crm-list-card">
        <div className="crm-list-header">
          <span className="crm-list-title">Usuários cadastrados</span>
          {!loading && (
            <span className="crm-list-count">{filtered.length} {filtered.length === 1 ? 'usuário' : 'usuários'}</span>
          )}
        </div>

        {loading ? (
          <div className="crm-loading"><div className="crm-spinner" />Carregando usuários...</div>
        ) : filtered.length === 0 ? (
          <div className="crm-empty">Nenhum usuário encontrado.</div>
        ) : (
          <table className="crm-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Telefone</th>
                <th>Tipo</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 600 }}>{item.nome}</td>
                  <td>{item.email}</td>
                  <td>{item.telefone || '—'}</td>
                  <td>
                    <span className={`role-badge ${item.tipo}`} style={{ color: ROLE_COLORS[item.tipo] }}>
                      {ROLE_LABELS[item.tipo]}
                    </span>
                  </td>
                  <td>
                    <select
                      className={`status-badge ${item.status}`}
                      value={item.status === 'ativo' ? 'Ativo' : 'Inativo'}
                      disabled={savingId === item.id}
                      onChange={(e) => handleStatusChange(item, e.target.value as 'Ativo' | 'Inativo')}
                      style={{ cursor: 'pointer', border: 'none', fontWeight: 600, fontSize: '12px', borderRadius: '20px', padding: '3px 10px' }}
                    >
                      <option value="Ativo">Ativo</option>
                      <option value="Inativo">Inativo</option>
                    </select>
                  </td>
                  <td>
                    <div className="crm-table-actions">
                      <button className="btn-action btn-action-delete" onClick={() => setDeleteTarget(item)}>Excluir</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {deleteTarget && (
        <div className="crm-modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="crm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="crm-modal-icon danger"><IconTrash /></div>
            <div className="crm-modal-title">Excluir usuário</div>
            <div className="crm-modal-body">
              Tem certeza que deseja excluir <strong>"{deleteTarget.nome}"</strong>? Esta ação não pode ser desfeita.
            </div>
            <div className="crm-modal-actions">
              <button className="crm-btn-cancel" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancelar</button>
              <button className="crm-btn-danger" onClick={confirmDelete} disabled={deleting}>
                {deleting ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Usuarios;
