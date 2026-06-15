import React, { useEffect, useState } from 'react';
import type { UserTipo, UserData } from '../Dashboard';
import { ROLE_LABELS, ROLE_COLORS } from '../Dashboard';
import {
  getMe, updateMe,
  createOng, getMinhaOng,
  createEmpresa, getMinhaEmpresa,
} from '../../../services/api';
import type { Ong, OngInput, Empresa, EmpresaInput } from '../../../services/api';
import { lookupCep } from '../../../utils/viacep';
import { cnpj as cnpjValidator } from 'cpf-cnpj-validator';
import { maskCEP, maskTelefone } from '../../../utils/masks';

// ─── Props ────────────────────────────────────────────────────────────────────
interface PerfilProps {
  tipo?: UserTipo;
  user?: UserData | null;
  loading?: boolean;
}

const ROLE_LABELS_FULL: Record<UserTipo, string> = {
  voluntario: 'Voluntário',
  empresa: 'Representante da Empresa',
  ong: 'Representante da ONG',
  admin: 'Administrador TCHO',
};

const maskCpf = (cpf: string) => {
  const c = cpf.replace(/\D/g, '');
  return c.length === 11 ? `***.${c.slice(3, 6)}.${c.slice(6, 9)}-**` : cpf;
};

const maskCnpjInput = (v: string) => {
  v = v.replace(/\D/g, '');
  v = v.replace(/^(\d{2})(\d)/, '$1.$2');
  v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
  v = v.replace(/\.(\d{3})(\d)/, '.$1/$2');
  v = v.replace(/(\d{4})(\d)/, '$1-$2');
  return v.slice(0, 18);
};

// ═══════════════════════════════════════════════════════════════════════════════
// Helpers de Erro da API
// ═══════════════════════════════════════════════════════════════════════════════
export interface ApiError {
  message: string;
  details?: string;
}

export const parseApiError = (err: any): ApiError => {
  const data = err?.response?.data;
  if (data && typeof data === 'object' && data.message) {
    return { message: data.message, details: data.details };
  }

  const errorString = err instanceof Error ? err.message : (typeof err === 'string' ? err : JSON.stringify(err));

  try {
    // Busca o trecho de JSON dentro da mensagem (ignora prefixos como "⚠ [400] ")
    const jsonMatch = errorString.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed && typeof parsed === 'object' && parsed.message) {
        return { message: parsed.message, details: parsed.details };
      }
    }
  } catch { }

  // Fallback limpando possíveis status codes da string original
  const cleanString = errorString.replace(/^.*?\[\d+\]\s*/, '').replace(/^Error:\s*/, '').trim();
  if (cleanString === '[object Object]') {
    return { message: 'Ocorreu um erro inesperado ao processar sua requisição.' };
  }
  return { message: cleanString || 'Ocorreu um erro inesperado ao processar sua requisição.' };
};

// ═══════════════════════════════════════════════════════════════════════════════
// Card de dados pessoais
// ═══════════════════════════════════════════════════════════════════════════════
const Field: React.FC<{
  label: string;
  value?: string;
  children?: React.ReactNode;
}> = ({ label, value, children }) => (
  <div className="profile-field">
    <span className="profile-field-label">{label}</span>
    {children ?? <span className="profile-field-value">{value}</span>}
  </div>
);

interface DadosPessoaisProps {
  tipo: UserTipo;
  user: UserData | null;
  loading: boolean;
  onUserUpdate: (user: UserData) => void;
}

const DadosPessoais: React.FC<DadosPessoaisProps> = ({ tipo, user, loading, onUserUpdate }) => {
  const color = ROLE_COLORS[tipo];
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [form, setForm] = useState({ nome: '', sobrenome: '', telefone: '' });

  const startEdit = () => {
    setForm({ nome: user?.nome ?? '', sobrenome: user?.sobrenome ?? '', telefone: user?.telefone ?? '' });
    setEditError(null);
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) { setEditError('Nome é obrigatório.'); return; }
    setSaving(true);
    setEditError(null);
    try {
      const updated = await updateMe({ nome: form.nome, sobrenome: form.sobrenome, telefone: form.telefone });
      onUserUpdate(updated);
      setEditing(false);
    } catch (err) {
      setEditError(parseApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-card">
      <div className="profile-card-header">
        <div className="profile-avatar-large" style={{ background: loading ? '#d1d5db' : color }}>
          {loading ? '' : user?.nome ? user.nome.charAt(0).toUpperCase() : ''}
        </div>
        <div className="profile-header-info">
          <div className="profile-header-name">{loading ? 'Carregando...' : user ? `${user.nome} ${user.sobrenome || ''}`.trim() : ''}</div>
          <div className="profile-header-email">{loading ? '' : (user?.email ?? '')}</div>
        </div>
        <span className={`role-badge ${tipo}`} style={{ background: `${color}22`, color }}>
          {ROLE_LABELS[tipo]}
        </span>
      </div>

      {editing ? (
        <form className="profile-edit-form" onSubmit={handleSave}>
          <div className="pof-row">
            <div className="pof-field">
              <label>Nome *</label>
              <input value={form.nome} onChange={e => setForm(p => ({ ...p, nome: e.target.value }))} required />
            </div>
            <div className="pof-field">
              <label>Sobrenome</label>
              <input value={form.sobrenome} onChange={e => setForm(p => ({ ...p, sobrenome: e.target.value }))} />
            </div>
          </div>
          <div className="pof-row">
            <div className="pof-field">
              <label>Telefone</label>
              <input value={form.telefone} onChange={e => setForm(p => ({ ...p, telefone: maskTelefone(e.target.value) }))} placeholder="(00) 00000-0000" />
            </div>
          </div>
          {editError && <div className="pof-msg pof-err"><strong>{editError}</strong></div>}
          <div className="pof-actions">
            <button type="button" className="pof-cancel-btn" onClick={() => setEditing(false)} disabled={saving}>Cancelar</button>
            <button type="submit" className="pof-submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar'}</button>
          </div>
        </form>
      ) : (
        <div className="profile-fields">
          <Field label="Nome completo" value={user ? `${user.nome} ${user.sobrenome || ''}`.trim() : ''} />
          <Field label="E-mail"   value={user?.email} />
          <Field label="Telefone" value={user?.telefone} />
          <Field label="CPF"      value={user?.cpf ? maskCpf(user.cpf) : ''} />
          {tipo === 'voluntario' && (
            <Field label="Saldo de Pontos" value={`${user?.saldoPontos ?? 0} pontos`} />
          )}
          <Field label="Status">
            {!loading && user && (
              <span className={`status-badge ${user.status || 'ativo'}`}>
                {user?.status === 'ativo' ? 'Ativo' : 'Inativo'}
              </span>
            )}
          </Field>
          <Field label="Tipo de conta">
            {!loading && user && (
              <span className={`role-badge ${tipo}`}>{ROLE_LABELS_FULL[tipo]}</span>
            )}
          </Field>
          {!loading && user && (
            <div style={{ gridColumn: '1 / -1', marginTop: '4px' }}>
              <button type="button" className="pof-edit-btn" onClick={startEdit}>Editar perfil</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// Card de exibição da ONG cadastrada
// ═══════════════════════════════════════════════════════════════════════════════
const OngCard: React.FC<{ ong: Ong }> = ({ ong }) => (
  <div className="profile-card profile-section">
    <div className="profile-section-header">
      <h3>Minha ONG</h3>
      <p>Dados da organização vinculada à sua conta.</p>
    </div>
    <div className="profile-fields">
      <Field label="Razão Social"    value={ong.razaoSocial} />
      <Field label="Nome Fantasia"   value={ong.nomeFantasia} />
      <Field label="CNPJ"            value={ong.cnpj} />
      <Field label="Área de Atuação" value={ong.areaAtuacao} />
      <Field label="E-mail"          value={ong.email} />
      <Field label="Telefone"        value={ong.telefone} />
      <Field label="Cidade / Estado" value={ong.cidade && ong.estado ? `${ong.cidade} / ${ong.estado}` : (ong.cidade || ong.estado || '')} />
      <Field label="CEP"             value={ong.cep} />
      {ong.site && <Field label="Site" value={ong.site} />}
      <div className="profile-field profile-field-full">
        <span className="profile-field-label">Descrição</span>
        <span className="profile-field-value">{ong.descricao}</span>
      </div>
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// Card de exibição da Empresa cadastrada
// ═══════════════════════════════════════════════════════════════════════════════
const EmpresaCard: React.FC<{ empresa: Empresa }> = ({ empresa }) => (
  <div className="profile-card profile-section">
    <div className="profile-section-header">
      <h3>Minha Empresa</h3>
      <p>Dados da empresa vinculada à sua conta.</p>
    </div>
    <div className="profile-fields">
      <Field label="Razão Social"  value={empresa.razaoSocial} />
      <Field label="Nome Fantasia" value={empresa.nomeFantasia} />
      <Field label="CNPJ"         value={empresa.cnpj} />
      <Field label="Segmento"     value={empresa.segmento} />
      <Field label="Setor"        value={empresa.setor} />
      <Field label="E-mail"       value={empresa.email} />
      <Field label="Telefone"     value={empresa.telefone} />
      <Field label="Cidade / Estado" value={empresa.cidade && empresa.estado ? `${empresa.cidade} / ${empresa.estado}` : (empresa.cidade || empresa.estado || '')} />
      <Field label="CEP"          value={empresa.cep} />
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// Formulário de cadastro de ONG
// ═══════════════════════════════════════════════════════════════════════════════
const EMPTY_ONG: OngInput = {
  razaoSocial: '', nomeFantasia: '', cnpj: '', email: '',
  telefone: '', areaAtuacao: '', descricao: '', site: '',
  cidade: '', estado: '', cep: '',
};

interface FormOngProps {
  userEmail?: string;
  onSuccess: (ong: Ong) => void;
}

const FormOng: React.FC<FormOngProps> = ({ userEmail, onSuccess }) => {
  const [form, setForm] = useState<OngInput>({
    ...EMPTY_ONG,
    email: userEmail ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    if (userEmail) setForm((p) => ({ ...p, email: userEmail }));
  }, [userEmail]);

  const set = (k: keyof OngInput) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      let value = e.target.value;
      if (k === 'cep') value = maskCEP(value);
      if (k === 'telefone') value = maskTelefone(value);
      if (k === 'cnpj') value = maskCnpjInput(value);
      setForm((p) => ({ ...p, [k]: value }));
    };

  const handleCnpjBlur = () => {
    if (form.cnpj && !cnpjValidator.isValid(form.cnpj)) {
      setError({ message: 'O CNPJ informado é inválido.' });
    } else if (error?.message === 'O CNPJ informado é inválido.') {
      setError(null);
    }
  };

  // ── Auto-completa cidade/estado quando o CEP for válido ──
  const handleCepBlur = async () => {
    const data = await lookupCep(form.cep);
    if (data) {
      setForm((p) => ({ ...p, cidade: data.localidade, estado: data.uf }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cnpjValidator.isValid(form.cnpj)) {
      setError({ message: 'O CNPJ informado é inválido. Por favor, verifique.' });
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const created = await createOng(form);
      onSuccess(created);
    } catch (err) {
      setError(parseApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-card profile-section">
      <div className="profile-section-header">
        <h3>Cadastrar minha ONG</h3>
        <p>
          Preencha os dados da organização que você representa. Após o cadastro, o formulário
          será substituído pelos dados cadastrados e suas ações sociais ficarão vinculadas a ela.
        </p>
      </div>
      <form className="profile-org-form" onSubmit={handleSubmit}>
        <div className="pof-row">
          <div className="pof-field">
            <label>Razão Social *</label>
            <input value={form.razaoSocial} onChange={set('razaoSocial')} required />
          </div>
          <div className="pof-field">
            <label>Nome Fantasia *</label>
            <input value={form.nomeFantasia} onChange={set('nomeFantasia')} required />
          </div>
        </div>
        <div className="pof-row">
          <div className="pof-field">
            <label>CNPJ *</label>
            <input value={form.cnpj} onChange={set('cnpj')} onBlur={handleCnpjBlur} placeholder="00.000.000/0001-00" required />
          </div>
          <div className="pof-field">
            <label>Área de Atuação *</label>
            <input value={form.areaAtuacao} onChange={set('areaAtuacao')} required />
          </div>
        </div>
        <div className="pof-row">
          <div className="pof-field">
            <label>Telefone *</label>
            <input value={form.telefone} onChange={set('telefone')} placeholder="(00) 00000-0000" required />
          </div>
        </div>
        <div className="pof-row">
          <div className="pof-field">
            <label>CEP *</label>
            <input value={form.cep} onChange={set('cep')} onBlur={handleCepBlur} placeholder="00000-000" required />
          </div>
          <div className="pof-field">
            <label>Cidade *</label>
            <input value={form.cidade} onChange={set('cidade')} required />
          </div>
          <div className="pof-field pof-field--sm">
            <label>Estado *</label>
            <input value={form.estado} onChange={set('estado')} maxLength={2} placeholder="PR" required />
          </div>
        </div>
        <div className="pof-field pof-field--full">
          <label>Descrição *</label>
          <textarea value={form.descricao} onChange={set('descricao')} rows={3} required />
        </div>
        <div className="pof-field pof-field--full">
          <label>Site (opcional)</label>
          <input type="url" value={form.site ?? ''} onChange={set('site')} placeholder="https://www.suaong.org.br" />
        </div>
        {error && (
          <div className="pof-msg pof-err">
            <strong>{error.message}</strong>
            {error.details && (
              <span style={{ display: 'block', marginTop: '4px', fontSize: '0.85em', opacity: 0.9 }}>
                {error.details}
              </span>
            )}
          </div>
        )}
        <button type="submit" className="pof-submit" disabled={loading}>
          {loading ? 'Salvando…' : 'Cadastrar ONG'}
        </button>
      </form>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// Formulário de cadastro de Empresa
// ═══════════════════════════════════════════════════════════════════════════════
const SETORES = [
  'Alimentação',
  'Construção',
  'Educação',
  'Entretenimento',
  'Esportes',
  'Financeiro',
  'Saúde',
  'Tecnologia',
  'Transporte',
  'Vestuário',
] as const;

const EMPTY_EMP: EmpresaInput = {
  razaoSocial: '', nomeFantasia: '', cnpj: '', email: '',
  telefone: '', segmento: '', setor: '', cidade: '', estado: '', cep: '',
};

interface FormEmpresaProps {
  userEmail?: string;
  onSuccess: (empresa: Empresa) => void;
}

const FormEmpresa: React.FC<FormEmpresaProps> = ({ userEmail, onSuccess }) => {
  const [form, setForm] = useState<EmpresaInput>({
    ...EMPTY_EMP,
    email: userEmail ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    if (userEmail) setForm((p) => ({ ...p, email: userEmail }));
  }, [userEmail]);

  const set = (k: keyof EmpresaInput) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      let value = e.target.value;
      if (k === 'cep') value = maskCEP(value);
      if (k === 'telefone') value = maskTelefone(value);
      if (k === 'cnpj') value = maskCnpjInput(value);
      setForm((p) => ({ ...p, [k]: value }));
    };

  const handleCnpjBlur = () => {
    if (form.cnpj && !cnpjValidator.isValid(form.cnpj)) {
      setError({ message: 'O CNPJ informado é inválido.' });
    } else if (error?.message === 'O CNPJ informado é inválido.') {
      setError(null);
    }
  };

  const handleCepBlur = async () => {
    const data = await lookupCep(form.cep);
    if (data) {
      setForm((p) => ({ ...p, cidade: data.localidade, estado: data.uf }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cnpjValidator.isValid(form.cnpj)) {
      setError({ message: 'O CNPJ informado é inválido. Por favor, verifique.' });
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const created = await createEmpresa(form);
      onSuccess(created);
    } catch (err) {
      setError(parseApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-card profile-section">
      <div className="profile-section-header">
        <h3>Cadastrar minha Empresa</h3>
        <p>
          Preencha os dados da empresa que você representa. Após o cadastro o formulário
          será substituído pelos dados cadastrados.
        </p>
      </div>
      <form className="profile-org-form" onSubmit={handleSubmit}>
        <div className="pof-row">
          <div className="pof-field">
            <label>Razão Social *</label>
            <input value={form.razaoSocial} onChange={set('razaoSocial')} required />
          </div>
          <div className="pof-field">
            <label>Nome Fantasia *</label>
            <input value={form.nomeFantasia} onChange={set('nomeFantasia')} required />
          </div>
        </div>
        <div className="pof-row">
          <div className="pof-field">
            <label>CNPJ *</label>
            <input value={form.cnpj} onChange={set('cnpj')} onBlur={handleCnpjBlur} placeholder="00.000.000/0001-00" required />
          </div>
          <div className="pof-field">
            <label>Segmento *</label>
            <input value={form.segmento} onChange={set('segmento')} required />
          </div>
        </div>
        <div className="pof-row">
          <div className="pof-field">
            <label>Telefone *</label>
            <input value={form.telefone} onChange={set('telefone')} placeholder="(00) 00000-0000" required />
          </div>
          <div className="pof-field">
            <label>Setor *</label>
            <select value={form.setor} onChange={set('setor')} required>
              <option value="">Selecione um setor...</option>
              {SETORES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="pof-row">
          <div className="pof-field">
            <label>CEP *</label>
            <input value={form.cep} onChange={set('cep')} onBlur={handleCepBlur} placeholder="00000-000" required />
          </div>
          <div className="pof-field">
            <label>Cidade *</label>
            <input value={form.cidade} onChange={set('cidade')} required />
          </div>
          <div className="pof-field pof-field--sm">
            <label>Estado *</label>
            <input value={form.estado} onChange={set('estado')} maxLength={2} placeholder="PR" required />
          </div>
        </div>
        {error && (
          <div className="pof-msg pof-err">
            <strong>{error.message}</strong>
            {error.details && (
              <span style={{ display: 'block', marginTop: '4px', fontSize: '0.85em', opacity: 0.9 }}>
                {error.details}
              </span>
            )}
          </div>
        )}
        <button type="submit" className="pof-submit" disabled={loading}>
          {loading ? 'Salvando…' : 'Cadastrar Empresa'}
        </button>
      </form>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// Seção ONG — carrega dados ou exibe formulário
// ═══════════════════════════════════════════════════════════════════════════════
const SecaoOng: React.FC<{ userEmail?: string }> = ({ userEmail }) => {
  const [ong, setOng] = useState<Ong | null>(null);
  const [checkDone, setCheckDone] = useState(false);

  useEffect(() => {
    getMinhaOng()
      .then(setOng)
      .catch(() => setOng(null))
      .finally(() => setCheckDone(true));
  }, []);

  if (!checkDone) return <div className="profile-card profile-section"><p style={{ color: '#6c757d' }}>Verificando ONG…</p></div>;
  if (ong) return <OngCard ong={ong} />;
  return <FormOng userEmail={userEmail} onSuccess={setOng} />;
};

// ═══════════════════════════════════════════════════════════════════════════════
// Seção Empresa — carrega dados ou exibe formulário
// ═══════════════════════════════════════════════════════════════════════════════
const SecaoEmpresa: React.FC<{ userEmail?: string }> = ({ userEmail }) => {
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [checkDone, setCheckDone] = useState(false);

  useEffect(() => {
    getMinhaEmpresa()
      .then(setEmpresa)
      .catch(() => setEmpresa(null))
      .finally(() => setCheckDone(true));
  }, []);

  if (!checkDone) return <div className="profile-card profile-section"><p style={{ color: '#6c757d' }}>Verificando empresa…</p></div>;
  if (empresa) return <EmpresaCard empresa={empresa} />;
  return <FormEmpresa userEmail={userEmail} onSuccess={setEmpresa} />;
};

// ═══════════════════════════════════════════════════════════════════════════════
// Componente principal exportado
// ═══════════════════════════════════════════════════════════════════════════════
const Perfil: React.FC<PerfilProps> = (props) => {
  const [localUser, setLocalUser] = useState<UserData | null>(props.user || null);
  const [localLoading, setLocalLoading] = useState(true);

  useEffect(() => {
    if (props.user) {
      setLocalUser(props.user);
      setLocalLoading(false);
    } else {
      // Garante a busca do usuário se ele vier vazio (null ou undefined)
      setLocalLoading(true);
      getMe()
        .then((data) => setLocalUser(data as unknown as UserData))
        .catch(() => setLocalUser(null))
        .finally(() => setLocalLoading(false));
    }
  }, [props.user]);

  const user = localUser;
  const loading = props.loading || localLoading;
  const tipo = props.tipo || (user as any)?.role || 'voluntario';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <DadosPessoais tipo={tipo as UserTipo} user={user} loading={loading} onUserUpdate={(updated) => setLocalUser(updated as unknown as UserData)} />

      {tipo === 'ong'     && <SecaoOng     userEmail={user?.email} />}
      {tipo === 'empresa' && <SecaoEmpresa userEmail={user?.email} />}
    </div>
  );
};

export default Perfil;
