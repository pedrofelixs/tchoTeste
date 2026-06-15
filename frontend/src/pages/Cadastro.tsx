import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cpf as cpfValidator } from 'cpf-cnpj-validator';
import logo from '../assets/logo.png';
import heroImg from '../assets/cadastro_hero.png';
import { register } from '../services/api';
import { maskCPF, maskCEP, maskTelefone } from '../utils/masks';
import { lookupCep } from '../utils/viacep';
import './Cadastro.css';

// ─── Regex patterns ───────────────────────────────────────────────────────────
const PATTERNS = {
  nome:       /^[A-Za-zÀ-ÖØ-öø-ÿ\s]{2,}$/,
  email:      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  telefone:   /^\(?\d{2}\)?\s?\d{4,5}[-\s]?\d{4}$/,
  cep:        /^\d{5}-?\d{3}$/,
  logradouro: /^.{3,}$/,
  bairro:     /^.{2,}$/,
  cidade:     /^.{2,}$/,
  estado:     /^[A-Za-z]{2}$/,
  senha:      /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
};

const ERROR_MSGS: Record<string, string> = {
  nome:          'Informe um nome válido (apenas letras).',
  sobrenome:     'Informe um sobrenome válido (apenas letras).',
  email:         'Informe um e-mail válido. Ex: nome@exemplo.com',
  telefone:      'Informe um telefone válido. Ex: (41) 99999-9999',
  cpf:           'O CPF informado é inválido. Por favor, verifique.',
  cep:           'Informe um CEP válido. Ex: 80000-000',
  logradouro:    'Informe o logradouro.',
  bairro:        'Informe o bairro.',
  cidade:        'Informe a cidade.',
  estado:        'Informe a sigla do estado. Ex: PR',
  senha:         'A senha deve ter no mínimo 8 caracteres, com letras e números.',
  confirmarSenha:'As senhas não coincidem.',
};

interface FieldProps {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  value: string;
  error?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
}

const Field: React.FC<FieldProps> = ({
  label, name, type = 'text', placeholder, value, error, onChange, onBlur
}) => (
  <div className="input-group">
    <label htmlFor={`field-${name}`}>{label}</label>
    <input
      id={`field-${name}`}
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      placeholder={placeholder}
      className={error ? 'input-error' : ''}
      autoComplete="off"
    />
    {error && (
      <span className="field-error-msg">{error}</span>
    )}
  </div>
);

const Cadastro: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    nome: '',
    sobrenome: '',
    email: '',
    telefone: '',
    cpf: '',
    perfil: 'Voluntario' as 'Voluntario' | 'Ong' | 'Empresa' | 'Admin',
    cep: '',
    logradouro: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
    senha: '',
    confirmarSenha: '',
  });

  const [submitError, setSubmitError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // ─── Validation ──────────────────────────────────────────────────────────────
  const validate = (name: string, value: string): string => {
    if (name === 'complemento') return '';
    if (name === 'confirmarSenha') {
      return value === formData.senha ? '' : ERROR_MSGS.confirmarSenha;
    }
    if (name === 'sobrenome') {
      return PATTERNS.nome.test(value) ? '' : ERROR_MSGS.sobrenome;
    }
    if (name === 'cpf') {
      return cpfValidator.isValid(value) ? '' : ERROR_MSGS.cpf;
    }
    const pattern = PATTERNS[name as keyof typeof PATTERNS];
    if (!pattern) return '';
    return pattern.test(value) ? '' : (ERROR_MSGS[name] ?? 'Campo inválido.');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;
    
    if (name === 'cpf') value = maskCPF(value);
    if (name === 'cep') value = maskCEP(value);
    if (name === 'telefone') value = maskTelefone(value);

    setFormData(prev => ({ ...prev, [name]: value }));
    setFieldErrors(prev => ({ ...prev, [name]: '' }));
    setSubmitError(''); // Limpa o erro geral ao modificar os campos
  };

  const handleBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (!value) return;
    setFieldErrors(prev => ({ ...prev, [name]: validate(name, value) }));

    // Auto-completa endereço quando o CEP for válido
    if (name === 'cep' && PATTERNS.cep.test(value)) {
      const data = await lookupCep(value);
      if (data) {
        setFormData(prev => ({
          ...prev,
          logradouro: data.logradouro || prev.logradouro,
          bairro:     data.bairro     || prev.bairro,
          cidade:     data.localidade || prev.cidade,
          estado:     data.uf         || prev.estado,
        }));
        setFieldErrors(prev => ({
          ...prev,
          cep: '', logradouro: '', bairro: '', cidade: '', estado: '',
        }));
      } else {
        // CEP no formato correto mas nao encontrado na ViaCEP
        setFieldErrors(prev => ({
          ...prev,
          cep: 'CEP não encontrado. Verifique o número digitado.',
        }));
      }
    }
  };

  const validateStep = (fields: string[]): boolean => {
    const errors: Record<string, string> = {};
    let ok = true;
    fields.forEach(f => {
      const val = formData[f as keyof typeof formData];
      if (f === 'complemento') return;
      const err = validate(f, val);
      if (err) {
        errors[f] = err;
        ok = false;
      }
    });
    setFieldErrors(prev => ({ ...prev, ...errors }));
    return ok;
  };

  const handleNext = () => {
    const step1 = ['nome', 'sobrenome', 'email', 'telefone', 'cpf'];
    const step2 = ['cep', 'logradouro', 'bairro', 'cidade', 'estado'];
    if (validateStep(step === 1 ? step1 : step2)) setStep(s => s + 1);
  };

  const handleBack = () => {
    setFieldErrors({});
    if (step > 1) setStep(s => s - 1);
    else navigate('/');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }
    if (!validateStep(['senha', 'confirmarSenha'])) return;
    
    setSubmitError('');
    setLoading(true);
    try {
      const { token } = await register({
        nome: formData.nome,
        sobrenome: formData.sobrenome,
        email: formData.email,
        telefone: formData.telefone,
        cpf: formData.cpf,
        password: formData.senha,
        role: formData.perfil,
      });
      localStorage.setItem('tcho_token', token);
      navigate('/dashboard');
    } catch (err: unknown) {
      let errorMessage = err instanceof Error ? err.message : 'Erro ao realizar cadastro.';
      let errorDetails = '';

      // Extrai os detalhes do erro embutido no Axios ou na string retornada
      try {
        const data = (err as any)?.response?.data;
        if (data && typeof data === 'object' && data.message) {
          errorMessage = data.message;
          errorDetails = data.details || '';
        } else {
          const errStr = String(err);
          const jsonMatch = errStr.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (parsed.message) errorMessage = parsed.message;
            if (parsed.details) errorDetails = String(parsed.details);
          }
        }
      } catch (_) {}

      if (errorDetails.includes('IX_Users_CPF') || errorDetails.includes('"CPF"')) {
        setFieldErrors(prev => ({ ...prev, cpf: 'Este CPF já está cadastrado.' }));
        setSubmitError('O CPF informado já está cadastrado no sistema.');
        setStep(1);
      } else if (errorDetails.includes('IX_Users_Email') || errorDetails.toLowerCase().includes('email')) {
        setFieldErrors(prev => ({ ...prev, email: 'Este e-mail já está cadastrado.' }));
        setSubmitError('O E-mail informado já está cadastrado no sistema.');
        setStep(1);
      } else {
        setSubmitError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="cadastro-container">
      <div className="cadastro-left">
        <img src={heroImg} alt="Voluntários" className="cadastro-hero-img" />
      </div>

      <div className="cadastro-right">
        <div className="form-wrapper">
          <div className="form-header">
            <img src={logo} alt="TCHO Logo" className="form-logo" />
          </div>

          <form className="cadastro-form" onSubmit={handleSubmit}>
            {step === 1 && (
              <div className="form-step">
                <Field label="Nome:" name="nome" placeholder="Ex: João" value={formData.nome} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.nome} />
                <Field label="Sobrenome:" name="sobrenome" placeholder="Ex: Silva" value={formData.sobrenome} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.sobrenome} />
                <Field label="E-mail:" name="email" type="email" placeholder="Ex: joao@email.com" value={formData.email} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.email} />
                <Field label="Telefone:" name="telefone" type="tel" placeholder="Ex: (41) 99999-9999" value={formData.telefone} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.telefone} />
                <Field label="CPF:" name="cpf" placeholder="Ex: 000.000.000-00" value={formData.cpf} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.cpf} />

                <div className="input-group">
                  <label htmlFor="field-perfil">Perfil:</label>
                  <select
                    id="field-perfil"
                    name="perfil"
                    value={formData.perfil}
                    onChange={(e) => setFormData(prev => ({ ...prev, perfil: e.target.value as 'Voluntario' | 'Ong' | 'Empresa' | 'Admin' }))}
                    className="form-select"
                  >
                    <option value="Voluntario">Voluntário</option>
                    <option value="Ong">Representante de ONG</option>
                    <option value="Empresa">Representante de Empresa</option>
                    <option value="Admin">Administrador TCHO</option>
                  </select>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="form-step">
                <Field label="CEP:" name="cep" placeholder="Ex: 80000-000" value={formData.cep} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.cep} />
                <Field label="Logradouro:" name="logradouro" placeholder="Ex: Rua das Flores" value={formData.logradouro} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.logradouro} />
                <Field label="Complemento:" name="complemento" placeholder="Ex: Apto 12 (opcional)" value={formData.complemento} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.complemento} />
                <Field label="Bairro:" name="bairro" placeholder="Ex: Centro" value={formData.bairro} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.bairro} />
                <Field label="Cidade:" name="cidade" placeholder="Ex: Curitiba" value={formData.cidade} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.cidade} />
                <Field label="Estado:" name="estado" placeholder="Ex: PR" value={formData.estado} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.estado} />
              </div>
            )}

            {step === 3 && (
              <div className="form-step">
                <Field
                  label="Senha:"
                  name="senha"
                  type="password"
                  placeholder="Mínimo 8 caracteres, com letras e números"
                  value={formData.senha} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.senha}
                />
                <Field
                  label="Confirmar senha:"
                  name="confirmarSenha"
                  type="password"
                  placeholder="Repita a senha acima"
                  value={formData.confirmarSenha} onChange={handleChange} onBlur={handleBlur} error={fieldErrors.confirmarSenha}
                />
              </div>
            )}

            {submitError && (
              <span className="field-error-msg" style={{ textAlign: 'center' }}>{submitError}</span>
            )}
            <div className="form-actions">
              <button type="button" className="btn-voltar" onClick={handleBack}>
                Voltar
              </button>
              <button type="submit" className="btn-continuar" disabled={loading}>
                {loading ? 'Aguarde...' : (step < 3 ? 'Continuar' : 'Cadastrar')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Cadastro;
