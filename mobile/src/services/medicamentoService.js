import * as repository from '../repositories/medicamentoRepository';
import * as notificationService
  from './notificationService';

import {
  validarUsuario,
  validarId,
  validarMedicamento
} from '../validators/medicamentoValidator';

// CADASTRAR

export async function cadastrar(usuarioId, dados) {

  validarUsuario(usuarioId);

  const dadosValidados = validarMedicamento(dados);


  // Salvar medicamento no SQLite

  const id = await repository.inserirMedicamento(
    usuarioId,
    dadosValidados
  );


  let lembreteAgendado = false;


  // Tentar programar a notificação

  try {

    const permitido =
      await notificationService.solicitarPermissao();

    if (permitido) {

      lembreteAgendado =
        await programarLembrete(usuarioId, id);

    }

  } catch (erro) {

    console.error(
      'Falha ao programar lembrete:',
      erro.message
    );

  }


  return {

    id,

    lembreteAgendado

  };

}



// LISTAR

export async function listar(usuarioId) {

  validarUsuario(usuarioId);

  return await repository.listarMedicamentos(usuarioId);

}


// BUSCAR

export async function buscar(usuarioId, id) {

  validarUsuario(usuarioId);

  validarId(id);

  const medicamento = await repository.buscarMedicamento(
    usuarioId,
    id
  );

  if (!medicamento) {

    throw new Error('Medicamento não encontrado.');

  }

  return medicamento;

}


// EDITAR


export async function editar(usuarioId, id, dados) {

  validarUsuario(usuarioId);

  validarId(id);

  const dadosValidados = validarMedicamento(dados);


  const medicamento =
    await repository.buscarMedicamento(
      usuarioId,
      id
    );

  if (!medicamento) {

    throw new Error('Medicamento não encontrado.');

  }


  const identificador =
    notificationService.gerarIdentificador(
      usuarioId,
      id
    );


  // Cancelar o lembrete anterior

  await notificationService.cancelarLembrete(

    medicamento.notificacao_id || identificador

  );


  // Remover a associação anterior

  await repository.atualizarNotificacao(
    usuarioId,
    id,
    null
  );


  // Atualizar os dados do medicamento

  const alterados =
    await repository.atualizarMedicamento(
      usuarioId,
      id,
      dadosValidados
    );

  if (alterados === 0) {

    throw new Error('Medicamento não encontrado.');

  }


  let lembreteAgendado = false;


  // Programar o novo lembrete

  try {

    const permitido =
      await notificationService.solicitarPermissao();

    if (permitido) {

      lembreteAgendado =
        await programarLembrete(usuarioId, id);

    }

  } catch (erro) {

    console.error(
      'Falha ao reagendar lembrete:',
      erro.message
    );

  }


  return {

    id,

    lembreteAgendado

  };

}



// EXCLUIR


export async function excluir(usuarioId, id) {

  validarUsuario(usuarioId);

  validarId(id);


  const medicamento =
    await repository.buscarMedicamento(
      usuarioId,
      id
    );

  if (!medicamento) {

    throw new Error('Medicamento não encontrado.');

  }


  const identificador =
    notificationService.gerarIdentificador(
      usuarioId,
      id
    );


  // Cancelar a notificação

  await notificationService.cancelarLembrete(

    medicamento.notificacao_id || identificador

  );


  // Remover a associação

  await repository.atualizarNotificacao(
    usuarioId,
    id,
    null
  );


  // Excluir o medicamento

  const excluidos =
    await repository.excluirMedicamento(
      usuarioId,
      id
    );

  if (excluidos === 0) {

    throw new Error('Medicamento não encontrado.');

  }

}


async function programarLembrete(
  usuarioId,
  medicamentoId
) {

  const medicamento =
    await repository.buscarMedicamento(
      usuarioId,
      medicamentoId
    );

  if (!medicamento) {

    throw new Error('Medicamento não encontrado.');

  }


  const permitido =
    await notificationService.possuiPermissao();

  if (!permitido) {

    return false;

  }


  const notificacaoId =
    await notificationService.agendarLembrete(
      medicamento
    );


  try {

    const alterados =
      await repository.atualizarNotificacao(
        usuarioId,
        medicamentoId,
        notificacaoId
      );

    if (alterados === 0) {

      throw new Error('Medicamento não encontrado.');

    }

  } catch (erro) {

    await notificationService.cancelarLembrete(
      notificacaoId
    );

    throw erro;

  }


  return true;

}


export async function sincronizarLembretes(usuarioId) {

  validarUsuario(usuarioId);


  const medicamentos =
    await repository.listarMedicamentos(usuarioId);


  const notificacoes =
    await notificationService.listarLembretes();


  const permitido =
    await notificationService.possuiPermissao();


  // Mapear medicamentos pelo ID

  const medicamentosPorId = new Map(

    medicamentos.map(medicamento => [

      medicamento.id,

      medicamento

    ])

  );


  const lembretesValidos = new Map();


  // Verificar os lembretes existentes

  for (const notificacao of notificacoes) {

    const dados = notificacao.content.data;

    const medicamento = medicamentosPorId.get(
      dados.medicamentoId
    );


    const valido =

      permitido &&

      dados.usuarioId === usuarioId &&

      medicamento &&

      dados.horario === medicamento.horario &&

      notificacao.identifier ===

        notificationService.gerarIdentificador(
          usuarioId,
          medicamento.id
        );


    if (!valido) {

      await notificationService.cancelarLembrete(
        notificacao.identifier
      );

    } else {

      lembretesValidos.set(
        medicamento.id,
        notificacao.identifier
      );

    }

  }


  let agendados = 0;

  let pendentes = 0;


  // Restaurar lembretes ausentes

  for (const medicamento of medicamentos) {

    try {

      const existente = lembretesValidos.get(
        medicamento.id
      );


      if (existente) {

        await repository.atualizarNotificacao(
          usuarioId,
          medicamento.id,
          existente
        );

        agendados++;

      } else {

        await repository.atualizarNotificacao(
          usuarioId,
          medicamento.id,
          null
        );


        const criado = await programarLembrete(
          usuarioId,
          medicamento.id
        );


        if (criado) {

          agendados++;

        } else {

          pendentes++;

        }

      }

    } catch (erro) {

      console.error(
        'Falha ao restaurar lembrete:',
        erro.message
      );

      pendentes++;

    }

  }


  return {

    permitido,

    agendados,

    pendentes

  };

}
