import * as Notifications from 'expo-notifications';


const TIPO_LEMBRETE = 'medicamento';


// CONFIGURAR APRESENTAÇÃO

Notifications.setNotificationHandler({

  handleNotification: async () => ({

    shouldShowBanner: true,

    shouldShowList: true,

    shouldPlaySound: true,

    shouldSetBadge: false

  })

});


// CONFIGURAR CANAL

export async function configurarNotificacoes() {

  // Temporariamente utilizaremos o canal padrão
  // de notificações do Android.

  console.log('Utilizando canal padrão de notificações.');

}


// CONSULTAR PERMISSÃO

export async function possuiPermissao() {

  const permissao =
    await Notifications.getPermissionsAsync();

  return permissao.granted;

}


// SOLICITAR PERMISSÃO

export async function solicitarPermissao() {

  let permissao =
    await Notifications.getPermissionsAsync();

  if (!permissao.granted && permissao.canAskAgain) {

    permissao =
      await Notifications.requestPermissionsAsync();

  }

  return permissao.granted;

}


// GERAR IDENTIFICADOR

export function gerarIdentificador(usuarioId, medicamentoId) {

  return `medicamento-${usuarioId}-${medicamentoId}`;

}


// AGENDAR LEMBRETE DIÁRIO

export async function agendarLembrete(medicamento) {

  if (!(await possuiPermissao())) {

    throw new Error(
      'Permissão de notificações não concedida.'
    );

  }

  const [hora, minuto] =
    medicamento.horario.split(':').map(Number);

  const identificador = gerarIdentificador(
    medicamento.usuario_id,
    medicamento.id
  );

  const notificacaoId =
    await Notifications.scheduleNotificationAsync({

      identifier: identificador,

      content: {

        title: 'Lembrete de medicamento',

        body: 'Você possui um medicamento programado para este horário.',

        sound: 'default',

        data: {

          tipo: TIPO_LEMBRETE,

          medicamentoId: medicamento.id,

          usuarioId: medicamento.usuario_id,

          horario: medicamento.horario

        }

      },

      trigger: {

        type: Notifications.SchedulableTriggerInputTypes.DAILY,

        hour: hora,

        minute: minuto,

      }

    });
  

  return notificacaoId;

}


// CANCELAR LEMBRETE

export async function cancelarLembrete(notificacaoId) {

  if (!notificacaoId) return;

  await Notifications.cancelScheduledNotificationAsync(
    notificacaoId
  );

}


// LISTAR LEMBRETES PROGRAMADOS

export async function listarLembretes() {

  const notificacoes =
    await Notifications.getAllScheduledNotificationsAsync();

  return notificacoes.filter(
    notificacao =>
      notificacao.content.data?.tipo === TIPO_LEMBRETE
  );

}


// CANCELAR LEMBRETES DO USUÁRIO

export async function cancelarLembretesUsuario(usuarioId) {

  const notificacoes = await listarLembretes();

  for (const notificacao of notificacoes) {

    if (notificacao.content.data?.usuarioId === usuarioId) {

      await cancelarLembrete(
        notificacao.identifier
      );

    }

  }

  const apresentadas =
    await Notifications.getPresentedNotificationsAsync();

  for (const notificacao of apresentadas) {

    const dados = notificacao.request.content.data;

    if (
      dados?.tipo === TIPO_LEMBRETE &&
      dados?.usuarioId === usuarioId
    ) {

      await Notifications.dismissNotificationAsync(
        notificacao.request.identifier
      );

    }

  }

}


// NOTIFICAÇÃO DE TESTE

export async function testarNotificacao() {

  // Consultar a permissão diretamente

  let permissao =
    await Notifications.getPermissionsAsync();

  console.log('Permissão atual:', permissao);


  // Solicitar permissão, caso necessário

  if (!permissao.granted && permissao.canAskAgain) {

    permissao =
      await Notifications.requestPermissionsAsync();

  }


  if (!permissao.granted) {

    throw new Error(
      'Permissão de notificações não concedida.'
    );

  }


  // Agendar sem utilizar um canal personalizado

  const id = await Notifications.scheduleNotificationAsync({

    content: {

      title: 'Notificação de teste',

      body: 'O sistema de lembretes está funcionando!',

      sound: 'default'

    },

    trigger: {

      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,

      seconds: 10

    }

  });


  console.log('Notificação agendada:', id);

  return id;

}
