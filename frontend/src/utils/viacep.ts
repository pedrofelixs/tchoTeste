// Integração com a API pública ViaCEP
// https://viacep.com.br/ws/{cep}/json/

export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string;   // cidade
  uf: string;           // estado (sigla)
  erro?: boolean;
}

/**
 * Busca dados do endereço a partir do CEP. Retorna `null` se inválido ou não encontrado.
 * Aceita CEP com ou sem máscara (ex: "80010-000" ou "80010000").
 */
export async function lookupCep(cep: string): Promise<ViaCepResponse | null> {
  const clean = cep.replace(/\D/g, '');
  if (clean.length !== 8) return null;

  try {
    const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
    if (!res.ok) return null;
    const data = (await res.json()) as ViaCepResponse;
    if (data.erro) return null;
    return data;
  } catch {
    return null;
  }
}
