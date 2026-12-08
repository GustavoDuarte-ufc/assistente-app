import React, {
  useState,
  useCallback,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import {
  useFocusEffect,
} from '@react-navigation/native';

import {
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import {
  useAuth,
} from '../contexts/AuthContext';

import {
  useCare,
} from '../contexts/CareContext';

import {
  buscarEvento,
} from '../services/careHistoryService';

import {
  obterCategoria,
  obterAcao,
  formatarData,
  formatarHora,
  mensagemErro,
} from '../utils/careHistoryUtils';

function Informacao({
  icone,
  titulo,
  valor,
}) {
  return (
    <View style={styles.informacao}>
      <View style={styles.informacaoIcone}>
        <MaterialCommunityIcons
          name={icone}
          size={21}
          color="#205B4E"
        />
      </View>

      <View style={styles.informacaoConteudo}>
        <Text style={styles.label}>
          {titulo}
        </Text>

        <Text style={styles.valor}>
          {valor || 'Não informado'}
        </Text>
      </View>
    </View>
  );
}

export default function CareHistoryDetailScreen({
  route,
}) {
  const { sessao } = useAuth();

  const { modoOffline } = useCare();

  const token = sessao?.token;

  const eventoId =
    route.params?.eventoId;

  const [evento, setEvento] =
    useState(null);

  const [carregando, setCarregando] =
    useState(true);

  const [erro, setErro] =
    useState('');

  const [tentativa, setTentativa] =
    useState(0);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregar() {
        setCarregando(true);
        setErro('');
        setEvento(null);

        try {
          if (modoOffline) {
            throw new Error(
              'Conecte-se à internet para consultar este acontecimento.'
            );
          }

          if (!token) {
            const e = new Error(
              'Sessão indisponível.'
            );

            e.status = 401;

            throw e;
          }

          if (!eventoId) {
            const e = new Error(
              'Acontecimento não encontrado.'
            );

            e.status = 404;

            throw e;
          }

          const resultado =
            await buscarEvento(
              token,
              eventoId
            );

          if (!resultado) {
            const e = new Error(
              'Acontecimento não encontrado.'
            );

            e.status = 404;

            throw e;
          }

          if (ativo) {
            setEvento(resultado);
          }

        } catch (e) {
          if (ativo) {
            setErro(
              modoOffline
                ? 'Conecte-se à internet para consultar este acontecimento.'
                : mensagemErro(e)
            );
          }

        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      carregar();

      return () => {
        ativo = false;
      };
    }, [
      token,
      eventoId,
      tentativa,
      modoOffline,
    ])
  );

  if (carregando) {
    return (
      <View style={styles.centralizado}>
        <ActivityIndicator
          size="large"
          color="#205B4E"
        />

        <Text style={styles.estadoTexto}>
          Carregando acontecimento...
        </Text>
      </View>
    );
  }

  if (erro || !evento || modoOffline) {
    return (
      <View style={styles.centralizado}>
        <MaterialCommunityIcons
          name="alert-circle-outline"
          size={48}
          color="#64748B"
        />

        <Text style={styles.estadoTitulo}>
          Acontecimento indisponível
        </Text>

        <Text style={styles.estadoTexto}>
          {erro || 'Não foi possível carregar os detalhes.'}
        </Text>

        <TouchableOpacity
          accessibilityRole="button"
          style={styles.botao}
          onPress={() =>
            setTentativa(valor => valor + 1)
          }
        >
          <Text style={styles.botaoTexto}>
            Tentar novamente
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const categoria = obterCategoria(
    evento.categoria
  );

  const acao = obterAcao(evento.acao);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <View
          style={[
            styles.heroIcone,
            {
              backgroundColor: categoria.fundo,
            },
          ]}
        >
          <MaterialCommunityIcons
            name={categoria.icone}
            size={34}
            color={categoria.cor}
          />
        </View>

        <Text style={styles.titulo}>
          {evento.titulo}
        </Text>

        <Text style={styles.categoria}>
          {categoria.nome}
        </Text>

        <View
          style={[
            styles.acao,
            {
              backgroundColor: acao.fundo,
            },
          ]}
        >
          <Text
            style={[
              styles.acaoTexto,
              {
                color: acao.cor,
              },
            ]}
          >
            {acao.nome}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitulo}>
          Informações do acontecimento
        </Text>

        <Informacao
          icone="account-outline"
          titulo="Responsável"
          valor={evento.usuarioNome}
        />

        <Informacao
          icone="calendar-outline"
          titulo="Data"
          valor={
            formatarData(evento.ocorridoEm)
          }
        />

        <Informacao
          icone="clock-outline"
          titulo="Horário"
          valor={
            formatarHora(evento.ocorridoEm)
          }
        />

        <Informacao
          icone="text-box-outline"
          titulo="Descrição"
          valor={evento.descricao}
        />
      </View>

      <View style={styles.aviso}>
        <MaterialCommunityIcons
          name="shield-check-outline"
          size={25}
          color="#205B4E"
        />

        <Text style={styles.avisoTexto}>
          Este acontecimento foi registrado
          automaticamente pelo sistema e está
          disponível apenas para consulta.
        </Text>
      </View>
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
    gap: 16,
  },

  hero: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    gap: 12,
  },

  heroIcone: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },

  titulo: {
    fontSize: 23,
    fontWeight: '700',
    color: '#183B32',
    textAlign: 'center',
  },

  categoria: {
    fontSize: 14,
    color: '#64748B',
  },

  acao: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },

  acaoTexto: {
    fontSize: 13,
    fontWeight: '600',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    gap: 20,
  },

  cardTitulo: {
    fontSize: 17,
    fontWeight: '700',
    color: '#183B32',
  },

  informacao: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },

  informacaoIcone: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#E5F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  informacaoConteudo: {
    flex: 1,
    gap: 5,
  },

  label: {
    fontSize: 12,
    color: '#64748B',
  },

  valor: {
    fontSize: 15,
    color: '#183B32',
    fontWeight: '500',
    lineHeight: 22,
  },

  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#E5F1EB',
    padding: 16,
    borderRadius: 14,
  },

  avisoTexto: {
    flex: 1,
    color: '#205B4E',
    fontSize: 13,
    lineHeight: 20,
  },

  centralizado: {
    flex: 1,
    backgroundColor: '#F3F7F5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    gap: 16,
  },

  estadoTitulo: {
    fontSize: 19,
    fontWeight: '700',
    color: '#183B32',
    textAlign: 'center',
  },

  estadoTexto: {
    color: '#64748B',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },

  botao: {
    backgroundColor: '#205B4E',
    borderRadius: 12,
    padding: 14,
    paddingHorizontal: 22,
  },

  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});