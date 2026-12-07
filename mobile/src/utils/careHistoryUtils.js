export const CATEGORIAS = {
  medicamentos: {
    nome: 'Medicamentos',
    icone: 'pill',
    cor: '#205B4E',
    fundo: '#E5F1EB',
  },

  relatorios: {
    nome: 'Relatórios',
    icone: 'clipboard-text-outline',
    cor: '#1D4ED8',
    fundo: '#DBEAFE',
  },

  contatos: {
    nome: 'Contatos e endereços',
    icone: 'contacts-outline',
    cor: '#7C3AED',
    fundo: '#EDE9FE',
  },

  equipe: {
    nome: 'Equipe de cuidados',
    icone: 'account-group-outline',
    cor: '#B45309',
    fundo: '#FEF3C7',
  },
};

export const ACOES = {
  criado: {
    nome: 'Cadastro',
    cor: '#166534',
    fundo: '#DCFCE7',
  },

  atualizado: {
    nome: 'Atualização',
    cor: '#1D4ED8',
    fundo: '#DBEAFE',
  },

  excluido: {
    nome: 'Exclusão',
    cor: '#B91C1C',
    fundo: '#FEE2E2',
  },

  administrado: {
    nome: 'Administração',
    cor: '#166534',
    fundo: '#DCFCE7',
  },

  vinculado: {
    nome: 'Vinculação',
    cor: '#166534',
    fundo: '#DCFCE7',
  },

  removido: {
    nome: 'Remoção',
    cor: '#B91C1C',
    fundo: '#FEE2E2',
  },
};

export const FILTROS_INICIAIS = {
  categoria: '',
  acao: '',
  dataInicio: '',
  dataFim: '',
};

export function obterCategoria(categoria) {
  return CATEGORIAS[categoria] || {
    nome: 'Outros',
    icone: 'history',
    cor: '#475569',
    fundo: '#F1F5F9',
  };
}

export function obterAcao(acao) {
  return ACOES[acao] || {
    nome: 'Acontecimento',
    cor: '#475569',
    fundo: '#F1F5F9',
  };
}

export function formatarData(valor) {
  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return 'Data indisponível';
  }

  return data.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatarHora(valor) {
  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return '--:--';
  }

  return data.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatarDia(valor) {
  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return 'Data indisponível';
  }

  const hoje = new Date();

  const ontem = new Date();

  ontem.setDate(ontem.getDate() - 1);

  if (
    data.toDateString() ===
    hoje.toDateString()
  ) {
    return 'Hoje';
  }

  if (
    data.toDateString() ===
    ontem.toDateString()
  ) {
    return 'Ontem';
  }

  return data.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function agruparEventos(eventos) {
  const grupos = new Map();

  for (const evento of eventos) {
    const data = new Date(evento.ocorridoEm);

    const chave = Number.isNaN(data.getTime())
      ? 'sem-data'
      : data.toDateString();

    if (!grupos.has(chave)) {
      grupos.set(chave, {
        title: formatarDia(evento.ocorridoEm),
        data: [],
      });
    }

    grupos.get(chave).data.push(evento);
  }

  return Array.from(grupos.values());
}

export function formatarCampoData(valor) {
  const numeros = valor
    .replace(/\D/g, '')
    .slice(0, 8);

  if (numeros.length <= 2) {
    return numeros;
  }

  if (numeros.length <= 4) {
    return (
      numeros.slice(0, 2) +
      '/' +
      numeros.slice(2)
    );
  }

  return (
    numeros.slice(0, 2) +
    '/' +
    numeros.slice(2, 4) +
    '/' +
    numeros.slice(4)
  );
}

export function converterData(valor) {
  if (!valor) {
    return '';
  }

  const formato = /^(\d{2})\/(\d{2})\/(\d{4})$/;

  const resultado = valor.match(formato);

  if (!resultado) {
    throw new Error(
      'Informe a data no formato DD/MM/AAAA.'
    );
  }

  const [, dia, mes, ano] = resultado;

  const iso = `${ano}-${mes}-${dia}`;

  const data = new Date(
    `${iso}T00:00:00.000Z`
  );

  if (
    Number.isNaN(data.getTime()) ||
    data.toISOString().slice(0, 10) !== iso
  ) {
    throw new Error('Informe uma data válida.');
  }

  return iso;
}

export function validarFiltros(filtros) {
  const dataInicio = converterData(
    filtros.dataInicio
  );

  const dataFim = converterData(
    filtros.dataFim
  );

  if (
    dataInicio &&
    dataFim &&
    dataInicio > dataFim
  ) {
    throw new Error(
      'A data inicial não pode ser posterior à data final.'
    );
  }

  return {
    categoria: filtros.categoria,
    acao: filtros.acao,
    dataInicio,
    dataFim,
  };
}

export function contarFiltros(filtros) {
  return Object.values(filtros)
    .filter(Boolean)
    .length;
}

export function mensagemErro(erro) {
  if (erro?.status === 401) {
    return 'Sua sessão está indisponível. Entre novamente.';
  }

  if (erro?.status === 403) {
    return 'Você não possui acesso a este histórico.';
  }

  if (erro?.status === 404) {
    return 'Acontecimento não encontrado.';
  }

  if (erro?.status === 400) {
    return erro.message || 'Filtros inválidos.';
  }

  return 'Não foi possível carregar o histórico. Verifique sua conexão e tente novamente.';
}