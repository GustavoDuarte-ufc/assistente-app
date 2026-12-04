import React, { useState, useRef } from 'react';

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';

import * as Crypto from 'expo-crypto';
import * as Network from 'expo-network';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import { useSharedAgenda } from '../hooks/useSharedAgenda';

import SharedMedicationCard
  from '../components/SharedMedicationCard';

import SharedMedicationForm
  from '../components/SharedMedicationForm';

import {
  cadastrarMedicamentoCompartilhado,
  editarMedicamentoCompartilhado,
  excluirMedicamentoCompartilhado,
  alterarPreferenciaLembrete,
  atualizarAgenda,
  consultarConflito,
  resolverConflitoComServidor,
  resolverConflitoComLocal,
  importarAgendaAntiga
} from '../services/sharedAgendaService';

export default function SharedAgendaScreen() {
  const { usuario, sessao } = useAuth();

  const {
    idosoId,
    papel,
    administrador,
    modoOffline,
  } = useCare();

  const ctx = {
    usuarioId: usuario.id,
    idosoId,
    papel,
  };

  const token = sessao?.token;

  const {
    medicamentos,
    carregando,
    erro,
    recarregar,
  } = useSharedAgenda(ctx, token);

  const [ocupado, setOcupado] = useState(false);
  const [formularioVisivel, setFormularioVisivel] =
    useState(false);

  const [medicamentoSelecionado, setMedicamentoSelecionado] =
    useState(null);

  const bloqueio = useRef(false);

  async function executar(
    operacao,
    sincronizarDepois = false
  ) {
    if (bloqueio.current) return;

    bloqueio.current = true;
    setOcupado(true);

    let sucesso = false;

    try {
      await operacao();
      await recarregar();

      sucesso = true;

    } catch (error) {
      Alert.alert(
        'Atenção',
        error.message ||
        'Não foi possível realizar a operação.'
      );
    } finally {
      bloqueio.current = false;
      setOcupado(false);
    }

    if (sucesso && sincronizarDepois) {
      void sincronizarSePossivel();
    }
  }

  async function sincronizarSePossivel() {
    if (!token) return;

    try {
      const rede = await Network.getNetworkStateAsync();

      if (
        rede.isConnected !== true ||
        rede.isInternetReachable === false
      ) {
        return;
      }

      await atualizarAgenda(ctx, token);

    } catch (error) {
      console.warn(
        'Sincronização adiada:',
        error.message
      );
    } finally {
      await recarregar();
    }
  }

  function novoMedicamento() {
    if (!administrador || ocupado) return;

    setMedicamentoSelecionado(null);
    setFormularioVisivel(true);
  }

  function editarMedicamento(medicamento) {
    if (!administrador || ocupado) return;

    setMedicamentoSelecionado(medicamento);
    setFormularioVisivel(true);
  }

  function salvarMedicamento(dados) {
    if (!administrador) return;

    return executar(async () => {
      if (medicamentoSelecionado) {
        await editarMedicamentoCompartilhado(
          ctx,
          medicamentoSelecionado.client_id,
          dados
        );
      } else {
        await cadastrarMedicamentoCompartilhado(
          ctx,
          Crypto.randomUUID(),
          dados
        );
      }

      setFormularioVisivel(false);
      setMedicamentoSelecionado(null);

    }, true);
  }

  function excluirMedicamento(medicamento) {
    if (!administrador || ocupado) return;

    Alert.alert(
      'Excluir medicamento',
      `Deseja excluir ${medicamento.nome} da agenda compartilhada?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () =>
            executar(async () => {
              await excluirMedicamentoCompartilhado(
                ctx,
                medicamento.client_id
              );
            }, true),
        },
      ]
    );
  }

  function alterarLembrete(medicamento, ativo) {
    return executar(async () => {
      await alterarPreferenciaLembrete(
        ctx,
        medicamento.client_id,
        ativo
      );
    });
  }

  function sincronizar() {
    if (!token) {
      Alert.alert(
        'Sessão indisponível',
        'Não foi possível autenticar a sincronização.'
      );
      return;
    }

    return executar(async () => {
      const resultado = await atualizarAgenda(
        ctx,
        token
      );

      Alert.alert(
        'Sincronização',
        `Enviados: ${resultado.enviados}\n` +
        `Recebidos: ${resultado.recebidos}\n` +
        `Conflitos: ${resultado.conflitos}`
      );
    });
  }

  function resolverConflito(medicamento) {
    if (!administrador || ocupado) return;

    return executar(async () => {
      const { local, remoto } =
        await consultarConflito(
          ctx,
          token,
          medicamento
        );

      const mensagem =
        'VERSÃO LOCAL\n' +
        `Nome: ${local.nome}\n` +
        `Dosagem: ${local.dosagem}\n` +
        `Horário: ${local.horario}\n` +
        `Observações: ${local.observacoes || '-'}\n` +
        `Situação: ${local.excluido_em
          ? 'Excluído'
          : 'Ativo'}\n\n` +

        'VERSÃO DO SERVIDOR\n' +
        `Nome: ${remoto.nome}\n` +
        `Dosagem: ${remoto.dosagem}\n` +
        `Horário: ${remoto.horario}\n` +
        `Observações: ${remoto.observacoes || '-'}\n` +
        `Situação: ${remoto.excluidoEm
          ? 'Excluído'
          : 'Ativo'}\n\n` +

        'Escolha qual versão deseja utilizar.';

      const botoes = [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Usar servidor',

          onPress: () => executar(async () => {
            await resolverConflitoComServidor(
              ctx,
              remoto,
              token
            );
          })
        }
      ];

      if (!remoto.excluidoEm) {
        botoes.push({
          text: 'Manter local',

          onPress: () => executar(async () => {
            await resolverConflitoComLocal(
              ctx,
              remoto,
              token
            );
          })
        });
      }

      Alert.alert(
        'Resolver conflito',
        mensagem,
        botoes
      );
    });
  }

  function importarMedicamentos() {
    if (!administrador || ocupado) return;

    Alert.alert(
      'Importar medicamentos',

      'Deseja importar os medicamentos da agenda antiga ' +
      'para este ambiente de cuidado? ' +
      'Os registros originais serão preservados.',

      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Importar',

          onPress: () => executar(async () => {
            const resultado =
              await importarAgendaAntiga(ctx);

            Alert.alert(
              'Importação concluída',

              `Importados: ${resultado.importados}\n` +
              `Já importados: ${resultado.ignorados}\n` +
              `Inválidos: ${resultado.invalidos}`
            );
          }, true)
        }
      ]
    );
  }

  const pendentes = medicamentos.filter(
    item =>
      item.estado === 'pendente' ||
      item.estado === 'erro'
  ).length;

  const conflitos = medicamentos.filter(
    item => item.estado === 'conflito'
  ).length;

  return (
    <View style={styles.container}>
      <FlatList
        data={medicamentos}
        keyExtractor={item => item.client_id}
        contentContainerStyle={styles.lista}
        refreshing={carregando}
        onRefresh={recarregar}
        
        ListHeaderComponent={
          <View>
            <Text style={styles.titulo}>
              Agenda diária
            </Text>

            <Text style={styles.subtitulo}>
              Horários e lembretes dos medicamentos.
            </Text>

            {modoOffline && (
              <View style={styles.status}>
                <Text style={styles.statusTexto}>
                  Dados salvos no dispositivo.
                  Podem estar desatualizados.
                </Text>
              </View>
            )}

            {!!erro && (
              <Text style={styles.erro}>
                {erro}
              </Text>
            )}

            {administrador && (
              <TouchableOpacity
                accessibilityRole="button"
                disabled={ocupado}
                style={[
                  styles.botaoPrincipal,
                  { marginTop: 16, marginBottom: 20 },
                  ocupado && { opacity: 0.5 },
                ]}
                onPress={novoMedicamento}
              >
                <Text style={styles.textoPrincipal}>
                  + Medicamento
                </Text>
              </TouchableOpacity>
            )}

            {ocupado && (
              <ActivityIndicator
                color="#205B4E"
                style={{ marginVertical: 12 }}
              />
            )}
          </View>
        }

        renderItem={({ item }) => (
          <SharedMedicationCard
            medicamento={item}
            administrador={administrador}
            ocupado={ocupado}
            onEditar={editarMedicamento}
            onExcluir={excluirMedicamento}
            onLembrete={alterarLembrete}
            onResolverConflito={resolverConflito}
          />
        )}
        ListEmptyComponent={
          !carregando && !erro ? (
            <Text style={styles.vazio}>
              Nenhum medicamento cadastrado.
            </Text>
          ) : null
        }
      />

      {administrador && (
        <SharedMedicationForm
          visivel={formularioVisivel}
          medicamento={medicamentoSelecionado}
          ocupado={ocupado}
          onSalvar={salvarMedicamento}
          onFechar={() => {
            setFormularioVisivel(false);
            setMedicamentoSelecionado(null);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7F5',
  },
  lista: {
    padding: 20,
    paddingBottom: 40,
  },
  titulo: {
    fontSize: 25,
    fontWeight: '700',
    color: '#205B4E',
  },
  subtitulo: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
    marginBottom: 16,
    lineHeight: 21,
  },
  status: {
    backgroundColor: '#E5F1EB',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    gap: 6,
  },
  statusTexto: {
    color: '#205B4E',
    fontSize: 14,
  },
  botaoPrincipal: {
    backgroundColor: '#205B4E',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  textoPrincipal: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: '#205B4E',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  textoSecundario: {
    color: '#205B4E',
    fontWeight: '600',
  },
  tituloLista: {
    fontSize: 18,
    fontWeight: '700',
    color: '#183B32',
    marginVertical: 16,
  },
  erro: {
    color: '#B91C1C',
    marginBottom: 16,
  },
  vazio: {
    textAlign: 'center',
    color: '#64748B',
    paddingVertical: 32,
  },
});