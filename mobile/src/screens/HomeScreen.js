
import React, {
  useState,
  useCallback,
  useRef
} from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
  AppState,
  Linking
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import DashboardModules from '../components/DashboardModules';
import { colors } from '../theme/colors';
import { spacing, radius, typography } from '../theme/tokens';

import CareProfileCard from '../components/CareProfileCard';

import * as Network from 'expo-network';

import { useAuth } from '../contexts/AuthContext';

import MedicamentoCard from '../components/MedicamentoCard';

import * as medicamentoService
  from '../services/medicamentoService';

import * as notificationService
  from '../services/notificationService';


export default function HomeScreen({ navigation }) {

  // AUTENTICAÇÃO

  const { usuario, sessao, fazerLogout } = useAuth();


  // CONEXÃO COM A INTERNET

  const rede = Network.useNetworkState();

  const conectado =
    rede.isConnected === true &&
    rede.isInternetReachable !== false;

  const verificando =
    rede.isConnected === undefined;


  // ESTADOS DOS MEDICAMENTOS

  const [medicamentos, setMedicamentos] = useState([]);

  const [carregando, setCarregando] = useState(true);

  const [erroLista, setErroLista] = useState(false);

  const [saindo, setSaindo] = useState(false);

  const [excluindo, setExcluindo] = useState(false);


  // ESTADOS DAS NOTIFICAÇÕES

  const [permissaoNotificacoes, setPermissaoNotificacoes] =
    useState(null);

  const [sincronizando, setSincronizando] =
    useState(false);

  const [falhaLembretes, setFalhaLembretes] =
    useState(false);


  // REFERÊNCIAS DE CONTROLE

  const sincronizacaoRef = useRef(null);

  const operacaoRef = useRef(false);
  const listaRef = useRef(null);
  const agendaOffset = useRef(0);

  const ocupado = sincronizando || saindo || excluindo;


  // CONSULTAR MEDICAMENTOS

  const carregarMedicamentos = useCallback(async () => {

    try {

      setCarregando(true);

      setErroLista(false);

      const dados = await medicamentoService.listar(
        usuario.id
      );

      setMedicamentos(dados);

    } catch (erro) {

      setErroLista(true);

      Alert.alert(
        'Erro',
        'Não foi possível consultar os medicamentos.'
      );

    } finally {

      setCarregando(false);

    }

  }, [usuario.id]);


  // SINCRONIZAR LEMBRETES

  const sincronizar = useCallback(async () => {

    if (operacaoRef.current) return;

    if (sincronizacaoRef.current) {

      return sincronizacaoRef.current;

    }

    const tarefa = (async () => {

      try {

        setSincronizando(true);

        const resultado =
          await medicamentoService.sincronizarLembretes(
            usuario.id
          );

        setPermissaoNotificacoes(
          resultado.permitido
        );

        setFalhaLembretes(
          resultado.pendentes > 0
        );

      } catch (erro) {

        setFalhaLembretes(true);

        console.error(
          'Falha ao sincronizar lembretes:',
          erro.message
        );

      } finally {

        await carregarMedicamentos();

        setSincronizando(false);

      }

    })();

    sincronizacaoRef.current = tarefa;

    try {

      await tarefa;

    } finally {

      sincronizacaoRef.current = null;

    }

  }, [usuario.id, carregarMedicamentos]);


  // ATUALIZAR AO RETORNAR PARA HOME

  useFocusEffect(

    useCallback(() => {

      sincronizar();

      const inscricao = AppState.addEventListener(

        'change',

        estado => {

          if (estado === 'active') {

            sincronizar();

          }

        }

      );

      return () => {

        inscricao.remove();

      };

    }, [sincronizar])

  );


  // ATIVAR LEMBRETES

  async function ativarLembretes() {

    if (
      ocupado ||
      operacaoRef.current ||
      sincronizacaoRef.current
    ) return;

    operacaoRef.current = true;

    let permitido = false;

    try {

      permitido =
        await notificationService.solicitarPermissao();

      setPermissaoNotificacoes(permitido);

      if (!permitido) {

        Alert.alert(

          'Notificações desativadas',

          'Permita as notificações nas configurações do aplicativo.',

          [

            {
              text: 'Cancelar',
              style: 'cancel'
            },

            {
              text: 'Configurações',
              onPress: () => Linking.openSettings()
            }

          ]

        );

        return;

      }

    } catch (erro) {

      Alert.alert(
        'Erro',
        'Não foi possível ativar os lembretes.'
      );

    } finally {

      operacaoRef.current = false;

    }

    if (permitido) {

      await sincronizar();

    }

  }


  // ABRIR CADASTRO

  function novoMedicamento() {

    if (
      ocupado ||
      operacaoRef.current ||
      sincronizacaoRef.current
    ) return;

    navigation.navigate('Medicamento');

  }


  // ABRIR EDIÇÃO

  function editarMedicamento(id) {

    if (
      ocupado ||
      operacaoRef.current ||
      sincronizacaoRef.current
    ) return;

    navigation.navigate('Medicamento', {

      medicamentoId: id

    });

  }


  // EXCLUIR MEDICAMENTO

  function excluirMedicamento(id) {

    if (
      ocupado ||
      operacaoRef.current ||
      sincronizacaoRef.current
    ) return;

    Alert.alert(

      'Excluir medicamento',

      'Deseja realmente excluir este medicamento e cancelar seu lembrete?',

      [

        {
          text: 'Cancelar',
          style: 'cancel'
        },

        {
          text: 'Excluir',
          style: 'destructive',

          onPress: async () => {

            if (
              operacaoRef.current ||
              sincronizacaoRef.current
            ) return;

            operacaoRef.current = true;

            setExcluindo(true);

            try {

              await medicamentoService.excluir(
                usuario.id,
                id
              );

            } catch (erro) {

              Alert.alert('Erro', erro.message);

            } finally {

              operacaoRef.current = false;

              setExcluindo(false);

              await sincronizar();

            }

          }

        }

      ]

    );

  }


  // LOGOUT

  async function sair() {

    if (
      ocupado ||
      operacaoRef.current ||
      sincronizacaoRef.current
    ) return;

    operacaoRef.current = true;

    try {

      setSaindo(true);

      await fazerLogout();

    } catch (erro) {

      Alert.alert(
        'Erro',
        'Não foi possível encerrar a sessão.'
      );

      operacaoRef.current = false;

      await sincronizar();

    } finally {

      operacaoRef.current = false;

      setSaindo(false);

    }

  }


  // CONFIRMAR LOGOUT

  function confirmarSaida() {

    if (
      ocupado ||
      operacaoRef.current ||
      sincronizacaoRef.current
    ) return;

    Alert.alert(

      'Encerrar sessão',

      'Seus lembretes serão interrompidos até você entrar novamente.',

      [

        {
          text: 'Cancelar',
          style: 'cancel'
        },

        {
          text: 'Sair',
          style: 'destructive',
          onPress: sair
        }

      ]

    );

  }


  // INTERFACE


  async function verificarAgendamentos() {

    if (
      ocupado ||
      operacaoRef.current ||
      sincronizacaoRef.current
    ) return;

    try {

      const notificacoes =
        await notificationService.listarLembretes();

      const lembretesUsuario = notificacoes.filter(
        notificacao =>
          notificacao.content.data?.usuarioId === usuario.id
      );

      console.log('--- LEMBRETES PROGRAMADOS ---');

      console.log(
        'Total de lembretes:',
        lembretesUsuario.length
      );

      for (const notificacao of lembretesUsuario) {

        console.log({

          identificador: notificacao.identifier,

          medicamentoId:
            notificacao.content.data.medicamentoId,

          horario:
            notificacao.content.data.horario,

          trigger: notificacao.trigger

        });

      }

      console.log('--- FIM DA CONSULTA ---');

      Alert.alert(
        'Agendamentos',
        `${lembretesUsuario.length} lembrete(s) programado(s).`
      );

    } catch (erro) {

      Alert.alert(
        'Erro',
        erro.message
      );

    }

  }

  function abrirEquipe() {

    navigation.navigate('CareTeam');

  }

  return (
    <FlatList
      ref={listaRef}
      style={styles.container}
      contentContainerStyle={styles.content}
      data={carregando || erroLista ? [] : medicamentos}
      keyExtractor={item => String(item.id)}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={<View>
      <View style={styles.header}>

        <View style={{ flex: 1 }}>
        <Text style={styles.brand}>Agenda App</Text>
        <Text style={styles.titulo}>

          Olá, {usuario.nome}!

        </Text>
        <Text style={styles.tagline}>Cuidar é estar presente.</Text>
        </View>

        <TouchableOpacity
          testID="home-sair"
          accessibilityRole="button"
          accessibilityLabel="Sair"
          onPress={confirmarSaida}
          disabled={ocupado}
        >

          <Text style={styles.sair}>

            {saindo ? 'Saindo...' : 'Sair'}

          </Text>

        </TouchableOpacity>

      </View>


      {/* STATUS DA CONEXÃO */}

      <View style={[

        styles.status,

        {
          backgroundColor: conectado
            ? '#DCFCE7'
            : '#FEF3C7'
        }

      ]}>

        <Text style={{

          color: conectado
            ? '#166534'
            : '#92400E'

        }}>

          {verificando
            ? 'Verificando conexão...'
            : conectado
              ? 'Você está online'
              : 'Você está offline'}

        </Text>

      </View>

      <CareProfileCard />

      <TouchableOpacity
          testID="home-equipe"
          accessibilityRole="button"
          accessibilityLabel="Minha equipe"
          style={styles.botaoEquipe}
          onPress={abrirEquipe}
          disabled={ocupado}
      >

          <Text style={styles.textoBotaoEquipe}>
              Minha equipe
          </Text>

      </TouchableOpacity>

      <DashboardModules ocupado={ocupado} onMedicamentos={() => listaRef.current?.scrollToOffset({ offset: agendaOffset.current, animated: true })} />

      <View onLayout={event => { agendaOffset.current = event.nativeEvent.layout.y; }}>
      {/* AVISO DE NOTIFICAÇÕES */}

      {(permissaoNotificacoes === false ||
        falhaLembretes) && (

        <View style={styles.aviso}>

          <Text style={styles.textoAviso}>

            Existem lembretes que podem não estar programados.

          </Text>

          <TouchableOpacity

            onPress={ativarLembretes}

            disabled={ocupado}

          >

            <Text style={styles.linkAviso}>

              {sincronizando
                ? 'Verificando...'
                : 'Verificar lembretes'}

            </Text>

          </TouchableOpacity>

        </View>

      )}


      {/* STATUS DA SINCRONIZAÇÃO */}

      {sincronizando && (

        <View style={styles.sincronizacao}>

          <ActivityIndicator
            size="small"
            color={colors.primary}
          />

          <Text style={styles.textoSincronizacao}>

            Sincronizando lembretes...

          </Text>

        </View>

      )}


      {/* BOTÃO DE CADASTRO */}

      <TouchableOpacity
        testID="home-novo-medicamento"
        accessibilityRole="button"
        accessibilityLabel="Novo medicamento"
        style={[

          styles.botao,

          ocupado && styles.botaoDesabilitado

        ]}

        onPress={novoMedicamento}

        disabled={ocupado}

      >

        <Text style={styles.textoBotao}>

          + Novo medicamento

        </Text>

      </TouchableOpacity>


      {/* BOTÃO TEMPORÁRIO DE DEPURAÇÃO */}

      <TouchableOpacity

        style={[
          styles.botaoEquipe,
          ocupado && styles.botaoDesabilitado
        ]}

        onPress={verificarAgendamentos}

        disabled={ocupado}

      >

        <Text style={styles.textoBotaoEquipe}>

          Verificar agendamentos

        </Text>

      </TouchableOpacity>



      {/* LISTA DE MEDICAMENTOS */}

      <Text style={styles.subtitulo}>

        Seus medicamentos ({medicamentos.length})

      </Text>


      </View>
      </View>}
      renderItem={({ item }) => (
        <View pointerEvents={ocupado ? 'none' : 'auto'} style={{ opacity: ocupado ? 0.6 : 1 }}>
          <MedicamentoCard medicamento={item} onEditar={editarMedicamento} onExcluir={excluirMedicamento} />
        </View>
      )}
      ListEmptyComponent={carregando ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : erroLista ? (
        <TouchableOpacity style={styles.vazio} onPress={sincronizar} disabled={ocupado}>
          <Text style={styles.textoVazio}>Falha ao consultar. Toque para tentar novamente.</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.vazio}>
          <Text style={styles.textoVazio}>Você ainda não possui medicamentos cadastrados.</Text>
        </View>
      )}
    />
  );
}

// ESTILIZAÇÃO

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.background
  },

  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  brand: { color: colors.white, fontSize: typography.body, fontWeight: '700', marginBottom: spacing.sm },
  tagline: { color: colors.primaryLight, fontSize: typography.caption, marginTop: spacing.xs },
  header: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },

  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
    flexShrink: 1
  },

  sair: {
    color: colors.white,
    fontSize: 16,
    marginLeft: 15
  },

  status: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 20
  },

  aviso: {
    backgroundColor: '#FEF3C7',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15
  },

  textoAviso: {
    color: '#92400E',
    marginBottom: 10
  },

  linkAviso: {
    color: colors.primary,
    fontWeight: 'bold'
  },

  sincronizacao: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15
  },

  textoSincronizacao: {
    color: colors.textSecondary,
    marginLeft: 10
  },

  botao: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 25
  },

  botaoDesabilitado: {
    opacity: 0.5
  },

  textoBotao: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16
  },

  subtitulo: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 15
  },

  vazio: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 10
  },

  textoVazio: {
    textAlign: 'center',
    color: colors.textSecondary
  },

  botaoEquipe: {
    backgroundColor: '#E0EEE6',
    borderWidth: 1,
    borderColor: '#205B4E',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginBottom: 16
  },

  textoBotaoEquipe: {
      fontSize: 15,
      fontWeight: '700',
      color: '#205B4E'
  }

});
