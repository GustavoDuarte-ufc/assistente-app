
export function validarUsuario(usuarioId) {

  if (
    typeof usuarioId !== 'string' ||
    !usuarioId.trim()
  ) {

    throw new Error('Usuário inválido.');

  }

}


export function validarId(id) {

  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {

    throw new Error('ID do medicamento inválido.');

  }

}


export function validarHorario(horario) {

  if (typeof horario !== 'string') {

    throw new Error('Horário inválido.');

  }

  const formato = /^([01]\d|2[0-3]):[0-5]\d$/;

  if (!formato.test(horario)) {

    throw new Error(
      'Informe um horário válido no formato HH:MM.'
    );

  }

  return horario;

}


export function validarMedicamento(dados) {

  if (
    !dados ||
    typeof dados !== 'object' ||
    Array.isArray(dados)
  ) {

    throw new Error('Dados do medicamento inválidos.');

  }

  const nome =
    typeof dados.nome === 'string'
      ? dados.nome.trim()
      : '';

  const dosagem =
    typeof dados.dosagem === 'string'
      ? dados.dosagem.trim()
      : '';

  const horario =
    typeof dados.horario === 'string'
      ? dados.horario.trim()
      : '';

  const observacoes =
    typeof dados.observacoes === 'string'
      ? dados.observacoes.trim()
      : '';


  if (!nome) {

    throw new Error('Informe o nome do medicamento.');

  }

  if (!dosagem) {

    throw new Error('Informe a dosagem do medicamento.');

  }

  validarHorario(horario);


  if (nome.length > 100) {

    throw new Error(
      'O nome deve possuir no máximo 100 caracteres.'
    );

  }

  if (dosagem.length > 50) {

    throw new Error(
      'A dosagem deve possuir no máximo 50 caracteres.'
    );

  }

  if (observacoes.length > 500) {

    throw new Error(
      'As observações devem possuir no máximo 500 caracteres.'
    );

  }


  return {

    nome,

    dosagem,

    horario,

    observacoes

  };

}
