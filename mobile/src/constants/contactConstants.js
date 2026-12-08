
export const CATEGORIAS = {
  contato: {
    familiar: 'Familiar',
    medico: 'Médico',
    enfermeiro: 'Enfermeiro',
    fisioterapeuta: 'Fisioterapeuta',
    cuidador: 'Cuidador',
    emergencia: 'Emergência',
    outro: 'Outro',
  },

  endereco: {
    hospital: 'Hospital',
    clinica: 'Clínica',
    farmacia: 'Farmácia',
    laboratorio: 'Laboratório',
    residencia: 'Residência',
    outro: 'Outro',
  },
};

export const ICONES = {
  familiar: 'account-heart-outline',
  medico: 'doctor',
  enfermeiro: 'medical-bag',
  fisioterapeuta: 'human-handsup',
  cuidador: 'account-heart',
  emergencia: 'ambulance',
  hospital: 'hospital-building',
  clinica: 'stethoscope',
  farmacia: 'pill',
  laboratorio: 'flask-outline',
  residencia: 'home-outline',
  outro: 'information-outline',
};

export const ESTADOS = [
  'AC', 'AL', 'AP', 'AM', 'BA',
  'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB',
  'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP',
  'SE', 'TO',
];

export function registroVazio(tipo = 'contato') {
  return {
    tipo,
    nome: '',
    categoria: 'outro',
    telefone: '',
    whatsapp: '',
    email: '',
    cep: '',
    rua: '',
    numero: '',
    bairro: '',
    cidade: '',
    estado: '',
    complemento: '',
    observacoes: '',
    favorito: false,
  };
}

export function formatarEndereco(registro) {
  return [
    [registro.rua, registro.numero]
      .filter(Boolean)
      .join(', '),

    registro.complemento,
    registro.bairro,

    [registro.cidade, registro.estado]
      .filter(Boolean)
      .join(' - '),

    registro.cep,
  ].filter(Boolean).join(', ');
}

export function normalizarBusca(valor) {
  return String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}
