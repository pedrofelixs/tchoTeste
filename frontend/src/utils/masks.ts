export const maskCPF = (value: string) => {
  return value
    .replace(/\D/g, '') // remove tudo o que não é dígito
    .replace(/(\d{3})(\d)/, '$1.$2') // coloca ponto depois do terceiro dígito
    .replace(/(\d{3})(\d)/, '$1.$2') // coloca ponto depois do sexto dígito
    .replace(/(\d{3})(\d{1,2})/, '$1-$2') // coloca hífen depois do nono dígito
    .replace(/(-\d{2})\d+?$/, '$1'); // impede de digitar mais
};

export const maskCEP = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{3})\d+?$/, '$1');
};

export const maskTelefone = (value: string) => {
  let v = value.replace(/\D/g, '');
  if (v.length <= 10) {
    v = v.replace(/^(\d{2})(\d)/g, '($1) $2');
    v = v.replace(/(\d{4})(\d)/, '$1-$2');
  } else {
    v = v.replace(/^(\d{2})(\d)/g, '($1) $2');
    v = v.replace(/(\d{5})(\d)/, '$1-$2');
  }
  return v.substring(0, 15);
};
