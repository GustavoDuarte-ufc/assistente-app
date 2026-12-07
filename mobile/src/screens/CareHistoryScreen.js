import React, {
  useState,
  useRef,
  useCallback,
  useMemo,
} from 'react';

import {
  View,
  Text,
  SectionList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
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

import HistorySummary
  from '../components/history/HistorySummary';

import HistoryFilters
  from '../components/history/HistoryFilters';

import HistoryEventCard
  from '../components/history/HistoryEventCard';

import {
  listarEventos,
  obterResumo,
} from '../services/careHistoryService';

import {
  FILTROS_INICIAIS,
  validarFiltros,
  agruparEventos,
  mensagemErro,
} from '../utils/careHistoryUtils';

const LIMITE = 20;

export default function CareHistoryScreen({
  navigation,
}) {
  const { sessao } = useAuth();

  const { modoOffline } = useCare();

  const token = sessao?.token;

  const [eventos, setEventos] =
    useState([]);

  const [resumo, setResumo] =
    useState(null);

  const [filtros, setFiltros] =
    useState({
      ...FILTROS_INICIAIS,
    });

  const [pagina, setPagina] =
    useState(1);

  const [total, setTotal] =
    useState(0);

  const [possuiMais, setPossuiMais] =
    useState(false);

  const [carregando, setCarregando] =
    useState(true);

  const [atualizando, setAtualizando] =
    useState(false);

  const [carregandoMais, setCarregandoMais] =
    useState(false);

  const [erro, setErro] =
    useState('');

  const [erroPaginacao, setErroPaginacao] =
    useState('');

  const geracao = useRef(0);

  const ocupado = useRef(false);

  const secoes = useMemo(
    () => agruparEventos(eventos),
    [eventos]
  );

  const carregar = useCallback(
    async (refresh = false) => {
      const requisicaoAtual =
        ++geracao.current;

      ocupado.current = true;

      setErro('');
      setErroPaginacao('');
      setCarregandoMais(false);

      setCarregando(!refresh);
      setAtualizando(refresh);

      if (!refresh) {
        setEventos([]);
        setResumo(null);
        setTotal(0);
        setPossuiMais(false);
      }

      try {
        if (!token) {
          const e = new Error(
            'Sessão indisponível.'
          );

          e.status = 401;

          throw e;
        }

        if (modoOffline) {
          throw new Error(
            'Sem conexão.'
          );
        }

        const parametros =
          validarFiltros(filtros);

        const [resultado, painel] =
          await Promise.all([
            listarEventos(token, {
              ...parametros,
              pagina: 1,
              limite: LIMITE,
            }),

            obterResumo(token),
          ]);

        if (
          requisicaoAtual !==
          geracao.current
        ) {
          return;
        }

        setEventos(resultado.eventos || []);
        setPagina(resultado.pagina || 1);
        setTotal(resultado.total || 0);

        setPossuiMais(
          Boolean(resultado.possuiMais)
        );

        setResumo(painel);

      } catch (e) {
        if (
          requisicaoAtual !==
          geracao.current
        ) {
          return;
        }

        setEventos([]);
        setResumo(null);
        setTotal(0);
        setPossuiMais(false);

        setErro(
          modoOffline
            ? 'Conecte-se à internet para consultar o histórico.'
            : mensagemErro(e)
        );

      } finally {
        if (
          requisicaoAtual ===
          geracao.current
        ) {
          ocupado.current = false;

          setCarregando(false);
          setAtualizando(false);
        }
      }
    },
    [token, filtros, modoOffline]
  );

  useFocusEffect(
    useCallback(() => {
      carregar();

      return () => {
        geracao.current++;
        ocupado.current = false;
      };
    }, [carregar])
  );

  async function carregarMais() {
    if (
      ocupado.current ||
      carregando ||
      atualizando ||
      carregandoMais ||
      !possuiMais ||
      erro ||
      modoOffline ||
      !token
    ) {
      return;
    }

    const requisicaoAtual =
      geracao.current;

    ocupado.current = true;

    setCarregandoMais(true);
    setErroPaginacao('');

    try {
      const resultado =
        await listarEventos(token, {
          ...validarFiltros(filtros),
          pagina: pagina + 1,
          limite: LIMITE,
        });

      if (
        requisicaoAtual !==
        geracao.current
      ) {
        return;
      }

      setEventos(anteriores => {
        const mapa = new Map(
          anteriores.map(evento => [
            evento.id,
            evento,
          ])
        );

        for (
          const evento of
          resultado.eventos || []
        ) {
          mapa.set(evento.id, evento);
        }

        return Array.from(mapa.values());
      });

      setPagina(resultado.pagina);
      setTotal(resultado.total);

      setPossuiMais(
        Boolean(resultado.possuiMais)
      );

    } catch (e) {
      if (
        requisicaoAtual !==
        geracao.current
      ) {
        return;
      }

      if (
        e.status === 401 ||
        e.status === 403
      ) {
        setEventos([]);
        setResumo(null);
        setTotal(0);
        setPossuiMais(false);
        setErro(mensagemErro(e));

      } else {
        setErroPaginacao(
          mensagemErro(e)
        );
      }

    } finally {
      if (
        requisicaoAtual ===
        geracao.current
      ) {
        ocupado.current = false;
        setCarregandoMais(false);
      }
    }
  }

  function aplicarFiltros(novosFiltros) {
    geracao.current++;

    setEventos([]);
    setTotal(0);
    setPossuiMais(false);
    setCarregando(true);
    setErro('');

    setFiltros({
      ...novosFiltros,
    });
  }

  function selecionarCategoria(categoria) {
    aplicarFiltros({
      ...filtros,
      categoria,
    });
  }

  function abrirEvento(eventoId) {
    navigation.navigate(
      'CareHistoryDetail',
      { eventoId }
    );
  }

  function renderHeader() {
    return (
      <View>
        <HistorySummary
          resumo={resumo}
          categoriaSelecionada={
            filtros.categoria
          }
          onSelecionarCategoria={
            selecionarCategoria
          }
        />

        <HistoryFilters
          filtros={filtros}
          onAplicar={aplicarFiltros}
        />

        <View style={styles.listagemHeader}>
          <Text style={styles.listagemTitulo}>
            Linha do tempo
          </Text>

          {!carregando && !erro && (
            <Text style={styles.quantidade}>
              {total} registros
            </Text>
          )}
        </View>
      </View>
    );
  }

  function renderVazio() {
    if (carregando) {
      return (
        <View style={styles.estado}>
          <ActivityIndicator
            size="large"
            color="#205B4E"
          />

          <Text style={styles.estadoTexto}>
            Carregando acontecimentos...
          </Text>
        </View>
      );
    }

    if (erro) {
      return (
        <View style={styles.estado}>
          <MaterialCommunityIcons
            name={
              modoOffline
                ? 'wifi-off'
                : 'alert-circle-outline'
            }
            size={48}
            color="#64748B"
          />

          <Text style={styles.estadoTitulo}>
            Histórico indisponível
          </Text>

          <Text style={styles.estadoTexto}>
            {erro}
          </Text>

          <TouchableOpacity
            accessibilityRole="button"
            style={styles.botao}
            onPress={() => carregar()}
          >
            <Text style={styles.botaoTexto}>
              Tentar novamente
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.estado}>
        <MaterialCommunityIcons
          name="history"
          size={52}
          color="#94A3B8"
        />

        <Text style={styles.estadoTitulo}>
          Nenhum acontecimento
        </Text>

        <Text style={styles.estadoTexto}>
          Não encontramos registros para os
          filtros selecionados.
        </Text>

        <TouchableOpacity
          accessibilityRole="button"
          style={styles.botao}
          onPress={() =>
            aplicarFiltros({
              ...FILTROS_INICIAIS,
            })
          }
        >
          <Text style={styles.botaoTexto}>
            Limpar filtros
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderRodape() {
    if (carregandoMais) {
      return (
        <ActivityIndicator
          style={styles.rodape}
          size="small"
          color="#205B4E"
        />
      );
    }

    if (erroPaginacao) {
      return (
        <View style={styles.rodape}>
          <Text style={styles.estadoTexto}>
            {erroPaginacao}
          </Text>

          <TouchableOpacity
            accessibilityRole="button"
            style={styles.botao}
            onPress={carregarMais}
          >
            <Text style={styles.botaoTexto}>
              Tentar novamente
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (possuiMais && eventos.length > 0) {
      return (
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.carregarMais}
          onPress={carregarMais}
        >
          <Text style={styles.carregarMaisTexto}>
            Carregar mais acontecimentos
          </Text>

          <MaterialCommunityIcons
            name="chevron-down"
            size={22}
            color="#205B4E"
          />
        </TouchableOpacity>
      );
    }

    if (eventos.length > 0) {
      return (
        <Text style={styles.fim}>
          Você visualizou todos os acontecimentos.
        </Text>
      );
    }

    return null;
  }

  return (
    <SectionList
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      sections={
        modoOffline ? [] : secoes
      }
      keyExtractor={item => item.id}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}

      ListHeaderComponent={renderHeader()}

      ListEmptyComponent={renderVazio}

      ListFooterComponent={renderRodape}

      renderSectionHeader={({ section }) => (
        <Text style={styles.data}>
          {section.title}
        </Text>
      )}

      renderItem={({
        item,
        index,
        section,
      }) => (
        <HistoryEventCard
          evento={item}
          onPress={abrirEvento}
          ultimo={
            index === section.data.length - 1
          }
        />
      )}

      refreshControl={
        <RefreshControl
          refreshing={atualizando}
          onRefresh={() => carregar(true)}
          colors={['#205B4E']}
          tintColor="#205B4E"
        />
      }

      onEndReached={() => {
        if (!erroPaginacao) {
          carregarMais();
        }
      }}

      onEndReachedThreshold={0.3}
    />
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

  listagemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  listagemTitulo: {
    fontSize: 19,
    fontWeight: '700',
    color: '#183B32',
  },

  quantidade: {
    color: '#64748B',
    fontSize: 12,
  },

  data: {
    fontSize: 14,
    fontWeight: '700',
    color: '#526C61',
    marginTop: 8,
    marginBottom: 14,
  },

  estado: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 25,
    gap: 14,
  },

  estadoTitulo: {
    fontSize: 17,
    fontWeight: '700',
    color: '#183B32',
    textAlign: 'center',
  },

  estadoTexto: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },

  botao: {
    backgroundColor: '#205B4E',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },

  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  rodape: {
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },

  carregarMais: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },

  carregarMaisTexto: {
    color: '#205B4E',
    fontWeight: '600',
    fontSize: 13,
  },

  fim: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 12,
    padding: 20,
  },
});