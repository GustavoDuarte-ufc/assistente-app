import React, { useState, useRef } from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import {
  atualizarAgenda,
  importarAgendaAntiga,
} from '../services/sharedAgendaService';

function Opcao({ titulo, icone, onPress, disabled, perigo }) {
  const cor = perigo ? '#B91C1C' : '#205B4E';

  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.opcao,
        disabled && { opacity: 0.5 }
      ]}
    >
      <MaterialCommunityIcons
        name={icone}
        size={24}
        color={cor}
      />

      <Text style={[styles.opcaoTexto, { color: cor }]}>
        {titulo}
      </Text>

      <MaterialCommunityIcons
        name="chevron-right"
        size={22}
        color="#64748B"
      />
    </TouchableOpacity>
  );
}

export default function SettingsScreen({ navigation }) {
  const { usuario, sessao, fazerLogout } = useAuth();

  const {
    idoso,
    idosoId,
    papel,
    administrador,
  } = useCare();

  const [ocupado, setOcupado] = useState(false);
  const bloqueio = useRef(false);

  const ctx = {
    usuarioId: usuario.id,
    idosoId,
    papel,
  };

  async function executar(operacao) {
    if (bloqueio.current) return;

    bloqueio.current = true;
    setOcupado(true);

    try {
      await operacao();
    } catch (error) {
      Alert.alert(
        'Atenção',
        error.message || 'Não foi possível realizar a operação.'
      );
    } finally {
      bloqueio.current = false;
      setOcupado(false);
    }
  }

  function sincronizar() {
    return executar(async () => {
      const resultado = await atualizarAgenda(
        ctx,
        sessao?.token
      );

      Alert.alert(
        'Sincronização',
        resultado.recebidos
          ? 'Agenda atualizada.'
          : 'Não foi possível atualizar agora. Verifique sua conexão.'
      );
    });
  }

  function importar() {
    if (!administrador || ocupado) return;

    Alert.alert(
      'Importar medicamentos',
      'Confirme se os medicamentos antigos pertencem à pessoa assistida neste ambiente.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Importar',
          onPress: () => executar(async () => {
            const resultado = await importarAgendaAntiga(ctx);

            Alert.alert(
              'Importação concluída',
              `Importados: ${resultado.importados}\n` +
              `Já importados: ${resultado.ignorados}\n` +
              `Inválidos: ${resultado.invalidos}`
            );

            try {
              await atualizarAgenda(ctx, sessao?.token);
            } catch {
              // Os registros permanecem disponíveis localmente.
            }
          }),
        },
      ]
    );
  }

  function confirmarSaida() {
    if (ocupado) return;

    Alert.alert(
      'Sair da conta',
      'Seus lembretes serão interrompidos até você entrar novamente.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => executar(fazerLogout),
        },
      ]
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
    >
      <View style={styles.perfil}>
        <MaterialCommunityIcons
          name="account-circle"
          size={58}
          color="#205B4E"
        />

        <View style={{ flex: 1 }}>
          <Text style={styles.nome}>
            {usuario.nome}
          </Text>

          <Text style={styles.descricao}>
            {administrador ? 'Administrador' : 'Cuidador'}
          </Text>
        </View>
      </View>

      <Text style={styles.secao}>
        Conta e cuidado
      </Text>

      <View style={styles.grupo}>
        <Opcao
          titulo="Minha conta"
          icone="account-outline"
          disabled={ocupado}
          onPress={() => Alert.alert(
            'Minha conta',
            `${usuario.nome}\n${usuario.email || ''}`
          )}
        />

        <Opcao
          titulo="Pessoa assistida"
          icone="heart-outline"
          disabled={ocupado}
          onPress={() => Alert.alert(
            'Pessoa assistida',
            idoso?.nome || 'Informação indisponível.'
          )}
        />

        <Opcao
          titulo="Equipe de cuidadores"
          icone="account-group-outline"
          disabled={ocupado}
          onPress={() => navigation.navigate('CareTeam')}
        />

        {administrador && (
          <Opcao
            titulo="Gerenciar convites"
            icone="email-outline"
            disabled={ocupado}
            onPress={() => navigation.navigate('CareInvitations')}
          />
        )}
      </View>

      <Text style={styles.secao}>
        Aplicativo
      </Text>

      <View style={styles.grupo}>
        <Opcao
          titulo="Notificações"
          icone="bell-outline"
          disabled={ocupado}
          onPress={() => executar(() => Linking.openSettings())}
        />

        <Opcao
          titulo="Sincronizar dados"
          icone="sync"
          disabled={ocupado}
          onPress={sincronizar}
        />

        {administrador && (
          <Opcao
            titulo="Importar medicamentos"
            icone="download-outline"
            disabled={ocupado}
            onPress={importar}
          />
        )}
      </View>

      <View style={styles.grupo}>
        <Opcao
          titulo="Sair da conta"
          icone="logout"
          perigo
          disabled={ocupado}
          onPress={confirmarSaida}
        />
      </View>

      {ocupado && (
        <ActivityIndicator
          color="#205B4E"
          size="large"
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7F5',
  },

  conteudo: {
    padding: 20,
    paddingBottom: 40,
  },

  perfil: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 24,
  },

  nome: {
    fontSize: 19,
    fontWeight: '700',
    color: '#183B32',
  },

  descricao: {
    color: '#64748B',
    marginTop: 4,
  },

  secao: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 10,
  },

  grupo: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 24,
    paddingHorizontal: 14,
  },

  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },

  opcaoTexto: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
});