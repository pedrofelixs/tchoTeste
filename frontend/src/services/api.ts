// ─── Base URL ─────────────────────────────────────────────────────────────────
// Defina no arquivo .env: VITE_API_URL=http://localhost:5200
const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:5200';

// ─── Auth token ───────────────────────────────────────────────────────────────
import { getToken } from '../utils/auth';

// ─── Wrapper de fetch ─────────────────────────────────────────────────────────
async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const message = await res.text().catch(() => res.statusText);
    throw new Error(`[${res.status}] ${message}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Tipos
// ═══════════════════════════════════════════════════════════════════════════════

export type UserTipoAPI = 'voluntario' | 'empresa' | 'ong' | 'admin';

export interface UserData {
  id: number;
  nome: string;
  sobrenome?: string;
  email: string;
  telefone: string;
  cpf: string;
  tipo: UserTipoAPI;
  status: 'ativo' | 'inativo';
  empresa?: string;
  ong?: string;
  saldoPontos?: number;
}

// ── Ação Social (espelha backend AcaoSocial) ──
export interface AcaoSocial {
  id: number;
  ongId?: number | null;
  titulo: string;
  descricao: string;
  local: string;
  vagas: number;
  /** ISO 8601 vindo do backend (DateTime) */
  dataInicio: string;
  minhaIdade: number;
  dataFim: string;
  /** "HH:MM:SS" vindo do backend (TimeOnly) */
  horarioInicio?: string | null;
  horarioFim?: string | null;
  status: 'em-breve' | 'em-andamento' | 'concluido';
  criadoEm?: string;
  pontosRecompensa?: number;
  isPatrocinada?: boolean;
  numeroInscritos?: number;
}

export interface AcaoSocialInput {
  titulo: string;
  descricao: string;
  local: string;
  vagas: number;
  /** Aceita "yyyy-MM-dd" — backend converte para DateTime */
  dataInicio: string;
  minhaIdade: number;
  dataFim: string;
  /** Aceita "HH:MM" — backend converte para TimeOnly */
  horarioInicio?: string;
  horarioFim?: string;
  status: 'em-breve' | 'em-andamento' | 'concluido';
  ongId?: number | null;
  pontosRecompensa?: number;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  tipo: UserTipoAPI;
  status: 'ativo' | 'inativo';
}

// ── ONG ──
export interface Ong {
  id: number;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  email: string;
  telefone: string;
  areaAtuacao: string;
  descricao: string;
  site?: string | null;
  cidade: string;
  estado: string;
  cep: string;
}
export type OngInput = Omit<Ong, 'id'>;

// ── Empresa ──
export interface Empresa {
  id: number;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  email: string;
  telefone: string;
  segmento: string;
  setor: string;
  cidade: string;
  estado: string;
  cep: string;
}
export type EmpresaInput = Omit<Empresa, 'id'>;

// ── Voluntário ──
export interface Voluntario {
  id: number;
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  dataNascimento: string;
  habilidades: string;
  disponibilidade: string;
  cidade: string;
  estado: string;
}
export type VoluntarioInput = Omit<Voluntario, 'id'>;

// ═══════════════════════════════════════════════════════════════════════════════
// Auth
// ═══════════════════════════════════════════════════════════════════════════════

export interface RegisterPayload {
  nome: string;
  sobrenome: string;
  email: string;
  telefone: string;
  cpf: string;
  password: string;
  /** "Voluntario" | "Ong" | "Empresa" | "Admin" — default "Voluntario" no backend */
  role?: 'Voluntario' | 'Ong' | 'Empresa' | 'Admin';
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const login = (data: LoginPayload) =>
  apiFetch<{ token: string }>('/api/auth/login', { method: 'POST', body: JSON.stringify(data) });

export const register = (data: RegisterPayload) =>
  apiFetch<{ token: string }>('/api/auth/register', { method: 'POST', body: JSON.stringify(data) });

export const forgotPassword = (email: string) =>
  apiFetch<{ message: string }>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });

export const resetPassword = (token: string, newPassword: string) =>
  apiFetch<{ message: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });

export const getMe = () => apiFetch<UserData>('/api/usuarios/me');
export const updateMe = (data: { nome: string; sobrenome?: string; telefone?: string }) =>
  apiFetch<UserData>('/api/usuarios/me', { method: 'PUT', body: JSON.stringify(data) });

// ═══════════════════════════════════════════════════════════════════════════════
// Ações Sociais (RF2 leitura pública, RF4 escrita ONG/Admin)
// ═══════════════════════════════════════════════════════════════════════════════

interface AcaoSocialDTO {
  id: number;
  ongId?: number | null;
  titulo: string;
  descricao: string;
  local: string;
  vagas: number;
  minhaIdade: number;
  dataInicio: string;
  dataFim: string;
  status: string;
  criadoEm?: string;
  isPatrocinada?: boolean;
  numeroInscritos?: number;
}

const normalizeAcao = (a: AcaoSocialDTO): AcaoSocial => ({
  ...a,
  status: (a.status || 'em-breve') as AcaoSocial['status'],
  dataInicio: a.dataInicio?.substring(0, 10) ?? '',
  dataFim: a.dataFim?.substring(0, 10) ?? '',
});

/** RF2 — público, lista todas as ações */
export const getAcoesSociais = async (): Promise<AcaoSocial[]> => {
  const list = await apiFetch<AcaoSocialDTO[]>('/api/acoes-sociais');
  return list.map(normalizeAcao);
};

/** RF4 — retorna somente as ações da ONG do usuário logado (admin vê todas) */
export const getMinhasAcoesSociais = async (): Promise<AcaoSocial[]> => {
  const list = await apiFetch<AcaoSocialDTO[]>('/api/acoes-sociais/minhas');
  return list.map(normalizeAcao);
};

export const getAcaoSocial = async (id: number | string): Promise<AcaoSocial> => {
  const a = await apiFetch<AcaoSocialDTO>(`/api/acoes-sociais/${id}`);
  return normalizeAcao(a);
};

export const createAcaoSocial = async (data: AcaoSocialInput): Promise<AcaoSocial> => {
  const a = await apiFetch<AcaoSocialDTO>('/api/acoes-sociais', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return normalizeAcao(a);
};

export const updateAcaoSocial = async (id: number | string, data: AcaoSocialInput): Promise<AcaoSocial> => {
  const a = await apiFetch<AcaoSocialDTO>(`/api/acoes-sociais/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return normalizeAcao(a);
};

export const deleteAcaoSocial = (id: number | string) =>
  apiFetch<void>(`/api/acoes-sociais/${id}`, { method: 'DELETE' });

export const inscreverAcaoSocial = (id: number | string) =>
  apiFetch<{ message: string; inscricaoId?: number }>(`/api/acoes-sociais/${id}/inscrever`, { method: 'POST' });

export interface MinhaInscricao { acaoSocialId: number; inscricaoId: number; status: string; }
export const getMinhasInscricoesVoluntario = () =>
  apiFetch<MinhaInscricao[]>('/api/acoes-sociais/minhas-inscricoes');

export const desincreverAcaoSocial = (id: number | string) =>
  apiFetch<void>(`/api/acoes-sociais/${id}/desincrever`, { method: 'DELETE' });

// ── Inscrições / Presença (RF5 + pré-RF6) ──
export interface Inscricao {
  id: number;
  tipo: 'logado' | 'anonimo';
  voluntarioId: number | null;
  nomeVoluntario: string;
  emailVoluntario: string;
  status: 'pendente' | 'confirmada' | 'em-fila' | 'presente' | 'ausente' | 'cancelada';
  inscritoEm: string;
  checkInEm: string | null;
}

export const getInscricoesByAcaoSocial = (acaoId: number | string) =>
  apiFetch<Inscricao[]>(`/api/acoes-sociais/${acaoId}/inscricoes`);

export const removerInscricao = (acaoId: number | string, inscricaoId: number | string, tipo: string) =>
  apiFetch<void>(`/api/acoes-sociais/${acaoId}/inscricoes/${inscricaoId}?tipo=${tipo}`, { method: 'DELETE' });

export const atualizarStatusInscricao = (
  acaoId: number | string,
  inscricaoId: number | string,
  status: Inscricao['status'],
  tipo: Inscricao['tipo']
) =>
  apiFetch<Inscricao>(
    `/api/acoes-sociais/${acaoId}/inscricoes/${inscricaoId}/status`,
    { method: 'PUT', body: JSON.stringify({ status, tipo }) }
  );

// ── Regras de Cupom (RF8) ──
export interface RegrasCupom {
  id: number;
  empresaId: number;
  empresa?: Empresa | null;
  acaoSocialId: number | null;
  acaoSocial?: AcaoSocial | null;
  beneficio: string;
  /** Dias que o cupom fica válido após ser emitido */
  validadeDias: number;
  limiteEmissao: number;
  criadoEm: string;
}

export interface RegrasCupomInput {
  acaoSocialId: number;
  beneficio: string;
  validadeDias: number;
  limiteEmissao: number;
}

export const getMinhasRegrasCupom = () =>
  apiFetch<RegrasCupom[]>('/api/regras-cupom');

export const createRegrasCupom = (data: RegrasCupomInput) =>
  apiFetch<RegrasCupom>('/api/regras-cupom', { method: 'POST', body: JSON.stringify(data) });

export const updateRegrasCupom = (id: number, data: RegrasCupomInput) =>
  apiFetch<RegrasCupom>(`/api/regras-cupom/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteRegrasCupom = (id: number) =>
  apiFetch<void>(`/api/regras-cupom/${id}`, { method: 'DELETE' });

// ── Cupons (RF6) ──
export interface Cupom {
  id: number;
  regraCupomId: number;
  regrasCupom?: RegrasCupom;
  voluntarioId: number;
  token: string;
  qrCode: string | null;
  validadeEm: string;
  resgatado: boolean;
  resgatadoEm: string | null;
  emitidoEm: string;
}

export const getMeusCupons = () =>
  apiFetch<Cupom[]>('/api/cupons/meus');

export const resgatarCupom = (token: string) =>
  apiFetch<Cupom>(`/api/cupons/resgatar/${token}`, { method: 'POST' });

export const inscreverVoluntarioAnonimo = (
  id: number | string,
  data: { nome: string; sobrenome: string; email: string }
) =>
  apiFetch<{ message: string; inscricaoId?: number }>(`/api/acoes-sociais/${id}/inscrever-voluntario`, {
    method: 'POST',
    body: JSON.stringify(data),
  });

// ═══════════════════════════════════════════════════════════════════════════════
// Usuários (Admin TCHO)
// ═══════════════════════════════════════════════════════════════════════════════

export const getUsuarios = () => apiFetch<Usuario[]>('/api/usuarios');

export interface UpdateUsuarioInput {
  role: 'Admin' | 'Voluntario' | 'Ong' | 'Empresa';
  status: 'Ativo' | 'Inativo';
}

export const updateUsuario = (id: number | string, data: UpdateUsuarioInput) =>
  apiFetch<Usuario>(`/api/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteUsuario = (id: number | string) =>
  apiFetch<void>(`/api/usuarios/${id}`, { method: 'DELETE' });

// ═══════════════════════════════════════════════════════════════════════════════
// ONGs
// ═══════════════════════════════════════════════════════════════════════════════

export const getOngs = () => apiFetch<Ong[]>('/api/ongs');
export const getOng = (id: number | string) => apiFetch<Ong>(`/api/ongs/${id}`);
/** Retorna a ONG vinculada ao usuário logado, ou lança erro 404 se não cadastrada */
export const getMinhaOng = () => apiFetch<Ong>('/api/ongs/minha');
export const createOng = (data: OngInput) =>
  apiFetch<Ong>('/api/ongs', { method: 'POST', body: JSON.stringify(data) });
export const updateOng = (id: number | string, data: OngInput) =>
  apiFetch<Ong>(`/api/ongs/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteOng = (id: number | string) =>
  apiFetch<void>(`/api/ongs/${id}`, { method: 'DELETE' });

// ═══════════════════════════════════════════════════════════════════════════════
// Empresas
// ═══════════════════════════════════════════════════════════════════════════════

export const getEmpresas = () => apiFetch<Empresa[]>('/api/empresas');
/** Retorna a Empresa vinculada ao usuário logado, ou lança erro 404 se não cadastrada */
export const getMinhaEmpresa = () => apiFetch<Empresa>('/api/empresas/minha');
export const createEmpresa = (data: EmpresaInput) =>
  apiFetch<Empresa>('/api/empresas', { method: 'POST', body: JSON.stringify(data) });
export const updateEmpresa = (id: number | string, data: EmpresaInput) =>
  apiFetch<Empresa>(`/api/empresas/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteEmpresa = (id: number | string) =>
  apiFetch<void>(`/api/empresas/${id}`, { method: 'DELETE' });

// ═══════════════════════════════════════════════════════════════════════════════
// Voluntários
// ═══════════════════════════════════════════════════════════════════════════════

export const getVoluntarios = () => apiFetch<Voluntario[]>('/api/voluntarios');
export const createVoluntario = (data: VoluntarioInput) =>
  apiFetch<Voluntario>('/api/voluntarios', { method: 'POST', body: JSON.stringify(data) });
export const updateVoluntario = (id: number | string, data: VoluntarioInput) =>
  apiFetch<Voluntario>(`/api/voluntarios/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteVoluntario = (id: number | string) =>
  apiFetch<void>(`/api/voluntarios/${id}`, { method: 'DELETE' });

// ═══════════════════════════════════════════════════════════════════════════════
// Presença (RF6 — confirmação de check-in)
// ═══════════════════════════════════════════════════════════════════════════════

export interface InscritoPresenca {
  id: number;
  voluntarioId?: number;
  nome: string;
  email: string;
  presente?: boolean;
}

export const getInscritos = (acaoId: number | string) =>
  apiFetch<InscritoPresenca[]>(`/api/acoes-sociais/${acaoId}/inscritos`);

export const confirmarPresenca = (acaoId: number | string, inscricaoId: number | string) =>
  apiFetch<{ message: string }>(`/api/acoes-sociais/${acaoId}/confirmar-presenca/${inscricaoId}`, { method: 'POST' });

// ═══════════════════════════════════════════════════════════════════════════════
// Cupons — funções adicionais (RF6/RF8)
// ═══════════════════════════════════════════════════════════════════════════════

export const getCupomById = (id: number | string) =>
  apiFetch<Cupom>(`/api/cupons/${id}`);

export interface CupomPublico {
  beneficio: string;
  empresa: string;
  acaoSocial: string;
  validadeEm: string;
  resgatado: boolean;
  emitidoEm: string;
}

export const getCupomPublico = (token: string) =>
  apiFetch<CupomPublico>(`/api/r/${token}`);

export const emitirCupom = (regraCupomId: number | string) =>
  apiFetch<Cupom>('/api/cupons/emitir', { method: 'POST', body: JSON.stringify({ regraCupomId }) });

export const validarCupom = async (codigo: string): Promise<{ message: string; cupom?: Cupom }> => {
  const res = await apiFetch<{ mensagem: string; cupom: Cupom }>('/api/cupons/validar', {
    method: 'POST',
    body: JSON.stringify({ codigo }),
  });
  return { message: res.mensagem || 'Cupom validado com sucesso!', cupom: res.cupom };
};

export type RegraCupom = RegrasCupom & { descricao?: string; pontosNecessarios?: number };
export const getRegrasCupom = getMinhasRegrasCupom as () => Promise<RegraCupom[]>;

export const getCatalogoCupons = () =>
  apiFetch<RegraCupom[]>('/api/regras-cupom/catalogo');
